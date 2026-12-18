import React, { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ordersApi } from '@/api/orders.api';
import { useCartStore } from '@/store/cart.store';

import { StoreLayout } from '@/components/layout/StoreLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { AdminRoute } from './AdminRoute';
import { Loader } from '@/components/ui/Loader';

// Storefront Screens (eagerly or standard import)
import { HomeScreen } from '@/screens/store/HomeScreen';
import { CollectionScreen } from '@/screens/store/CollectionScreen';
import { CategoryScreen } from '@/screens/store/CategoryScreen';
import { ProductScreen } from '@/screens/store/ProductScreen';
import { SearchScreen } from '@/screens/store/SearchScreen';
import { CartScreen } from '@/screens/store/CartScreen';
import { CheckoutScreen } from '@/screens/store/CheckoutScreen';
import { OrderSuccessScreen } from '@/screens/store/OrderSuccessScreen';
import { PaymentFailedScreen } from '@/screens/store/PaymentFailedScreen';
import { TrackOrderScreen } from '@/screens/store/TrackOrderScreen';
import { PolicyScreen } from '@/screens/store/PolicyScreen';
import { ContactScreen } from '@/screens/store/ContactScreen';
import { NotFoundScreen } from '@/screens/store/NotFoundScreen';

// Auth Screens
import { LoginScreen } from '@/screens/auth/LoginScreen';
import { RegisterScreen } from '@/screens/auth/RegisterScreen';
import { ForgotPasswordScreen } from '@/screens/auth/ForgotPasswordScreen';
import { ResetPasswordScreen } from '@/screens/auth/ResetPasswordScreen';

// Account Screens
import { AccountScreen } from '@/screens/account/AccountScreen';
import { MyOrdersScreen } from '@/screens/account/MyOrdersScreen';
import { OrderDetailScreen } from '@/screens/account/OrderDetailScreen';
import { AddressesScreen } from '@/screens/account/AddressesScreen';

// Admin Screens (LAZY LOADED to keep storefront bundle lightweight)
const AdminLoginScreen = lazy(() =>
  import('@/screens/admin/AdminLoginScreen').then((m) => ({ default: m.AdminLoginScreen }))
);
const DashboardScreen = lazy(() =>
  import('@/screens/admin/DashboardScreen').then((m) => ({ default: m.DashboardScreen }))
);
const ProductsScreen = lazy(() =>
  import('@/screens/admin/ProductsScreen').then((m) => ({ default: m.ProductsScreen }))
);
const ProductFormScreen = lazy(() =>
  import('@/screens/admin/ProductFormScreen').then((m) => ({ default: m.ProductFormScreen }))
);
const CategoriesScreen = lazy(() =>
  import('@/screens/admin/CategoriesScreen').then((m) => ({ default: m.CategoriesScreen }))
);
const CollectionsScreen = lazy(() =>
  import('@/screens/admin/CollectionsScreen').then((m) => ({ default: m.CollectionsScreen }))
);
const BannersScreen = lazy(() =>
  import('@/screens/admin/BannersScreen').then((m) => ({ default: m.BannersScreen }))
);
const SiteSettingsScreen = lazy(() =>
  import('@/screens/admin/SiteSettingsScreen').then((m) => ({ default: m.SiteSettingsScreen }))
);
const PagesScreen = lazy(() =>
  import('@/screens/admin/PagesScreen').then((m) => ({ default: m.PagesScreen }))
);
const FaqsScreen = lazy(() =>
  import('@/screens/admin/FaqsScreen').then((m) => ({ default: m.FaqsScreen }))
);
const ReviewsScreen = lazy(() =>
  import('@/screens/admin/ReviewsScreen').then((m) => ({ default: m.ReviewsScreen }))
);
const OrdersScreen = lazy(() =>
  import('@/screens/admin/OrdersScreen').then((m) => ({ default: m.OrdersScreen }))
);
const OrderDetailAdminScreen = lazy(() =>
  import('@/screens/admin/OrderDetailAdminScreen').then((m) => ({
    default: m.OrderDetailAdminScreen,
  }))
);
const CustomersScreen = lazy(() =>
  import('@/screens/admin/CustomersScreen').then((m) => ({ default: m.CustomersScreen }))
);
const CouponsScreen = lazy(() =>
  import('@/screens/admin/CouponsScreen').then((m) => ({ default: m.CouponsScreen }))
);
const EnquiriesScreen = lazy(() =>
  import('@/screens/admin/EnquiriesScreen').then((m) => ({ default: m.EnquiriesScreen }))
);

