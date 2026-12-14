import cloudinary from '../../config/cloudinary.js';
import { ENV } from '../../config/env.js';

const toCleanSlug = (str = '') =>
  String(str)
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const uploadToCloudinary = async (fileBuffer, folder = 'form_ecommerce', filename = '', publicIdHint = '') => {
  const cleanId = toCleanSlug(publicIdHint) || toCleanSlug(filename);
  if (ENV.CLOUDINARY_CLOUD_NAME && ENV.CLOUDINARY_API_KEY && ENV.CLOUDINARY_API_SECRET) {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
          public_id: cleanId || undefined,
          unique_filename: !cleanId,
          overwrite: false,
        },
        (error, result) => {
          if (error) return reject(error);
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            width: result.width,
            height: result.height,
            format: result.format,
          });
        }
      );
      uploadStream.end(fileBuffer);
    });
  }

  // Fallback if Cloudinary is not configured in local environment:
  // Convert buffer to Base64 Data URL so images render and save directly!
  const base64Data = fileBuffer.toString('base64');
  const mimeType = 'image/jpeg';
  const dataUri = `data:${mimeType};base64,${base64Data}`;
  return {
    url: dataUri,
    publicId: `local_${Date.now()}_${Math.random().toString(36).substring(7)}`,
    width: 800,
    height: 1000,
    format: 'jpg',
  };
};

export const deleteFromCloudinary = async (publicId) => {
  if (!publicId || publicId.startsWith('local_')) {
    return { result: 'ok' };
  }

  if (ENV.CLOUDINARY_CLOUD_NAME && ENV.CLOUDINARY_API_KEY && ENV.CLOUDINARY_API_SECRET) {
    return cloudinary.uploader.destroy(publicId);
  }

  return { result: 'skipped' };
};
