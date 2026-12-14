# FORM — Spiritual, Vedic-Inspired Indian Streetwear Platform

> *"An endeavor to unveil the grand divide, the gap between the vast and what we can derive."*
> — **Reality | Spirituality | Modernity**

A complete, production-ready, Shopify-style e-commerce web application engineered from scratch: **Storefront + Express REST API + Modern Admin Control Center**.

---

## 1. Architecture Overview

### Monorepo Structure

```
.
├── client/                     # Frontend (Vite + React + Tailwind + Zustand + TanStack Query)
│   ├── src/
│   │   ├── screens/            # ALL screens live in this single directory
│   │   │   ├── store/          # Storefront customer views
│   │   │   ├── auth/           # Login, Register, Password Recovery
│   │   │   ├── account/        # Customer Portal (Orders, Addresses, Profile)
│   │   │   └── admin/          # Lazy-loaded Admin Dashboard & Management Views
│   │   ├── components/         # ALL reusable UI components in this single directory
│   │   │   ├── ui/             # Buttons, Badges, Modals, Drawers, Accordions, Toasts
│   │   │   ├── layout/         # AnnouncementBar, Navbar, Footers, StoreLayout, AdminLayout
│   │   │   ├── product/        # ProductCard, ProductGrid, ProductGallery, Swatches
│   │   │   ├── home/           # HeroSlider, StatsStrip, CollageStrip, FeatureGrid, StoryBlock
│   │   │   ├── cart/           # CartDrawer, CartItem, OrderSummary, CouponInput
│   │   │   ├── admin/          # DataTable, StatCard, ImageUploader, ColorVariantEditor
│   │   │   └── animations/     # Reveal, StaggerContainer, CountUp, Marquee
│   │   ├── hooks/              # Custom React hooks (useProducts, useCart, useSiteSettings, useDebounce)
│   │   ├── api/                # Modular Axios client resources
│   │   ├── store/              # Global Zustand state stores (cart, auth, ui, wishlist)
│   │   ├── routes/             # AppRoutes, ProtectedRoute, AdminRoute (code-split)
│   │   ├── utils/              # formatPrice, cloudinaryUrl, constants, validators
│   │   └── styles/             # Tailwind CSS tokens & custom grain utilities
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                     # Backend (Node.js + Express.js + Mongoose + Cloudinary)
│   ├── src/
│   │   ├── modules/            # Feature/Module-based architecture
│   │   │   ├── auth/           # JWT authentication, sessions, password reset
│   │   │   ├── users/          # User profiles, saved addresses, customer management
│   │   │   ├── products/       # Products, auto SKU generation, variant matrices, atomic stock
│   │   │   ├── categories/     # Categories management
│   │   │   ├── collections/    # Seasonal collections (Winter Shift '26, Summer Shift '26)
│   │   │   ├── banners/        # Hero slides & promo banners
│   │   │   ├── siteSettings/   # Dynamic site settings (logo, taglines, marquee, stats, SEO)
│   │   │   ├── pages/          # CMS policy pages (Returns, Shipping, Terms, Privacy)
│   │   │   ├── faqs/           # FAQ accordion management
│   │   │   ├── reviews/        # Customer reviews & verification
│   │   │   ├── cart/           # Persistent & guest cart sync
│   │   │   ├── wishlist/       # Customer wishlist tracking
│   │   │   ├── orders/         # Order creation, status workflow, waybills, cancel
│   │   │   ├── payments/       # Razorpay integration + 5% automated prepaid discount
│   │   │   ├── coupons/        # Promotional percentage and flat discount engine
│   │   │   ├── enquiries/      # Contact and custom sizing submissions
│   │   │   ├── uploads/        # Cloudinary SDK image upload & removal
│   │   │   └── dashboard/      # Admin analytics, metrics, revenue, low-stock alerts
│   │   ├── middleware/         # auth, role, error, validate, rateLimit, upload
│   │   ├── config/             # db (with Mongo memory server auto-fallback), cloudinary, razorpay, env
│   │   ├── utils/              # ApiError, asyncHandler, generateToken, counter, slugify, sendEmail
│   │   ├── seed/               # Idempotent database seeder with complete mock data
│   │   ├── routes.js           # Mounts all modules under /api/v1/
│   │   ├── app.js              # Express setup with Helmet, CORS, cookies, rate limiting
│   │   └── server.js           # Server lifecycle & port binding
│   └── package.json
└── package.json                # Root package with monorepo scripts
```

