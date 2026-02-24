const multer = require("multer");

const multerOptions = () => {
  const multerStorage = multer.memoryStorage();

  const multerFilter = function (req, file, cb) {
    if (file.mimetype.startsWith("image")) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only images are allowed."), false);
    }
  };

  const upload = multer({ storage: multerStorage, fileFilter: multerFilter });

  return upload;
};

// Utility to handle Multer errors (for better error handling)
exports.handleMulterError = (fieldName, maxFiles = 1) => {
  return (req, res, next) => {
    const upload = multerOptions().array(fieldName, maxFiles);
    upload(req, res, (err) => {
      if (err) {
        console.log("Multer error:", err); // Log the error for debugging
        return res.status(400).json({
          error: err.message || "File upload error",
        });
      }
      next();
    });
  };
};


exports.uploadSingleImage = (fieldName) => multerOptions().single(fieldName);

exports.uploadMixOfImages = (arrayOfFields) =>
  multerOptions().fields(arrayOfFields);
