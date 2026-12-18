import { Order } from './order.model.js';
import { User } from '../users/user.model.js';
import { createNewOrder, cancelOrderService, returnOrderService, sendOrderInvoiceEmail } from './order.service.js';
import { restoreStock } from '../products/product.service.js';
import { ApiError } from '../../utils/ApiError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendEmail } from '../../utils/sendEmail.js';
import { generateToken } from '../../utils/generateToken.js';

// Public/Customer: Place order
export const placeOrder = asyncHandler(async (req, res) => {
  const {
    customerName,
    customerEmail,
    customerPhone,
    shippingAddress,
    items,
    paymentMethod,
    couponCode,
  } = req.body;

  if (!customerName || !customerEmail || !customerPhone || !shippingAddress || !items) {
    throw new ApiError(400, 'Missing required customer, shipping, or items information');
  }

  let orderUser = req.user || null;
  let authPayload = null;

  // If guest checks out directly without logging in, auto-find/create customer account & save address
  if (!orderUser) {
    const normalizedEmail = String(customerEmail).trim().toLowerCase();
    let guestUser = await User.findOne({ email: normalizedEmail });

    if (!guestUser) {
      guestUser = await User.create({
        name: String(customerName).trim(),
        email: normalizedEmail,
        password: Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join(''),
        phone: String(customerPhone).trim(),
        role: 'customer',
        addresses: [
          {
            name: shippingAddress.name || customerName,
            phone: shippingAddress.phone || customerPhone,
            street: shippingAddress.street,
            apartment: shippingAddress.apartment || '',
            city: shippingAddress.city,
            state: shippingAddress.state || '',
            pincode: shippingAddress.pincode,
            country: shippingAddress.country || 'India',
            isDefault: true,
          },
        ],
      });
    } else if (guestUser.role === 'customer') {
      const addrExists = (guestUser.addresses || []).some(
        (a) =>
          a.street?.trim().toLowerCase() === shippingAddress.street?.trim().toLowerCase() &&
          a.pincode?.trim() === shippingAddress.pincode?.trim()
      );
      if (!addrExists && shippingAddress.street && shippingAddress.pincode) {
        guestUser.addresses.push({
          name: shippingAddress.name || customerName,
          phone: shippingAddress.phone || customerPhone,
          street: shippingAddress.street,
          apartment: shippingAddress.apartment || '',
          city: shippingAddress.city,
          state: shippingAddress.state || '',
          pincode: shippingAddress.pincode,
          country: shippingAddress.country || 'India',
          isDefault: (guestUser.addresses || []).length === 0,
        });
        await guestUser.save();
      }
    }

    if (guestUser && guestUser.role === 'customer' && guestUser.isActive) {
      orderUser = guestUser;
      authPayload = {
        user: {
          _id: guestUser._id,
          name: guestUser.name,
          email: guestUser.email,
          role: guestUser.role,
          phone: guestUser.phone,
        },
        token: generateToken(guestUser._id, guestUser.role),
      };
    }
  }

  const order = await createNewOrder({
    user: orderUser,
    customerName,
    customerEmail,
    customerPhone,
    shippingAddress,
    items,
    paymentMethod: paymentMethod || 'COD',
    couponCode,
  });

  res.status(201).json({
    success: true,
    message: 'Order placed successfully',
    data: order,
    ...(authPayload ? { auth: authPayload } : {}),
  });
});

// Customer: Get my orders (excludes unpaid/failed online orders)
export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({
    $and: [
      { $or: [{ user: req.user._id }, { customerEmail: req.user.email.toLowerCase() }] },
      { orderStatus: { $ne: 'pending_payment' } },
      { $or: [{ paymentMethod: 'COD' }, { paymentStatus: { $nin: ['PENDING', 'FAILED'] } }] },
    ],
  })
    .populate('items.product', 'slug colors')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: orders });
});

// Public/Customer: Remove unpaid abandoned online order if payment modal is closed/cancelled
export const abandonPendingOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.json({ success: true, message: 'Order already removed' });
  }

  if (order.paymentMethod !== 'RAZORPAY' || order.paymentStatus !== 'PENDING') {
    throw new ApiError(400, 'Only unpaid pending online orders can be abandoned');
  }

  await Order.findByIdAndDelete(order._id);

  res.json({ success: true, message: 'Unpaid order cancelled and removed' });
});

// Customer: Get order details by ID
export const getOrderDetail = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('items.product', 'slug colors');
  if (!order) throw new ApiError(404, 'Order not found');

  if (req.user?.role !== 'admin' && String(order.user) !== String(req.user?._id) && order.customerEmail !== req.user?.email) {
    throw new ApiError(403, 'Access denied to this order');
  }

  res.json({ success: true, data: order });
});

