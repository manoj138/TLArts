const multer = require("multer");
const path = require("path");
const fs = require("fs");
const sharp = require("sharp");

// Always target backend/public/uploads regardless of working directory
const BACKEND_PUBLIC_DIR = path.join(__dirname, "..", "..", "public");
const SKIP_COMPRESSION_MIMES = new Set(["image/gif", "image/svg+xml"]);

const buildSanitizedFilename = (originalname, overrideExt = null) => {
    const origExt = path.extname(originalname).toLowerCase();
    const ext = overrideExt || origExt || ".bin";
    const cleanName = path.basename(originalname, origExt).replace(/[^a-zA-Z0-9]/g, "_") || "image";
    const uniqueSuffix = `${Date.now()}_${Math.round(Math.random() * 1e6)}`;
    return `${cleanName}_${uniqueSuffix}${ext}`;
};

const ensureUploadDir = (subfolder) => {
    const uploadDir = path.join(BACKEND_PUBLIC_DIR, "uploads", subfolder);
    if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
    }
    return uploadDir;
};

/**
 * Configure Multer (memory storage) + Sharp compression for image uploads.
 * Compresses raster images to WebP and saves to backend/public/uploads/<subfolder>
 * so both Cloudinary and local-disk fallback use the compressed asset.
 */
const createImageUploader = (
    subfolder = "general",
    { maxDimension = 1920, quality = 82 } = {}
) => {
    const fileFilter = (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|webp|gif|svg/;
        const ext = path.extname(file.originalname).toLowerCase().replace(".", "");
        const mime = file.mimetype.toLowerCase();

        if (allowedTypes.test(ext) || mime.startsWith("image/")) {
            return cb(null, true);
        }
        cb(new Error("Only image files (JPG, PNG, WebP, GIF, SVG) are allowed!"), false);
    };

    const uploader = multer({
        storage: multer.memoryStorage(),
        limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB input limit before compression
        fileFilter
    });

    const compressImage = async (req, res, next) => {
        if (!req.file || !req.file.buffer) {
            return next();
        }

        try {
            const uploadDir = ensureUploadDir(subfolder);
            const mime = (req.file.mimetype || "").toLowerCase();
            const origExt = path.extname(req.file.originalname).toLowerCase();

            let outputBuffer = req.file.buffer;
            let outputExt = origExt || ".jpg";
            let outputMime = req.file.mimetype;

            if (!SKIP_COMPRESSION_MIMES.has(mime) && origExt !== ".svg" && origExt !== ".gif") {
                const compressedBuffer = await sharp(req.file.buffer, { failOn: "none" })
                    .rotate()
                    .resize({
                        width: maxDimension,
                        height: maxDimension,
                        fit: "inside",
                        withoutEnlargement: true
                    })
                    .webp({ quality })
                    .toBuffer();

                if (compressedBuffer.length < req.file.buffer.length || origExt !== ".webp") {
                    outputBuffer = compressedBuffer;
                    outputExt = ".webp";
                    outputMime = "image/webp";
                }
            }

            const filename = buildSanitizedFilename(req.file.originalname, outputExt);
            const filePath = path.join(uploadDir, filename);

            await fs.promises.writeFile(filePath, outputBuffer);

            req.file.destination = uploadDir;
            req.file.filename = filename;
            req.file.path = filePath;
            req.file.size = outputBuffer.length;
            req.file.mimetype = outputMime;
            delete req.file.buffer;

            return next();
        } catch (err) {
            return next(err);
        }
    };

    return {
        single: (fieldName) => [uploader.single(fieldName), compressImage]
    };
};

/**
 * Configure Multer Disk Storage for specific upload folder (legacy/uncompressed helper)
 */
const createUploader = (subfolder = "general") => {
    const uploadDir = ensureUploadDir(subfolder);

    const storage = multer.diskStorage({
        destination: function (req, file, cb) {
            cb(null, uploadDir);
        },
        filename: function (req, file, cb) {
            cb(null, buildSanitizedFilename(file.originalname));
        }
    });

    const fileFilter = (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|webp|gif|svg/;
        const ext = path.extname(file.originalname).toLowerCase().replace(".", "");
        const mime = file.mimetype.toLowerCase();

        if (allowedTypes.test(ext) || mime.startsWith("image/")) {
            return cb(null, true);
        }
        cb(new Error("Only image files (JPG, PNG, WebP, GIF, SVG) are allowed!"), false);
    };

    return multer({
        storage: storage,
        limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB limit
        fileFilter: fileFilter
    });
};

/**
 * Configure Multer Storage for Video uploads (MP4, WebM, MOV, etc.)
 */
const createVideoUploader = (subfolder = "videos") => {
    const uploadDir = ensureUploadDir(subfolder);

    const storage = multer.diskStorage({
        destination: function (req, file, cb) {
            cb(null, uploadDir);
        },
        filename: function (req, file, cb) {
            cb(null, buildSanitizedFilename(file.originalname));
        }
    });

    const fileFilter = (req, file, cb) => {
        const allowedExtensions = /mp4|webm|mov|mkv|m4v|ogg/;
        const ext = path.extname(file.originalname).toLowerCase().replace(".", "");
        const mime = file.mimetype.toLowerCase();

        if (allowedExtensions.test(ext) || mime.startsWith("video/")) {
            return cb(null, true);
        }
        cb(new Error("Only video files (MP4, WebM, MOV, MKV, M4V) are allowed!"), false);
    };

    return multer({
        storage: storage,
        limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB limit
        fileFilter: fileFilter
    });
};

const uploadArtwork = createImageUploader("artworks", { maxDimension: 1920, quality: 82 });
const uploadInquiry = createImageUploader("inquiries", { maxDimension: 2400, quality: 88 });
const uploadVideo = createVideoUploader("videos");

module.exports = {
    uploadArtwork,
    uploadInquiry,
    uploadVideo,
    createImageUploader,
    createUploader,
    createVideoUploader
};
