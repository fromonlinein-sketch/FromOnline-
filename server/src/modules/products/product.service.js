import { Product } from './product.model.js';
import { Category } from '../categories/category.model.js';
import { getNextSequence } from '../../utils/counter.util.js';
import { ApiError } from '../../utils/ApiError.js';

export const getColorCode = (colorName = '') => {
  const clean = colorName.trim().toUpperCase();
  if (clean.includes('BLACK')) return 'BLK';
  if (clean.includes('WHITE')) return 'WHT';
  if (clean.includes('BROWN')) return 'BRN';
  if (clean.includes('BLUE')) return 'BLU';
  if (clean.includes('GREY') || clean.includes('GRAY')) return 'GRY';
  if (clean.includes('GREEN') || clean.includes('OLIVE')) return 'GRN';
  if (clean.includes('RED') || clean.includes('SAFFRON')) return 'SAF';
  if (clean.includes('BEIGE') || clean.includes('CREAM')) return 'BGE';
  return clean.replace(/[^A-Z]/g, '').slice(0, 3).padEnd(3, 'X') || 'CLR';
};

/**
 * Generate unique product SKU: FORM-<CATEGORYCODE>-<6 digit sequence>
 * e.g. FORM-TS-000124
 */
export const generateUniqueProductSku = async (categoryId, maxRetries = 5) => {
  let catCode = 'PRD';
  if (categoryId) {
    const category = await Category.findById(categoryId);
    if (category?.code) {
      catCode = category.code.toUpperCase();
    }
  }

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const seq = await getNextSequence(`SKU_${catCode}`, 6);
    const sku = `FORM-${catCode}-${seq}`;
    const exists = await Product.findOne({ sku });
    if (!exists) {
      return sku;
    }
  }

  // Fallback random salt if sequential collision persisted
  const randomSuffix = Math.floor(100000 + Math.random() * 900000);
  return `FORM-${catCode}-${randomSuffix}`;
};

/**
 * Build variants matrix from colors and sizes, preserving existing stocks
 */
export const buildVariantsMatrix = (productSku, colors = [], sizes = [], existingVariants = []) => {
  const stockMap = new Map();
  if (Array.isArray(existingVariants)) {
    for (const v of existingVariants) {
      const key = `${v.color.trim().toLowerCase()}__${v.size.trim().toUpperCase()}`;
      stockMap.set(key, v.stock !== undefined ? Number(v.stock) : 10);
    }
  }

  const defaultSizes = sizes.length > 0 ? sizes : ['S', 'M', 'L', 'XL'];
  const variants = [];

  const effectiveColors = colors.length > 0 ? colors : [{ name: 'Default', hex: '#000000', code: 'DEF' }];

  for (const color of effectiveColors) {
    const colorCode = color.code || getColorCode(color.name);
    for (const size of defaultSizes) {
      const sizeStr = size.trim().toUpperCase();
      const key = `${color.name.trim().toLowerCase()}__${sizeStr}`;
      const stock = stockMap.has(key) ? stockMap.get(key) : 10;
      const variantSku = `${productSku}-${colorCode}-${sizeStr}`;

      variants.push({
        color: color.name,
        colorHex: color.hex || '#000000',
        size: sizeStr,
        stock,
        variantSku,
      });
    }
  }

  return variants;
};

/**
 * Atomically validate and decrement inventory for an array of cart items
 */
export const validateAndDecrementStock = async (items) => {
  const decrementedRecords = [];

  try {
    for (const item of items) {
      const { product: productId, variantSku, quantity } = item;
      const qty = Number(quantity) || 1;

      // Find product and atomically check if stock is sufficient
      const product = await Product.findOne({
        _id: productId,
        'variants.variantSku': variantSku,
      });

      if (!product) {
        throw new ApiError(400, `Product or variant ${variantSku} not found`);
      }

      const variant = product.variants.find((v) => v.variantSku === variantSku);
      if (!variant || variant.stock < qty) {
        throw new ApiError(
          400,
          `Insufficient stock for "${product.name}" (${variant?.size || ''} / ${variant?.color || ''}). Only ${variant?.stock || 0} left.`
        );
      }

      // Decrement variant stock atomically
      const updated = await Product.findOneAndUpdate(
        {
          _id: productId,
          variants: {
            $elemMatch: {
              variantSku,
              stock: { $gte: qty },
            },
          },
        },
        {
          $inc: {
            'variants.$.stock': -qty,
            totalStock: -qty,
          },
        },
        { new: true }
      );

      if (!updated) {
        throw new ApiError(400, `Stock conflict for item ${product.name}. Please try again.`);
      }

      decrementedRecords.push({ productId, variantSku, qty });
    }

    return true;
  } catch (error) {
    // Rollback any items that were already decremented in this batch
    for (const rec of decrementedRecords) {
      await Product.updateOne(
        { _id: rec.productId, 'variants.variantSku': rec.variantSku },
        {
          $inc: {
            'variants.$.stock': rec.qty,
            totalStock: rec.qty,
          },
        }
      ).catch((e) => console.error('Stock rollback error:', e));
    }
    throw error;
  }
};

/**
 * Restore inventory on order cancellation
 */
export const restoreStock = async (items) => {
  for (const item of items) {
    const { product: productId, variantSku, quantity } = item;
    const qty = Number(quantity) || 1;
    await Product.updateOne(
      { _id: productId, 'variants.variantSku': variantSku },
      {
        $inc: {
          'variants.$.stock': qty,
          totalStock: qty,
        },
      }
    ).catch((err) => console.error('Restore stock error:', err));
  }
};
