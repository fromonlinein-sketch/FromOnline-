import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { SEO } from '@/components/common/SEO';
import {
  Package,
  ChevronRight,
  CheckCircle2,
  ChevronDown,
  MessageSquare,
  Copy,
} from 'lucide-react';
import { ordersApi } from '@/api/orders.api';
import { useAuthStore } from '@/store/auth.store';
import { useUIStore } from '@/store/ui.store';
import { Section } from '@/components/layout/Section';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Loader } from '@/components/ui/Loader';
import { TrackingUpdatesModal } from '@/components/order/TrackingUpdatesModal';
import { formatPrice } from '@/utils/formatPrice';

export const TrackOrderScreen = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { addToast } = useUIStore();

  // Guest fallback lookup
  const [orderNumber, setOrderNumber] = useState('');
  const [contact, setContact] = useState('');
  const [guestOrder, setGuestOrder] = useState(null);
  const [isGuestLoading, setIsGuestLoading] = useState(false);
  const [error, setError] = useState('');

  const [showAllUpdates, setShowAllUpdates] = useState(false);
  const [deliveryOpen, setDeliveryOpen] = useState(true);
  const [priceOpen, setPriceOpen] = useState(true);

  // If logged in, fetch user's orders directly (no Gmail / Order ID form needed)
  const { data: myOrdersData, isLoading: myOrdersLoading } = useQuery({
    queryKey: ['track-my-orders'],
    queryFn: () => ordersApi.getMyOrders(),
    enabled: isAuthenticated,
  });

  const myOrders = myOrdersData?.data || [];

  const handleGuestTrack = async (e) => {
    e.preventDefault();
    if (!orderNumber || !contact) return;

    try {
      setIsGuestLoading(true);
      setError('');
      const res = await ordersApi.trackOrder({ orderNumber, contact });
      setGuestOrder(res?.data);
    } catch (err) {
      setError(err.message || 'No order found matching these details');
      setGuestOrder(null);
    } finally {
      setIsGuestLoading(false);
    }
  };

  const getStatusMeta = (order) => {
    const dateStr = new Date(order.updatedAt || order.createdAt).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    });
    switch (order.orderStatus) {
      case 'delivered':
        return { dot: 'bg-emerald-500', title: `Delivered on ${dateStr}`, sub: 'Your item has been delivered' };
      case 'shipped':
        return { dot: 'bg-form-copper', title: `Shipped on ${dateStr}`, sub: 'Your order is on the way' };
      case 'packed':
        return { dot: 'bg-form-copper', title: `Packed on ${dateStr}`, sub: 'Ready for courier dispatch' };
      case 'pending_payment':
        return { dot: 'bg-amber-500', title: `Awaiting Payment`, sub: 'Complete payment to confirm order' };
      case 'cancelled':
        return { dot: 'bg-rose-500', title: `Cancelled on ${dateStr}`, sub: order.cancellationReason || 'Order cancelled' };
      case 'returned':
        return { dot: 'bg-rose-500', title: `Return Requested`, sub: order.returnDetails?.reason || 'Pickup scheduled' };
      default:
        return { dot: 'bg-emerald-500', title: `Order Placed on ${dateStr}`, sub: 'Your order has been confirmed' };
    }
  };

  const copyOrderNumber = (num) => {
    navigator.clipboard?.writeText(num);
    addToast({ type: 'success', message: 'Order ID copied!', duration: 2000 });
  };

  return (
    <>
      <SEO title="Track Your Order | FROM" noIndex />

      <div className="bg-form-bone border-b border-form-border/60 py-10 px-4 text-center">
        <div className="max-w-xl mx-auto space-y-2">
          <span className="font-mono text-xs uppercase tracking-widest text-form-copper font-bold">
            Live Logistics
          </span>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-wider text-form-black">
            TRACK YOUR ORDER
          </h1>
          <p className="text-xs text-form-muted font-sans">
            {isAuthenticated
              ? 'Select any order below to view live tracking and shipment updates.'
              : 'Sign in to view your orders or enter your Order Number below.'}
          </p>
        </div>
      </div>

      <Section>
        <div className="max-w-5xl mx-auto space-y-6">
          {/* LOGGED-IN VIEW: Direct Orders List (Click any order to open Track Order page) */}
          {isAuthenticated ? (
            myOrdersLoading ? (
              <Loader text="Loading your orders..." />
            ) : myOrders.length === 0 ? (
              <div className="text-center py-14 bg-white border border-form-border space-y-3">
                <Package className="w-10 h-10 text-form-muted mx-auto" />
                <h3 className="font-display uppercase text-sm font-bold text-form-black">
                  No Orders Yet
                </h3>
                <p className="text-xs text-form-muted">
                  Place an order to track its live delivery status here.
                </p>
                <Link to="/category/all-products" className="inline-block pt-2">
                  <Button variant="primary" size="sm">Explore Catalogue</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {myOrders.map((order) => {
                  const statusMeta = getStatusMeta(order);
                  return (
                    <div
                      key={order._id}
                      onClick={() => navigate(`/account/orders/${order._id}`)}
                      className="bg-white border border-form-border/80 hover:border-form-black hover:shadow-md transition-all cursor-pointer"
                    >
                      {order.items.map((item, idx) => {
                        const itemImg =
                          item.image ||
                          item.product?.colors?.[0]?.images?.[0]?.url ||
                          'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=240&q=80';

                        return (
                          <div
                            key={idx}
                            className={`p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center ${
                              idx > 0 ? 'border-t border-form-border/40' : ''
                            }`}
                          >
                            <div className="md:col-span-5 flex items-center gap-4 min-w-0">
                              <img
                                src={itemImg}
                                alt={item.name}
                                className="w-16 h-20 object-cover bg-form-bone border border-form-border/50 shrink-0"
                              />
                              <div className="min-w-0 space-y-1">
                                <h3 className="font-sans text-xs sm:text-sm font-semibold text-form-black truncate">
                                  {item.name}
                                </h3>
                                <p className="font-mono text-[11px] text-form-muted">
                                  Color: {item.color} • Size: {item.size} • Qty: {item.quantity}
                                </p>
                                <p className="font-mono text-[10px] text-form-muted">
                                  #{order.orderNumber}
                                </p>
                              </div>
                            </div>

                            <div className="md:col-span-2 font-mono text-xs sm:text-sm font-bold text-form-black">
                              {formatPrice(item.price * item.quantity)}
                            </div>

                            <div className="md:col-span-5 flex flex-col gap-1">
                              <div className="flex items-center gap-2">
                                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${statusMeta.dot}`} />
                                <span className="font-sans text-xs sm:text-sm font-semibold text-form-black">
                                  {statusMeta.title}
                                </span>
                              </div>
                              <p className="text-[11px] text-form-muted pl-4.5">
                                {statusMeta.sub}
                              </p>
                              <span className="inline-flex items-center gap-0.5 text-xs font-mono font-bold text-form-copper pt-1">
                                Track Order <ChevronRight className="w-3.5 h-3.5" />
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            /* GUEST VIEW: Quick Login Prompt + Guest Order Lookup */
            <div className="space-y-8">
              <div className="max-w-xl mx-auto bg-white border border-form-border p-6 text-center space-y-3 shadow-subtle">
                <p className="text-xs font-sans text-form-black">
                  Already have an account? Sign in to see &amp; track all your orders in one click.
                </p>
                <Link to="/login" className="inline-block">
                  <Button variant="copper" size="sm">Sign In to Track Orders →</Button>
                </Link>
              </div>

              <form
                onSubmit={handleGuestTrack}
                className="max-w-xl mx-auto bg-white border border-form-border p-6 sm:p-8 space-y-4 shadow-subtle"
              >
                <Input
                  label="Order Number *"
                  placeholder="e.g. FORM-ORD-000001"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
                  required
                />
                <Input
                  label="Email Address or Phone *"
                  placeholder="e.g. patron@gmail.com or 9876543210"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  required
                />
                {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}
                <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={isGuestLoading}>
                  Track Order →
                </Button>
              </form>

              {guestOrder && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-8 space-y-4">
                    <div className="bg-white border border-form-border divide-y divide-form-border">
                      {guestOrder.items?.map((item, idx) => {
                        const itemImg =
                          item.image ||
                          item.product?.colors?.[0]?.images?.[0]?.url ||
                          'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=300&q=80';
                        return (
                          <div key={idx} className="p-5 flex items-center justify-between gap-4">
                            <div className="space-y-1">
                              <h3 className="font-display text-sm font-bold uppercase text-form-black">
                                {item.name}
                              </h3>
                              <p className="text-xs text-form-muted">
                                {item.color} • Size {item.size} • Qty {item.quantity}
                              </p>
                              <p className="font-mono text-sm font-bold text-form-black pt-1">
                                {formatPrice(item.price * item.quantity)}
                              </p>
                            </div>
                            <img src={itemImg} alt={item.name} className="w-16 h-20 object-cover border border-form-border/60" />
                          </div>
                        );
                      })}

                      <div className="p-5 space-y-4">
                        <div className="relative pl-6 space-y-5">
                          <div className="absolute left-[9px] top-2 bottom-2 w-0.5 bg-form-copper" />
                          <div className="relative flex items-center gap-3">
                            <CheckCircle2 className="w-5 h-5 text-form-copper bg-white -left-6 absolute" />
                            <span className="font-sans text-xs sm:text-sm font-medium text-form-black">
                              Order Confirmed,{' '}
                              {new Date(guestOrder.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                          <div className="relative flex items-center gap-3">
                            <CheckCircle2 className="w-5 h-5 text-form-copper bg-white -left-6 absolute" />
                            <span className="font-sans text-xs sm:text-sm font-medium text-form-black uppercase">
                              {guestOrder.orderStatus}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setShowAllUpdates(true)}
                          className="inline-flex items-center gap-1 text-xs font-mono uppercase tracking-wider font-bold text-form-copper hover:underline pt-1"
                        >
                          <span>See All Updates</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <Link
                        to="/contact"
                        className="p-4 flex items-center justify-center gap-2 text-xs font-sans font-medium text-form-black hover:bg-form-bone/40"
                      >
                        <MessageSquare className="w-4 h-4 text-form-copper" />
                        <span>Chat with us</span>
                      </Link>
                    </div>

                    <div className="bg-white border border-form-border px-4 py-3 flex items-center justify-between text-xs font-mono text-form-muted">
                      <span>Order #{guestOrder.orderNumber}</span>
                      <button
                        type="button"
                        onClick={() => copyOrderNumber(guestOrder.orderNumber)}
                        className="inline-flex items-center gap-1 text-form-copper hover:underline font-semibold"
                      >
                        <Copy className="w-3.5 h-3.5" /> Copy
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-4 space-y-4">
                    <div className="bg-white border border-form-border">
                      <button
                        type="button"
                        onClick={() => setDeliveryOpen((o) => !o)}
                        className="w-full p-4 flex items-center justify-between text-left"
                      >
                        <div>
                          <h4 className="font-display uppercase tracking-wider text-xs font-bold text-form-black">
                            Delivery details
                          </h4>
                          <p className="text-xs text-form-muted font-sans mt-0.5">
                            {guestOrder.shippingAddress?.city}, {guestOrder.shippingAddress?.state}
                          </p>
                        </div>
                        <ChevronDown className={`w-4 h-4 text-form-muted ${deliveryOpen ? 'rotate-180' : ''}`} />
                      </button>
                    </div>
                    <div className="bg-white border border-form-border">
                      <button
                        type="button"
                        onClick={() => setPriceOpen((o) => !o)}
                        className="w-full p-4 flex items-center justify-between text-left"
                      >
                        <div>
                          <h4 className="font-display uppercase tracking-wider text-xs font-bold text-form-black">
                            Price details
                          </h4>
                          <p className="text-xs text-form-muted font-sans mt-0.5">
                            Total {formatPrice(guestOrder.total)}
                          </p>
                        </div>
                        <ChevronDown className={`w-4 h-4 text-form-muted ${priceOpen ? 'rotate-180' : ''}`} />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </Section>

      <TrackingUpdatesModal
        isOpen={showAllUpdates}
        onClose={() => setShowAllUpdates(false)}
        order={guestOrder}
      />
    </>
  );
};
