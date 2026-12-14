const CONSENT_KEY = 'from_cookie_consent';
const UTM_KEY = 'from_utm_params';

const GA4_ID = import.meta.env.VITE_GA4_MEASUREMENT_ID?.trim() || '';
const CLARITY_ID = import.meta.env.VITE_CLARITY_PROJECT_ID?.trim() || '';
const META_PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID?.trim() || '';

let gaLoaded = false;
let clarityLoaded = false;
let pixelLoaded = false;
let consentDefaultInitialized = false;

export const getCookieConsent = () => {
  try {
    return localStorage.getItem(CONSENT_KEY); // 'accepted' | 'rejected' | null
  } catch {
    return null;
  }
};

export const setCookieConsent = (value) => {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // ignore storage errors
  }
};

export const clearCookieConsent = () => {
  try {
    localStorage.removeItem(CONSENT_KEY);
  } catch {
    // ignore storage errors
  }
};

export const captureUtmParams = () => {
  try {
    const params = new URLSearchParams(window.location.search);
    const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
    const captured = {};
    utmKeys.forEach((key) => {
      const val = params.get(key);
      if (val) captured[key] = val;
    });
    if (Object.keys(captured).length > 0) {
      sessionStorage.setItem(UTM_KEY, JSON.stringify(captured));
    }
  } catch {
    // ignore
  }
};

