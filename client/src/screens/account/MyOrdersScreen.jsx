import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Package, Star, ChevronRight, RotateCcw, Truck, Loader2, AlertCircle } from 'lucide-react';
import { ordersApi } from '@/api/orders.api';
import { formatPrice } from '@/utils/formatPrice';
import { Loader } from '@/components/ui/Loader';
import { Button } from '@/components/ui/Button';

export const MyOrdersScreen = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [liveTrackingMap, setLiveTrackingMap] = useState({});
  const [trackingLoadingId, setTrackingLoadingId] = useState(null);
  const [trackingErrorMap, setTrackingErrorMap] = useState({});

  const handleLiveTrack = async (orderId) => {
    try {
      setTrackingLoadingId(orderId);
      setTrackingErrorMap((prev) => ({ ...prev, [orderId]: '' }));
      const res = await ordersApi.getLiveTracking(orderId);
      setLiveTrackingMap((prev) => ({ ...prev, [orderId]: res?.data }));
    } catch (err) {
      setTrackingErrorMap((prev) => ({
        ...prev,
        [orderId]: err.message || 'Unable to fetch live tracking',
      }));
    } finally {
      setTrackingLoadingId(null);
    }
  };

  const { data, isLoading } = useQuery({
    queryKey: ['my-orders'],
    queryFn: () => ordersApi.getMyOrders(),
  });

  const orders = data?.data || [];

  const activeOrders = useMemo(
    () => orders.filter((o) => ['placed', 'packed', 'shipped'].includes(o.orderStatus)),
    [orders]
  );
  const previousOrders = useMemo(
    () => orders.filter((o) => ['delivered', 'cancelled', 'returned'].includes(o.orderStatus)),
    [orders]
  );

  const displayedOrders =
    activeTab === 'active'
      ? activeOrders
      : activeTab === 'previous'
      ? previousOrders
      : orders;

  if (isLoading) return <Loader text="Retrieving orders..." />;

  if (orders.length === 0) {
    return (
      <div className="text-center py-16 space-y-3">
        <Package className="w-10 h-10 text-form-muted mx-auto" />
        <h3 className="font-display uppercase text-sm font-bold text-form-black">
          No Orders Placed Yet
        </h3>
        <p className="text-xs text-form-muted">
          Your order history and tracking updates will appear here.
        </p>
        <Link to="/category/all-products" className="inline-block pt-2">
          <Button variant="primary" size="sm">
            Explore Pieces
          </Button>
        </Link>
      </div>
    );
  }

  const getStatusMeta = (order) => {
    const dateStr = new Date(order.updatedAt || order.createdAt).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    });
    switch (order.orderStatus) {
      case 'delivered':
        return {
          dot: 'bg-emerald-500',
          title: `Delivered on ${dateStr}`,
          sub: 'Your item has been delivered',
        };
      case 'shipped':
        return {
          dot: 'bg-amber-500',
          title: `Shipped on ${dateStr}`,
          sub: 'Your order is on the way',
        };
      case 'out_for_delivery':
        return {
          dot: 'bg-form-copper',
          title: `Out For Delivery (${dateStr})`,
          sub: 'Your item is out for delivery today',
        };
      case 'packed':
        return {
          dot: 'bg-amber-500',
          title: `Packed on ${dateStr}`,
          sub: 'Ready for courier dispatch',
        };
      case 'cancelled':
        return {
          dot: 'bg-rose-500',
          title: `Cancelled on ${dateStr}`,
          sub: order.cancellationReason || 'Order was cancelled',
        };
      case 'returned':
        return {
          dot: 'bg-rose-500',
          title: `Return Requested (${dateStr})`,
          sub: order.returnDetails?.reason || 'Pickup scheduled',
        };
      default:
        return {
          dot: 'bg-emerald-500',
          title: `Order Placed on ${dateStr}`,
          sub: 'Your order has been confirmed',
        };
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-form-border/60 pb-3">
        <h2 className="font-display uppercase tracking-wider text-sm font-bold text-form-black">
          My Orders ({orders.length})
        </h2>

        <div className="flex items-center gap-1.5">
          {[
            { id: 'all', label: `All (${orders.length})` },
            { id: 'active', label: `Active (${activeOrders.length})` },
            { id: 'previous', label: `Previous (${previousOrders.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider transition-colors border ${
                activeTab === tab.id
                  ? 'bg-form-black text-white border-form-black font-bold'
                  : 'bg-white text-form-black/70 border-form-border hover:border-form-black'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Flipkart-style Order Rows */}
      {displayedOrders.length === 0 ? (
        <p className="text-xs text-form-muted font-mono py-10 text-center">
          No orders in this category.
        </p>
      ) : (
        <div className="space-y-3">
          {displayedOrders.map((order) => {
            const statusMeta = getStatusMeta(order);
            return (
              <div
                key={order._id}
                className="bg-white border border-form-border/70 hover:shadow-md transition-shadow"
              >
                {order.items.map((item, idx) => {
                  const itemSlug = item.slug || item.product?.slug;
                  const itemImg =
                    item.image ||
                    item.product?.colors?.[0]?.images?.[0]?.url ||
                    'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=240&q=80';
                  const productUrl = itemSlug
                    ? `/product/${itemSlug}`
                    : `/search?q=${encodeURIComponent(item.name)}`;

                  return (
                    <div
                      key={idx}
                      className={`p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center ${
                        idx > 0 ? 'border-t border-form-border/40' : ''
                      }`}
                    >
                      {/* Left: Product Thumbnail + Title (clicks to Product Page) */}
                      <div className="md:col-span-5 flex items-center gap-4 min-w-0">
                        <Link to={productUrl} className="shrink-0 group">
                          <img
                            src={itemImg}
                            alt={item.name}
                            className="w-16 h-20 object-cover bg-form-bone border border-form-border/50 group-hover:opacity-85 transition-opacity"
                          />
                        </Link>
                        <div className="min-w-0 space-y-1">
                          <Link
                            to={productUrl}
                            className="font-sans text-xs sm:text-sm font-semibold text-form-black hover:text-form-copper transition-colors line-clamp-1 block"
                          >
                            {item.name}
                          </Link>
                          <p className="font-mono text-[11px] text-form-muted">
                            Color: {item.color} • Size: {item.size} • Qty: {item.quantity}
                          </p>
                          <p className="font-mono text-[10px] text-form-muted">
                            #{order.orderNumber}
                          </p>
                        </div>
                      </div>

                      {/* Middle: Price */}
                      <div className="md:col-span-2 font-mono text-xs sm:text-sm font-bold text-form-black">
                        {formatPrice(item.price * item.quantity)}
                      </div>

                      {/* Right: Flipkart-style Status Dot + Actions */}
                      <div className="md:col-span-5 flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-start justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${statusMeta.dot}`} />
                            <span className="font-sans text-xs sm:text-sm font-semibold text-form-black">
                              {statusMeta.title}
                            </span>
                          </div>
                          <p className="text-[11px] text-form-muted pl-4.5">
                            {statusMeta.sub}
                          </p>
                          {(order.awbCode || order.courierName || order.shippingStatus) && (
                            <div className="flex flex-wrap items-center gap-2 pl-4.5 pt-1 font-mono text-[10px] text-form-black/80">
                              <span className="px-1.5 py-0.5 bg-form-bone border border-form-border/60 uppercase">
                                {String(order.shippingStatus || 'pending_shipment').replace(/_/g, ' ')}
                              </span>
                              {(order.courierName || order.tracking?.carrier) && (
                                <span>{order.courierName || order.tracking?.carrier}</span>
                              )}
                              {(order.awbCode || order.tracking?.trackingNumber) && (
                                <span className="text-form-copper font-bold">
                                  AWB: {order.awbCode || order.tracking?.trackingNumber}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          {order.orderStatus === 'delivered' && (
                            <>
                              <Link
                                to={productUrl}
                                className="inline-flex items-center gap-1 text-xs font-sans font-semibold text-blue-600 hover:underline"
                              >
                                <Star className="w-3.5 h-3.5 fill-blue-600" /> Rate &amp; Review Product
                              </Link>
                              <Link
                                to={`/account/orders/${order._id}?action=return`}
                                className="inline-flex items-center gap-1 text-xs font-sans font-semibold text-form-copper hover:underline"
                              >
                                <RotateCcw className="w-3 h-3" /> Return
                              </Link>
                            </>
                          )}
                          {idx === 0 && (
                            <button
                              type="button"
                              onClick={() => handleLiveTrack(order._id)}
                              disabled={trackingLoadingId === order._id}
                              className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-form-copper hover:underline disabled:opacity-50"
                            >
                              {trackingLoadingId === order._id ? (
                                <>
                                  <Loader2 className="w-3 h-3 animate-spin" /> Checking...
                                </>
                              ) : (
                                <>
                                  <Truck className="w-3 h-3" /> Live Track
                                </>
                              )}
                            </button>
                          )}
                          <Link
                            to={`/account/orders/${order._id}`}
                            className="inline-flex items-center gap-0.5 text-xs font-mono font-semibold text-form-black hover:text-form-copper"
                          >
                            Track &amp; Details <ChevronRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {(trackingErrorMap[order._id] || liveTrackingMap[order._id]) && (
                  <div className="px-4 sm:px-5 py-3 bg-form-cream/60 border-t border-form-border/50 text-xs font-mono">
                    {trackingErrorMap[order._id] ? (
                      <div className="flex items-center gap-1.5 text-rose-600">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{trackingErrorMap[order._id]}</span>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-form-black">
                            Live Status: {liveTrackingMap[order._id].currentStatus || liveTrackingMap[order._id].shippingStatus}
                          </span>
                          {liveTrackingMap[order._id].awbCode && (
                            <span className="text-form-copper font-bold">
                              AWB: {liveTrackingMap[order._id].awbCode}
                            </span>
                          )}
                        </div>
                        {liveTrackingMap[order._id].etd && (
                          <p className="text-[11px] text-form-muted">
                            Estimated Delivery: {liveTrackingMap[order._id].etd}
                          </p>
                        )}
                        {liveTrackingMap[order._id].activities?.[0] && (
                          <p className="text-[11px] text-form-black/80">
                            Latest: {liveTrackingMap[order._id].activities[0].status}
                            {liveTrackingMap[order._id].activities[0].location
                              ? ` (${liveTrackingMap[order._id].activities[0].location})`
                              : ''}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
