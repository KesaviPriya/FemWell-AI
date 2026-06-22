import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { errorResponse } from '../utils/apiResponse.js';
import { ERROR_CODES } from '../utils/errorCodes.js';

// Ensure upload directory exists
const uploadDir = './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF and standard images (JPG, JPEG, PNG) are allowed.'), false);
  }
};

const multerInstance = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter
});

/**
 * Middleware wrapper for single file upload that handles Multer errors.
 * @param {string} fieldName - Form field name for file.
 * @returns {Function} Express middleware.
 */
export const uploadSingle = (fieldName) => {
  const uploadHandler = multerInstance.single(fieldName);
  return (req, res, next) => {
    uploadHandler(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json(
              errorResponse(
                'File is too large. Maximum size allowed is 10MB.',
                ERROR_CODES.FILE_TOO_LARGE
              )
            );
          }
          return res.status(400).json(
            errorResponse(err.message, ERROR_CODES.FILE_TYPE_INVALID)
          );
        }
        return res.status(400).json(
          errorResponse(err.message, ERROR_CODES.FILE_TYPE_INVALID)
        );
      }
      next();
    });
  };
};

export default uploadSingle;
