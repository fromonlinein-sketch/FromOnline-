import React from 'react';
import { formatPrice } from '@/utils/formatPrice';
import { Button } from '../ui/Button';
import { ShoppingBag } from 'lucide-react';

export const StickyAddToCart = ({ product, selectedSize, onAddToCart, isOutOfStock }) => {
  return (
    <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-form-border p-3.5 shadow-2xl lg:hidden flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="font-display uppercase tracking-wider text-xs font-bold truncate text-form-black">
          {product.name}
        </p>
        <p className="font-mono text-xs font-semibold text-form-copper">
          {formatPrice(product.price)}
          {selectedSize && <span className="text-form-muted font-normal"> / {selectedSize}</span>}
        </p>
      </div>
      <Button
        variant="primary"
        size="sm"
        disabled={isOutOfStock}
        onClick={onAddToCart}
        className="shrink-0"
      >
        <ShoppingBag className="w-3.5 h-3.5 mr-1.5" />
        {isOutOfStock ? 'Sold Out' : 'Add to Bag'}
      </Button>
    </div>
  );
};
