import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { SEO } from '@/components/common/SEO';
import { CheckCircle2, ArrowRight, Package, Truck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Section } from '@/components/layout/Section';

export const OrderSuccessScreen = () => {
  const { orderNumber } = useParams();

  useEffect(() => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#c85a2b', '#d96b27', '#111113', '#c29b38'],
      });
    } catch {
      // ignore confetti errors
    }
  }, []);

  return (
    <>
      <SEO title="Order Confirmed | FROM" noIndex />

      <Section>
        <div className="max-w-xl mx-auto text-center bg-white border border-form-border p-8 sm:p-12 shadow-elevated space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="font-mono text-xs uppercase tracking-widest text-form-copper font-bold">
              Order Confirmed
            </span>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-wider text-form-black">
              THANK YOU FOR YOUR PATRONAGE
            </h1>
            <p className="font-mono text-sm font-semibold text-form-black">
              Order #{orderNumber}
            </p>
            <p className="text-xs text-form-muted max-w-md mx-auto leading-relaxed font-sans">
              We have received your order and dispatched confirmation details to your email address.
              Our atelier team is preparing your custom dustbag packaging.
            </p>
          </div>

          <div className="p-4 bg-form-bone border border-form-border/60 text-left space-y-2 font-mono text-xs">
            <div className="flex items-center gap-2 font-bold text-form-black">
              <Truck className="w-4 h-4 text-form-copper" />
              <span>Next Steps:</span>
            </div>
            <p className="text-[11px] text-form-muted leading-relaxed">
              • Expected dispatch within 24–48 hours from New Delhi.<br />
              • You will receive SMS & tracking links once handed to Delhivery/Bluedart.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link to={`/track-order`}>
              <Button variant="secondary" size="md">
                Track Order Status
              </Button>
            </Link>
            <Link to="/category/all-products">
              <Button variant="primary" size="md">
                Continue Exploring
              </Button>
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
};
