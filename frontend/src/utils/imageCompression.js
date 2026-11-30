/**
 * Client-side image compression using HTML5 Canvas.
 * Resizes oversized images, converts to WebP (with JPEG fallback),
 * and skips animated GIFs / SVGs or already-small files.
 */

const SKIP_MIME_TYPES = new Set(['image/gif', 'image/svg+xml']);

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function loadBitmapOrImage(file) {
  if (typeof createImageBitmap === 'function') {
    return createImageBitmap(file)
      .then((bitmap) => ({
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close?.()
      }))
      .catch(() => loadViaImageElement(file));
  }
  return loadViaImageElement(file);
}

function loadViaImageElement(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        source: img,
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        cleanup: () => URL.revokeObjectURL(objectUrl)
      });
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(objectUrl);
      reject(err);
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function replaceExtension(filename, newExt) {
  const base = filename.replace(/\.[^/.]+$/, '');
  return `${base || 'image'}.${newExt}`;
}

/**
 * Compress an image File before upload.
 * @param {File} file
 * @param {Object} [options]
 * @param {number} [options.maxDimension=1920]
 * @param {number} [options.quality=0.82]
 * @param {string} [options.mimeType='image/webp']
 * @param {number} [options.skipBelowBytes=256000]
 * @returns {Promise<{ file: File, originalSize: number, compressedSize: number, wasCompressed: boolean }>}
 */
export async function compressImageFile(file, options = {}) {
  const {
    maxDimension = 1920,
    quality = 0.82,
    mimeType = 'image/webp',
    skipBelowBytes = 250 * 1024
  } = options;

  const fallbackResult = {
    file,
    originalSize: file.size,
    compressedSize: file.size,
    wasCompressed: false
  };

  if (!(file instanceof File) || !file.type.startsWith('image/')) {
    return fallbackResult;
  }

  if (SKIP_MIME_TYPES.has(file.type.toLowerCase())) {
    return fallbackResult;
  }

  let loaded;
  try {
    loaded = await loadBitmapOrImage(file);
    const { width, height, source } = loaded;

    if (!width || !height) {
      return fallbackResult;
    }

    const needsResize = width > maxDimension || height > maxDimension;
    if (!needsResize && file.size <= skipBelowBytes) {
      return fallbackResult;
    }

    const scale = Math.min(1, maxDimension / Math.max(width, height));
    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return fallbackResult;
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, 0, 0, targetWidth, targetHeight);

    let targetMime = mimeType;
    let blob = await canvasToBlob(canvas, targetMime, quality);

    // Fallback to JPEG if browser does not encode WebP
    if (!blob || (targetMime === 'image/webp' && blob.type !== 'image/webp')) {
      targetMime = 'image/jpeg';
      blob = await canvasToBlob(canvas, targetMime, quality);
    }

    if (!blob || blob.size >= file.size) {
      return fallbackResult;
    }

    const ext = targetMime === 'image/webp' ? 'webp' : 'jpg';
    const compressedFile = new File([blob], replaceExtension(file.name, ext), {
      type: targetMime,
      lastModified: Date.now()
    });

    return {
      file: compressedFile,
      originalSize: file.size,
      compressedSize: compressedFile.size,
      wasCompressed: true
    };
  } catch (err) {
    console.warn('Client-side image compression skipped:', err?.message || err);
    return fallbackResult;
  } finally {
    loaded?.cleanup?.();
  }
}
