import { Cart } from './cart.model.js';
import { Product } from '../products/product.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

const getCartIdentifier = (req) => {
  if (req.user) return { user: req.user._id };
  const sessionId = req.headers['x-session-id'] || req.cookies?.form_session_id || 'guest_session';
  return { sessionId };
};

export const getCart = asyncHandler(async (req, res) => {
  const identifier = getCartIdentifier(req);
  let cart = await Cart.findOne(identifier).populate('items.product', 'name slug price totalStock');
  if (!cart) {
    cart = await Cart.create({ ...identifier, items: [] });
  }
  res.json({ success: true, data: cart });
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, variantSku, color, size, quantity = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, 'Product not found');

  const variant = product.variants.find((v) => v.variantSku === variantSku);
  if (!variant) throw new ApiError(404, 'Selected variant not found');

  if (variant.stock < quantity) {
    throw new ApiError(400, `Only ${variant.stock} units available in stock`);
  }

  // Find image for selected color
  const colorObj = product.colors.find((c) => c.name.toLowerCase() === color.toLowerCase());
  const image = colorObj?.images?.[0]?.url || product.colors?.[0]?.images?.[0]?.url || '';

  const identifier = getCartIdentifier(req);
  let cart = await Cart.findOne(identifier);
  if (!cart) {
    cart = new Cart({ ...identifier, items: [] });
  }

  const existingItemIndex = cart.items.findIndex((item) => item.variantSku === variantSku);
  if (existingItemIndex > -1) {
    const newQty = cart.items[existingItemIndex].quantity + Number(quantity);
    if (newQty > variant.stock) {
      throw new ApiError(400, `Cannot add more. Only ${variant.stock} units available in stock.`);
    }
    cart.items[existingItemIndex].quantity = newQty;
  } else {
    cart.items.push({
      product: product._id,
      variantSku,
      name: product.name,
      image,
      color,
      size,
      price: product.price,
      quantity: Number(quantity),
    });
  }

  await cart.save();
  const populated = await Cart.findById(cart._id).populate('items.product', 'name slug price totalStock');
  res.json({ success: true, message: 'Item added to cart', data: populated });
});

export const updateCartItemQuantity = asyncHandler(async (req, res) => {
  const { variantSku } = req.params;
  const { quantity } = req.body;
  const qty = Number(quantity);

  const identifier = getCartIdentifier(req);
  const cart = await Cart.findOne(identifier);
  if (!cart) throw new ApiError(404, 'Cart not found');

  const itemIndex = cart.items.findIndex((item) => item.variantSku === variantSku);
  if (itemIndex === -1) throw new ApiError(404, 'Item not found in cart');

  if (qty <= 0) {
    cart.items.splice(itemIndex, 1);
  } else {
    // Validate stock
    const product = await Product.findById(cart.items[itemIndex].product);
    const variant = product?.variants.find((v) => v.variantSku === variantSku);
    if (variant && variant.stock < qty) {
      throw new ApiError(400, `Only ${variant.stock} units available in stock`);
    }
    cart.items[itemIndex].quantity = qty;
  }

  await cart.save();
  const populated = await Cart.findById(cart._id).populate('items.product', 'name slug price totalStock');
  res.json({ success: true, message: 'Cart updated', data: populated });
});

export const removeFromCart = asyncHandler(async (req, res) => {
  const { variantSku } = req.params;
  const identifier = getCartIdentifier(req);
  const cart = await Cart.findOne(identifier);
  if (!cart) throw new ApiError(404, 'Cart not found');

  cart.items = cart.items.filter((item) => item.variantSku !== variantSku);
  await cart.save();

  const populated = await Cart.findById(cart._id).populate('items.product', 'name slug price totalStock');
  res.json({ success: true, message: 'Item removed from cart', data: populated });
});

export const clearCart = asyncHandler(async (req, res) => {
  const identifier = getCartIdentifier(req);
  await Cart.findOneAndUpdate(identifier, { items: [] }, { upsert: true });
  res.json({ success: true, message: 'Cart cleared', data: { items: [] } });
});

// Merges guest cart with user cart on login
export const syncCart = asyncHandler(async (req, res) => {
  if (!req.user) throw new ApiError(401, 'Authentication required');
  const { sessionId } = req.body;

  if (sessionId) {
    const guestCart = await Cart.findOne({ sessionId });
    if (guestCart && guestCart.items.length > 0) {
      let userCart = await Cart.findOne({ user: req.user._id });
      if (!userCart) {
        userCart = new Cart({ user: req.user._id, items: [] });
      }

      for (const gItem of guestCart.items) {
        const existingIdx = userCart.items.findIndex((u) => u.variantSku === gItem.variantSku);
        if (existingIdx > -1) {
          userCart.items[existingIdx].quantity += gItem.quantity;
        } else {
          userCart.items.push(gItem);
        }
      }

      await userCart.save();
      await Cart.deleteOne({ _id: guestCart._id });
      const populated = await Cart.findById(userCart._id).populate('items.product', 'name slug price totalStock');
      return res.json({ success: true, data: populated });
    }
  }

  let cart = await Cart.findOne({ user: req.user._id }).populate('items.product', 'name slug price totalStock');
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }
  res.json({ success: true, data: cart });
});
