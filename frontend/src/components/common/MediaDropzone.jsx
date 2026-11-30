import { useRef } from 'react';
import { Upload, Check, X, Loader2 } from 'lucide-react';
import { formatFileSize } from '../../utils/imageCompression';

/**
 * Reusable file upload dropzone with MIME/size validation, optional preview, and clear button.
 */
export default function MediaDropzone({
  accept = 'image/*',
  maxSizeMB = 20,
  title = 'Click to Choose or Drag File Here',
  subtitle = 'Supports JPG, PNG, WebP',
  selectedFile = null,
  previewUrl = '',
  previewLabel = 'File Selected',
  showImagePreview = false,
  isCompressing = false,
  compressionInfo = null,
  onFileAccepted,
  onClear,
  onValidationError,
  containerClassName = 'bg-[#181826]'
}) {
  const inputRef = useRef(null);

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const expectedPrefix = accept.endsWith('/*') ? accept.slice(0, -1) : null;
    if (expectedPrefix && !file.type.startsWith(expectedPrefix)) {
      const msg =
        expectedPrefix === 'video/'
          ? 'Please select a valid video file (MP4, WebM).'
          : 'Please select a valid image file (JPG, PNG, WebP).';
      onValidationError?.(msg);
      return;
    }

    if (file.size > maxSizeMB * 1024 * 1024) {
      onValidationError?.(`File is too large (Maximum allowed size: ${maxSizeMB}MB).`);
      return;
    }

    onFileAccepted(file);
  };

  const handleRemove = () => {
    if (inputRef.current) inputRef.current.value = '';
    onClear?.();
  };

  if (isCompressing) {
    return (
      <div
        className={`flex items-center justify-center gap-2.5 p-5 ${containerClassName} border-2 border-dashed border-[#c5a059]/40 rounded-xl`}
      >
        <Loader2 size={18} className="text-[#c5a059] animate-spin shrink-0" />
        <span className="text-xs text-slate-200 font-medium">Optimizing image size...</span>
      </div>
    );
  }

  if (showImagePreview && previewUrl) {
    return (
      <div
        className={`flex items-center justify-between gap-3 p-3 ${containerClassName} border border-[#c5a059]/30 rounded-xl min-w-0`}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <img
            src={previewUrl}
            alt="Preview"
            className="w-12 h-12 sm:w-14 sm:h-14 object-cover rounded-lg border border-white/20 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
              <Check size={14} className="shrink-0" />
              <span>{previewLabel}</span>
            </div>
            <span className="text-[11px] text-slate-300 font-mono block truncate">
              {selectedFile?.name || 'Uploaded image'}
            </span>
            {selectedFile?.size && (
              <span className="text-[10px] text-slate-500 font-mono block truncate">
                {compressionInfo?.wasCompressed
                  ? `${formatFileSize(selectedFile.size)} (compressed from ${formatFileSize(compressionInfo.originalSize)})`
                  : formatFileSize(selectedFile.size)}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleRemove}
          className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer shrink-0"
          title="Remove file"
          aria-label="Remove file"
        >
          <X size={16} />
        </button>
      </div>
    );
  }

  return (
    <label
      className={`flex flex-col items-center justify-center border-2 border-dashed border-white/15 hover:border-[#c5a059]/50 rounded-xl p-5 cursor-pointer ${containerClassName} transition-all group`}
    >
      <Upload
        size={24}
        className="text-[#c5a059] group-hover:scale-110 transition-transform mb-1.5"
      />
      <span className="text-xs text-white font-medium text-center truncate max-w-full">
        {selectedFile ? selectedFile.name : title}
      </span>
      <span className="text-[10px] text-slate-500 mt-1 text-center">
        {subtitle}
      </span>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="hidden"
      />
    </label>
  );
}
