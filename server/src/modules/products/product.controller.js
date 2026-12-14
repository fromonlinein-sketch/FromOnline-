import { Product } from './product.model.js';
import { Category } from '../categories/category.model.js';
import { Collection } from '../collections/collection.model.js';
import { slugify } from '../../utils/slugify.js';
import { ApiError } from '../../utils/ApiError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import {
  generateUniqueProductSku,
  buildVariantsMatrix,
  getColorCode,
} from './product.service.js';

// Public: Get products with rich filtering, search, and sorting
export const getProducts = asyncHandler(async (req, res) => {
  const {
    category,
    collection,
    tag,
    search,
    minPrice,
    maxPrice,
    size,
    color,
    inStock,
    featured,
    newDrop,
    sort = 'newest',
    page = 1,
    limit = 12,
  } = req.query;

  const query = { status: 'published' };

  if (category) {
    // If slug or ID
    const catDoc = await Category.findOne({ $or: [{ slug: category }, { _id: category.match(/^[0-9a-fA-F]{24}$/) ? category : null }] });
    if (catDoc) {
      query.category = catDoc._id;
    }
  }

  if (collection) {
    const colDoc = await Collection.findOne({ $or: [{ slug: collection }, { _id: collection.match(/^[0-9a-fA-F]{24}$/) ? collection : null }] });
    if (colDoc) {
      query.collections = colDoc._id;
    }
  }

  if (tag) {
    query.tags = tag;
  }

  if (featured === 'true') {
    query['flags.isFeatured'] = true;
  }

  if (newDrop === 'true') {
    query['flags.isNewDrop'] = true;
  }

  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }

  if (inStock === 'true') {
    query.totalStock = { $gt: 0 };
  }

  if (size) {
    const sizes = Array.isArray(size) ? size : size.split(',');
    query['variants.size'] = { $in: sizes.map((s) => s.trim().toUpperCase()) };
  }

  if (color) {
    const colors = Array.isArray(color) ? color : color.split(',');
    query['colors.name'] = { $in: colors.map((c) => new RegExp(`^${c.trim()}$`, 'i')) };
  }

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags: { $regex: search, $options: 'i' } },
    ];
  }

  // Sorting
  let sortOption = { createdAt: -1 };
  if (sort === 'price-asc') sortOption = { price: 1 };
  else if (sort === 'price-desc') sortOption = { price: -1 };
  else if (sort === 'popular') sortOption = { 'flags.isPopular': -1, createdAt: -1 };
  else if (sort === 'featured') sortOption = { 'flags.isFeatured': -1, createdAt: -1 };

  const skip = (Number(page) - 1) * Number(limit);
  const [rawProducts, total] = await Promise.all([
    Product.find(query)
      .populate('category', 'name slug code')
      .populate('collections', 'name slug')
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    Product.countDocuments(query),
  ]);

  // Keep only first 2 images per color on listing grids to dramatically reduce payload size
  const products = rawProducts.map((p) => ({
    ...p,
    colors: (p.colors || []).map((c) => ({
      ...c,
      images: (c.images || []).slice(0, 2),
    })),
  }));

  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  res.json({
    success: true,
    data: products,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit)),
    },
  });
});

// Public: Get single product by slug
export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, status: 'published' })
    .populate('category', 'name slug code')
    .populate('collections', 'name slug');

  if (!product) throw new ApiError(404, 'Product not found');

  // Fetch related products (same category or collection)
  const rawRelated = await Product.find({
    _id: { $ne: product._id },
    status: 'published',
    $or: [{ category: product.category?._id }, { collections: { $in: product.collections } }],
  })
    .limit(4)
    .populate('category', 'name slug')
    .lean();

  const related = rawRelated.map((p) => ({
    ...p,
    colors: (p.colors || []).map((c) => ({
      ...c,
      images: (c.images || []).slice(0, 2),
    })),
  }));

  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  res.json({ success: true, data: { product, related } });
});

// Admin: Get all products
export const getAllProductsAdmin = asyncHandler(async (req, res) => {
  const { search, category, status, page = 1, limit = 20 } = req.query;
  const query = {};

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
    ];
  }

  if (category) query.category = category;
  if (status) query.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [products, total] = await Promise.all([
    Product.find(query)
      .populate('category', 'name slug code')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Product.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: products,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit)),
    },
  });
});