const AdminSuspenseFallback = () => (
  <div className="min-h-[50vh] flex items-center justify-center">
    <Loader text="Loading control module..." />
  </div>
);

const PendingPaymentWatcher = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { clearCart } = useCartStore();

  useEffect(() => {
    if (
      location.pathname.startsWith('/thank-you') ||
      location.pathname.startsWith('/payment-failed') ||
      location.pathname.startsWith('/order-success') ||
      location.pathname.startsWith('/checkout')
    ) {
      return;
    }

    let pending = null;
    try {
      const raw = localStorage.getItem('form_pending_rzp_order');
      pending = raw ? JSON.parse(raw) : null;
    } catch {
      pending = null;
    }

    if (!pending?.orderId) return;

    let cancelled = false;
    let attempts = 0;

    const checkStatus = async () => {
      try {
        const res = await ordersApi.getOrderStatus(pending.orderId);
        const statusData = res?.data;
        if (cancelled || !statusData) return;

        if (statusData.paymentStatus === 'PAID') {
          try {
            localStorage.removeItem('form_pending_rzp_order');
          } catch {
            // ignore
          }
          clearCart().catch(() => {});
          navigate(`/thank-you?order=${encodeURIComponent(pending.orderId)}`, { replace: true });
          return;
        }

        if (statusData.paymentStatus === 'FAILED') {
          try {
            localStorage.removeItem('form_pending_rzp_order');
          } catch {
            // ignore
          }
          navigate(`/payment-failed?order=${encodeURIComponent(pending.orderId)}`, { replace: true });
          return;
        }

        attempts += 1;
        if (attempts < 4) {
          setTimeout(() => {
            if (!cancelled) checkStatus();
          }, 3000);
        }
      } catch {
        // ignore transient errors
      }
    };

    checkStatus();
    return () => {
      cancelled = true;
    };
  }, [location.pathname, clearCart, navigate]);

  return null;
};

