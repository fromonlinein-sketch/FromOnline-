import { ENV } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';

const SHIPROCKET_BASE_URL = 'https://apiv2.shiprocket.in/v1/external';

// Cached Shiprocket JWT token (valid 10 days; refreshed proactively 1 hour before expiry)
let cachedToken = null;
let cachedTokenExpiresAt = 0;
let inFlightLoginPromise = null;

// Cached pickup postcode resolved from Shiprocket company pickup settings
let cachedPickupPostcode = '';
let cachedPickupLocationName = '';

const isShiprocketConfigured = () => Boolean(ENV.SHIPROCKET_EMAIL && ENV.SHIPROCKET_PASSWORD);

const decodeJwtExpMs = (token) => {
  try {
    const parts = String(token).split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const jsonStr =
      typeof atob === 'function'
        ? atob(base64)
        : Buffer.from(base64, 'base64').toString('utf8');
    const payload = JSON.parse(jsonStr);
    if (payload?.exp) return Number(payload.exp) * 1000;
    return null;
  } catch {
    return null;
  }
};

export const invalidateShiprocketToken = () => {
  cachedToken = null;
  cachedTokenExpiresAt = 0;
};

/**
 * Authenticate with Shiprocket and cache token for up to 10 days.
 */
export const getShiprocketToken = async (forceRefresh = false) => {
  if (!isShiprocketConfigured()) {
    throw new ApiError(503, 'Shiprocket credentials (SHIPROCKET_EMAIL / SHIPROCKET_PASSWORD) are not configured');
  }

  const refreshBufferMs = 60 * 60 * 1000; // 1 hour before expiry
  if (!forceRefresh && cachedToken && Date.now() < cachedTokenExpiresAt - refreshBufferMs) {
    return cachedToken;
  }

  if (inFlightLoginPromise && !forceRefresh) {
    return inFlightLoginPromise;
  }

  inFlightLoginPromise = (async () => {
    const res = await fetch(`${SHIPROCKET_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: ENV.SHIPROCKET_EMAIL,
        password: ENV.SHIPROCKET_PASSWORD,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.token) {
      invalidateShiprocketToken();
      throw new ApiError(res.status === 401 ? 401 : 502, data?.message || 'Shiprocket authentication failed');
    }

    cachedToken = data.token;
    const jwtExpMs = decodeJwtExpMs(data.token);
    cachedTokenExpiresAt = jwtExpMs || Date.now() + 9 * 24 * 60 * 60 * 1000;
    return cachedToken;
  })().finally(() => {
    inFlightLoginPromise = null;
  });

  return inFlightLoginPromise;
};

/**
 * Generic authenticated Shiprocket fetch wrapper with automatic 401 token refresh & retry.
 */
const shiprocketFetch = async (path, options = {}, retried = false) => {
  const token = await getShiprocketToken(retried);

  const res = await fetch(`${SHIPROCKET_BASE_URL}${path}`, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
    ...(options.body ? { body: typeof options.body === 'string' ? options.body : JSON.stringify(options.body) } : {}),
  });

  if (res.status === 401 && !retried) {
    invalidateShiprocketToken();
    return shiprocketFetch(path, options, true);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg =
      data?.message ||
      data?.error ||
      (Array.isArray(data?.errors) ? data.errors.join(', ') : null) ||
      `Shiprocket API error (${res.status})`;
    throw new ApiError(res.status >= 400 && res.status < 500 ? res.status : 502, msg);
  }

  return data;
};

/**
 * Resolve pickup postcode from ENV.PICKUP_POSTCODE or Shiprocket pickup location settings.
 */
export const getPickupPostcode = async () => {
  if (ENV.PICKUP_POSTCODE) {
    return ENV.PICKUP_POSTCODE;
  }

  const desiredLocation = (ENV.PICKUP_LOCATION || 'Primary').trim().toLowerCase();
  if (cachedPickupPostcode && cachedPickupLocationName === desiredLocation) {
    return cachedPickupPostcode;
  }

  const data = await shiprocketFetch('/settings/company/pickup');
  const locations = data?.data?.shipping_address || [];
  const matched =
    locations.find((loc) => String(loc.pickup_location || '').trim().toLowerCase() === desiredLocation) ||
    locations.find((loc) => loc.is_primary_location) ||
    locations[0];

  if (!matched?.pin_code) {
    throw new ApiError(500, 'Could not determine pickup postcode from Shiprocket pickup locations');
  }

  cachedPickupPostcode = String(matched.pin_code).trim();
  cachedPickupLocationName = desiredLocation;
  return cachedPickupPostcode;
};

/**
 * Check courier serviceability and estimated shipping cost / delivery days for a pincode.
 */
export const checkServiceability = async ({ deliveryPostcode, weight = 0.5, cod = 0 }) => {
  const cleanPincode = String(deliveryPostcode || '').trim();
  if (!/^\d{6}$/.test(cleanPincode)) {
    throw new ApiError(400, 'Please enter a valid 6-digit Indian pincode');
  }

  const pickupPostcode = await getPickupPostcode();
  const params = new URLSearchParams({
    pickup_postcode: String(pickupPostcode),
    delivery_postcode: cleanPincode,
    weight: String(Math.max(0.5, Number(weight) || 0.5)),
    cod: String(Number(cod) ? 1 : 0),
  });

  const data = await shiprocketFetch(`/courier/serviceability/?${params.toString()}`);
  const couriers = data?.data?.available_courier_companies || [];

  if (!Array.isArray(couriers) || couriers.length === 0) {
    return {
      serviceable: false,
      pincode: cleanPincode,
      pickupPostcode,
      availableCouriersCount: 0,
      courierName: '',
      estimatedCharge: 0,
      estimatedDays: null,
      etd: '',
      codAvailable: false,
      message: 'Delivery is currently unavailable for this pincode',
    };
  }

  const recommendedId = data?.data?.recommended_courier_company_id;
  const sorted = [...couriers].sort((a, b) => Number(a.rate || 0) - Number(b.rate || 0));
  const bestCourier =
    couriers.find((c) => Number(c.courier_company_id) === Number(recommendedId)) || sorted[0];

  const estimatedDays = bestCourier.estimated_delivery_days
    ? Number(bestCourier.estimated_delivery_days)
    : null;
  const estimatedCharge = Number(bestCourier.rate ?? bestCourier.freight_charge ?? 0);
  const codAvailable = couriers.some((c) => Number(c.cod) === 1);

  return {
    serviceable: true,
    pincode: cleanPincode,
    pickupPostcode,
    availableCouriersCount: couriers.length,
    courierName: bestCourier.courier_name || 'Standard Express Courier',
    estimatedCharge,
    estimatedDays,
    etd: bestCourier.etd || '',
    codAvailable,
    message: estimatedDays
      ? `Delivery available in ${estimatedDays} days via ${bestCourier.courier_name || 'Shiprocket'}`
      : `Delivery available via ${bestCourier.courier_name || 'Shiprocket'}`,
  };
};

const formatOrderDateIST = (dateInput) => {
  const d = new Date(dateInput || Date.now());
  // Convert UTC timestamp to IST (+05:30) cleanly without locale-specific quirks in Workers
  const ist = new Date(d.getTime() + 330 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${ist.getUTCFullYear()}-${pad(ist.getUTCMonth() + 1)}-${pad(ist.getUTCDate())} ${pad(
    ist.getUTCHours()
  )}:${pad(ist.getUTCMinutes())}`;
};

const splitCustomerName = (fullName = '') => {
  const parts = String(fullName).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: 'Customer', lastName: '.' };
  if (parts.length === 1) return { firstName: parts[0], lastName: '.' };
  return { firstName: parts[0], lastName: parts.slice(1).join(' ') };
};

const normalizePhone10 = (phone = '') => {
  const digits = String(phone).replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : digits;
};

/**
 * Step 1: Create adhoc order in Shiprocket.
 */
export const createShiprocketOrder = async (order) => {
  const addr = order.shippingAddress || {};
  const { firstName, lastName } = splitCustomerName(addr.name || order.customerName);
  const billingAddress = [addr.street, addr.apartment].filter(Boolean).join(', ');
  const totalUnits = (order.items || []).reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);

  const payload = {
    order_id: order.orderNumber,
    order_date: formatOrderDateIST(order.createdAt),
    pickup_location: ENV.PICKUP_LOCATION || 'Primary',
    billing_customer_name: firstName,
    billing_last_name: lastName,
    billing_address: billingAddress,
    billing_city: addr.city,
    billing_pincode: String(addr.pincode || '').trim(),
    billing_state: addr.state,
    billing_country: addr.country || 'India',
    billing_email: order.customerEmail,
    billing_phone: normalizePhone10(addr.phone || order.customerPhone),
    shipping_is_billing: true,
    order_items: (order.items || []).map((item) => ({
      name: item.name,
      sku: item.variantSku,
      units: Number(item.quantity) || 1,
      selling_price: Number(item.price) || 0,
    })),
    payment_method: order.paymentMethod === 'COD' ? 'COD' : 'Prepaid',
    sub_total: Number(order.total) || Number(order.subtotal) || 0,
    length: 30,
    breadth: 25,
    height: 5,
    weight: Number(Math.max(0.5, totalUnits * 0.4).toFixed(2)),
  };

  const data = await shiprocketFetch('/orders/create/adhoc', {
    method: 'POST',
    body: payload,
  });

  if (!data?.order_id || !data?.shipment_id) {
    throw new ApiError(502, data?.message || 'Shiprocket did not return order_id / shipment_id');
  }

  return {
    shiprocketOrderId: String(data.order_id),
    shipmentId: String(data.shipment_id),
    raw: data,
  };
};

/**
 * Step 2: Assign AWB courier to Shiprocket shipment.
 */
export const assignAwb = async (shipmentId) => {
  const numericId = Number(shipmentId);
  const data = await shiprocketFetch('/courier/assign/awb', {
    method: 'POST',
    body: {
      shipment_id: Number.isFinite(numericId) ? numericId : shipmentId,
    },
  });

  const awbData = data?.response?.data || data?.data || data;
  const awbCode = awbData?.awb_code || '';
  const courierName = awbData?.courier_name || '';

  if (data?.awb_assign_status === 0 || !awbCode) {
    throw new ApiError(
      502,
      awbData?.awb_assign_error || data?.message || 'Shiprocket failed to assign AWB'
    );
  }

  return {
    awbCode: String(awbCode),
    courierName: String(courierName || 'Shiprocket Courier'),
    shippingCharge: Number(awbData?.freight_charges || awbData?.applied_weight_amount || 0) || 0,
    raw: data,
  };
};

/**
 * Step 3: Schedule courier pickup for Shiprocket shipment.
 */
export const generatePickup = async (shipmentId) => {
  const numericId = Number(shipmentId);
  const data = await shiprocketFetch('/courier/generate/pickup', {
    method: 'POST',
    body: {
      shipment_id: [Number.isFinite(numericId) ? numericId : shipmentId],
    },
  });

  return {
    pickupStatus: data?.pickup_status ?? 1,
    pickupTokenNumber: data?.response?.pickup_token_number || '',
    pickupScheduledDate: data?.response?.pickup_scheduled_date || '',
    raw: data,
  };
};

/**
 * Track shipment live from Shiprocket by AWB code.
 */
export const trackByAwb = async (awbCode) => {
  if (!awbCode) {
    throw new ApiError(400, 'AWB code is required for tracking');
  }

  const data = await shiprocketFetch(`/courier/track/awb/${encodeURIComponent(awbCode)}`);
  const trackingData = data?.tracking_data || {};
  const shipmentTrack = Array.isArray(trackingData.shipment_track) ? trackingData.shipment_track[0] : null;
  const activities = Array.isArray(trackingData.shipment_track_activities)
    ? trackingData.shipment_track_activities
    : [];

  return {
    awbCode: String(awbCode),
    trackStatus: trackingData.track_status ?? 0,
    shipmentStatusCode: trackingData.shipment_status ?? null,
    currentStatus: shipmentTrack?.current_status || (activities[0]?.['sr-status-label'] || activities[0]?.activity) || '',
    courierName: shipmentTrack?.courier_name || '',
    etd: trackingData.etd || shipmentTrack?.edd || '',
    trackingUrl: trackingData.track_url || `https://shiprocket.co/tracking/${awbCode}`,
    origin: shipmentTrack?.origin || '',
    destination: shipmentTrack?.destination || '',
    activities: activities.map((act) => ({
      date: act.date || '',
      status: act['sr-status-label'] || act.activity || '',
      location: act.location || '',
    })),
    raw: trackingData,
  };
};

/**
 * End-to-end Shiprocket workflow: Create Order -> Assign AWB -> Schedule Pickup.
 * Idempotent across retries; never fails customer order placement when throwOnError=false.
 */
export const shipOrderWorkflow = async (order, { throwOnError = false } = {}) => {
  if (!order) throw new ApiError(404, 'Order not found');

  if (!isShiprocketConfigured()) {
    console.warn(`[Shiprocket] Skipped auto-ship for #${order.orderNumber}: credentials not configured.`);
    order.shippingStatus = 'pending_shipment';
    await order.save();
    if (throwOnError) {
      throw new ApiError(503, 'Shiprocket credentials are not configured on the server');
    }
    return { success: false, skipped: true, order };
  }

  try {
    // 1. Create Shiprocket order if not already created
    if (!order.shiprocketOrderId || !order.shipmentId) {
      const created = await createShiprocketOrder(order);
      order.shiprocketOrderId = created.shiprocketOrderId;
      order.shipmentId = created.shipmentId;
      order.shippingStatus = 'order_created';
      await order.save();
    }

    // 2. Assign AWB if not already assigned
    if (!order.awbCode && order.shipmentId) {
      const awbRes = await assignAwb(order.shipmentId);
      order.awbCode = awbRes.awbCode;
      order.courierName = awbRes.courierName;
      if (awbRes.shippingCharge > 0) {
        order.shippingCharge = awbRes.shippingCharge;
      }
      order.shippingStatus = 'awb_assigned';
      order.tracking = order.tracking || { statusUpdates: [] };
      order.tracking.carrier = awbRes.courierName;
      order.tracking.trackingNumber = awbRes.awbCode;
      order.tracking.trackingUrl = `https://shiprocket.co/tracking/${awbRes.awbCode}`;
      await order.save();
    }

    // 3. Schedule pickup if not yet scheduled
    if (order.shipmentId && order.shippingStatus !== 'pickup_scheduled') {
      const pickupRes = await generatePickup(order.shipmentId);
      order.shippingStatus = 'pickup_scheduled';
      if (order.orderStatus === 'placed') {
        order.orderStatus = 'packed';
      }
      order.tracking = order.tracking || { statusUpdates: [] };
      order.tracking.statusUpdates.push({
        status: 'packed',
        message: `Shiprocket AWB ${order.awbCode} assigned (${order.courierName})${
          pickupRes.pickupScheduledDate ? ` • Pickup: ${pickupRes.pickupScheduledDate}` : ' • Pickup scheduled'
        }`,
        timestamp: new Date(),
      });
      await order.save();
    }

    return { success: true, order };
  } catch (err) {
    console.error(`[Shiprocket] Auto-ship failed for order #${order.orderNumber}:`, err.message);
    order.shippingStatus = 'pending_shipment';
    await order.save().catch((saveErr) =>
      console.error(`[Shiprocket] Failed saving pending_shipment status for #${order.orderNumber}:`, saveErr.message)
    );

    if (throwOnError) {
      throw err;
    }
    return { success: false, error: err.message, order };
  }
};
