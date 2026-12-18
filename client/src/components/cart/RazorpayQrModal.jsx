import React, { useEffect, useState } from 'react';
import { X, ShieldCheck, RefreshCw, CreditCard, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { paymentsApi } from '@/api/payments.api';
import { Button } from '@/components/ui/Button';
import { useUIStore } from '@/store/ui.store';

export const RazorpayQrModal = ({
  isOpen,
  order,
  qrData,
  onSuccess,
  onSwitchToCheckout,
  onClose,
}) => {
  const { currency } = useUIStore();
  const [checking, setChecking] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);

  useEffect(() => {
    if (!isOpen || !qrData?.closeBy) return;
    const updateTimer = () => {
      const diff = Math.max(0, Math.floor(qrData.closeBy - Date.now() / 1000));
      setSecondsLeft(diff);
    };
    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [isOpen, qrData?.closeBy]);

  useEffect(() => {
    if (!isOpen || !order?._id) return;

    let cancelled = false;
    const poll = async () => {
      try {
        const res = await paymentsApi.checkQrStatus(order._id);
        if (!cancelled && res?.data?.paid) {
          onSuccess(res.data.order || order);
        }
      } catch {
        // ignore transient polling errors
      }
    };

    const interval = setInterval(poll, 3000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [isOpen, order?._id, onSuccess]);

  const handleManualCheck = async () => {
    if (!order?._id) return;
    try {
      setChecking(true);
      const res = await paymentsApi.checkQrStatus(order._id);
      if (res?.data?.paid) {
        onSuccess(res.data.order || order);
      }
    } finally {
      setChecking(false);
    }
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <AnimatePresence>
      {isOpen && order && qrData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            className="relative z-10 w-full max-w-md bg-white text-form-black border border-form-border shadow-2xl overflow-hidden rounded-xl"
          >
            {/* Header */}
            <div className="bg-[#111113] text-white px-5 py-4 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5 mb-0.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-form-copper" />
                  <span className="font-mono text-[10px] uppercase tracking-widest text-form-copper font-bold">
                    Razorpay Official UPI QR
                  </span>
                </div>
                <p className="font-display font-bold text-sm uppercase tracking-wider">
                  #{order.orderNumber} • {currency?.symbol || '₹'}
                  {order.total}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-white/70 hover:text-white transition-colors"
                aria-label="Close payment modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 flex flex-col items-center text-center space-y-4">
              <div className="flex items-center justify-between w-full text-xs font-mono text-form-muted">
                <span>Scan with GPay, PhonePe, Paytm or BHIM</span>
                <span className="inline-flex items-center gap-1 text-form-copper font-bold">
                  <Clock className="w-3.5 h-3.5" />
                  {mins}:{secs}
                </span>
              </div>

              {/* Large Official Razorpay QR */}
              <div className="relative p-3 bg-white rounded-2xl border-2 border-form-border shadow-md">
                <img
                  src={qrData.imageUrl}
                  alt="Razorpay Official UPI QR Code"
                  className="w-64 h-64 object-contain"
                />
              </div>

              <div className="flex items-center gap-2 text-[11px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Waiting for payment confirmation...
              </div>

              <div className="w-full space-y-2.5 pt-1">
                <Button
                  type="button"
                  variant="copper"
                  size="md"
                  className="w-full"
                  onClick={handleManualCheck}
                  isLoading={checking}
                >
                  <RefreshCw className="w-3.5 h-3.5 mr-2" />
                  I Have Paid — Verify Now
                </Button>

                <button
                  type="button"
                  onClick={onSwitchToCheckout}
                  className="w-full py-2.5 px-3 border border-form-border hover:border-form-black text-xs font-mono uppercase tracking-wider text-form-black flex items-center justify-center gap-2 transition-colors rounded"
                >
                  <CreditCard className="w-3.5 h-3.5 text-form-copper" />
                  Pay via Card / Netbanking / Wallet Instead
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
