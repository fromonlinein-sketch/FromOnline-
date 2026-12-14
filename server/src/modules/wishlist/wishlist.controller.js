import { Wishlist } from './wishlist.model.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getWishlist = asyncHandler(async (req, res) => {
  let wishlist = await Wishlist.findOne({ user: req.user._id }).populate({
    path: 'products',
    populate: { path: 'category', select: 'name slug' },
  });

  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user._id, products: [] });
  }

  res.json({ success: true, data: wishlist.products });
});

export const toggleWishlistItem = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  let wishlist = await Wishlist.findOne({ user: req.user._id });

  if (!wishlist) {
    wishlist = new Wishlist({ user: req.user._id, products: [] });
  }

  const index = wishlist.products.findIndex((p) => p.toString() === productId);
  let isAdded = false;

  if (index > -1) {
    wishlist.products.splice(index, 1);
  } else {
    wishlist.products.push(productId);
    isAdded = true;
  }

  await wishlist.save();
  const populated = await Wishlist.findById(wishlist._id).populate({
    path: 'products',
    populate: { path: 'category', select: 'name slug' },
  });

  res.json({
    success: true,
    message: isAdded ? 'Added to wishlist' : 'Removed from wishlist',
    isWishlisted: isAdded,
    data: populated.products,
  });
});
