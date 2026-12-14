import { uploadToCloudinary, deleteFromCloudinary } from './cloudinary.service.js';
import { ApiError } from '../../utils/ApiError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

const BAD_FILENAME_RE = /^(IMG[_-]?\d+|WhatsApp\s*Image|Screenshot|DSC[_-]?\d+|PXL[_-]?\d+)/i;

export const uploadSingleImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No image file uploaded');

  const publicIdHint = (req.body.publicIdHint || '').trim();
  if (!publicIdHint && BAD_FILENAME_RE.test(req.file.originalname || '')) {
    throw new ApiError(
      400,
      'Please rename camera/WhatsApp image files or enter a product/color name first so a descriptive SEO filename can be generated.'
    );
  }

  const folder = req.body.folder || 'form_ecommerce/products';
  const result = await uploadToCloudinary(req.file.buffer, folder, req.file.originalname, publicIdHint);

  res.status(201).json({
    success: true,
    message: 'Image uploaded successfully',
    data: result,
  });
});

export const uploadMultipleImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new ApiError(400, 'No image files uploaded');
  }

  const folder = req.body.folder || 'form_ecommerce/products';
  const uploadPromises = req.files.map((file) =>
    uploadToCloudinary(file.buffer, folder, file.originalname)
  );

  const results = await Promise.all(uploadPromises);

  res.status(201).json({
    success: true,
    message: `${results.length} images uploaded successfully`,
    data: results,
  });
});

export const removeImage = asyncHandler(async (req, res) => {
  const { publicId } = req.body;
  if (!publicId) throw new ApiError(400, 'publicId is required');

  await deleteFromCloudinary(publicId);
  res.json({ success: true, message: 'Image deleted successfully' });
});
