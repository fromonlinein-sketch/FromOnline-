import { Collection } from './collection.model.js';
import { slugify } from '../../utils/slugify.js';
import { ApiError } from '../../utils/ApiError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

// Public: Get all active collections
export const getCollections = asyncHandler(async (req, res) => {
  const { featured } = req.query;
  const filter = { isActive: true };
  if (featured === 'true') filter.isFeatured = true;

  const collections = await Collection.find(filter).sort({ order: 1, createdAt: -1 });
  res.json({ success: true, data: collections });
});

// Public: Get collection by slug
export const getCollectionBySlug = asyncHandler(async (req, res) => {
  const collection = await Collection.findOne({ slug: req.params.slug, isActive: true });
  if (!collection) throw new ApiError(404, 'Collection not found');
  res.json({ success: true, data: collection });
});

// Admin: Get all collections
export const getAllCollectionsAdmin = asyncHandler(async (req, res) => {
  const collections = await Collection.find().sort({ order: 1, createdAt: -1 });
  res.json({ success: true, data: collections });
});

// Admin: Create collection
export const createCollection = asyncHandler(async (req, res) => {
  const { name, subtitle, description, image, bannerImage, isFeatured, order, isActive } = req.body;
  const slug = req.body.slug ? slugify(req.body.slug) : slugify(name);

  const existing = await Collection.findOne({ slug });
  if (existing) throw new ApiError(400, 'A collection with this slug already exists');

  const collection = await Collection.create({
    name,
    slug,
    subtitle: subtitle || '',
    description: description || '',
    image: image || { url: '', publicId: '' },
    bannerImage: bannerImage || { url: '', publicId: '' },
    isFeatured: !!isFeatured,
    order: order || 0,
    isActive: isActive !== undefined ? isActive : true,
  });

  res.status(201).json({ success: true, message: 'Collection created', data: collection });
});

// Admin: Update collection
export const updateCollection = asyncHandler(async (req, res) => {
  const collection = await Collection.findById(req.params.id);
  if (!collection) throw new ApiError(404, 'Collection not found');

  if (req.body.name && req.body.name !== collection.name && !req.body.slug) {
    collection.slug = slugify(req.body.name);
  } else if (req.body.slug) {
    collection.slug = slugify(req.body.slug);
  }

  if (req.body.name) collection.name = req.body.name;
  if (req.body.subtitle !== undefined) collection.subtitle = req.body.subtitle;
  if (req.body.description !== undefined) collection.description = req.body.description;
  if (req.body.image) collection.image = req.body.image;
  if (req.body.bannerImage) collection.bannerImage = req.body.bannerImage;
  if (req.body.isFeatured !== undefined) collection.isFeatured = req.body.isFeatured;
  if (req.body.order !== undefined) collection.order = req.body.order;
  if (req.body.isActive !== undefined) collection.isActive = req.body.isActive;

  await collection.save();
  res.json({ success: true, message: 'Collection updated', data: collection });
});

// Admin: Delete collection
export const deleteCollection = asyncHandler(async (req, res) => {
  const collection = await Collection.findByIdAndDelete(req.params.id);
  if (!collection) throw new ApiError(404, 'Collection not found');
  res.json({ success: true, message: 'Collection deleted' });
});
