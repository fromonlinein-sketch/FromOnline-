import React, { useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Printer,
  Mail,
  CheckCircle2,
  RotateCcw,
  ExternalLink,
  ChevronRight,
  ChevronDown,
  MessageSquare,
  Copy,
  Truck,
  Loader2,
} from 'lucide-react';
import { ordersApi } from '@/api/orders.api';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { formatPrice } from '@/utils/formatPrice';
import { Loader } from '@/components/ui/Loader';
import { Button } from '@/components/ui/Button';
import { TrackingUpdatesModal } from '@/components/order/TrackingUpdatesModal';
import { useUIStore } from '@/store/ui.store';

const RETURN_REASONS = [
  "Size doesn't fit (Too small / Too large)",
  'Quality not as expected',
  'Received wrong item / color',
  'Damaged or defective product',
  'Changed my mind',
];

export const OrderDetailScreen = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { addToast } = useUIStore();
  const { data: settingsData } = useSiteSettings();
  const settings = settingsData?.data;
  const cancelWindowDays = settings?.cancelWindowDays ?? 7;

  const [cancelReason, setCancelReason] = useState('');
  const [showCancel, setShowCancel] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isSendingInvoice, setIsSendingInvoice] = useState(false);

  const [showAllUpdates, setShowAllUpdates] = useState(false);
  const [deliveryOpen, setDeliveryOpen] = useState(true);
  const [priceOpen, setPriceOpen] = useState(true);
  const [liveTrack, setLiveTrack] = useState(null);
  const [isTrackingLive, setIsTrackingLive] = useState(false);

  // Flipkart-style Return Questionnaire state
  const [showReturnForm, setShowReturnForm] = useState(searchParams.get('action') === 'return');
  const [returnReason, setReturnReason] = useState(RETURN_REASONS[0]);
  const [returnResolution, setReturnResolution] = useState('exchange');
  const [returnComments, setReturnComments] = useState('');
  const [isReturning, setIsReturning] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['order-detail', id],
    queryFn: () => ordersApi.getOrderDetail(id),
  });

  const order = data?.data;

  if (isLoading) return <Loader text="Loading order details..." />;
  if (!order) return <p className="text-xs text-form-muted">Order not found.</p>;

  const handleCancelOrder = async () => {
    try {
      setIsCancelling(true);
      await ordersApi.cancelOrder(order._id, cancelReason || 'Customer requested cancellation');
      addToast({ type: 'success', message: 'Order has been cancelled successfully.' });
      setShowCancel(false);
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    } finally {
      setIsCancelling(false);
    }
  };

  const handleReturnSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsReturning(true);
      await ordersApi.returnOrder(order._id, {
        reason: returnReason,
        resolution: returnResolution,
        comments: returnComments,
      });
      addToast({
        type: 'success',
        message: 'Return / exchange request submitted! Pickup will be scheduled within 24-48 hrs.',
      });
      setShowReturnForm(false);
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message || 'Could not submit return request' });
    } finally {
      setIsReturning(false);
    }
  };

  const handleSendInvoice = async () => {
    try {
      setIsSendingInvoice(true);
      await ordersApi.sendInvoice(order._id);
      addToast({ type: 'success', message: `Invoice sent to ${order.customerEmail}` });
    } catch (err) {
      addToast({ type: 'error', message: err.message || 'Could not send invoice email' });
    } finally {
      setIsSendingInvoice(false);
    }
  };

  const handleRefreshLiveTracking = async () => {
    try {
      setIsTrackingLive(true);
      const res = await ordersApi.getLiveTracking(order._id);
      setLiveTrack(res?.data || null);
    } catch (err) {
      addToast({ type: 'error', message: err.message || 'Unable to fetch live Shiprocket tracking' });
    } finally {
      setIsTrackingLive(false);
    }
  };

  const copyOrderNumber = () => {
    navigator.clipboard?.writeText(order.orderNumber);
    addToast({ type: 'success', message: 'Order ID copied!', duration: 2000 });
  };

  const daysSinceOrder = (Date.now() - new Date(order.createdAt).getTime()) / (1000 * 60 * 60 * 24);
  const canCancel = ['placed', 'packed'].includes(order.orderStatus) && daysSinceOrder <= cancelWindowDays;
  const canReturn = order.orderStatus === 'delivered';

  const placedDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
  });
  const latestDate = new Date(order.updatedAt || order.createdAt).toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
  });

  const statusTimelineLabel =
    order.orderStatus === 'delivered'
      ? `Delivered, ${latestDate}`
      : order.orderStatus === 'out_for_delivery'
      ? `Out For Delivery, ${latestDate}`
      : order.orderStatus === 'shipped'
      ? `Shipped, ${latestDate}`
      : order.orderStatus === 'packed'
      ? `Packed, ${latestDate}`
      : order.orderStatus === 'cancelled'
      ? `Cancelled, ${latestDate}`
      : order.orderStatus === 'returned'
      ? `Return Requested, ${latestDate}`
      : `Awaiting Dispatch`;

  return (
    <div className="space-y-5">
      {/* Flipkart-style Breadcrumb */}
      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-sans text-form-muted border-b border-form-border/60 pb-3">
        <Link to="/" className="hover:text-form-black">Home</Link>
        <ChevronRight className="w-3 h-3" />
        <Link to="/account" className="hover:text-form-black">My Account</Link>
        <ChevronRight className="w-3 h-3" />
        <Link to="/account/orders" className="hover:text-form-black">My Orders</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-form-black font-semibold">#{order.orderNumber}</span>
      </div>

      {/* 2-Column Flipkart Order Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Items + Green Timeline + Chat + Cancel/Invoice */}
        <div className="lg:col-span-8 space-y-4">
          {/* Product Summary Card(s) */}
          <div className="bg-white border border-form-border divide-y divide-form-border">
            {order.items.map((item, idx) => {
              const itemSlug = item.slug || item.product?.slug;
              const itemImg =
                item.image ||
                item.product?.colors?.[0]?.images?.[0]?.url ||
                'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=300&q=80';
              const productUrl = itemSlug
                ? `/product/${itemSlug}`
                : `/search?q=${encodeURIComponent(item.name)}`;

              return (
                <Link
                  key={idx}
                  to={productUrl}
                  className="p-5 flex items-center justify-between gap-4 group hover:bg-form-bone/25 transition-colors block"
                >
                  <div className="space-y-1 min-w-0">
                    <h3 className="font-sans text-sm sm:text-base font-semibold text-form-black group-hover:text-form-copper transition-colors">
                      {item.name}
                    </h3>
                    <p className="text-xs text-form-muted font-sans">
                      Color: {item.color} • Size: {item.size} • Qty: {item.quantity}
                    </p>
                    <p className="text-[11px] text-form-muted font-mono">
                      Seller: FROM Official
                    </p>
                    <p className="font-mono text-sm sm:text-base font-bold text-form-black pt-1">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                  <img
                    src={itemImg}
                    alt={item.name}
                    className="w-16 h-20 sm:w-20 sm:h-24 object-cover bg-form-bone border border-form-border/60 shrink-0 group-hover:scale-105 transition-transform"
                  />
                </Link>
              );
            })}

            {/* Vertical Green Checkmark Timeline (Flipkart Style) */}
            <div id="tracking" className="p-5 space-y-4 bg-white">
              <div className="relative pl-6 space-y-5">
                {/* Vertical FROM copper line */}
                <div
                  className={`absolute left-[9px] top-2 bottom-2 w-0.5 ${
                    ['cancelled', 'returned'].includes(order.orderStatus)
                      ? 'bg-rose-400'
                      : 'bg-form-copper'
                  }`}
                />

                {/* Step 1: Order Confirmed */}
                <div className="relative flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-form-copper bg-white -left-6 absolute" />
                  <span className="font-sans text-xs sm:text-sm font-medium text-form-black">
                    Order Confirmed, {placedDate}
                  </span>
                </div>

                {/* Step 2: Current / Delivered status */}
                <div className="relative flex items-center gap-3">
                  <CheckCircle2
                    className={`w-5 h-5 bg-white -left-6 absolute ${
                      ['cancelled', 'returned'].includes(order.orderStatus)
                        ? 'text-rose-500'
                        : 'text-form-copper'
                    }`}
                  />
                  <span className="font-sans text-xs sm:text-sm font-medium text-form-black">
                    {statusTimelineLabel}
                  </span>
                </div>
              </div>

              {/* See All Updates & Live Shiprocket Tracking */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAllUpdates(true)}
                  className="inline-flex items-center gap-1 text-xs font-mono uppercase tracking-wider font-bold text-form-copper hover:underline"
                >
                  <span>See All Updates</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleRefreshLiveTracking}
                  disabled={isTrackingLive}
                  className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider font-bold text-form-black hover:text-form-copper disabled:opacity-50"
                >
                  {isTrackingLive ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Truck className="w-3.5 h-3.5" />
                  )}
                  <span>{isTrackingLive ? 'Syncing Courier...' : 'Live Shiprocket Track'}</span>
                </button>
              </div>

              {(order.awbCode || order.courierName || order.shippingStatus) && (
                <div className="p-3 bg-form-cream/60 border border-form-border/60 text-xs font-mono space-y-1">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span>
                      <strong>Shipping Status:</strong>{' '}
                      {String(order.shippingStatus || 'pending_shipment').replace(/_/g, ' ').toUpperCase()}
                    </span>
                    {(order.courierName || order.tracking?.carrier) && (
                      <span>
                        <strong>Courier:</strong> {order.courierName || order.tracking?.carrier}
                      </span>
                    )}
                    {(order.awbCode || order.tracking?.trackingNumber) && (
                      <span className="text-form-copper font-bold">
                        AWB: {order.awbCode || order.tracking?.trackingNumber}
                      </span>
                    )}
                  </div>
                  {liveTrack && (
                    <div className="pt-1.5 border-t border-form-border/40 space-y-1 text-[11px]">
                      <p className="font-bold text-form-black">
                        Courier Update: {liveTrack.currentStatus}
                        {liveTrack.etd ? ` • ETD: ${liveTrack.etd}` : ''}
                      </p>
                      {(liveTrack.activities || []).slice(0, 4).map((act, i) => (
                        <p key={i} className="text-form-muted">
                          • {act.status}
                          {act.location ? ` (${act.location})` : ''}
                          {act.date ? ` — ${act.date}` : ''}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Chat with us row */}
            <Link
              to="/contact"
              className="p-4 flex items-center justify-center gap-2 text-xs sm:text-sm font-sans font-medium text-form-black hover:bg-form-bone/40 transition-colors"
            >
              <MessageSquare className="w-4 h-4 text-form-black/70" />
              <span>Chat with us</span>
            </Link>
          </div>

          {/* Copyable Order # */}
          <div className="bg-white border border-form-border px-4 py-3 flex items-center justify-between text-xs font-mono text-form-muted">
            <span>Order #{order.orderNumber}</span>
            <button
              type="button"
              onClick={copyOrderNumber}
              className="inline-flex items-center gap-1 text-form-copper hover:underline font-semibold"
            >
              <Copy className="w-3.5 h-3.5" /> Copy
            </button>
          </div>

          {/* Flipkart-Style Return / Exchange Questionnaire (when Delivered) */}
          {canReturn && (
            <div className="bg-white border border-form-border p-5">
              {showReturnForm ? (
                <form onSubmit={handleReturnSubmit} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display text-xs uppercase tracking-wider font-bold text-form-black">
                      Return / Exchange Request (7-Day Easy Returns)
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowReturnForm(false)}
                      className="text-xs font-mono text-form-muted hover:text-form-black"
                    >
                      Close
                    </button>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-mono font-bold text-form-black">
                      1. Why are you returning this order?
                    </p>
                    <div className="space-y-2">
                      {RETURN_REASONS.map((reason) => (
                        <label key={reason} className="flex items-center gap-2.5 text-xs font-sans text-form-black cursor-pointer">
                          <input
                            type="radio"
                            name="returnReason"
                            value={reason}
                            checked={returnReason === reason}
                            onChange={() => setReturnReason(reason)}
                            className="accent-form-copper"
                          />
                          <span>{reason}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-mono font-bold text-form-black">
                      2. What would you like to do?
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[
                        { id: 'exchange', title: 'Exchange Size / Piece', desc: 'Doorstep pickup & free replacement' },
                        { id: 'refund', title: 'Full Refund', desc: 'Refund to original payment method / UPI' },
                      ].map((opt) => (
                        <label
                          key={opt.id}
                          className={`p-3 border cursor-pointer flex items-start gap-2.5 transition-colors ${
                            returnResolution === opt.id
                              ? 'border-form-black bg-form-bone/40'
                              : 'border-form-border bg-white'
                          }`}
                        >
                          <input
                            type="radio"
                            name="returnResolution"
                            value={opt.id}
                            checked={returnResolution === opt.id}
                            onChange={() => setReturnResolution(opt.id)}
                            className="mt-0.5 accent-form-copper"
                          />
                          <div>
                            <p className="text-xs font-display font-bold uppercase">{opt.title}</p>
                            <p className="text-[10px] text-form-muted font-sans">{opt.desc}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono font-bold text-form-black block">
                      3. Additional comments (optional)
                    </label>
                    <textarea
                      rows={2}
                      value={returnComments}
                      onChange={(e) => setReturnComments(e.target.value)}
                      placeholder="Tell us size needed or any issue details..."
                      className="w-full px-3 py-2 bg-white border border-form-border text-xs font-sans focus:outline-none focus:border-form-black"
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button type="submit" variant="copper" size="sm" isLoading={isReturning}>
                      Submit Return Request
                    </Button>
                    <Button type="button" variant="secondary" size="sm" onClick={() => setShowReturnForm(false)}>
                      Cancel
                    </Button>
                  </div>
                </form>
              ) : (
                <Button variant="outline" size="sm" onClick={() => setShowReturnForm(true)}>
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Return / Exchange Order
                </Button>
              )}
            </div>
          )}

          {/* Bottom Actions: Cancel (left, within admin-configured days) & Invoice Always Shown (opposite right side) */}
          <div className="bg-white border border-form-border p-4 space-y-4">
            {canCancel && showCancel && (
              <div className="p-4 bg-rose-50 border border-rose-200 space-y-3">
                <h4 className="text-xs font-mono font-bold text-rose-800 uppercase">
                  Confirm Cancellation
                </h4>
                <input
                  type="text"
                  placeholder="Reason for cancellation (optional)"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-rose-300 text-xs font-mono focus:outline-none"
                />
                <div className="flex gap-2">
                  <Button variant="danger" size="sm" onClick={handleCancelOrder} isLoading={isCancelling}>
                    Confirm Cancellation
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => setShowCancel(false)}>
                    Keep Order
                  </Button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                {canCancel && !showCancel && (
                  <Button variant="outline" size="sm" onClick={() => setShowCancel(true)}>
                    Cancel Order
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleSendInvoice}
                  isLoading={isSendingInvoice}
                >
                  <Mail className="w-3.5 h-3.5 mr-1.5" /> Email Invoice
                </Button>
                <Button variant="primary" size="sm" onClick={() => window.print()}>
                  <Printer className="w-3.5 h-3.5 mr-1.5" /> Print Invoice
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Collapsible Delivery Details + Price Details (Flipkart Style) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Delivery Details Card */}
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
                  {order.orderStatus === 'delivered' ? 'Delivered' : 'Shipping'} to {order.shippingAddress.name} at {order.shippingAddress.city}
                </p>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-form-muted transition-transform ${deliveryOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {deliveryOpen && (
              <div className="px-4 pb-4 pt-2 border-t border-form-border/50 text-xs font-mono space-y-1 text-form-black/80">
                <p className="font-bold text-form-black">{order.shippingAddress.name}</p>
                <p>{order.shippingAddress.street}</p>
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
                </p>
                <p>Phone: {order.shippingAddress.phone}</p>
              </div>
            )}
          </div>

          {/* Price Details Card */}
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
                  {order.paymentStatus === 'PAID' ? 'Paid' : 'Payable'} {formatPrice(order.total)} by {order.paymentMethod}
                </p>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-form-muted transition-transform ${priceOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {priceOpen && (
              <div className="px-4 pb-4 pt-2 border-t border-form-border/50 font-mono text-xs space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>
                {order.prepaidDiscountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>5% Prepaid Discount</span>
                    <span>-{formatPrice(order.prepaidDiscountAmount)}</span>
                  </div>
                )}
                {order.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Coupon Discount</span>
                    <span>-{formatPrice(order.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span className="text-emerald-600">FREE</span>
                </div>
                <div className="border-t border-form-border pt-2 flex justify-between font-bold text-sm text-form-black">
                  <span>Total</span>
                  <span className="text-form-copper">{formatPrice(order.total)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <TrackingUpdatesModal
        isOpen={showAllUpdates}
        onClose={() => setShowAllUpdates(false)}
        order={order}
      />
    </div>
  );
};
