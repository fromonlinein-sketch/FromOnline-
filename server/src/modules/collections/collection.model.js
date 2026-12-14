import mongoose from 'mongoose';

const collectionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    subtitle: { type: String, default: '' },
    description: { type: String, default: '' },
    image: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    bannerImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    isFeatured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

collectionSchema.index({ isFeatured: 1 });
collectionSchema.index({ order: 1 });

export const Collection = mongoose.models.Collection || mongoose.model('Collection', collectionSchema);
