import mongoose from 'mongoose';

const imageSchema = new mongoose.Schema({
  url: { type: String, required: true },
  publicId: { type: String, default: '' },
  isPrimary: { type: Boolean, default: false },
});

const colorSchema = new mongoose.Schema({
  name: { type: String, required: true }, // e.g. "Obsidian Black", "Baaj Brown"
  hex: { type: String, default: '#000000' },
  code: { type: String, default: 'BLK' }, // 3-letter code for variant SKU e.g. "BLK", "BRN"
  images: [imageSchema],
});

const variantSchema = new mongoose.Schema({
  color: { type: String, required: true },
  colorHex: { type: String, default: '#000000' },
  size: { type: String, required: true }, // S, M, L, XL, XXL, FREE
  stock: { type: Number, default: 0, min: 0 },
  variantSku: { type: String, required: true },
  price: { type: Number, default: null }, // Optional override
});

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, default: 0, min: 0 },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    collections: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Collection' }],
    tags: [{ type: String, trim: true }],
    flags: {
      isFeatured: { type: Boolean, default: false },
      isNewDrop: { type: Boolean, default: false },
      isLimited: { type: Boolean, default: false },
      isPopular: { type: Boolean, default: false },
    },
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    colors: [colorSchema],
    sizes: [{ type: String }], // ['S', 'M', 'L', 'XL', 'XXL']
    variants: [variantSchema],
    details: [
      {
        title: { type: String, default: 'Fabric & Care' },
        content: { type: String, default: '100% Heavyweight Cotton. 280 GSM. Cold gentle wash inside out.' },
      },
      {
        title: { type: String, default: 'Shipping & Delivery' },
        content: { type: String, default: 'Dispatched within 24-48 hours. Delivered in 3-5 business days across India.' },
      },
      {
        title: { type: String, default: 'Exchange & Returns' },
        content: { type: String, default: '7-day hassle-free exchange & return policy for unused items with tags.' },
      },
    ],
    seo: {
      metaTitle: { type: String, default: '' },
      metaDescription: { type: String, default: '' },
      keywords: [{ type: String }],
    },
    totalStock: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.index({ category: 1 });
productSchema.index({ collections: 1 });
productSchema.index({ status: 1 });
productSchema.index({ price: 1 });
productSchema.index({ 'flags.isFeatured': 1 });

productSchema.pre('save', function (next) {
  if (this.variants && this.variants.length > 0) {
    this.totalStock = this.variants.reduce((acc, curr) => acc + (curr.stock || 0), 0);
  }
  next();
});

export const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