export const getSavedUtmParams = () => {
  try {
    const raw = sessionStorage.getItem(UTM_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

/**
 * Google Consent Mode v2 default state (denied until user accepts)
 */
export const initConsentModeDefault = () => {
  if (consentDefaultInitialized || typeof window === 'undefined') return;
  consentDefaultInitialized = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function gtag() {
      window.dataLayer.push(arguments);
    };

  window.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    wait_for_update: 500,
  });
};

const loadGA4 = () => {
  if (!GA4_ID || gaLoaded || typeof document === 'undefined') return;
  gaLoaded = true;

  initConsentModeDefault();

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_ID)}`;
  document.head.appendChild(script);

  window.gtag('js', new Date());
  window.gtag('consent', 'update', {
    ad_storage: 'granted',
    ad_user_data: 'granted',
    ad_personalization: 'granted',
    analytics_storage: 'granted',
  });
  window.gtag('config', GA4_ID, {
    send_page_view: false, // handled explicitly on SPA route changes
  });
};

const loadClarity = () => {
  if (!CLARITY_ID || clarityLoaded || typeof document === 'undefined') return;
  clarityLoaded = true;

  (function (c, l, a, r, i, t, y) {
    c[a] =
      c[a] ||
      function () {
        (c[a].q = c[a].q || []).push(arguments);
      };
    t = l.createElement(r);
    t.async = 1;
    t.src = 'https://www.clarity.ms/tag/' + i;
    y = l.getElementsByTagName(r)[0];
    y.parentNode.insertBefore(t, y);
  })(window, document, 'clarity', 'script', CLARITY_ID);
};

const loadMetaPixel = () => {
  if (!META_PIXEL_ID || pixelLoaded || typeof document === 'undefined') return;
  if (window.fbq) {
    pixelLoaded = true;
    return;
  }
  pixelLoaded = true;

  (function (f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = !0;
    n.version = '2.0';
    n.queue = [];
    t = b.createElement(e);
    t.async = !0;
    t.src = v;
    s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');

  window.fbq('init', META_PIXEL_ID);
};

export const enableTrackingAfterConsent = () => {
  loadGA4();
  loadClarity();
  loadMetaPixel();

  if (GA4_ID && window.gtag) {
    window.gtag('consent', 'update', {
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
      analytics_storage: 'granted',
    });
  }
};

export const disableTrackingAfterReject = () => {
  if (window.gtag) {
    window.gtag('consent', 'update', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
    });
  }
};

const isConsented = () => getCookieConsent() === 'accepted';

export const trackPageView = (path) => {
  if (!isConsented()) return;

  if (GA4_ID && window.gtag) {
    window.gtag('event', 'page_view', {
      page_path: path,
      page_location: window.location.href,
      page_title: document.title,
      ...getSavedUtmParams(),
    });
  }

  if (META_PIXEL_ID && window.fbq) {
    window.fbq('track', 'PageView');
  }
};

let vitalsInitialized = false;

export const initWebVitals = () => {
  if (vitalsInitialized || typeof window === 'undefined' || !('PerformanceObserver' in window)) return;
  vitalsInitialized = true;

  const sendVital = (name, value) => {
    if (!isConsented() || !GA4_ID || !window.gtag) return;
    window.gtag('event', name, {
      value: Math.round(name === 'CLS' ? value * 1000 : value),
      event_category: 'Web Vitals',
      non_interaction: true,
    });
  };

  try {
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const last = entries[entries.length - 1];
      if (last) sendVital('LCP', last.startTime);
    }).observe({ type: 'largest-contentful-paint', buffered: true });

    let clsValue = 0;
    new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        if (!entry.hadRecentInput) clsValue += entry.value;
      });
      sendVital('CLS', clsValue);
    }).observe({ type: 'layout-shift', buffered: true });
  } catch {
    // ignore unsupported observer types
  }
};

export const trackViewItemList = (items = [], listName = 'Catalog') => {
  if (!isConsented() || !items.length) return;
  if (GA4_ID && window.gtag) {
    window.gtag('event', 'view_item_list', {
      item_list_name: listName,
      items: items.slice(0, 12).map((p, idx) => ({
        item_id: p.sku || p._id || p.slug,
        item_name: p.name,
        price: Number(p.price) || 0,
        index: idx,
      })),
    });
  }
};

export const trackViewItem = (product) => {
  if (!isConsented() || !product) return;

  if (GA4_ID && window.gtag) {
    window.gtag('event', 'view_item', {
      currency: 'INR',
      value: Number(product.price) || 0,
      items: [
        {
          item_id: product._id || product.slug,
          item_name: product.name,
          item_category: product.category?.name || 'Apparel',
          price: Number(product.price) || 0,
        },
      ],
    });
  }

  if (META_PIXEL_ID && window.fbq) {
    window.fbq('track', 'ViewContent', {
      content_ids: [product._id || product.slug],
      content_name: product.name,
      content_type: 'product',
      value: Number(product.price) || 0,
      currency: 'INR',
    });
  }
};

export const trackAddToCart = (product, quantity = 1, size = '', color = '') => {
  if (!isConsented() || !product) return;
  const price = Number(product.price) || 0;

  if (GA4_ID && window.gtag) {
    window.gtag('event', 'add_to_cart', {
      currency: 'INR',
      value: price * quantity,
      items: [
        {
          item_id: product._id || product.slug,
          item_name: product.name,
          item_variant: [color, size].filter(Boolean).join(' / '),
          price,
          quantity,
        },
      ],
    });
  }

  if (META_PIXEL_ID && window.fbq) {
    window.fbq('track', 'AddToCart', {
      content_ids: [product._id || product.slug],
      content_name: product.name,
      content_type: 'product',
      value: price * quantity,
      currency: 'INR',
    });
  }
};

export const trackBeginCheckout = (items = [], total = 0) => {
  if (!isConsented() || !items.length) return;

  if (GA4_ID && window.gtag) {
    window.gtag('event', 'begin_checkout', {
      currency: 'INR',
      value: Number(total) || 0,
      items: items.map((i) => ({
        item_id: i.product?._id || i.product || i.variantSku,
        item_name: i.name,
        item_variant: [i.color, i.size].filter(Boolean).join(' / '),
        price: Number(i.price) || 0,
        quantity: i.quantity || 1,
      })),
    });
  }

  if (META_PIXEL_ID && window.fbq) {
    window.fbq('track', 'InitiateCheckout', {
      value: Number(total) || 0,
      currency: 'INR',
      num_items: items.reduce((s, i) => s + (i.quantity || 1), 0),
    });
  }
};

export const trackPurchase = (order) => {
  if (!isConsented() || !order) return;

  if (GA4_ID && window.gtag) {
    window.gtag('event', 'purchase', {
      transaction_id: order.orderNumber || order._id,
      currency: 'INR',
      value: Number(order.total) || 0,
      items: (order.items || []).map((i) => ({
        item_id: i.product?._id || i.product || i.variantSku,
        item_name: i.name,
        item_variant: [i.color, i.size].filter(Boolean).join(' / '),
        price: Number(i.price) || 0,
        quantity: i.quantity || 1,
      })),
    });
  }

  if (META_PIXEL_ID && window.fbq) {
    window.fbq('track', 'Purchase', {
      value: Number(order.total) || 0,
      currency: 'INR',
      content_type: 'product',
    });
  }
};

export const trackGenerateLead = (subject = 'Enquiry') => {
  if (!isConsented()) return;

  if (GA4_ID && window.gtag) {
    window.gtag('event', 'generate_lead', {
      currency: 'INR',
      lead_source: subject,
      ...getSavedUtmParams(),
    });
  }

  if (META_PIXEL_ID && window.fbq) {
    window.fbq('track', 'Lead', {
      content_name: subject,
    });
  }
};
