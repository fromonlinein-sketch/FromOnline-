import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '' },
    tag: { type: String, default: '' }, // e.g. "LIMITED EDITION", "OCT EDIT"
    ctaText: { type: String, default: 'EXPLORE NOW' },
    ctaLink: { type: String, default: '/collection/winter-shift-26' },
    desktopImage: {
      url: { type: String, required: true },
      publicId: { type: String, default: '' },
    },
    mobileImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    placement: {
      type: String,
      enum: ['hero', 'promo', 'lookbook', 'popup'],
      default: 'hero',
    },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

bannerSchema.index({ placement: 1, isActive: 1, order: 1 });

export const Banner = mongoose.models.Banner || mongoose.model('Banner', bannerSchema);
