import React from 'react';
import { Plus, Minus, Trash2 } from 'lucide-react';
import { useCartStore } from '@/store/cart.store';
import { formatPrice } from '@/utils/formatPrice';

export const CartItem = ({ item }) => {
  const { updateQuantity, removeItem } = useCartStore();

  return (
    <div className="flex gap-4 py-4">
      {/* Product Image */}
      <div className="w-20 h-24 bg-form-bone border border-form-border shrink-0 overflow-hidden">
        <img
          src={item.image || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80'}
          alt={item.name}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Details */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-display uppercase tracking-wider text-xs font-bold text-form-black line-clamp-1">
              {item.name}
            </h4>
            <button
              onClick={() => removeItem(item.variantSku)}
              className="text-form-muted hover:text-rose-600 transition-colors p-0.5"
              aria-label="Remove item"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="font-mono text-[10px] uppercase text-form-muted mt-0.5">
            Size: <span className="font-semibold text-form-black">{item.size}</span> • Color:{' '}
            <span className="font-semibold text-form-black">{item.color}</span>
          </p>
          <p className="font-mono text-[10px] text-form-muted mt-0.5">{item.variantSku}</p>
        </div>

        {/* Quantity Controls & Price */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center border border-form-border bg-white">
            <button
              onClick={() => updateQuantity(item.variantSku, item.quantity - 1)}
              className="p-1.5 text-form-black hover:bg-form-sand/30 transition-colors"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="px-3 font-mono text-xs font-semibold">{item.quantity}</span>
            <button
              onClick={() => updateQuantity(item.variantSku, item.quantity + 1)}
              className="p-1.5 text-form-black hover:bg-form-sand/30 transition-colors"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          <span className="font-mono text-xs font-bold text-form-black">
            {formatPrice(item.price * item.quantity)}
          </span>
        </div>
      </div>
    </div>
  );
};
