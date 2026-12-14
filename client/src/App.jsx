import React, { useEffect } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import { AppRoutes } from './routes/AppRoutes';
import { useAuthStore } from './store/auth.store';
import { useCartStore } from './store/cart.store';
import { CookieConsentBanner } from './components/common/CookieConsentBanner';
import {
  initConsentModeDefault,
  captureUtmParams,
  getCookieConsent,
  enableTrackingAfterConsent,
  trackPageView,
  initWebVitals,
} from './utils/analytics';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes cache for instant navigation
      gcTime: 15 * 60 * 1000,
      retry: 1,
    },
  },
});

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
};

const AnalyticsTracker = () => {
  const location = useLocation();

  useEffect(() => {
    initConsentModeDefault();
    captureUtmParams();
    if (getCookieConsent() === 'accepted') {
      enableTrackingAfterConsent();
    }
    initWebVitals();
  }, []);

  useEffect(() => {
    trackPageView(location.pathname + location.search);
  }, [location.pathname, location.search]);

  return null;
};

export default function App() {
  const { initAuth } = useAuthStore();
  const { fetchCart } = useCartStore();

  useEffect(() => {
    initAuth();
    fetchCart();
  }, [initAuth, fetchCart]);

  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ScrollToTop />
          <AnalyticsTracker />
          <AppRoutes />
          <CookieConsentBanner />
        </BrowserRouter>
      </QueryClientProvider>
    </HelmetProvider>
  );
}
