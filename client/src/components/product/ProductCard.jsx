import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowUpRight, Zap } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { PriceTag } from './PriceTag';
import { ColorSwatches } from './ColorSwatches';
import { useCartStore } from '@/store/cart.store';
import { useUIStore } from '@/store/ui.store';
import { optimizeCloudinaryUrl, getCloudinarySrcSet } from '@/utils/imageUrl';

export const ProductCard = ({ product, initialColorIndex = 0 }) => {
  const navigate = useNavigate();
  const [selectedColorIndex, setSelectedColorIndex] = useState(initialColorIndex);

  useEffect(() => {
    setSelectedColorIndex(initialColorIndex);
  }, [initialColorIndex]);
  const [isHovered, setIsHovered] = useState(false);
  const { cart, addItem, closeCartDrawer } = useCartStore();
  const { addToast } = useUIStore();

  const colors = product.colors || [];
  const currentColor = colors[selectedColorIndex] || colors[0];
  const images = currentColor?.images || product.images || [];
  const productHref =
    colors.length > 1 && currentColor?.name
      ? `/product/${product.slug}?color=${encodeURIComponent(currentColor.name)}`
      : `/product/${product.slug}`;

  const primaryImage = images[0]?.url || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80';
  const secondaryImage = images[1]?.url || primaryImage;

  const isSoldOut = product.totalStock <= 0;

  const pickTargetVariant = () => {
    const existingCartItem = cart?.items?.find(
      (item) =>
        String(item.product?._id || item.product) === String(product._id) &&
        (!currentColor?.name || item.color?.toLowerCase() === currentColor.name.toLowerCase())
    );
    if (existingCartItem) {
      const matched = product.variants?.find(
        (v) => v.variantSku === existingCartItem.variantSku && v.stock > 0
      );
      if (matched) return matched;
    }
    return (
      product.variants?.find((v) => v.color === currentColor?.name && v.stock > 0) ||
      product.variants?.[0]
    );
  };

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    const availableVariant = pickTargetVariant();

    if (!availableVariant || availableVariant.stock <= 0) {
      addToast({ type: 'error', message: 'Item is sold out in this color' });
      return;
    }

    const res = await addItem({
      productId: product._id,
      variantSku: availableVariant.variantSku,
      color: currentColor?.name || 'Default',
      size: availableVariant.size || 'M',
      quantity: 1,
    });

    if (res.success) {
      addToast({ type: 'success', message: `Added ${product.name} to cart` });
    } else {
      addToast({ type: 'error', message: res.error });
    }
  };

  const handleBuyNow = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    const availableVariant = pickTargetVariant();

    if (!availableVariant || availableVariant.stock <= 0) {
      addToast({ type: 'error', message: 'Item is sold out in this color' });
      return;
    }

    const res = await addItem({
      productId: product._id,
      variantSku: availableVariant.variantSku,
      color: currentColor?.name || 'Default',
      size: availableVariant.size || 'M',
      quantity: 1,
      openDrawer: false,
    });

    if (res.success) {
      closeCartDrawer();
      navigate('/checkout');
    } else {
      addToast({ type: 'error', message: res.error });
    }
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`group relative flex flex-col bg-white border border-form-border/60 overflow-hidden transition-all duration-500 hover:border-form-copper/40 hover:shadow-2xl hover:-translate-y-1 ${
        isSoldOut ? 'opacity-60' : ''
      }`}
    >
      {/* Product Image Stage */}
      <Link to={productHref} className="relative block aspect-[3/4] overflow-hidden bg-form-bone">
        {/* Badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 items-start">
          {isSoldOut ? (
            <Badge variant="dark">Sold Out</Badge>
          ) : product.flags?.isNewDrop ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono uppercase tracking-widest bg-form-saffron text-form-black font-bold shadow-sm animate-pulse">
              New Drop
            </span>
          ) : product.flags?.isLimited ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono uppercase tracking-widest bg-form-copper text-white font-bold shadow-sm">
              Limited Pcs
            </span>
          ) : product.flags?.isPopular ? (
            <Badge variant="default">Popular</Badge>
          ) : null}
        </div>

        {/* View Details Hint */}
        <div className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/70 backdrop-blur-md text-form-black opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-1 group-hover:translate-y-0 shadow-sm">
          <ArrowUpRight className="w-3.5 h-3.5 text-form-copper" />
        </div>

        {/* Primary / Secondary Hover Image with smooth zoom */}
        <div className="h-full w-full overflow-hidden">
          <img
            src={optimizeCloudinaryUrl(isHovered && secondaryImage ? secondaryImage : primaryImage, 600)}
            srcSet={getCloudinarySrcSet(isHovered && secondaryImage ? secondaryImage : primaryImage, [320, 600, 900])}
            sizes="(min-width: 1024px) 23vw, 45vw"
            width="600"
            height="800"
            alt={images[0]?.altText || (currentColor?.name ? `${product.name} in ${currentColor.name}` : product.name)}
            className={`h-full w-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-110 ${
              isSoldOut ? 'opacity-75 grayscale-[35%]' : ''
            }`}
            loading="lazy"
          />
        </div>

        {/* Quick Add & Direct Buy Bar on Hover */}
        {!isSoldOut && (
          <div className="absolute inset-x-3 bottom-3 z-10 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 grid grid-cols-2 gap-1.5">
            <button
              onClick={handleQuickAdd}
              className="w-full py-2.5 bg-form-black/95 text-white backdrop-blur-md text-[10px] font-display uppercase tracking-wider font-bold flex items-center justify-center gap-1.5 hover:bg-form-black transition-all duration-200 shadow-lg active:scale-95"
            >
              <ShoppingBag className="w-3.5 h-3.5" /> Add
            </button>
            <button
              onClick={handleBuyNow}
              className="w-full py-2.5 bg-form-copper text-white backdrop-blur-md text-[10px] font-display uppercase tracking-wider font-bold flex items-center justify-center gap-1.5 hover:bg-form-black transition-all duration-200 shadow-lg active:scale-95"
            >
              <Zap className="w-3.5 h-3.5" /> Buy Now
            </button>
          </div>
        )}
      </Link>

      {/* Product Details Info */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3 bg-gradient-to-b from-white to-form-bone/30">
        <div>
          {/* Category & Color Swatches row */}
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-form-muted truncate">
              {colors.length > 1 && currentColor?.name
                ? `${product.category?.name || 'Streetwear'} · ${currentColor.name}`
                : product.category?.name || 'Streetwear'}
            </span>
            {colors.length > 1 && (
              <ColorSwatches
                colors={colors}
                selectedIndex={selectedColorIndex}
                onSelect={(idx) => setSelectedColorIndex(idx)}
                size="sm"
              />
            )}
          </div>

          {/* Product Title */}
          <Link to={productHref} className="block">
            <h3 className="font-display font-bold text-xs sm:text-sm uppercase tracking-wider text-form-black hover:text-form-copper transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>
        </div>

        {/* Price & SKU */}
        <div className="flex items-baseline justify-between pt-1 border-t border-form-border/40">
          <PriceTag price={product.price} compareAtPrice={product.compareAtPrice} />
          <span className="font-mono text-[9px] text-form-muted tracking-tight">
            {product.sku}
          </span>
        </div>

        {/* Mobile Direct Buy Now Button */}
        {!isSoldOut && (
          <button
            onClick={handleBuyNow}
            className="md:hidden w-full py-2 bg-form-black text-white text-[10px] font-display uppercase tracking-widest font-bold flex items-center justify-center gap-1.5 hover:bg-form-copper transition-colors"
          >
            <Zap className="w-3 h-3" /> Buy Now
          </button>
        )}
      </div>
    </div>
  );
};
