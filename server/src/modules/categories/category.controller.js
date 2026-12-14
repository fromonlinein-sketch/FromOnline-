import { Category } from './category.model.js';
import { slugify } from '../../utils/slugify.js';
import { ApiError } from '../../utils/ApiError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

// Public: Get all active categories
export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ order: 1, name: 1 });
  res.json({ success: true, data: categories });
});

// Public: Get single category by slug
export const getCategoryBySlug = asyncHandler(async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug, isActive: true });
  if (!category) throw new ApiError(404, 'Category not found');
  res.json({ success: true, data: category });
});

// Admin: Get all categories (including inactive)
export const getAllCategoriesAdmin = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ order: 1, createdAt: -1 });
  res.json({ success: true, data: categories });
});

// Admin: Create category
export const createCategory = asyncHandler(async (req, res) => {
  const { name, code, description, image, order, isActive } = req.body;
  const slug = req.body.slug ? slugify(req.body.slug) : slugify(name);

  const existing = await Category.findOne({ slug });
  if (existing) throw new ApiError(400, 'A category with this slug already exists');

  const category = await Category.create({
    name,
    slug,
    code: (code || name.substring(0, 2)).toUpperCase(),
    description: description || '',
    image: image || { url: '', publicId: '' },
    order: order || 0,
    isActive: isActive !== undefined ? isActive : true,
  });

  res.status(201).json({ success: true, message: 'Category created', data: category });
});

// Admin: Update category
export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');

  if (req.body.name && req.body.name !== category.name && !req.body.slug) {
    category.slug = slugify(req.body.name);
  } else if (req.body.slug) {
    category.slug = slugify(req.body.slug);
  }

  if (req.body.name) category.name = req.body.name;
  if (req.body.code) category.code = req.body.code.toUpperCase();
  if (req.body.description !== undefined) category.description = req.body.description;
  if (req.body.image) category.image = req.body.image;
  if (req.body.order !== undefined) category.order = req.body.order;
  if (req.body.isActive !== undefined) category.isActive = req.body.isActive;

  await category.save();
  res.json({ success: true, message: 'Category updated', data: category });
});

// Admin: Delete category
export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');
  res.json({ success: true, message: 'Category deleted' });
});