---

## 2. Key Features

- **Zero Static Data Rule**: 100% of storefront content is fetched dynamically from the API (products, variants, images, banners, announcement marquee, site settings, footer links, reviews, policy pages, FAQs).
- **Auto-Generated Unique SKU (Shopify Style)**:
  - Product SKU pattern: `FORM-<CATEGORYCODE>-<6 digit sequence>` (e.g. `FORM-TS-000109`).
  - Color & Size variant SKU: `FORM-TS-000109-BLK-M`.
  - Enforced via an atomic database counter sequence collection, unique index, and collision retries. Read-only in admin.
- **5% Automatic Prepaid Discount**:
  - Selecting Razorpay at checkout automatically recalculates and applies a 5% instant discount before payment.
- **Atomic Inventory Control**:
  - Validates stock at checkout, decrements variant inventory atomically, and restores stock on order cancellation.
- **Payment Gateway**:
  - Dual payment modes: **Razorpay** (online prepaid with 5% discount) and **Cash on Delivery (COD)**.
  - Automatic test simulation mode when API credentials are in sandbox/placeholder status.
- **Shopify-Style Admin Control Center (`/admin`)**:
  - Dashboard analytics (revenue, order counts, customer count, low-stock threshold alerts).
  - Products manager with rich color swatch editor, hex pickers, multi-image uploads, and size inventory matrices.
  - Order fulfillment workflow (`placed` → `packed` → `shipped` → `delivered` / `cancelled`).
  - Printable invoices.
  - Coupon engine, customer directory, reviews moderation, and CMS page editor.
- **Code-Split Performance**:
  - All admin screens are lazy-loaded via `React.lazy` and `Suspense` to preserve ultra-lightweight storefront load times.

---

## 3. Quick Start & Execution Commands

### Prerequisites
- Node.js >= 18 (Tested on v24.19.0)
- npm >= 9

### Step 1: Install Dependencies
Run from the root directory:
```bash
npm run install:all
```
*(Or install individually: `npm install`, `cd server && npm install`, `cd client && npm install`)*

### Step 2: Seed the Database
Populates all categories, collections, 14 FORM products with variants, hero slides, policy pages, FAQs, reviews, and the super admin user:
```bash
npm run seed
```
> **Zero Setup Needed**: If a local MongoDB instance is not active, the backend automatically initializes an in-memory MongoDB server fallback so everything functions right away without configuration.

### Step 3: Run the Development Server
Run both client and server concurrently:
```bash
npm run dev
```
- **Storefront**: `http://localhost:5173`
- **Admin Control Center**: `http://localhost:5173/admin`
- **Backend API Server**: `http://localhost:5000`
- **API Health Check**: `http://localhost:5000/health`
- **Dynamic Sitemap XML**: `http://localhost:5000/sitemap.xml`

### Step 4: Run Integration Tests
```bash
npm --prefix server test
```

---

## 4. Admin Credentials & Access

