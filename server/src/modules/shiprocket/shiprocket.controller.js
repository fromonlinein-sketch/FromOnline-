import { Order } from '../orders/order.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import {
  checkServiceability,
  trackByAwb,
  shipOrderWorkflow,
} from './shiprocket.service.js';

/**
 * Public: GET /api/shipping/check?pincode=XXXXXX (and /api/v1/shipping/check)
 */
export const checkShippingPincode = asyncHandler(async (req, res) => {
  const { pincode, weight, cod } = req.query;
  if (!pincode) {
    throw new ApiError(400, 'pincode query parameter is required');
  }

  const data = await checkServiceability({
    deliveryPostcode: pincode,
    weight: weight ? Number(weight) : 0.5,
    cod: cod === '1' || cod === 'true' ? 1 : 0,
  });

  res.json({ success: true, data });
});

/**
 * Authenticated Customer / Admin: GET /api/orders/:id/track (and /api/v1/orders/:id/track)
 */
export const trackOrderShipment = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  const isOwner =
    (order.user && String(order.user) === String(req.user?._id)) ||
    (order.customerEmail && order.customerEmail.toLowerCase() === req.user?.email?.toLowerCase());

  if (req.user?.role !== 'admin' && !isOwner) {
    throw new ApiError(403, 'Access denied to track this order');
  }

  const awbCode = order.awbCode || order.tracking?.trackingNumber || '';
  if (!awbCode) {
    return res.json({
      success: true,
      data: {
        orderId: order._id,
        orderNumber: order.orderNumber,
        orderStatus: order.orderStatus,
        shippingStatus: order.shippingStatus || 'pending_shipment',
        awbCode: '',
        courierName: order.courierName || order.tracking?.carrier || '',
        trackingUrl: order.tracking?.trackingUrl || '',
        currentStatus: order.orderStatus === 'placed' ? 'Awaiting courier assignment' : order.orderStatus,
        etd: '',
        activities: (order.tracking?.statusUpdates || []).map((u) => ({
          date: u.timestamp,
          status: u.message || u.status,
          location: '',
        })),
        liveSynced: false,
      },
    });
  }

  try {
    const live = await trackByAwb(awbCode);
    return res.json({
      success: true,
      data: {
        orderId: order._id,
        orderNumber: order.orderNumber,
        orderStatus: order.orderStatus,
        shippingStatus: order.shippingStatus || 'pickup_scheduled',
        awbCode: live.awbCode,
        courierName: live.courierName || order.courierName || order.tracking?.carrier || '',
        trackingUrl: live.trackingUrl || order.tracking?.trackingUrl || '',
        currentStatus: live.currentStatus || order.orderStatus,
        etd: live.etd || '',
        origin: live.origin || '',
        destination: live.destination || '',
        activities: live.activities,
        liveSynced: true,
      },
    });
  } catch (err) {
    console.warn(`[Shiprocket] Live track failed for AWB ${awbCode}:`, err.message);
    return res.json({
      success: true,
      data: {
        orderId: order._id,
        orderNumber: order.orderNumber,
        orderStatus: order.orderStatus,
        shippingStatus: order.shippingStatus || 'pending_shipment',
        awbCode,
        courierName: order.courierName || order.tracking?.carrier || '',
        trackingUrl: order.tracking?.trackingUrl || `https://shiprocket.co/tracking/${awbCode}`,
        currentStatus: order.orderStatus,
        etd: '',
        activities: (order.tracking?.statusUpdates || []).map((u) => ({
          date: u.timestamp,
          status: u.message || u.status,
          location: '',
        })),
        liveSynced: false,
        syncError: err.message,
      },
    });
  }
});

/**
 * Admin: POST /api/admin/orders/:id/ship (and /api/v1/admin/orders/:id/ship)
 * Retries or triggers Shiprocket shipment creation -> AWB assignment -> pickup scheduling.
 */
export const adminShipOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  if (['cancelled', 'returned'].includes(order.orderStatus)) {
    throw new ApiError(400, `Cannot ship an order in "${order.orderStatus}" status`);
  }

  if (order.paymentMethod === 'RAZORPAY' && order.paymentStatus !== 'PAID') {
    throw new ApiError(400, 'Cannot ship unpaid Razorpay order before payment is verified');
  }

  const result = await shipOrderWorkflow(order, { throwOnError: true });

  res.json({
    success: true,
    message: `Shipment scheduled via ${result.order.courierName || 'Shiprocket'} (AWB: ${result.order.awbCode})`,
    data: result.order,
  });
});