// Public: Track order by orderNumber + phone/email
export const trackOrder = asyncHandler(async (req, res) => {
  const { orderNumber, contact } = req.body;
  if (!orderNumber || !contact) {
    throw new ApiError(400, 'Order number and Email or Phone number are required to track');
  }

  const order = await Order.findOne({
    orderNumber: orderNumber.trim().toUpperCase(),
    $or: [
      { customerEmail: contact.trim().toLowerCase() },
      { customerPhone: contact.trim() },
      { 'shippingAddress.phone': contact.trim() },
    ],
  }).populate('items.product', 'slug colors');

  if (!order) {
    throw new ApiError(404, 'No matching order found with these credentials');
  }

  res.json({
    success: true,
    data: {
      orderNumber: order.orderNumber,
      orderStatus: order.orderStatus,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      items: order.items,
      subtotal: order.subtotal,
      discountAmount: order.discountAmount,
      prepaidDiscountAmount: order.prepaidDiscountAmount,
      total: order.total,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      awbCode: order.awbCode,
      courierName: order.courierName,
      shippingStatus: order.shippingStatus,
      tracking: order.tracking,
      shippingAddress: {
        name: order.shippingAddress.name,
        street: order.shippingAddress.street,
        city: order.shippingAddress.city,
        state: order.shippingAddress.state,
        pincode: order.shippingAddress.pincode,
        phone: order.shippingAddress.phone,
      },
    },
  });
});

// Customer: Cancel my order
export const cancelMyOrder = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const order = await cancelOrderService(req.params.id, reason, 'customer');
  res.json({ success: true, message: 'Order cancelled successfully', data: order });
});

// Customer: Return / Exchange delivered order
export const returnMyOrder = asyncHandler(async (req, res) => {
  const { reason, resolution, comments } = req.body;
  const order = await returnOrderService(req.params.id, { reason, resolution, comments });
  res.json({ success: true, message: 'Return / exchange request submitted', data: order });
});

// Customer: Email order invoice
export const sendOrderInvoice = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');
  await sendOrderInvoiceEmail(order);
  res.json({ success: true, message: `Invoice sent to ${order.customerEmail}` });
});

// Admin: Get all orders
export const getAllOrdersAdmin = asyncHandler(async (req, res) => {
  const { search, status, paymentStatus, page = 1, limit = 20 } = req.query;
  const query = {};

  if (search) {
    query.$or = [
      { orderNumber: { $regex: search, $options: 'i' } },
      { customerName: { $regex: search, $options: 'i' } },
      { customerEmail: { $regex: search, $options: 'i' } },
      { customerPhone: { $regex: search, $options: 'i' } },
    ];
  }

  if (status) query.orderStatus = status;
  else query.orderStatus = { $ne: 'pending_payment' };

  if (paymentStatus) query.paymentStatus = paymentStatus;
  else {
    query.$and = [
      ...(query.$and || []),
      { $or: [{ paymentMethod: 'COD' }, { paymentStatus: { $nin: ['PENDING', 'FAILED'] } }] },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [orders, total] = await Promise.all([
    Order.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Order.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: orders,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit)),
    },
  });
});

