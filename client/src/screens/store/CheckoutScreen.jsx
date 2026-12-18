import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ShieldCheck, Percent, CreditCard, Banknote, MapPin, LocateFixed, Trash2, AlertTriangle, RotateCcw, Minus, Plus } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

import { useCartStore } from '@/store/cart.store';
import { useAuthStore } from '@/store/auth.store';
import { useUIStore } from '@/store/ui.store';
import { ordersApi } from '@/api/orders.api';
import { paymentsApi } from '@/api/payments.api';
import { authApi } from '@/api/auth.api';

import { Section } from '@/components/layout/Section';
import { OrderSummary } from '@/components/cart/OrderSummary';
import { PincodeChecker } from '@/components/shipping/PincodeChecker';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { SEO } from '@/components/common/SEO';
import { trackBeginCheckout, trackPurchase } from '@/utils/analytics';

export const CheckoutScreen = () => {
  const navigate = useNavigate();
  const { cart, getSubtotal, coupon, clearCart, closeCartDrawer, removeItem, updateQuantity } = useCartStore();
  const { user, isAuthenticated, setAuthData } = useAuthStore();
  const { addToast } = useUIStore();

  useEffect(() => {
    closeCartDrawer();
    if (items.length > 0) {
      trackBeginCheckout(items, subtotal);
    }
  }, [closeCartDrawer]);

  const items = cart?.items || [];
  const subtotal = getSubtotal();

  const [paymentMethod, setPaymentMethod] = useState('RAZORPAY'); // RAZORPAY gets 5% discount
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingSku, setUpdatingSku] = useState(null);
  const [failedPayment, setFailedPayment] = useState(null); // { order, errorMessage }
  const [activeRazorpayOrder, setActiveRazorpayOrder] = useState(() => {
    try {
      const saved = localStorage.getItem('form_pending_rzp_order');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isLocating, setIsLocating] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [makePrimary, setMakePrimary] = useState(false);

  useEffect(() => {
    if (!activeRazorpayOrder?.orderId) return;

    let cancelled = false;
    const verifyReturnedPayment = async () => {
      try {
        const res = await ordersApi.getOrderStatus(activeRazorpayOrder.orderId);
        const statusData = res?.data;
        if (cancelled || !statusData) return;

        if (statusData.paymentStatus === 'PAID') {
          try {
            localStorage.removeItem('form_pending_rzp_order');
          } catch {
            // ignore
          }
          setActiveRazorpayOrder(null);
          setFailedPayment(null);
          clearCart().catch(() => {});
          navigate(`/thank-you?order=${encodeURIComponent(statusData.orderId || activeRazorpayOrder.orderId)}`, {
            replace: true,
          });
          return;
        }

        if (statusData.paymentStatus === 'FAILED') {
          try {
            localStorage.removeItem('form_pending_rzp_order');
          } catch {
            // ignore
          }
          setActiveRazorpayOrder(null);
          navigate(`/payment-failed?order=${encodeURIComponent(statusData.orderId || activeRazorpayOrder.orderId)}`, {
            replace: true,
          });
        }
      } catch {
        // ignore transient polling errors
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        verifyReturnedPayment();
      }
    };

    verifyReturnedPayment();
    const interval = setInterval(verifyReturnedPayment, 3000);
    window.addEventListener('focus', verifyReturnedPayment);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      clearInterval(interval);
      window.removeEventListener('focus', verifyReturnedPayment);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [activeRazorpayOrder?.orderId, clearCart, navigate]);

  const getSavedLocalAddress = () => {
    try {
      const raw = localStorage.getItem('form_last_shipping_address');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const localSaved = getSavedLocalAddress();
  const initialAddr = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0] || localSaved;

  const [shippingData, setShippingData] = useState({
    name: initialAddr?.name || user?.name || '',
    email: user?.email || localSaved?.email || '',
    phone: initialAddr?.phone || user?.phone || '',
    street: initialAddr?.street || '',
    apartment: initialAddr?.apartment || '',
    city: initialAddr?.city || '',
    state: initialAddr?.state || '',
    pincode: initialAddr?.pincode || '',
    country: initialAddr?.country || 'India',
  });

  // Fetch saved addresses if authenticated
  const { data: addressesData, refetch: refetchAddresses } = useQuery({
    queryKey: ['checkout-addresses'],
    queryFn: () => authApi.getAddresses(),
    enabled: isAuthenticated,
  });
  const savedAddresses = addressesData?.data || user?.addresses || [];

  const applySavedAddress = (addr) => {
    if (!addr) return;
    setSelectedAddressId(addr._id || 'saved');
    setShippingData((prev) => ({
      ...prev,
      name: addr.name || prev.name,
      phone: addr.phone || prev.phone,
      street: addr.street || prev.street,
      apartment: addr.apartment || '',
      city: addr.city || prev.city,
      state: addr.state || prev.state,
      pincode: addr.pincode || prev.pincode,
      country: addr.country || 'India',
    }));
  };

  // Always auto-fill the Primary (isDefault) saved address once loaded
  useEffect(() => {
    if (savedAddresses.length > 0 && !selectedAddressId) {
      const primary = savedAddresses.find((a) => a.isDefault) || savedAddresses[0];
      applySavedAddress(primary);
    }
  }, [savedAddresses.length]);

  const handleSetPrimaryAddress = async (addrId) => {
    try {
      await authApi.updateAddress(addrId, { isDefault: true });
      addToast({ type: 'success', message: 'Primary address updated' });
      refetchAddresses();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      addToast({ type: 'error', message: 'Geolocation is not supported by your browser' });
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`
          );
          const geo = await res.json();
          const a = geo?.address || {};
          const streetParts = [a.house_number, a.road, a.suburb || a.neighbourhood].filter(Boolean);
          setShippingData((prev) => ({
            ...prev,
            street: streetParts.join(', ') || geo?.display_name?.split(',').slice(0, 2).join(', ') || prev.street,
            city: a.city || a.town || a.village || a.state_district || prev.city,
            state: a.state || prev.state,
            pincode: a.postcode || prev.pincode,
            country: a.country || 'India',
          }));
          addToast({ type: 'success', message: 'Location detected and address filled!' });
        } catch {
          addToast({ type: 'error', message: 'Could not fetch address from your coordinates' });
        } finally {
          setIsLocating(false);
        }
      },
      (err) => {
        setIsLocating(false);
        addToast({
          type: 'error',
          message: err.message || 'Location permission denied. Please allow location access.',
        });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  if (items.length === 0) {
    return (
      <Section>
        <div className="max-w-md mx-auto text-center py-20 bg-white border border-form-border p-8">
          <h2 className="font-display uppercase text-sm font-bold mb-2">No items to checkout</h2>
          <p className="text-xs text-form-muted mb-6">Your bag is currently empty.</p>
          <Link to="/category/all-products">
            <Button variant="primary">Explore Catalogue</Button>
          </Link>
        </div>
      </Section>
    );
  }

  const handleQuantityChange = async (item, nextQty) => {
    try {
      setUpdatingSku(item.variantSku);
      setFailedPayment(null);
      if (nextQty < 1) {
        await removeItem(item.variantSku);
        return;
      }
      const res = await updateQuantity(item.variantSku, nextQty);
      if (res && !res.success) {
        addToast({ type: 'error', message: res.error || 'Could not update quantity' });
      }
    } finally {
      setUpdatingSku(null);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (!shippingData.name || !shippingData.email || !shippingData.phone || !shippingData.street || !shippingData.city || !shippingData.pincode) {
      addToast({ type: 'error', message: 'Please complete all required shipping fields' });
      return;
    }

    try {
      setIsSubmitting(true);

      // Save shipping address locally & automatically save any new address to user's Saved Addresses
      try {
        localStorage.setItem('form_last_shipping_address', JSON.stringify(shippingData));
        if (isAuthenticated) {
          const alreadyExists = savedAddresses.some(
            (a) =>
              a.street?.trim().toLowerCase() === shippingData.street.trim().toLowerCase() &&
              a.pincode?.trim() === shippingData.pincode.trim()
          );
          if (!alreadyExists) {
            await authApi
              .addAddress({
                name: shippingData.name,
                phone: shippingData.phone,
                street: shippingData.street,
                apartment: shippingData.apartment,
                city: shippingData.city,
                state: shippingData.state,
                pincode: shippingData.pincode,
                country: shippingData.country,
                isDefault: savedAddresses.length === 0 || makePrimary,
              })
              .catch(() => {});
          } else if (makePrimary && selectedAddressId) {
            await authApi.updateAddress(selectedAddressId, { isDefault: true }).catch(() => {});
          }
        }
      } catch {
        // ignore storage errors
      }

      // 1. Create order on backend (atomically decrements stock and computes totals)
      const res = await ordersApi.checkout({
        customerName: shippingData.name,
        customerEmail: shippingData.email,
        customerPhone: shippingData.phone,
        shippingAddress: {
          name: shippingData.name,
          phone: shippingData.phone,
          street: shippingData.street,
          apartment: shippingData.apartment,
          city: shippingData.city,
          state: shippingData.state,
          pincode: shippingData.pincode,
          country: shippingData.country,
        },
        items,
        paymentMethod,
        couponCode: coupon?.code,
      });

      const order = res?.data;
      if (res?.auth?.user && res?.auth?.token) {
        setAuthData(res.auth.user, res.auth.token);
      }

      // 2. If Online Payment (Razorpay) was chosen
      if (paymentMethod === 'RAZORPAY') {
        await openRazorpayCheckout(order);
        return;
      }

      // 3. COD: Clear cart and redirect to success screen
      trackPurchase(order);
      await clearCart();
      navigate(`/order-success/${order.orderNumber}`);
    } catch (err) {
      addToast({ type: 'error', message: err.message || 'Failed to place order' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const openRazorpayCheckout = async (order) => {
    const liveKeyId = String(import.meta.env.VITE_RAZORPAY_KEY_ID || '').trim();
    if (!liveKeyId || liveKeyId.startsWith('rzp_test_') || !liveKeyId.startsWith('rzp_live_')) {
      throw new Error('Razorpay live key (VITE_RAZORPAY_KEY_ID) is not configured.');
    }

    const razorpayOrderRes = await paymentsApi.createRazorpayOrder(order._id);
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
      throw new Error('Unable to load Razorpay Checkout. Please check your connection and retry.');
    }

    setFailedPayment(null);
    let didFail = false;

    const pendingPayload = { orderId: order._id, orderNumber: order.orderNumber };
    setActiveRazorpayOrder(pendingPayload);
    try {
      localStorage.setItem('form_pending_rzp_order', JSON.stringify(pendingPayload));
    } catch {
      // ignore storage errors
    }

    const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 768;
    const apiBaseUrl = (
      import.meta.env.VITE_API_BASE_URL || 'https://fromonline.fromonline-in.workers.dev/api/v1'
    ).replace(/\/+$/, '');

    const rzp = new window.Razorpay({
      key: liveKeyId,
      order_id: razorpayData.razorpayOrderId,
      name: 'FROM',
      description: `Order #${order.orderNumber}`,
      redirect: true,
      callback_url: `${apiBaseUrl}/payments/razorpay/callback`,
      prefill: {
        name: shippingData.name,
        email: shippingData.email,
        contact: shippingData.phone,
      },
      theme: {
        color: '#c85a2b',
        backdrop_color: 'rgba(12, 12, 14, 0.72)',
      },
      retry: {
        enabled: true,
        max_count: 3,
      },
      ...(isDesktop
        ? {
            config: {
              display: {
                blocks: {
                  qr_first: {
                    name: 'Scan & Pay via UPI QR',
                    instruments: [{ method: 'upi', flows: ['qr'] }],
                  },
                },
                sequence: ['block.qr_first'],
                preferences: {
                  show_default_blocks: true,
                },
              },
            },
          }
        : {}),
      handler: async (response) => {
        try {
          const verifyRes = await paymentsApi.verifyPayment({
            orderId: order._id,
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          });
          setFailedPayment(null);
          setActiveRazorpayOrder(null);
          try {
            localStorage.removeItem('form_pending_rzp_order');
          } catch {
            // ignore
          }
          try {
            trackPurchase(order);
          } catch {
            // ignore analytics errors
          }
          clearCart().catch(() => {});
          navigate(`/thank-you?order=${encodeURIComponent(order._id)}`, { replace: true });
        } catch (err) {
          const msg = err.message || 'Payment verification failed';
          setFailedPayment({ order, errorMessage: msg });
          addToast({ type: 'error', message: msg });
        }
      },
      modal: {
        ondismiss: async () => {
          setActiveRazorpayOrder(null);
          try {
            localStorage.removeItem('form_pending_rzp_order');
          } catch {
            // ignore
          }
          if (didFail) return;
          // Check once if payment actually succeeded before dismissing (mobile UPI return)
          try {
            const statusRes = await ordersApi.getOrderStatus(order._id);
            if (statusRes?.data?.paymentStatus === 'PAID') {
              clearCart().catch(() => {});
              navigate(`/thank-you?order=${encodeURIComponent(order._id)}`, {
                replace: true,
              });
              return;
            }
          } catch {
            // ignore
          }
          try {
            await ordersApi.abandonPending(order._id);
          } catch {
            // ignore
          }
          addToast({
            type: 'error',
            message: 'Payment cancelled. Order was not placed.',
          });
        },
      },
    });

    rzp.on('payment.failed', async (response) => {
      didFail = true;
      const errDesc =
        response?.error?.description ||
        response?.error?.reason ||
        'Payment failed. Please try again.';
      try {
        await paymentsApi.markFailed({
          orderId: order._id,
          razorpayOrderId: response?.error?.metadata?.order_id || razorpayData.razorpayOrderId,
          razorpayPaymentId: response?.error?.metadata?.payment_id || '',
          reason: errDesc,
        });
      } catch {
        // ignore secondary error
      }
      setFailedPayment({ order, errorMessage: errDesc });
      addToast({ type: 'error', message: errDesc });
    });

    rzp.open();
  };

  const handleRetryPayment = async () => {
    if (!failedPayment?.order) return;
    try {
      setIsSubmitting(true);
      await openRazorpayCheckout(failedPayment.order);
    } catch (err) {
      addToast({ type: 'error', message: err.message || 'Could not reopen Razorpay Checkout' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <SEO title="Secure Checkout | FROM" noIndex />

      <Section>
        <div className="max-w-6xl mx-auto">
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-wider text-form-black pb-6 border-b border-form-border/60 mb-8">
            SECURE CHECKOUT
          </h1>

          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Shipping & Payment Details */}
            <div className="lg:col-span-7 space-y-6">
              {/* Shipping Address (masked for Clarity privacy) */}
              <div data-clarity-mask="true" className="bg-white border border-form-border p-6 sm:p-8 space-y-4 shadow-subtle">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-form-border/60 pb-3">
                  <h3 className="font-display uppercase tracking-wider text-xs font-bold text-form-black">
                    01 / Shipping Address
                  </h3>
                  <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    disabled={isLocating}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-form-copper text-form-copper hover:bg-form-copper hover:text-white text-[11px] font-mono uppercase tracking-wider font-semibold transition-colors disabled:opacity-50"
                  >
                    <LocateFixed className="w-3.5 h-3.5" />
                    <span>{isLocating ? 'Detecting...' : 'Use Current Location'}</span>
                  </button>
                </div>

                {/* Saved Addresses Quick-Pick */}
                {savedAddresses.length > 0 && (
                  <div className="space-y-2 pb-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-form-muted block">
                      Saved Addresses (Click to auto-fill)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {savedAddresses.map((addr, idx) => {
                        const isSelected = selectedAddressId === (addr._id || 'saved') || (!selectedAddressId && (addr.isDefault || idx === 0));
                        return (
                          <div
                            key={addr._id || idx}
                            onClick={() => applySavedAddress(addr)}
                            className={`p-3 text-left border transition-colors cursor-pointer ${
                              isSelected
                                ? 'border-form-black bg-form-bone/60'
                                : 'border-form-border/70 bg-white hover:border-form-black/60'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 font-display text-xs font-bold uppercase text-form-black min-w-0">
                                <MapPin className="w-3 h-3 text-form-copper shrink-0" />
                                <span className="truncate">{addr.name}</span>
                              </div>
                              {addr.isDefault ? (
                                <span className="px-1.5 py-0.5 bg-form-copper text-white text-[9px] font-mono uppercase font-bold shrink-0">
                                  Primary
                                </span>
                              ) : addr._id ? (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleSetPrimaryAddress(addr._id);
                                  }}
                                  className="text-[9px] font-mono uppercase text-form-copper hover:underline shrink-0"
                                >
                                  Set Primary
                                </button>
                              ) : null}
                            </div>
                            <p className="text-[11px] font-mono text-form-muted mt-0.5 line-clamp-1">
                              {addr.street}, {addr.city} - {addr.pincode}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {isAuthenticated && (
                  <label className="flex items-center gap-2 text-xs font-mono text-form-black/80 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={makePrimary}
                      onChange={(e) => setMakePrimary(e.target.checked)}
                      className="accent-form-copper"
                    />
                    <span>Set this address as my Primary delivery address</span>
                  </label>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Name *"
                    placeholder="Kabir Varma"
                    value={shippingData.name}
                    onChange={(e) => setShippingData({ ...shippingData, name: e.target.value })}
                    required
                  />
                  <Input
                    label="Email Address *"
                    type="email"
                    placeholder="kabir@gmail.com"
                    value={shippingData.email}
                    onChange={(e) => setShippingData({ ...shippingData, email: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Phone Number *"
                    placeholder="+91 98765 43210"
                    value={shippingData.phone}
                    onChange={(e) => setShippingData({ ...shippingData, phone: e.target.value })}
                    required
                  />
                  <Input
                    label="Pincode *"
                    placeholder="110020"
                    value={shippingData.pincode}
                    onChange={(e) => setShippingData({ ...shippingData, pincode: e.target.value })}
                    required
                  />
                </div>

                <Input
                  label="Street Address / House / Flat *"
                  placeholder="Plot 42, Okhla Phase 3"
                  value={shippingData.street}
                  onChange={(e) => setShippingData({ ...shippingData, street: e.target.value })}
                  required
                />

                <Input
                  label="Apartment, Suite, Landmark (Optional)"
                  placeholder="Near Metro Station"
                  value={shippingData.apartment}
                  onChange={(e) => setShippingData({ ...shippingData, apartment: e.target.value })}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="City *"
                    placeholder="New Delhi"
                    value={shippingData.city}
                    onChange={(e) => setShippingData({ ...shippingData, city: e.target.value })}
                    required
                  />
                  <Input
                    label="State *"
                    placeholder="Delhi"
                    value={shippingData.state}
                    onChange={(e) => setShippingData({ ...shippingData, state: e.target.value })}
                    required
                  />
                </div>

                <PincodeChecker
                  compact
                  initialPincode={shippingData.pincode}
                  cod={paymentMethod === 'COD'}
                />
              </div>

              {/* Payment Method Selector */}
              <div className="bg-white border border-form-border p-6 sm:p-8 space-y-4 shadow-subtle">
                <h3 className="font-display uppercase tracking-wider text-xs font-bold text-form-black border-b border-form-border/60 pb-3">
                  02 / Payment Method
                </h3>

                <div className="space-y-3">
                  {/* Razorpay Online */}
                  <label
                    onClick={() => setPaymentMethod('RAZORPAY')}
                    className={`flex items-start gap-3 p-4 border cursor-pointer transition-all ${
                      paymentMethod === 'RAZORPAY'
                        ? 'border-form-copper bg-form-copper/5 ring-1 ring-form-copper'
                        : 'border-form-border bg-white hover:border-form-black'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="RAZORPAY"
                      checked={paymentMethod === 'RAZORPAY'}
                      onChange={() => setPaymentMethod('RAZORPAY')}
                      className="mt-1"
                    />
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-display uppercase tracking-wider text-xs font-bold text-form-black">
                          Online Payment (UPI, Cards, Netbanking)
                        </span>
                        <span className="font-mono text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                          5% INSTANT OFF
                        </span>
                      </div>
                      <p className="text-xs text-form-muted font-sans">
                        Scan UPI QR on desktop or pay directly via UPI apps, Cards, Netbanking &amp; Wallets. 5% prepaid discount applied automatically.
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {['UPI QR', 'GPay / PhonePe', 'Cards', 'Netbanking'].map((tag) => (
                          <span
                            key={tag}
                            className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 bg-form-bone border border-form-border text-form-black"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </label>

                  {/* Cash on Delivery */}
                  <label
                    onClick={() => setPaymentMethod('COD')}
                    className={`flex items-start gap-3 p-4 border cursor-pointer transition-all ${
                      paymentMethod === 'COD'
                        ? 'border-form-black bg-form-bone ring-1 ring-form-black'
                        : 'border-form-border bg-white hover:border-form-black'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="COD"
                      checked={paymentMethod === 'COD'}
                      onChange={() => setPaymentMethod('COD')}
                      className="mt-1"
                    />
                    <div className="space-y-1">
                      <span className="font-display uppercase tracking-wider text-xs font-bold text-form-black">
                        Cash on Delivery (COD)
                      </span>
                      <p className="text-xs text-form-muted font-sans">
                        Pay in cash upon doorstep delivery by our courier partners.
                      </p>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            {/* Right Column: Order Review & Place Order Button */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white border border-form-border p-6 space-y-6 shadow-subtle">
                <h3 className="font-display uppercase tracking-widest text-xs font-bold text-form-black border-b border-form-border/60 pb-3">
                  Summary ({items.length} Items)
                </h3>

                <div className="divide-y divide-form-border/60 max-h-72 overflow-y-auto pr-1">
                  {items.map((i) => (
                    <div key={i.variantSku} className="py-3 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-14 bg-form-bone border border-form-border/60 overflow-hidden shrink-0">
                          {i.image ? (
                            <img
                              src={i.image}
                              alt={i.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-form-bone" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-display uppercase font-bold truncate text-form-black">{i.name}</p>
                          <p className="font-mono text-[10px] text-form-muted">
                            {i.size} • {i.color}
                          </p>
                          <div className="inline-flex items-center gap-0.5 rounded-full border border-form-border/80 bg-form-bone/80 p-0.5 mt-1.5 shadow-xs">
                            <button
                              type="button"
                              disabled={updatingSku === i.variantSku}
                              onClick={() => handleQuantityChange(i, i.quantity - 1)}
                              aria-label={`Decrease quantity of ${i.name}`}
                              className="w-6 h-6 rounded-full flex items-center justify-center text-form-black hover:bg-white hover:shadow-xs active:scale-90 disabled:opacity-40 transition-all duration-150"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="min-w-[24px] text-center font-mono text-[11px] font-bold tabular-nums text-form-black select-none">
                              {i.quantity}
                            </span>
                            <button
                              type="button"
                              disabled={updatingSku === i.variantSku}
                              onClick={() => handleQuantityChange(i, i.quantity + 1)}
                              aria-label={`Increase quantity of ${i.name}`}
                              className="w-6 h-6 rounded-full flex items-center justify-center text-form-black hover:bg-white hover:shadow-xs active:scale-90 disabled:opacity-40 transition-all duration-150"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="font-mono font-bold text-form-black">
                          ₹{i.price * i.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeItem(i.variantSku)}
                          title="Remove item"
                          aria-label={`Remove ${i.name}`}
                          className="p-1.5 text-form-muted hover:text-rose-600 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <OrderSummary paymentMethod={paymentMethod} />

                {failedPayment && (
                  <div className="p-4 border border-red-400 bg-red-50 text-red-900 space-y-3">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <div className="text-xs space-y-1">
                        <p className="font-mono font-bold uppercase tracking-wider">
                          Payment Failed — Order #{failedPayment.order.orderNumber}
                        </p>
                        <p className="text-red-800">{failedPayment.errorMessage}</p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="copper"
                      size="sm"
                      className="w-full"
                      onClick={handleRetryPayment}
                      isLoading={isSubmitting}
                    >
                      <RotateCcw className="w-3.5 h-3.5 mr-2" />
                      Retry Razorpay Payment
                    </Button>
                  </div>
                )}

                <Button
                  type="submit"
                  variant="copper"
                  size="lg"
                  className="w-full"
                  isLoading={isSubmitting}
                >
                  {paymentMethod === 'RAZORPAY'
                    ? 'Pay Online & Confirm Order →'
                    : 'Confirm Cash on Delivery Order →'}
                </Button>

                <div className="flex items-center justify-center gap-2 text-[11px] font-mono text-form-muted">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>256-bit encrypted checkout</span>
                </div>
              </div>
            </div>
          </form>
        </div>
      </Section>
    </>
  );
};
