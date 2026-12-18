import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { SEO } from '@/components/common/SEO';
import { CheckCircle2, Truck, Loader2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Section } from '@/components/layout/Section';
import { ordersApi } from '@/api/orders.api';
import { useCartStore } from '@/store/cart.store';

export const OrderSuccessScreen = () => {
  const { orderNumber: paramOrderNumber } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearCart } = useCartStore();

  const orderLookupId = searchParams.get('order') || paramOrderNumber;
  const [verifying, setVerifying] = useState(true);
  const [verifiedOrder, setVerifiedOrder] = useState(null);
  const [errorState, setErrorState] = useState('');

  useEffect(() => {
    if (!orderLookupId) {
      setVerifying(false);
      setErrorState('No order reference found.');
      return;
    }

    let cancelled = false;
    let attempts = 0;

    const verifyStatus = async () => {
      try {
        const res = await ordersApi.getOrderStatus(orderLookupId);
        const statusData = res?.data;

        if (cancelled) return;

        if (statusData?.paymentStatus === 'PAID' || statusData?.orderStatus === 'placed') {
          try {
            localStorage.removeItem('form_pending_rzp_order');
          } catch {
            // ignore
          }
          clearCart().catch(() => {});
          setVerifiedOrder(statusData);
          setVerifying(false);
          try {
            confetti({
              particleCount: 80,
              spread: 70,
              origin: { y: 0.6 },
              colors: ['#c85a2b', '#d96b27', '#111113', '#c29b38'],
            });
          } catch {
            // ignore
          }
          return;
        }

        if (statusData?.paymentStatus === 'FAILED') {
          try {
            localStorage.removeItem('form_pending_rzp_order');
          } catch {
            // ignore
          }
          navigate(`/payment-failed?order=${encodeURIComponent(statusData.orderId || orderLookupId)}`, {
            replace: true,
          });
          return;
        }

        // Still PENDING — poll up to 5 times
        attempts += 1;
        if (attempts < 5) {
          setTimeout(() => {
            if (!cancelled) verifyStatus();
          }, 2500);
        } else {
          setVerifying(false);
          setErrorState('Payment confirmation is still pending. Please check My Orders or Track Order.');
        }
      } catch (err) {
        if (!cancelled) {
          setVerifying(false);
          setErrorState(err.message || 'Could not verify order payment status.');
        }
      }
    };

    verifyStatus();
    return () => {
      cancelled = true;
    };
  }, [orderLookupId, clearCart, navigate]);

  if (verifying) {
    return (
      <>
        <SEO title="Verifying Order | FROM" noIndex />
        <Section>
          <div className="max-w-xl mx-auto text-center bg-white border border-form-border p-10 shadow-elevated space-y-4">
            <Loader2 className="w-10 h-10 text-form-copper animate-spin mx-auto" />
            <h1 className="font-display font-bold text-lg uppercase tracking-wider text-form-black">
              Confirming Your Payment...
            </h1>
            <p className="text-xs text-form-muted font-mono">
              Please wait while we verify your order status with our server.
            </p>
          </div>
        </Section>
      </>
    );
  }

  if (errorState || !verifiedOrder) {
    return (
      <>
        <SEO title="Order Verification | FROM" noIndex />
        <Section>
          <div className="max-w-xl mx-auto text-center bg-white border border-form-border p-8 sm:p-12 shadow-elevated space-y-5">
            <div className="w-14 h-14 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h1 className="font-display font-extrabold text-xl uppercase tracking-wider text-form-black">
              Payment Status Pending
            </h1>
            <p className="text-xs text-form-muted font-sans max-w-md mx-auto">
              {errorState || 'We could not confirm payment yet.'}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link to="/track-order">
                <Button variant="copper" size="md">
                  Track Order Status
                </Button>
              </Link>
              <Link to="/account/orders">
                <Button variant="secondary" size="md">
                  View My Orders
                </Button>
              </Link>
            </div>
          </div>
        </Section>
      </>
    );
  }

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
              Order #{verifiedOrder.orderNumber}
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
              • You will receive SMS &amp; tracking links once handed to Delhivery/Bluedart.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link to="/track-order">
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
