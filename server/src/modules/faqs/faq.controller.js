import { FAQ } from './faq.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getFaqs = asyncHandler(async (req, res) => {
  const faqs = await FAQ.find({ isActive: true }).sort({ order: 1, createdAt: 1 });
  res.json({ success: true, data: faqs });
});

export const getAllFaqsAdmin = asyncHandler(async (req, res) => {
  const faqs = await FAQ.find().sort({ order: 1, createdAt: -1 });
  res.json({ success: true, data: faqs });
});

export const createFaq = asyncHandler(async (req, res) => {
  const faq = await FAQ.create(req.body);
  res.status(201).json({ success: true, message: 'FAQ created', data: faq });
});

export const updateFaq = asyncHandler(async (req, res) => {
  const faq = await FAQ.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!faq) throw new ApiError(404, 'FAQ not found');
  res.json({ success: true, message: 'FAQ updated', data: faq });
});

export const deleteFaq = asyncHandler(async (req, res) => {
  const faq = await FAQ.findByIdAndDelete(req.params.id);
  if (!faq) throw new ApiError(404, 'FAQ not found');
  res.json({ success: true, message: 'FAQ deleted' });
});
