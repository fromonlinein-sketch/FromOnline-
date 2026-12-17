import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag } from 'lucide-react';

import { useCartStore } from '@/store/cart.store';
import { CartItem } from '@/components/cart/CartItem';
import { OrderSummary } from '@/components/cart/OrderSummary';
import { CouponInput } from '@/components/cart/CouponInput';
import { PincodeChecker } from '@/components/shipping/PincodeChecker';
import { Section } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { SEO } from '@/components/common/SEO';

export const CartScreen = () => {
  const { cart, clearCart } = useCartStore();
  const items = cart?.items || [];

  return (
    <>
      <SEO title="Shopping Bag | FROM" noIndex />

      <Section>
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between pb-6 border-b border-form-border/60 mb-8">
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-wider text-form-black">
              YOUR SHOPPING BAG ({items.reduce((s, i) => s + i.quantity, 0)})
            </h1>
            {items.length > 0 && (
              <button
                onClick={clearCart}
                className="text-xs font-mono uppercase tracking-wider text-form-muted hover:text-rose-600 transition-colors"
              >
                Clear Bag
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="text-center py-20 bg-white border border-form-border/60 p-8">
              <ShoppingBag className="w-12 h-12 text-form-muted mx-auto mb-4" />
              <h2 className="font-display uppercase tracking-wider text-base font-bold text-form-black mb-2">
                Your Bag is Empty
              </h2>
              <p className="text-xs text-form-muted mb-6">
                Explore our latest seasonal shifts and architectural silhouettes.
              </p>
              <Link to="/category/all-products">
                <Button variant="primary">Shop Collection</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Items List */}
              <div className="lg:col-span-7 bg-white border border-form-border p-6 divide-y divide-form-border/60 shadow-subtle">
                {items.map((item) => (
                  <CartItem key={item.variantSku} item={item} />
                ))}
              </div>

              {/* Order Summary Checkout Card */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-white border border-form-border p-6 space-y-6 shadow-subtle">
                  <h3 className="font-display uppercase tracking-widest text-xs font-bold text-form-black border-b border-form-border/60 pb-3">
                    Order Summary
                  </h3>
                  <CouponInput />
                  <PincodeChecker compact />
                  <OrderSummary />
                  <Link to="/checkout" className="block pt-2">
                    <Button variant="copper" size="lg" className="w-full justify-between">
                      <span>PROCEED TO CHECKOUT</span>
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </Section>
    </>
  );
};
