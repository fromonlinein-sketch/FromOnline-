const rawApiUrl = (import.meta.env.VITE_API_BASE_URL || '/api/v1').trim().replace(/\/+$/, '');
export const API_BASE_URL = rawApiUrl.endsWith('/api/v1') ? rawApiUrl : `${rawApiUrl}/api/v1`;

export const ORDER_STATUSES = [
  { value: 'pending_payment', label: 'Pending Payment' },
  { value: 'placed', label: 'Order Confirmed' },
  { value: 'packed', label: 'Packed' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'out_for_delivery', label: 'Out For Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'returned', label: 'Returned' },
];

export const PAYMENT_METHODS = {
  COD: 'Cash on Delivery (COD)',
  RAZORPAY: 'Online Payment (5% Instant Discount)',
};

export const STANDARD_SIZES = ['S', 'M', 'L', 'XL'];
