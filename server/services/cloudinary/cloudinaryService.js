import path from 'path';
import cloudinary, { isConfigured } from '../../config/cloudinary.js';
import logger from '../../utils/logger.js';

/**
 * Upload a local file to Cloudinary.
 * Falls back to local server static paths if Cloudinary is unconfigured.
 * @param {string} localFilePath - Local temporary path.
 * @returns {Promise<object>} Upload output containing fileUrl and publicId.
 */
export const uploadFile = async (localFilePath) => {
  const fileName = path.basename(localFilePath);

  if (isConfigured) {
    try {
      logger.info(`[CloudinaryService] Uploading file to Cloudinary: ${localFilePath}`);
      const result = await cloudinary.uploader.upload(localFilePath, {
        resource_type: 'auto',
        folder: 'femwell_reports'
      });
      return {
        fileUrl: result.secure_url,
        publicId: result.public_id
      };
    } catch (error) {
      logger.error('[CloudinaryService] Cloud upload crashed. Defaulting to local path:', error.message);
    }
  }

  // Local Storage Fallback
  // Since the upload middleware already puts the file in ./uploads/, we simply return the relative static path.
  // Express will be configured to serve './uploads' statically.
  const localUrl = `/uploads/${fileName}`;
  logger.info(`[CloudinaryService] Local static path mapped: ${localUrl}`);

  return {
    fileUrl: localUrl,
    publicId: fileName
  };
};

export default uploadFile;
