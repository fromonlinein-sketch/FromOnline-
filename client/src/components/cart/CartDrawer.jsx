import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useCartStore } from '@/store/cart.store';
import { Drawer } from '../ui/Drawer';
import { CartItem } from './CartItem';
import { OrderSummary } from './OrderSummary';
import { CouponInput } from './CouponInput';
import { PincodeChecker } from '../shipping/PincodeChecker';
import { Button } from '../ui/Button';
import { formatPrice } from '@/utils/formatPrice';

export const CartDrawer = () => {
  const { isCartDrawerOpen, closeCartDrawer, cart, getSubtotal } = useCartStore();
  const items = cart?.items || [];
  const subtotal = getSubtotal();

  return (
    <Drawer
      isOpen={isCartDrawerOpen}
      onClose={closeCartDrawer}
      title={`YOUR BAG (${items.reduce((s, i) => s + i.quantity, 0)})`}
      position="right"
      width="max-w-md"
    >
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center h-full py-16">
          <div className="w-16 h-16 rounded-full bg-form-bone flex items-center justify-center text-form-muted mb-4">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h3 className="font-display uppercase tracking-widest text-sm font-bold text-form-black mb-1">
            Your shopping bag is empty
          </h3>
          <p className="text-xs text-form-muted mb-6">
            Explore our latest drops and heavyweight streetwear pieces.
          </p>
          <Button
            variant="primary"
            onClick={closeCartDrawer}
          >
            Start Exploring
          </Button>
        </div>
      ) : (
        <div className="flex flex-col h-full justify-between -mx-6 -my-6">
          {/* Scrollable Items List */}
          <div className="flex-1 overflow-y-auto px-6 py-6 divide-y divide-form-border/60">
            {items.map((item) => (
              <CartItem key={item.variantSku} item={item} />
            ))}
          </div>

          {/* Cart Footer / Checkout summary */}
          <div className="border-t border-form-border bg-form-bone p-6 space-y-4">
            <CouponInput />
            <PincodeChecker compact />
            <OrderSummary isDrawer />

            <div className="flex flex-col gap-2 pt-2">
              <Link to="/checkout" onClick={closeCartDrawer}>
                <Button variant="copper" size="lg" className="w-full justify-between">
                  <span>PROCEED TO CHECKOUT</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link to="/cart" onClick={closeCartDrawer} className="text-center">
                <span className="text-[11px] font-mono uppercase tracking-wider text-form-muted hover:text-form-black underline">
                  View Full Cart Page
                </span>
              </Link>
              <div className="pt-2 flex items-center justify-center gap-2 flex-wrap">
                {['VISA', 'MASTERCARD', 'RUPAY', 'UPI', 'CARDS'].map((method) => (
                  <span
                    key={method}
                    className="px-2 py-0.5 text-[9px] font-mono font-semibold border border-form-border/70 bg-white text-form-black/70 rounded-xs"
                  >
                    {method}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </Drawer>
  );
};
