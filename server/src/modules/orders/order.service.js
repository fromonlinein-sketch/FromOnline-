import { Order } from './order.model.js';
import { Coupon } from '../coupons/coupon.model.js';
import { SiteSettings } from '../siteSettings/siteSettings.model.js';
import { validateAndDecrementStock, restoreStock } from '../products/product.service.js';
import { getNextSequence } from '../../utils/counter.util.js';
import { ApiError } from '../../utils/ApiError.js';
import { sendEmail } from '../../utils/sendEmail.js';
import { shipOrderWorkflow } from '../shiprocket/shiprocket.service.js';

export const sendOrderInvoiceEmail = async (order) => {
  if (!order?.customerEmail) return;
  const orderDate = new Date(order.createdAt || Date.now()).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const addr = order.shippingAddress || {};

  return sendEmail({
    to: order.customerEmail,
    subject: `FROM Invoice & Order Receipt — #${order.orderNumber}`,
    html: `
      <div style="font-family: sans-serif; max-width: 620px; margin: auto; padding: 24px; background: #0c0c0e; color: #f4f1ea;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #2a2a30; padding-bottom: 16px;">
          <h1 style="letter-spacing: 0.25em; font-size: 24px; text-transform: uppercase; margin: 0;">FROM</h1>
          <span style="color: #c85a2b; font-size: 12px; font-weight: bold;">TAX INVOICE</span>
        </div>
        <p style="color: #c85a2b; font-weight: bold; margin-top: 16px;">Invoice for Order #${order.orderNumber}</p>
        <p style="font-size: 13px; color: #dcd6ca;">Date: ${orderDate} | Status: ${String(order.orderStatus || 'placed').toUpperCase()}</p>
        <p style="font-size: 13px;">Hi ${order.customerName}, thank you for shopping with FROM. Here is your official order invoice:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0; color: #f4f1ea; font-size: 13px;">
          <thead>
            <tr style="border-bottom: 1px solid #333; text-align: left;">
              <th style="padding: 8px;">Item</th>
              <th style="padding: 8px;">Size/Color</th>
              <th style="padding: 8px;">Qty</th>
              <th style="padding: 8px;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${(order.items || [])
              .map(
                (i) => `
              <tr style="border-bottom: 1px solid #222;">
                <td style="padding: 8px;">${i.name}</td>
                <td style="padding: 8px;">${i.size} / ${i.color}</td>
                <td style="padding: 8px;">${i.quantity}</td>
                <td style="padding: 8px;">₹${i.price * i.quantity}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
        <p style="font-size: 13px;"><strong>Subtotal:</strong> ₹${order.subtotal}</p>
        ${order.prepaidDiscountAmount > 0 ? `<p style="color: #52c41a; font-size: 13px;"><strong>Prepaid Discount (5%):</strong> -₹${order.prepaidDiscountAmount}</p>` : ''}
        ${order.discountAmount > 0 ? `<p style="color: #52c41a; font-size: 13px;"><strong>Coupon Discount:</strong> -₹${order.discountAmount}</p>` : ''}
        <p style="font-size: 17px; margin-top: 8px;"><strong>Total Paid / Payable:</strong> ₹${order.total}</p>
        <p style="font-size: 12px; color: #dcd6ca;"><strong>Payment Method:</strong> ${order.paymentMethod} (${order.paymentStatus})</p>
        <p style="font-size: 12px; color: #dcd6ca;"><strong>Shipping To:</strong> ${addr.name || order.customerName}, ${addr.street || ''}, ${addr.city || ''}, ${addr.state || ''} - ${addr.pincode || ''}</p>
        <p style="color: #888; font-size: 12px; margin-top: 28px;">© 2026 FROM. All rights reserved.</p>
      </div>
    `,
  });
};

export const createNewOrder = async ({
  user,
  customerName,
  customerEmail,
  customerPhone,
  shippingAddress,
  items,
  paymentMethod,
  couponCode,
}) => {
  if (!items || items.length === 0) {
    throw new ApiError(400, 'Order must contain at least one item');
  }

  // 1. Only decrement inventory immediately for COD; for Online (RAZORPAY), defer until payment is verified
  const isOnlinePayment = paymentMethod === 'RAZORPAY';
  if (!isOnlinePayment) {
    await validateAndDecrementStock(items);
  }

  try {
    // 2. Calculate subtotal
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    // 3. Coupon calculation
    let discountAmount = 0;
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.trim().toUpperCase(), isActive: true });
      if (coupon) {
        if (!coupon.expiryDate || new Date(coupon.expiryDate) >= new Date()) {
          if (subtotal >= coupon.minOrderValue) {
            if (coupon.discountType === 'percentage') {
              discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
              if (coupon.maxDiscountAmount && discountAmount > coupon.maxDiscountAmount) {
                discountAmount = coupon.maxDiscountAmount;
              }
            } else {
              discountAmount = Math.min(coupon.discountValue, subtotal);
            }
            coupon.timesUsed += 1;
            await coupon.save();
          }
        }
      }
    }

    // 4. Prepaid discount (5% default from SiteSettings)
    let prepaidDiscountAmount = 0;
    const settings = await SiteSettings.findOne();
    const prepaidPercent = settings?.prepaidDiscountPercentage ?? 5;

    if (paymentMethod === 'RAZORPAY') {
      const discountedSubtotal = subtotal - discountAmount;
      prepaidDiscountAmount = Math.round((discountedSubtotal * prepaidPercent) / 100);
    }

    const shippingFee = 0; // Free shipping over India
    const total = Math.max(0, subtotal - discountAmount - prepaidDiscountAmount + shippingFee);

    // 5. Generate Order Number: FORM-ORD-<6 digits>
    const seq = await getNextSequence('ORDER_NUM', 6);
    const orderNumber = `FORM-ORD-${seq}`;

    // 6. Create Order record (Online payment stays pending_payment until payment is verified)
    const isOnline = paymentMethod === 'RAZORPAY';
    const initialStatus = isOnline ? 'pending_payment' : 'placed';

    const order = await Order.create({
      orderNumber,
      user: user?._id || null,
      customerName,
      customerEmail: customerEmail.toLowerCase(),
      customerPhone,
      shippingAddress,
      items,
      subtotal,
      shippingFee,
      discountAmount,
      prepaidDiscountAmount,
      couponCode: couponCode ? couponCode.toUpperCase() : null,
      total,
      paymentMethod,
      paymentStatus: 'PENDING',
      orderStatus: initialStatus,
      shippingStatus: isOnline ? 'pending_payment' : 'pending_shipment',
      tracking: {
        statusUpdates: [
          {
            status: initialStatus,
            message: isOnline
              ? 'Awaiting online payment confirmation'
              : 'Order received and confirmed (COD)',
            timestamp: new Date(),
          },
        ],
      },
    });

    // 7. For COD, auto-trigger Shiprocket & send invoice immediately; for Online, wait until payment is verified
    if (!isOnline) {
      await shipOrderWorkflow(order, { throwOnError: false });
      sendOrderInvoiceEmail(order).catch((e) => console.error('Order invoice email error:', e));
    }

    return order;
  } catch (err) {
    // If COD order creation failed after decrementing inventory, restore stock!
    if (!isOnlinePayment) {
      await restoreStock(items);
    }
    throw err;
  }
};

export const cancelOrderService = async (orderId, reason = 'Cancelled by customer', userRole = 'customer') => {
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found');

  if (['shipped', 'delivered', 'cancelled', 'returned'].includes(order.orderStatus)) {
    throw new ApiError(400, `Cannot cancel order in status: "${order.orderStatus}"`);
  }

  if (userRole !== 'admin') {
    const settings = await SiteSettings.findOne();
    const cancelWindowDays = settings?.cancelWindowDays ?? 7;
    const daysSinceOrder = (Date.now() - new Date(order.createdAt).getTime()) / (1000 * 60 * 60 * 24);
    if (daysSinceOrder > cancelWindowDays) {
      throw new ApiError(400, `Cancellation window of ${cancelWindowDays} days has expired`);
    }
  }

  // Restore inventory
  await restoreStock(order.items);

  order.orderStatus = 'cancelled';
  order.cancellationReason = reason;
  order.tracking.statusUpdates.push({
    status: 'cancelled',
    message: `Order cancelled. Reason: ${reason}`,
    timestamp: new Date(),
  });

  if (order.paymentStatus === 'PAID') {
    order.paymentStatus = 'REFUNDED';
  }

  await order.save();

  // Notify customer
  sendEmail({
    to: order.customerEmail,
    subject: `FROM Order Cancelled — #${order.orderNumber}`,
    text: `Your order #${order.orderNumber} has been cancelled. If payment was made, refund has been initiated.`,
  }).catch((e) => console.error(e));

  return order;
};

export const returnOrderService = async (
  orderId,
  { reason = 'Size / fit issue', resolution = 'refund', comments = '' }
) => {
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found');

  if (order.orderStatus !== 'delivered') {
    throw new ApiError(400, 'Only delivered orders can be returned or exchanged');
  }

  await restoreStock(order.items);

  order.orderStatus = 'returned';
  order.returnDetails = {
    reason,
    resolution,
    comments,
    requestedAt: new Date(),
  };
  order.tracking.statusUpdates.push({
    status: 'returned',
    message: `Return (${resolution}) requested: ${reason}`,
    timestamp: new Date(),
  });

  if (order.paymentStatus === 'PAID' && resolution === 'refund') {
    order.paymentStatus = 'REFUNDED';
  }

  await order.save();

  sendEmail({
    to: order.customerEmail,
    subject: `FROM Return Request Confirmed — #${order.orderNumber}`,
    text: `Your ${resolution} request for order #${order.orderNumber} (Reason: ${reason}) has been registered. Doorstep pickup will be scheduled within 24-48 hours.`,
  }).catch((e) => console.error('Return email error:', e));

  return order;
};
