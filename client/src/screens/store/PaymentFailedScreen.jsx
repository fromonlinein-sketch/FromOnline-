import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { AlertTriangle, RotateCcw, ArrowLeft } from 'lucide-react';
import { SEO } from '@/components/common/SEO';
import { Section } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { paymentsApi } from '@/api/payments.api';
import { ordersApi } from '@/api/orders.api';
import { useUIStore } from '@/store/ui.store';

export const PaymentFailedScreen = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToast } = useUIStore();
  const orderId = searchParams.get('order');

  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    try {
      localStorage.removeItem('form_pending_rzp_order');
    } catch {
      // ignore
    }
  }, []);

  const handleRetryPayment = async () => {
    if (!orderId) {
      navigate('/checkout');
      return;
    }

    try {
      setIsRetrying(true);

      // First verify if payment actually completed in the meantime
      const statusRes = await ordersApi.getOrderStatus(orderId);
      if (statusRes?.data?.paymentStatus === 'PAID') {
        navigate(`/thank-you?order=${encodeURIComponent(orderId)}`, { replace: true });
        return;
      }

      const liveKeyId = String(import.meta.env.VITE_RAZORPAY_KEY_ID || '').trim();
      if (!liveKeyId || liveKeyId.startsWith('rzp_test_') || !liveKeyId.startsWith('rzp_live_')) {
        throw new Error('Razorpay live key (VITE_RAZORPAY_KEY_ID) is not configured.');
      }

      const razorpayOrderRes = await paymentsApi.createRazorpayOrder(orderId);
      const razorpayData = razorpayOrderRes?.data;
      if (!razorpayData?.razorpayOrderId) {
        throw new Error('Failed to initialize Razorpay order');
      }

      const loaded = await new Promise((resolve) => {
        if (window.Razorpay) return resolve(true);
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
      });

      if (!loaded || !window.Razorpay) {
        throw new Error('Unable to load Razorpay Checkout.');
      }

      try {
        localStorage.setItem(
          'form_pending_rzp_order',
          JSON.stringify({ orderId, orderNumber: statusRes?.data?.orderNumber || '' })
        );
      } catch {
        // ignore
      }

      const apiBaseUrl = (
        import.meta.env.VITE_API_BASE_URL || 'https://fromonline.fromonline-in.workers.dev/api/v1'
      ).replace(/\/+$/, '');

      const rzp = new window.Razorpay({
        key: liveKeyId,
        order_id: razorpayData.razorpayOrderId,
        name: 'FROM',
        description: statusRes?.data?.orderNumber
          ? `Order #${statusRes.data.orderNumber}`
          : 'FROM Order Payment',
        redirect: true,
        callback_url: `${apiBaseUrl}/payments/razorpay/callback`,
        theme: {
          color: '#c85a2b',
          backdrop_color: 'rgba(12, 12, 14, 0.72)',
        },
      });

      rzp.open();
    } catch (err) {
      addToast({ type: 'error', message: err.message || 'Could not retry payment' });
    } finally {
      setIsRetrying(false);
    }
  };

  return (
    <>
      <SEO title="Payment Failed | FROM" noIndex />
      <Section>
        <div className="max-w-xl mx-auto text-center bg-white border border-form-border p-8 sm:p-12 shadow-elevated space-y-6">
          <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="font-mono text-xs uppercase tracking-widest text-rose-600 font-bold">
              Payment Not Completed
            </span>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-wider text-form-black">
              PAYMENT FAILED OR CANCELLED
            </h1>
            <p className="text-xs text-form-muted max-w-md mx-auto leading-relaxed font-sans">
              No amount was charged (or if debited, it will be automatically refunded by your bank).
              You can retry your payment securely below.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Button
              type="button"
              variant="copper"
              size="md"
              onClick={handleRetryPayment}
              isLoading={isRetrying}
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Retry Payment
            </Button>
            <Link to="/checkout">
              <Button variant="secondary" size="md">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Checkout
              </Button>
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
};
