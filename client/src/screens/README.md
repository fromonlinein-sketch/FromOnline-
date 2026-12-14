# FORM Client Screens Architecture

All application pages/screens live in this folder:

- `/store`: Customer storefront screens (HomeScreen, CollectionScreen, CategoryScreen, ProductScreen, SearchScreen, CartScreen, CheckoutScreen, OrderSuccessScreen, TrackOrderScreen, PolicyScreen, ContactScreen, NotFoundScreen).
- `/auth`: Customer and admin authentication views (LoginScreen, RegisterScreen, ForgotPasswordScreen, ResetPasswordScreen).
- `/account`: Authenticated customer account portal (AccountScreen, MyOrdersScreen, OrderDetailScreen, AddressesScreen).
- `/admin`: Control center and store management dashboard, code-split and lazy-loaded (AdminLoginScreen, DashboardScreen, ProductsScreen, ProductFormScreen, CategoriesScreen, CollectionsScreen, BannersScreen, SiteSettingsScreen, PagesScreen, FaqsScreen, ReviewsScreen, OrdersScreen, OrderDetailAdminScreen, CustomersScreen, CouponsScreen, EnquiriesScreen).
