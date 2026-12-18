import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  variantSku: { type: String, required: true },
  name: { type: String, required: true },
  image: { type: String, default: '' },
  color: { type: String, required: true },
  size: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
});

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, uppercase: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    customerPhone: { type: String, required: true },
    shippingAddress: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      street: { type: String, required: true },
      apartment: { type: String, default: '' },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
      country: { type: String, default: 'India' },
    },
    items: [orderItemSchema],
    subtotal: { type: Number, required: true },
    shippingFee: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    prepaidDiscountAmount: { type: Number, default: 0 },
    couponCode: { type: String, default: null },
    total: { type: Number, required: true },
    paymentMethod: { type: String, enum: ['COD', 'RAZORPAY'], required: true },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'PAID', 'FAILED', 'REFUNDED'],
      default: 'PENDING',
    },
    paymentDetails: {
      razorpayOrderId: { type: String, default: '' },
      razorpayQrId: { type: String, default: '' },
      razorpayPaymentId: { type: String, default: '' },
      razorpaySignature: { type: String, default: '' },
    },
    orderStatus: {
      type: String,
      enum: ['pending_payment', 'placed', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned'],
      default: 'placed',
    },
    shiprocketOrderId: { type: String, default: '' },
    shipmentId: { type: String, default: '' },
    awbCode: { type: String, default: '' },
    courierName: { type: String, default: '' },
    shippingStatus: { type: String, default: 'pending_shipment' },
    shippingCharge: { type: Number, default: 0 },
    tracking: {
      carrier: { type: String, default: 'Delhivery / Bluedart' },
      trackingNumber: { type: String, default: '' },
      trackingUrl: { type: String, default: '' },
      statusUpdates: [
        {
          status: { type: String },
          message: { type: String },
          timestamp: { type: Date, default: Date.now },
        },
      ],
    },
    cancellationReason: { type: String, default: '' },
    returnDetails: {
      reason: { type: String, default: '' },
      resolution: { type: String, default: '' },
      comments: { type: String, default: '' },
      requestedAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

orderSchema.index({ user: 1 });
orderSchema.index({ customerEmail: 1 });
orderSchema.index({ orderStatus: 1 });
orderSchema.index({ createdAt: -1 });

export const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
