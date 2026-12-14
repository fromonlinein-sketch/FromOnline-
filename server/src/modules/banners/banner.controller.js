import { Banner } from './banner.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

// Public: Get active banners
export const getBanners = asyncHandler(async (req, res) => {
  const { placement } = req.query;
  const filter = { isActive: true };
  if (placement) filter.placement = placement;

  const banners = await Banner.find(filter).sort({ order: 1, createdAt: -1 });
  res.json({ success: true, data: banners });
});

// Admin: Get all banners
export const getAllBannersAdmin = asyncHandler(async (req, res) => {
  const banners = await Banner.find().sort({ placement: 1, order: 1, createdAt: -1 });
  res.json({ success: true, data: banners });
});

// Admin: Create banner
export const createBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.create(req.body);
  res.status(201).json({ success: true, message: 'Banner created', data: banner });
});

// Admin: Update banner
export const updateBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!banner) throw new ApiError(404, 'Banner not found');
  res.json({ success: true, message: 'Banner updated', data: banner });
});

// Admin: Delete banner
export const deleteBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findByIdAndDelete(req.params.id);
  if (!banner) throw new ApiError(404, 'Banner not found');
  res.json({ success: true, message: 'Banner deleted' });
});
