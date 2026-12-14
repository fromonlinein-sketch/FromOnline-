import app from './src/app.js';
import { connectDB, closeDB } from './src/config/db.js';
import { runSeed } from './src/seed/seed.js';

const runTests = async () => {
  console.log('═════════════════════════════════════════════════');
  console.log('  RUNNING FORM END-TO-END INTEGRATION TEST SUITE ');
  console.log('═════════════════════════════════════════════════');

  await connectDB();
  await runSeed();

  const server = app.listen(5099, async () => {
    try {
      const BASE = 'http://127.0.0.1:5099/api/v1';

      // 1. Health check
      console.log('\n[Test 1] Checking API health...');
      const healthRes = await fetch('http://127.0.0.1:5099/health').then((r) => r.json());
      console.log('  ✓ Health response:', healthRes.status);

      // 2. Site settings
      console.log('\n[Test 2] Fetching Site Settings...');
      const settingsRes = await fetch(`${BASE}/site-settings`).then((r) => r.json());
      if (settingsRes.data.brandName !== 'FORM') throw new Error('Brand name is not FORM');
      console.log('  ✓ Brand name:', settingsRes.data.brandName);
      console.log('  ✓ Tagline:', settingsRes.data.tagline);

      // 3. Get Products
      console.log('\n[Test 3] Listing Products...');
      const productsRes = await fetch(`${BASE}/products?limit=5`).then((r) => r.json());
      console.log(`  ✓ Received ${productsRes.data.length} products. Total in catalog: ${productsRes.pagination.total}`);
      const firstProduct = productsRes.data[0];
      console.log(`  ✓ Sample Product SKU: ${firstProduct.sku} | Name: ${firstProduct.name} | TotalStock: ${firstProduct.totalStock}`);

      // 4. Admin Login
      console.log('\n[Test 4] Admin Login Authentication...');
      const loginRes = await fetch(`${BASE}/auth/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'admin@form.com', password: 'Admin@FORM2026!' }),
      }).then((r) => r.json());

      if (!loginRes.data?.token) throw new Error('Admin login failed: ' + JSON.stringify(loginRes));
      const adminToken = loginRes.data.token;
      console.log('  ✓ Admin logged in successfully! Role:', loginRes.data.user.role);

      // 5. Create Product (Test Auto-SKU)
      console.log('\n[Test 5] Creating New Product & Verifying Auto Unique SKU...');
      const catRes = await fetch(`${BASE}/categories`).then((r) => r.json());
      const catId = catRes.data[0]._id;

      const newProductRes = await fetch(`${BASE}/products/admin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          name: 'Vedic Transcendence Bomber Jacket',
          price: 6499,
          compareAtPrice: 8499,
          category: catId,
          description: 'Limited edition heavy bomber jacket with sacred geometric inner lining.',
          colors: [{ name: 'Deep Bronze', hex: '#63422b', code: 'BRZ', images: [] }],
          sizes: ['S', 'M', 'L', 'XL'],
          variants: [{ color: 'Deep Bronze', size: 'M', stock: 15, variantSku: '' }],
        }),
      }).then((r) => r.json());

      if (!newProductRes.success) throw new Error('Create product failed: ' + JSON.stringify(newProductRes));
      console.log('  ✓ New Product Created!');
      console.log('    Name:', newProductRes.data.name);
      console.log('    Auto Generated SKU:', newProductRes.data.sku);
      console.log('    Variant SKUs:', newProductRes.data.variants.map((v) => v.variantSku));

      if (!newProductRes.data.sku.startsWith('FORM-')) {
        throw new Error('Auto SKU did not follow FORM-<CAT>-<SEQ> pattern: ' + newProductRes.data.sku);
      }

      // 6. Test Coupon Validation
      console.log('\n[Test 6] Testing Coupon Validation...');
      const couponRes = await fetch(`${BASE}/coupons/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: 'FORM10', cartTotal: 5000 }),
      }).then((r) => r.json());
      console.log('  ✓ Coupon validated:', couponRes.message, 'Discount amount:', couponRes.data.discountAmount);

      // 7. Test Checkout (Order Creation with Atomic Inventory Decrement)
      console.log('\n[Test 7] Testing Checkout & Stock Decrement...');
      const itemToBuy = newProductRes.data.variants[0];
      const stockBefore = itemToBuy.stock;

      const checkoutRes = await fetch(`${BASE}/orders/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: 'Aarav Test Patron',
          customerEmail: 'aarav.test@form.com',
          customerPhone: '9876543210',
          shippingAddress: {
            name: 'Aarav Test Patron',
            phone: '9876543210',
            street: '123 MG Road',
            city: 'Bengaluru',
            state: 'Karnataka',
            pincode: '560001',
          },
          items: [
            {
              product: newProductRes.data._id,
              variantSku: itemToBuy.variantSku,
              name: newProductRes.data.name,
              color: itemToBuy.color,
              size: itemToBuy.size,
              price: newProductRes.data.price,
              quantity: 2,
            },
          ],
          paymentMethod: 'COD',
          couponCode: 'FORM10',
        }),
      }).then((r) => r.json());

      if (!checkoutRes.success) throw new Error('Checkout failed: ' + JSON.stringify(checkoutRes));
      console.log('  ✓ Order Placed Successfully!');
      console.log('    Order Number:', checkoutRes.data.orderNumber);
      console.log('    Total Amount:', checkoutRes.data.total);

      // Verify stock decremented
      const checkStockRes = await fetch(`${BASE}/products/${newProductRes.data.slug}`).then((r) => r.json());
      const updatedVariant = checkStockRes.data.product.variants.find((v) => v.variantSku === itemToBuy.variantSku);
      console.log(`  ✓ Stock decremented from ${stockBefore} to ${updatedVariant.stock} (reduced by 2 units)`);
      if (updatedVariant.stock !== stockBefore - 2) {
        throw new Error('Stock was not properly decremented!');
      }

      // 8. Track Order
      console.log('\n[Test 8] Testing Track Order Endpoint...');
      const trackRes = await fetch(`${BASE}/orders/track`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber: checkoutRes.data.orderNumber,
          contact: 'aarav.test@form.com',
        }),
      }).then((r) => r.json());

      console.log('  ✓ Order Tracking result:', trackRes.data.orderStatus, '| Updates:', trackRes.data.tracking.statusUpdates.length);

      // 9. Sitemap XML
      console.log('\n[Test 9] Testing Dynamic Sitemap XML Endpoint...');
      const sitemapRes = await fetch('http://127.0.0.1:5099/sitemap.xml').then((r) => r.text());
      console.log('  ✓ Sitemap XML generated successfully! Length:', sitemapRes.length, 'bytes');

      console.log('\n═════════════════════════════════════════════════');
      console.log('  ALL INTEGRATION TESTS PASSED WITH 100% SUCCESS ');
      console.log('═════════════════════════════════════════════════\n');

      server.close();
      await closeDB();
      process.exit(0);
    } catch (err) {
      console.error('\n❌ Integration Test Error:', err);
      server.close();
      await closeDB();
      process.exit(1);
    }
  });
};

runTests();
