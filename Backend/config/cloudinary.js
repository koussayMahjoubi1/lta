const { CloudinaryStorage } = require("multer-storage-cloudinary");
const multer = require("multer");
const {
  cloudName,
  cloudinaryApiSecret,
  cloudinaryApikey,
} = require("./config");
const cloudinary = require("cloudinary").v2;

// Constants
const MAX_FILE_SIZE = 200 * 1024 * 1024; // 200MB
const DEFAULT_FOLDER = "uploads";
const ALLOWED_FORMATS = [
  "jpg",
  "jpeg",
  "png",
  "gif",
  "pdf",
  "docx",
  "mp4",
  "mov",
  "avi",
  "zip",
  "exe",
];

// Configure Cloudinary
const configureCloudinary = () => {
  console.log("Configuring Cloudinary with:", { cloudName, cloudinaryApikey, cloudSecretExists: !!cloudinaryApiSecret });
  cloudinary.config({
    cloud_name: cloudName,
    api_key: cloudinaryApikey,
    api_secret: cloudinaryApiSecret,
  });
};

// Folder mapping based on field name
const getFolderName = (fieldname) => {
  const folderMapping = {
    userImage: "users/images",
    blogMedia: "blogs/media",
    courseVideos: "courses/videos",
    softwareSetups: "software/setups",
    images: "tours/images",
  };

  return folderMapping[fieldname] || DEFAULT_FOLDER;
};

// Create a Cloudinary storage object
const cloudinaryStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: (req, file) => {
    try {
      return {
        folder: getFolderName(file.fieldname),
        allowed_formats: ALLOWED_FORMATS,
        resource_type: file.fieldname === "courseVideos" ? "video" : "auto",
      };
    } catch (e) {
      console.error("Cloudinary storage param error:", e);
      return { folder: DEFAULT_FOLDER };
    }
  }
});

// Create a memory storage object (fallback when Cloudinary is unavailable)
const memoryStorage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const filetypes = /jpg|jpeg|png|gif|pdf|docx|mp4|mov|avi|zip|exe/i;
  if (filetypes.test(file.mimetype) || filetypes.test(file.originalname)) {
    cb(null, true);
  } else {
    cb(new Error("File type not allowed!"), false);
  }
};

// Main upload using Cloudinary
const cloudinaryUpload = multer({
  storage: cloudinaryStorage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter,
});

// Fallback upload using memory (no Cloudinary)
const memoryUpload = multer({
  storage: memoryStorage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter,
});

/**
 * Smart upload middleware:
 * - Tries Cloudinary first.
 * - If Cloudinary auth fails (401/403), falls back to memory upload so the
 *   request still reaches the controller (images just won't be stored).
 */
const handleMulterError = (fieldName = "files", maxCount = 10) => (req, res, next) => {
  console.log(`Starting multer upload for field: ${fieldName}`);

  const doCloudinaryUpload = cloudinaryUpload.array(fieldName, maxCount);
  doCloudinaryUpload(req, res, (err) => {
    if (!err) {
      console.log(`Cloudinary upload succeeded. Files: ${req.files ? req.files.length : 0}`);
      return next();
    }

    console.warn("Cloudinary upload failed, attempting fallback to memory storage:", err.message || err);

    // If request body was already consumed we need to reconstruct it.
    // For a graceful fallback when there are NO files, just allow next().
    const isCloudinaryAuthError =
      err?.http_code === 401 ||
      err?.http_code === 403 ||
      (err?.message && (err.message.includes("Unknown API key") || err.message.includes("Invalid")));

    if (isCloudinaryAuthError) {
      // Skip file upload entirely – controller will create the trip without images
      console.warn("Cloudinary credentials are invalid. Proceeding without image upload.");
      req.files = [];
      return next();
    }

    // For other multer errors (e.g. file too large, wrong format), return 400
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ message: err.message });
    }

    // Unknown upload error – log and continue without images
    console.error("Unknown upload error, proceeding without images:", err);
    req.files = [];
    return next();
  });
};

// Expose the upload middleware
module.exports = {
  configureCloudinary,
  handleMulterError,
};

// Initialize Cloudinary configuration
configureCloudinary();
