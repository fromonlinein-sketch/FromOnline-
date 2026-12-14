import { Review } from './review.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

// Public: Get reviews (for homepage or single product)
export const getReviews = asyncHandler(async (req, res) => {
  const { product, featured } = req.query;
  const filter = { isApproved: true };

  if (product) filter.product = product;
  if (featured === 'true') filter.isFeatured = true;

  const reviews = await Review.find(filter)
    .populate('product', 'name slug')
    .sort({ createdAt: -1 })
    .limit(20);

  res.json({ success: true, data: reviews });
});

// Public: Submit a review
export const submitReview = asyncHandler(async (req, res) => {
  const { name, email, rating, title, comment, product } = req.body;
  if (!name || !rating || !comment) {
    throw new ApiError(400, 'Name, rating and review text are required');
  }

  const review = await Review.create({
    name,
    email: email || '',
    rating: Number(rating),
    title: title || '',
    comment,
    product: product || null,
    isApproved: true, // Auto-approve or set to true for storefront feedback
    verifiedPurchase: true,
  });

  res.status(201).json({ success: true, message: 'Thank you! Your review has been submitted.', data: review });
});

// Admin: Get all reviews
export const getAllReviewsAdmin = asyncHandler(async (req, res) => {
  const reviews = await Review.find()
    .populate('product', 'name slug')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: reviews });
});

// Admin: Toggle approval or featured status
export const toggleReviewStatus = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');

  if (req.body.isApproved !== undefined) review.isApproved = req.body.isApproved;
  if (req.body.isFeatured !== undefined) review.isFeatured = req.body.isFeatured;

  await review.save();
  res.json({ success: true, message: 'Review updated', data: review });
});

// Admin: Delete review
export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');
  res.json({ success: true, message: 'Review deleted' });
});
