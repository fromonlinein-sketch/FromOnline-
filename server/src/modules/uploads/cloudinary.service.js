import crypto from 'crypto';
import { getConfiguredCloudinary } from '../../config/cloudinary.js';
import { ENV, isWorkersRuntime } from '../../config/env.js';

const toCleanSlug = (str = '') =>
  String(str)
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const signCloudinaryParams = (params, apiSecret) => {
  const toSign = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== null && params[k] !== '')
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&');

  return crypto.createHash('sha1').update(`${toSign}${apiSecret}`).digest('hex');
};

const uploadViaFetch = async (fileBuffer, { folder, publicId, uniqueFilename }) => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = ENV;
  const timestamp = Math.floor(Date.now() / 1000);

  const signParams = {
    folder,
    overwrite: 'false',
    timestamp,
    unique_filename: String(uniqueFilename),
    ...(publicId ? { public_id: publicId } : {}),
  };

  const signature = signCloudinaryParams(signParams, CLOUDINARY_API_SECRET);

  const formData = new FormData();
  formData.append('file', new Blob([fileBuffer]), publicId || 'upload.jpg');
  formData.append('api_key', CLOUDINARY_API_KEY);
  formData.append('timestamp', String(timestamp));
  formData.append('signature', signature);
  formData.append('folder', folder);
  formData.append('overwrite', 'false');
  formData.append('unique_filename', String(uniqueFilename));
  if (publicId) {
    formData.append('public_id', publicId);
  }

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {
    method: 'POST',
    body: formData,
  });

  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(data?.error?.message || `Cloudinary upload failed (${res.status})`);
  }

  return {
    url: data.secure_url,
    publicId: data.public_id,
    width: data.width,
    height: data.height,
    format: data.format,
  };
};

const destroyViaFetch = async (publicId) => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = ENV;
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = signCloudinaryParams({ public_id: publicId, timestamp }, CLOUDINARY_API_SECRET);

  const formData = new FormData();
  formData.append('public_id', publicId);
  formData.append('api_key', CLOUDINARY_API_KEY);
  formData.append('timestamp', String(timestamp));
  formData.append('signature', signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/destroy`, {
    method: 'POST',
    body: formData,
  });

  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(data?.error?.message || `Cloudinary delete failed (${res.status})`);
  }
  return data;
};

export const uploadToCloudinary = async (fileBuffer, folder = 'form_ecommerce', filename = '', publicIdHint = '') => {
  const cleanId = toCleanSlug(publicIdHint) || toCleanSlug(filename);
  const configured = getConfiguredCloudinary();

  if (configured) {
    // Use Web Fetch REST API in Cloudflare Workers (avoids Node stream/http.request caveats)
    if (isWorkersRuntime()) {
      return uploadViaFetch(fileBuffer, {
        folder,
        publicId: cleanId || undefined,
        uniqueFilename: !cleanId,
      });
    }

    return new Promise((resolve, reject) => {
      const uploadStream = configured.uploader.upload_stream(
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
  const base64Data = Buffer.from(fileBuffer).toString('base64');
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

  const configured = getConfiguredCloudinary();
  if (configured) {
    if (isWorkersRuntime()) {
      return destroyViaFetch(publicId);
    }
    return configured.uploader.destroy(publicId);
  }

  return { result: 'skipped' };
};