// Admin: Create product (Auto-generates unique SKU)
export const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    price,
    compareAtPrice,
    category,
    collections = [],
    tags = [],
    flags = {},
    status = 'published',
    colors = [],
    sizes = ['S', 'M', 'L', 'XL'],
    variants = [],
    details,
    seo,
  } = req.body;

  let slug = req.body.slug ? slugify(req.body.slug) : slugify(name);
  const existingSlug = await Product.findOne({ slug });
  if (existingSlug) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }

  // AUTO SKU GENERATION: FORM-<CAT>-<6 DIGITS>
  const sku = await generateUniqueProductSku(category);

  // Build colors with color codes
  const formattedColors = colors.map((c) => ({
    ...c,
    code: c.code || getColorCode(c.name),
  }));

  // Build matrix of variants
  const generatedVariants = buildVariantsMatrix(sku, formattedColors, sizes, variants);

  const product = await Product.create({
    name,
    slug,
    sku,
    description: description || '',
    price: Number(price),
    compareAtPrice: Number(compareAtPrice) || 0,
    category,
    collections,
    tags,
    flags,
    status,
    colors: formattedColors,
    sizes,
    variants: generatedVariants,
    details: details || undefined,
    seo: seo || { metaTitle: name, metaDescription: description?.slice(0, 160) || '' },
  });

  const populated = await Product.findById(product._id).populate('category', 'name slug code');
  res.status(201).json({ success: true, message: 'Product created successfully', data: populated });
});

// Admin: Update product (SKU is read-only)
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  const {
    name,
    description,
    price,
    compareAtPrice,
    category,
    collections,
    tags,
    flags,
    status,
    colors,
    sizes,
    variants,
    details,
    seo,
  } = req.body;

  if (name && name !== product.name && !req.body.slug) {
    product.slug = slugify(name);
  } else if (req.body.slug) {
    product.slug = slugify(req.body.slug);
  }

  if (name) product.name = name;
  if (description !== undefined) product.description = description;
  if (price !== undefined) product.price = Number(price);
  if (compareAtPrice !== undefined) product.compareAtPrice = Number(compareAtPrice);
  if (category) product.category = category;
  if (collections) product.collections = collections;
  if (tags) product.tags = tags;
  if (flags) product.flags = flags;
  if (status) product.status = status;
  if (details) product.details = details;
  if (seo) product.seo = seo;

  // Handle color & size changes
  if (colors || sizes || variants) {
    const nextColors = (colors || product.colors).map((c) => ({
      ...c,
      code: c.code || getColorCode(c.name),
    }));
    const nextSizes = sizes || product.sizes;
    product.colors = nextColors;
    product.sizes = nextSizes;

    // Refresh variants matrix while preserving existing stock entries
    product.variants = buildVariantsMatrix(
      product.sku,
      nextColors,
      nextSizes,
      variants || product.variants
    );
  }

  await product.save();
  const populated = await Product.findById(product._id).populate('category', 'name slug code');
  res.json({ success: true, message: 'Product updated successfully', data: populated });
});

// Admin: Delete product
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ success: true, message: 'Product deleted successfully' });
});

// Admin: Duplicate product
export const duplicateProduct = asyncHandler(async (req, res) => {
  const original = await Product.findById(req.params.id);
  if (!original) throw new ApiError(404, 'Product to duplicate not found');

  const newSku = await generateUniqueProductSku(original.category);
  const newName = `${original.name} (Copy)`;
  const newSlug = `${original.slug}-copy-${Date.now().toString().slice(-4)}`;

  const newVariants = original.variants.map((v) => ({
    color: v.color,
    colorHex: v.colorHex,
    size: v.size,
    stock: v.stock,
    variantSku: v.variantSku.replace(original.sku, newSku),
  }));

  const copy = await Product.create({
    name: newName,
    slug: newSlug,
    sku: newSku,
    description: original.description,
    price: original.price,
    compareAtPrice: original.compareAtPrice,
    category: original.category,
    collections: original.collections,
    tags: original.tags,
    flags: original.flags,
    status: 'draft',
    colors: original.colors,
    sizes: original.sizes,
    variants: newVariants,
    details: original.details,
    seo: original.seo,
  });

  res.status(201).json({ success: true, message: 'Product duplicated as draft', data: copy });
});
