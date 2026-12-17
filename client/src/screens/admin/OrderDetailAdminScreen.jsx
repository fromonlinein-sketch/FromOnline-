import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Save, Printer, CheckCircle2, Truck, Loader2 } from 'lucide-react';
import { ordersApi } from '@/api/orders.api';
import { useUIStore } from '@/store/ui.store';
import { formatPrice } from '@/utils/formatPrice';
import { Badge } from '@/components/ui/Badge';
import { Loader } from '@/components/ui/Loader';

export const OrderDetailAdminScreen = () => {
  const { id } = useParams();
  const { addToast } = useUIStore();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-order-detail', id],
    queryFn: () => ordersApi.getOrderDetail(id),
  });

  const order = data?.data;

  const [orderStatus, setOrderStatus] = useState('');
  const [carrier, setCarrier] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelBox, setShowCancelBox] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isShipping, setIsShipping] = useState(false);

  React.useEffect(() => {
    if (order) {
      setOrderStatus(order.orderStatus);
      setCarrier(order.courierName || order.tracking?.carrier || 'Delhivery');
      setTrackingNumber(order.awbCode || order.tracking?.trackingNumber || '');
    }
  }, [order]);

  const handleShipViaShiprocket = async () => {
    try {
      setIsShipping(true);
      const res = await ordersApi.shipOrderAdmin(id);
      addToast({ type: 'success', message: res?.message || 'Shipment scheduled via Shiprocket' });
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message || 'Shiprocket dispatch failed' });
    } finally {
      setIsShipping(false);
    }
  };

  if (isLoading) return <Loader text="Loading order details..." />;
  if (!order) return <p className="text-gray-400 font-mono">Order not found</p>;

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      setIsUpdating(true);
      await ordersApi.updateStatus(id, {
        orderStatus,
        carrier,
        trackingNumber,
      });
      addToast({ type: 'success', message: 'Order status updated' });
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAdminCancel = async () => {
    try {
      setIsUpdating(true);
      await ordersApi.updateStatus(id, {
        orderStatus: 'cancelled',
        note: cancelReason || 'Cancelled by FROM Admin',
      });
      addToast({ type: 'success', message: 'Order cancelled and stock restored' });
      setShowCancelBox(false);
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    } finally {
      setIsUpdating(false);
    }
  };

  const ADMIN_STAGES = [
    { key: 'placed', label: 'Order Confirmed' },
    { key: 'packed', label: 'Packed' },
    { key: 'shipped', label: 'Shipped' },
    { key: 'out_for_delivery', label: 'Out For Delivery' },
    { key: 'delivered', label: 'Delivered' },
  ];
  const stageIdx = ADMIN_STAGES.findIndex((s) => s.key === order.orderStatus);

  const handleQuickStage = async (stageKey) => {
    try {
      setIsUpdating(true);
      await ordersApi.updateStatus(id, {
        orderStatus: stageKey,
        carrier,
        trackingNumber,
      });
      addToast({ type: 'success', message: `Stage marked: ${stageKey.replace(/_/g, ' ')}` });
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between border-b border-[#262a38] pb-4">
        <Link to="/admin/orders" className="flex items-center gap-1.5 text-xs font-mono text-gray-400 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> Back to Orders
        </Link>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1f2330] text-xs font-mono text-gray-300 hover:text-white"
        >
          <Printer className="w-3.5 h-3.5" /> Printable Invoice
        </button>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-form-copper font-bold">
            Order #{order.orderNumber}
          </span>
          <h1 className="font-display font-extrabold text-2xl uppercase tracking-wider text-white">
            {order.customerName}
          </h1>
        </div>
        <Badge variant={order.orderStatus === 'delivered' ? 'success' : order.orderStatus === 'cancelled' ? 'danger' : 'default'}>
          {order.orderStatus}
        </Badge>
      </div>

      {/* 1-Click Stage Checklist (Admin marks completed / pending stages) */}
      <div className="p-6 bg-[#171922] border border-[#262a38] rounded-xl space-y-3">
        <h3 className="font-display uppercase tracking-wider text-xs font-bold text-white border-b border-[#262a38] pb-3">
          Tracking Stages Checklist (Click to Mark Completed)
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {ADMIN_STAGES.map((st, idx) => {
            const isDone = stageIdx >= idx;
            return (
              <button
                key={st.key}
                type="button"
                disabled={isUpdating}
                onClick={() => handleQuickStage(st.key)}
                className={`p-3 rounded-lg border text-left transition-all flex items-center gap-2 text-xs font-mono ${
                  isDone
                    ? 'bg-form-copper/20 border-form-copper text-white font-bold'
                    : 'bg-[#101217] border-[#2d3243] text-gray-400 hover:border-gray-500'
                }`}
              >
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 ${isDone ? 'text-form-copper' : 'text-gray-600'}`}
                />
                <span className="truncate">{st.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Shiprocket Dispatch & AWB Card */}
      <div className="p-6 bg-[#171922] border border-[#262a38] rounded-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#262a38] pb-3">
          <h3 className="font-display uppercase tracking-wider text-xs font-bold text-white flex items-center gap-2">
            <Truck className="w-4 h-4 text-form-copper" /> Shiprocket Shipping Details
          </h3>
          <button
            type="button"
            onClick={handleShipViaShiprocket}
            disabled={
              isShipping ||
              Boolean(order.awbCode) ||
              ['cancelled', 'returned', 'delivered'].includes(order.orderStatus) ||
              (order.paymentMethod === 'RAZORPAY' && order.paymentStatus !== 'PAID')
            }
            className="px-3.5 py-1.5 rounded bg-form-copper hover:bg-form-saffron text-white font-mono text-xs font-bold uppercase transition-colors disabled:opacity-40 inline-flex items-center gap-1.5"
          >
            {isShipping ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Truck className="w-3.5 h-3.5" />}
            <span>
              {order.awbCode
                ? 'AWB Assigned'
                : isShipping
                ? 'Scheduling...'
                : 'Ship / Retry via Shiprocket'}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 font-mono text-xs">
          <div>
            <p className="text-gray-400 text-[10px] uppercase">Shipping Status</p>
            <p className="text-white font-bold uppercase mt-0.5">
              {String(order.shippingStatus || 'pending_shipment').replace(/_/g, ' ')}
            </p>
          </div>
          <div>
            <p className="text-gray-400 text-[10px] uppercase">Courier</p>
            <p className="text-white font-bold mt-0.5">
              {order.courierName || order.tracking?.carrier || '—'}
            </p>
          </div>
          <div>
            <p className="text-gray-400 text-[10px] uppercase">AWB Code</p>
            <p className="text-form-copper font-bold mt-0.5">
              {order.awbCode || order.tracking?.trackingNumber || '—'}
            </p>
          </div>
          <div>
            <p className="text-gray-400 text-[10px] uppercase">Shiprocket Order ID</p>
            <p className="text-gray-200 mt-0.5">{order.shiprocketOrderId || '—'}</p>
          </div>
          <div>
            <p className="text-gray-400 text-[10px] uppercase">Shipment ID</p>
            <p className="text-gray-200 mt-0.5">{order.shipmentId || '—'}</p>
          </div>
          <div>
            <p className="text-gray-400 text-[10px] uppercase">Shipping Charge</p>
            <p className="text-gray-200 mt-0.5">
              {order.shippingCharge ? formatPrice(order.shippingCharge) : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* Fulfillment Status Updater */}
      <form onSubmit={handleUpdate} className="p-6 bg-[#171922] border border-[#262a38] rounded-xl space-y-4">
        <h3 className="font-display uppercase tracking-wider text-xs font-bold text-white border-b border-[#262a38] pb-3">
          Update Fulfillment & Logistics
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs">
          <div>
            <label className="block text-gray-400 mb-1">Status</label>
            <select
              value={orderStatus}
              onChange={(e) => setOrderStatus(e.target.value)}
              className="w-full px-3 py-2 bg-[#101217] border border-[#2d3243] rounded text-white"
            >
              <option value="pending_payment">Pending Payment</option>
              <option value="placed">Placed</option>
              <option value="packed">Packed</option>
              <option value="shipped">Shipped</option>
              <option value="out_for_delivery">Out For Delivery</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
              <option value="returned">Returned</option>
            </select>
          </div>
          <div>
            <label className="block text-gray-400 mb-1">Carrier</label>
            <input
              type="text"
              value={carrier}
              onChange={(e) => setCarrier(e.target.value)}
              className="w-full px-3 py-2 bg-[#101217] border border-[#2d3243] rounded text-white"
            />
          </div>
          <div>
            <label className="block text-gray-400 mb-1">Tracking Number</label>
            <input
              type="text"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              className="w-full px-3 py-2 bg-[#101217] border border-[#2d3243] rounded text-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => setShowCancelBox((s) => !s)}
            disabled={isUpdating || ['cancelled', 'delivered', 'returned'].includes(order.orderStatus)}
            className="px-4 py-2 rounded border border-rose-500/50 text-rose-400 hover:bg-rose-500/10 font-mono text-xs font-bold uppercase transition-colors disabled:opacity-40"
          >
            Cancel Order (Admin)
          </button>

          <button
            type="submit"
            disabled={isUpdating}
            className="px-4 py-2 rounded bg-form-copper hover:bg-form-saffron text-white font-mono text-xs font-bold uppercase transition-colors flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" /> Save Changes
          </button>
        </div>

        {showCancelBox && (
          <div className="p-4 bg-rose-950/30 border border-rose-500/30 rounded-lg space-y-3">
            <p className="text-xs font-mono text-rose-300 font-bold uppercase">
              Confirm Admin Cancellation (Restores Stock &amp; Emails Customer)
            </p>
            <input
              type="text"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Cancellation reason (optional)"
              className="w-full px-3 py-2 bg-[#101217] border border-rose-500/40 rounded text-xs font-mono text-white"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleAdminCancel}
                disabled={isUpdating}
                className="px-4 py-2 rounded bg-rose-600 hover:bg-rose-700 text-white font-mono text-xs font-bold uppercase"
              >
                Confirm Cancel
              </button>
              <button
                type="button"
                onClick={() => setShowCancelBox(false)}
                className="px-4 py-2 rounded bg-[#202430] text-gray-300 font-mono text-xs"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </form>

      {/* Line Items */}
      <div className="p-6 bg-[#171922] border border-[#262a38] rounded-xl space-y-4">
        <h3 className="font-display uppercase tracking-wider text-xs font-bold text-white border-b border-[#262a38] pb-3">
          Ordered Line Items
        </h3>
        <div className="divide-y divide-[#202430]">
          {order.items.map((i, idx) => (
            <div key={idx} className="py-3 flex items-center justify-between text-xs font-mono">
              <div>
                <p className="font-bold text-white">{i.name}</p>
                <p className="text-gray-400 text-[11px]">{i.size} / {i.color} • SKU: {i.variantSku}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-white">{formatPrice(i.price * i.quantity)}</p>
                <p className="text-gray-400 text-[10px]">Qty: {i.quantity} × {formatPrice(i.price)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