export const AppRoutes = () => {
  return (
    <>
      <PendingPaymentWatcher />
      <Routes>
      {/* Customer Storefront Routes wrapped in StoreLayout */}
      <Route element={<StoreLayout />}>
        <Route index element={<HomeScreen />} />
        <Route path="collection/:slug" element={<CollectionScreen />} />
        <Route path="collections/:slug" element={<CollectionScreen />} />
        <Route path="category/:slug" element={<CategoryScreen />} />
        <Route path="product/:slug" element={<ProductScreen />} />
        <Route path="products/:slug" element={<ProductScreen />} />
        <Route path="search" element={<SearchScreen />} />
        <Route path="cart" element={<CartScreen />} />
        <Route path="checkout" element={<CheckoutScreen />} />
        <Route path="thank-you" element={<OrderSuccessScreen />} />
        <Route path="payment-failed" element={<PaymentFailedScreen />} />
        <Route path="order-success/:orderNumber" element={<OrderSuccessScreen />} />
        <Route path="track-order" element={<TrackOrderScreen />} />
        <Route path="page/:slug" element={<PolicyScreen />} />
        <Route path="contact" element={<ContactScreen />} />

        {/* Customer Auth Routes */}
        <Route path="login" element={<LoginScreen />} />
        <Route path="register" element={<Navigate to="/login" replace />} />
        <Route path="forgot-password" element={<ForgotPasswordScreen />} />
        <Route path="reset-password/:token" element={<ResetPasswordScreen />} />

        {/* Customer Account Routes */}
        <Route
          path="account"
          element={
            <ProtectedRoute>
              <AccountScreen />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="orders" replace />} />
          <Route path="orders" element={<MyOrdersScreen />} />
          <Route path="orders/:id" element={<OrderDetailScreen />} />
          <Route path="addresses" element={<AddressesScreen />} />
        </Route>

        <Route path="*" element={<NotFoundScreen />} />
      </Route>

      {/* Admin Login (Standalone + /admin-login alias) */}
      <Route path="admin-login" element={<Navigate to="/admin/login" replace />} />
      <Route
        path="admin/login"
        element={
          <Suspense fallback={<AdminSuspenseFallback />}>
            <AdminLoginScreen />
          </Suspense>
        }
      />

      {/* Protected Admin Routes */}
      <Route
        path="admin"
        element={
          <AdminRoute>
            <Suspense fallback={<AdminSuspenseFallback />}>
              <AdminLayout />
            </Suspense>
          </AdminRoute>
        }
      >
        <Route
          index
          element={
            <Suspense fallback={<AdminSuspenseFallback />}>
              <DashboardScreen />
            </Suspense>
          }
        />
        <Route
          path="products"
          element={
            <Suspense fallback={<AdminSuspenseFallback />}>
              <ProductsScreen />
            </Suspense>
          }
        />
        <Route
          path="products/new"
          element={
            <Suspense fallback={<AdminSuspenseFallback />}>
              <ProductFormScreen />
            </Suspense>
          }
        />
        <Route
          path="products/:id"
          element={
            <Suspense fallback={<AdminSuspenseFallback />}>
              <ProductFormScreen />
            </Suspense>
          }
        />
        <Route
          path="categories"
          element={
            <Suspense fallback={<AdminSuspenseFallback />}>
              <CategoriesScreen />
            </Suspense>
          }
        />
        <Route
          path="collections"
          element={
            <Suspense fallback={<AdminSuspenseFallback />}>
              <CollectionsScreen />
            </Suspense>
          }
        />
        <Route
          path="banners"
          element={
            <Suspense fallback={<AdminSuspenseFallback />}>
              <BannersScreen />
            </Suspense>
          }
        />
        <Route
          path="orders"
          element={
            <Suspense fallback={<AdminSuspenseFallback />}>
              <OrdersScreen />
            </Suspense>
          }
        />
        <Route
          path="orders/:id"
          element={
            <Suspense fallback={<AdminSuspenseFallback />}>
              <OrderDetailAdminScreen />
            </Suspense>
          }
        />
        <Route
          path="customers"
          element={
            <Suspense fallback={<AdminSuspenseFallback />}>
              <CustomersScreen />
            </Suspense>
          }
        />
        <Route
          path="coupons"
          element={
            <Suspense fallback={<AdminSuspenseFallback />}>
              <CouponsScreen />
            </Suspense>
          }
        />
        <Route
          path="reviews"
          element={
            <Suspense fallback={<AdminSuspenseFallback />}>
              <ReviewsScreen />
            </Suspense>
          }
        />
        <Route
          path="enquiries"
          element={
            <Suspense fallback={<AdminSuspenseFallback />}>
              <EnquiriesScreen />
            </Suspense>
          }
        />
        <Route
          path="pages"
          element={
            <Suspense fallback={<AdminSuspenseFallback />}>
              <PagesScreen />
            </Suspense>
          }
        />
        <Route
          path="faqs"
          element={
            <Suspense fallback={<AdminSuspenseFallback />}>
              <FaqsScreen />
            </Suspense>
          }
        />
        <Route
          path="site-settings"
          element={
            <Suspense fallback={<AdminSuspenseFallback />}>
              <SiteSettingsScreen />
            </Suspense>
          }
        />
      </Route>
    </Routes>
    </>
  );
};
