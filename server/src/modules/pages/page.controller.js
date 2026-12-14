import { Page } from './page.model.js';
import { slugify } from '../../utils/slugify.js';
import { ApiError } from '../../utils/ApiError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getPages = asyncHandler(async (req, res) => {
  const pages = await Page.find({ isPublished: true }).select('title slug order').sort({ order: 1 });
  res.json({ success: true, data: pages });
});

export const getPageBySlug = asyncHandler(async (req, res) => {
  const page = await Page.findOne({ slug: req.params.slug, isPublished: true });
  if (!page) throw new ApiError(404, 'Page not found');
  res.json({ success: true, data: page });
});

export const getAllPagesAdmin = asyncHandler(async (req, res) => {
  const pages = await Page.find().sort({ order: 1, createdAt: -1 });
  res.json({ success: true, data: pages });
});

export const createPage = asyncHandler(async (req, res) => {
  const { title, content, isPublished, order } = req.body;
  const slug = req.body.slug ? slugify(req.body.slug) : slugify(title);

  const existing = await Page.findOne({ slug });
  if (existing) throw new ApiError(400, 'Page with this slug already exists');

  const page = await Page.create({
    title,
    slug,
    content: content || '',
    isPublished: isPublished !== undefined ? isPublished : true,
    order: order || 0,
  });

  res.status(201).json({ success: true, message: 'Page created', data: page });
});

export const updatePage = asyncHandler(async (req, res) => {
  const page = await Page.findById(req.params.id);
  if (!page) throw new ApiError(404, 'Page not found');

  if (req.body.title && !req.body.slug) {
    page.slug = slugify(req.body.title);
  } else if (req.body.slug) {
    page.slug = slugify(req.body.slug);
  }

  if (req.body.title) page.title = req.body.title;
  if (req.body.content !== undefined) page.content = req.body.content;
  if (req.body.isPublished !== undefined) page.isPublished = req.body.isPublished;
  if (req.body.order !== undefined) page.order = req.body.order;

  await page.save();
  res.json({ success: true, message: 'Page updated', data: page });
});

export const deletePage = asyncHandler(async (req, res) => {
  const page = await Page.findByIdAndDelete(req.params.id);
  if (!page) throw new ApiError(404, 'Page not found');
  res.json({ success: true, message: 'Page deleted' });
});
