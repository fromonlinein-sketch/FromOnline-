import { v2 as cloudinary } from 'cloudinary';
import { ENV } from './env.js';

let configuredSignature = '';

export const getConfiguredCloudinary = () => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = ENV;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    return null;
  }

  const sig = `${CLOUDINARY_CLOUD_NAME}:${CLOUDINARY_API_KEY}:${CLOUDINARY_API_SECRET}`;
  if (configuredSignature !== sig) {
    cloudinary.config({
      cloud_name: CLOUDINARY_CLOUD_NAME,
      api_key: CLOUDINARY_API_KEY,
      api_secret: CLOUDINARY_API_SECRET,
    });
    configuredSignature = sig;
  }

  return cloudinary;
};

// Backwards-compatible initialization for Node scripts
getConfiguredCloudinary();

export default cloudinary;