- **Admin URL**: [`http://localhost:5173/admin`](http://localhost:5173/admin)
- **Email**: `admin@form.com`
- **Password**: `Admin@FORM2026!`

> **Security Notice**: Please update this password after your first login via the Admin or Account settings.

---

## 5. Environment Variables Guide

### Server (`server/.env`)
| Variable | Description | Default / Example |
|---|---|---|
| `PORT` | API Server Port | `5000` |
| `NODE_ENV` | Runtime environment | `development` |
| `CLIENT_URL` | Frontend URL for CORS | `http://localhost:5173` |
| `MONGODB_URI` | MongoDB Connection URI | `mongodb://127.0.0.1:27017/form_ecommerce` |
| `JWT_SECRET` | Secret key for JWT session cookies | `form_super_secret_jwt_key_2026...` |
| `JWT_EXPIRES_IN` | Token duration | `7d` |
| `ADMIN_NAME` | Initial seeded Admin Name | `FORM Administrator` |
| `ADMIN_EMAIL` | Initial seeded Admin Email | `admin@form.com` |
| `ADMIN_PASSWORD` | Initial seeded Admin Password | `Admin@FORM2026!` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | *(Optional, local fallback available)* |
| `CLOUDINARY_API_KEY` | Cloudinary API Key | *(Optional)* |
| `CLOUDINARY_API_SECRET` | Cloudinary API Secret | *(Optional)* |
| `RAZORPAY_KEY_ID` | Razorpay Key ID | `rzp_test_placeholder` *(Simulation active)* |
| `RAZORPAY_KEY_SECRET` | Razorpay Secret Key | `rzp_test_secret_placeholder` |
| `SMTP_HOST` | SMTP server for emails | `smtp.gmail.com` |
| `SMTP_PORT` | SMTP port | `587` |
| `SMTP_USER` | SMTP username | *(Optional, console logged if empty)* |
| `SMTP_PASS` | SMTP app password | *(Optional)* |

### Client (`client/.env`)
| Variable | Description | Default |
|---|---|---|
| `VITE_API_BASE_URL` | Base API Endpoint | `/api/v1` |
| `VITE_RAZORPAY_KEY_ID` | Razorpay Public Key ID | `rzp_test_placeholder` |

---

## 6. Design System & Tokens

Crafted following the minimalist architectural aesthetic of high-end Indian streetwear labels:

### Color Palette
- **Deep Charcoal / Black**: `#080809` (`form-black`), `#111113` (`form-charcoal`), `#17171a` (`form-dark`)
- **Warm Off-White / Sand**: `#faf8f5` (`form-cream`), `#f4f1ea` (`form-bone`), `#dcd6ca` (`form-sand`)
- **Primary Accent**: `#c85a2b` (Burnt Copper) and `#d96b27` (Sacred Saffron)
- **Borders & Dividers**: `#2a2a30` (Dark UI), `#e5e2da` (Light UI)

### Typography
- **Headings & Display**: `Syne` (Bold, avant-garde, geometric sans-serif)
- **Philosophical Quotes & Serifs**: `Cinzel` (Classical Roman / Vedic architectural proportion)
- **Body & Interface**: `Plus Jakarta Sans` (Clean, legible, modern grotesk)
- **Technical & SKUs**: `JetBrains Mono` (Monospaced SKU sequences, codes, waybills)

---

## 7. Seeded Catalogue & Collections

### Collections
1. `Winter Shift '26 (Oct Edit)`
2. `Summer Shift '26`
3. `Latest Summer Drops`
4. `Jerseys / Limited Pcs`
5. `FORM-HOOD / Closed`

### Products
- **TORN TIDE JACKET** — ₹5,999
- **RUN THE WORLD HOODIE** — ₹2,999
- **Becoming Varsity Jacket** — ₹3,499
- **ABOVE THE CLOUDS HOODIE** — ₹2,999
- **Created to Create Full Sleeves Cotton Jersey** — ₹2,499
- **Guhyaka Full Sleeve T-shirt** — ₹1,999
- **The Dream Full Sleeves Cotton Jersey** — ₹2,499
- **Dharma Grid Jersey** — ₹1,999
- **Vedic Collapse Collar T-shirt** — ₹2,499
- **Inner Exile Half Sleeves T-shirt** — ₹1,999
- **Becoming Boxy Fit Shirt** — ₹2,199
- **Ancient Shadows Boxy Fit Shirt** — ₹2,499
- **Baaj Brown Jacket** — ₹4,999
- **Silent Metamorph Full Sleeves T-shirt** — ₹2,199
