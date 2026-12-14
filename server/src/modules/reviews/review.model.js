import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, default: '' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, default: '' },
    comment: { type: String, required: true, trim: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
    isApproved: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    verifiedPurchase: { type: Boolean, default: true },
  },
  { timestamps: true }
);

reviewSchema.index({ isApproved: 1, isFeatured: 1 });
reviewSchema.index({ product: 1, isApproved: 1 });

export const Review = mongoose.models.Review || mongoose.model('Review', reviewSchema);