// Admin: Update order status & tracking
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, carrier, trackingNumber, trackingUrl, note } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  // If Admin is cancelling the order, use cancelOrderService to restore stock, refund status & email customer
  if (orderStatus === 'cancelled' && order.orderStatus !== 'cancelled') {
    const cancelledOrder = await cancelOrderService(
      req.params.id,
      note || 'Cancelled by FROM Admin',
      'admin'
    );
    return res.json({ success: true, message: 'Order cancelled by Admin', data: cancelledOrder });
  }

  if (orderStatus && orderStatus !== order.orderStatus) {
    order.orderStatus = orderStatus;
    if (orderStatus === 'delivered' && order.paymentMethod === 'COD') {
      order.paymentStatus = 'PAID';
    }
    order.tracking.statusUpdates.push({
      status: orderStatus,
      message: note || `Order updated to ${orderStatus}`,
      timestamp: new Date(),
    });
  }

  if (carrier) order.tracking.carrier = carrier;
  if (trackingNumber) order.tracking.trackingNumber = trackingNumber;
  if (trackingUrl) order.tracking.trackingUrl = trackingUrl;

  await order.save();

  // Send SMTP notification on shipping or delivery
  if (orderStatus === 'delivered') {
    sendEmail({
      to: order.customerEmail,
      subject: `FROM Order Delivered — #${order.orderNumber}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 24px; background: #0c0c0e; color: #f4f1ea;">
          <h1 style="letter-spacing: 0.25em; font-size: 24px; text-transform: uppercase;">FROM</h1>
          <p style="color: #52c41a; font-weight: bold;">Order Delivered: #${order.orderNumber}</p>
          <p>Hi ${order.customerName},</p>
          <p>Your FROM order <strong>#${order.orderNumber}</strong> has been successfully delivered.</p>
          <p><strong>Total:</strong> ₹${order.total} (${order.paymentMethod})</p>
          <p style="color: #888; font-size: 13px; margin-top: 30px;">Thank you for shopping with FROM. © 2026 FROM. All rights reserved.</p>
        </div>
      `,
    }).catch((e) => console.error('Order delivery email error:', e));
  } else if (orderStatus === 'out_for_delivery') {
    sendEmail({
      to: order.customerEmail,
      subject: `FROM Out For Delivery — #${order.orderNumber}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 24px; background: #0c0c0e; color: #f4f1ea;">
          <h1 style="letter-spacing: 0.25em; font-size: 24px; text-transform: uppercase;">FROM</h1>
          <p style="color: #c85a2b; font-weight: bold;">Out For Delivery: #${order.orderNumber}</p>
          <p>Hi ${order.customerName},</p>
          <p>Your FROM order <strong>#${order.orderNumber}</strong> is out for delivery today!</p>
          <p style="color: #888; font-size: 13px; margin-top: 30px;">© 2026 FROM. All rights reserved.</p>
        </div>
      `,
    }).catch((e) => console.error('Order out_for_delivery email error:', e));
  } else if (orderStatus === 'shipped') {
    sendEmail({
      to: order.customerEmail,
      subject: `FROM Order Shipped — #${order.orderNumber}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 24px; background: #0c0c0e; color: #f4f1ea;">
          <h1 style="letter-spacing: 0.25em; font-size: 24px; text-transform: uppercase;">FROM</h1>
          <p style="color: #c85a2b; font-weight: bold;">Order Shipped: #${order.orderNumber}</p>
          <p>Hi ${order.customerName},</p>
          <p>Your FROM order <strong>#${order.orderNumber}</strong> is on the way!</p>
          ${order.tracking?.carrier ? `<p><strong>Carrier:</strong> ${order.tracking.carrier}</p>` : ''}
          ${order.tracking?.trackingNumber ? `<p><strong>Tracking ID:</strong> ${order.tracking.trackingNumber}</p>` : ''}
          ${order.tracking?.trackingUrl ? `<p><a href="${order.tracking.trackingUrl}" style="color: #c85a2b;">Track Shipment →</a></p>` : ''}
          <p style="color: #888; font-size: 13px; margin-top: 30px;">© 2026 FROM. All rights reserved.</p>
        </div>
      `,
    }).catch((e) => console.error('Order shipped email error:', e));
  }

  res.json({ success: true, message: 'Order status updated', data: order });
});

// Admin: Delete order
export const deleteOrderAdmin = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  const hadDeductedStock =
    !['cancelled', 'returned'].includes(order.orderStatus) &&
    (order.paymentMethod === 'COD' || order.paymentStatus === 'PAID');

  if (hadDeductedStock && order.items?.length) {
    await restoreStock(order.items);
  }

  await Order.findByIdAndDelete(order._id);
  res.json({ success: true, message: `Order #${order.orderNumber} deleted` });
});
<<<<<<< HEAD

// Public/Customer: Get minimal order payment status (no sensitive data)
export const getOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = /^[0-9a-fA-F]{24}$/.test(id) ? { _id: id } : { orderNumber: id };
  let order = await Order.findOne(query).select('_id orderNumber paymentMethod paymentStatus orderStatus paymentDetails.razorpayOrderId');

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  // If still PENDING on Razorpay, actively verify against Razorpay API
  if (order.paymentMethod === 'RAZORPAY' && order.paymentStatus === 'PENDING' && order.paymentDetails?.razorpayOrderId) {
    try {
      const { checkRazorpayOrderStatusService } = await import('../payments/payment.service.js');
      const checked = await checkRazorpayOrderStatusService(order._id);
      if (checked?.order) {
        order = checked.order;
      } else if (checked?.paymentStatus) {
        order.paymentStatus = checked.paymentStatus;
      }
    } catch {
      // keep current DB status on transient API errors
    }
  }

  res.json({
    success: true,
    data: {
      orderId: String(order._id),
      orderNumber: order.orderNumber,
      paymentStatus: order.paymentStatus,
      orderStatus: order.orderStatus,
    },
  });
});
=======
>>>>>>> f02a1cc3f4dbfbe5004f5b752fcb04d7671a6362
