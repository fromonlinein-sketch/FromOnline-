import mongoose from 'mongoose';
import { connectDB, closeDB } from '../config/db.js';
import { User } from '../modules/users/user.model.js';
import { Category } from '../modules/categories/category.model.js';
import { Collection } from '../modules/collections/collection.model.js';
import { Product } from '../modules/products/product.model.js';
import { Banner } from '../modules/banners/banner.model.js';
import { SiteSettings } from '../modules/siteSettings/siteSettings.model.js';
import { Page } from '../modules/pages/page.model.js';
import { FAQ } from '../modules/faqs/faq.model.js';
import { Review } from '../modules/reviews/review.model.js';
import { Coupon } from '../modules/coupons/coupon.model.js';
import { Counter } from '../utils/counter.util.js';
import { slugify } from '../utils/slugify.js';

import { adminData } from './data/admin.data.js';
import { categoriesData } from './data/categories.data.js';
import { collectionsData } from './data/collections.data.js';
import { bannersData } from './data/banners.data.js';
import { productsData } from './data/products.data.js';
import { siteSettingsData } from './data/siteSettings.data.js';
import { pagesData } from './data/pages.data.js';
import { faqsData } from './data/faqs.data.js';
import { reviewsData } from './data/reviews.data.js';
import { couponsData } from './data/coupons.data.js';

export const runSeed = async () => {
  console.log('═════════════════════════════════════════════════');
  console.log('  STARTING FORM DATABASE SEEDER (IDEMPOTENT)     ');
  console.log('═════════════════════════════════════════════════');

  await connectDB();

  try {
    // 1. Clear existing collections
    console.log('[Seed] Clearing existing collections...');
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Collection.deleteMany({}),
      Product.deleteMany({}),
      Banner.deleteMany({}),
      SiteSettings.deleteMany({}),
      Page.deleteMany({}),
      FAQ.deleteMany({}),
      Review.deleteMany({}),
      Coupon.deleteMany({}),
      Counter.deleteMany({}),
    ]);

    // 2. Insert Super Admin
    console.log('[Seed] Seeding Super Admin...');
    const admin = await User.create(adminData);
    console.log(`  ✓ Super Admin created: ${admin.email}`);

    // 3. Insert Categories
    console.log('[Seed] Seeding Categories...');
    const createdCategories = await Category.insertMany(categoriesData);
    const categoryMap = new Map();
    createdCategories.forEach((cat) => {
      categoryMap.set(cat.code, cat._id);
      categoryMap.set(cat.slug, cat._id);
    });
    console.log(`  ✓ ${createdCategories.length} Categories seeded`);

    // 4. Insert Collections
    console.log('[Seed] Seeding Collections...');
    const createdCollections = await Collection.insertMany(collectionsData);
    const collectionMap = new Map();
    createdCollections.forEach((col) => {
      collectionMap.set(col.slug, col._id);
    });
    console.log(`  ✓ ${createdCollections.length} Collections seeded`);

    // 5. Insert Site Settings
    console.log('[Seed] Seeding Site Settings...');
    await SiteSettings.create(siteSettingsData);
    console.log('  ✓ Brand site settings initialized');

    // 6. Insert Banners
    console.log('[Seed] Seeding Banners...');
    await Banner.insertMany(bannersData);
    console.log(`  ✓ ${bannersData.length} Hero & Promo Banners seeded`);

    // 7. Insert Policy & Information Pages
    console.log('[Seed] Seeding Pages...');
    await Page.insertMany(pagesData);
    console.log(`  ✓ ${pagesData.length} Policy and About pages seeded`);

    // 8. Insert FAQs
    console.log('[Seed] Seeding FAQs...');
    await FAQ.insertMany(faqsData);
    console.log(`  ✓ ${faqsData.length} FAQs seeded`);

    // 9. Insert Coupons
    console.log('[Seed] Seeding Coupons...');
    await Coupon.insertMany(couponsData);
    console.log(`  ✓ ${couponsData.length} Promotional coupons seeded`);

    // 10. Insert Products with Auto-SKU & Matrix Variants
    console.log('[Seed] Seeding FORM Streetwear Products...');
    const standardSizes = ['S', 'M', 'L', 'XL'];
    const insertedProducts = [];

    let seqCounter = 100;
    for (const item of productsData) {
      seqCounter += 1;
      const catCode = item.categoryCode || 'TS';
      const categoryId = categoryMap.get(catCode) || createdCategories[0]._id;
      const collectionId = item.collectionSlug ? collectionMap.get(item.collectionSlug) : null;

      const productSku = `FORM-${catCode}-${String(seqCounter).padStart(6, '0')}`;
      const slug = slugify(item.name);

      // Generate variant matrix
      const variants = [];
      for (const color of item.colors) {
        for (const size of standardSizes) {
          const variantSku = `${productSku}-${color.code}-${size}`;
          variants.push({
            color: color.name,
            colorHex: color.hex,
            size,
            stock: Math.floor(12 + Math.random() * 15), // 12 to 26 units stock
            variantSku,
          });
        }
      }

      const totalStock = variants.reduce((sum, v) => sum + v.stock, 0);

      const product = await Product.create({
        name: item.name,
        slug,
        sku: productSku,
        description: item.description,
        price: item.price,
        compareAtPrice: item.compareAtPrice,
        category: categoryId,
        collections: collectionId ? [collectionId] : [],
        tags: item.tags,
        flags: item.flags,
        status: 'published',
        colors: item.colors,
        sizes: standardSizes,
        variants,
        totalStock,
        details: [
          {
            title: 'Fabric & Construction',
            content: '100% Combed Indian Cotton. 280-450 GSM Heavyweight construction. Pre-shrunk and bio-softened.',
          },
          {
            title: 'Care Instructions',
            content: 'Machine wash cold on gentle cycle inside out. Line dry in shade. Do not iron directly on graphics or embroidery.',
          },
          {
            title: 'Complimentary Shipping & Returns',
            content: 'Express domestic shipping in 2-4 days. 7-day doorstep replacement and exchange guarantee.',
          },
        ],
        seo: {
          metaTitle: `${item.name} — FORM Heavyweight Streetwear`,
          metaDescription: item.description.slice(0, 155),
        },
      });

      insertedProducts.push(product);
      console.log(`  ✓ Product [${product.sku}]: ${product.name} (Stock: ${totalStock})`);
    }

    // 11. Insert Reviews (linking some to inserted products)
    console.log('[Seed] Seeding Customer Reviews...');
    const reviewsWithProducts = reviewsData.map((rev, index) => ({
      ...rev,
      product: insertedProducts[index % insertedProducts.length]._id,
    }));
    await Review.insertMany(reviewsWithProducts);
    console.log(`  ✓ ${reviewsWithProducts.length} Verified Customer Reviews seeded`);

    console.log('\n═════════════════════════════════════════════════');
    console.log('  SEEDING COMPLETED SUCCESSFULLY!                ');
    console.log('  Admin Login: admin@form.com / Admin@FORM2026!  ');
    console.log('═════════════════════════════════════════════════\n');
  } catch (err) {
    console.error('[Seed Error] Failed to seed database:', err);
    throw err;
  }
};

// Execute if run directly
if (process.argv[1]?.endsWith('seed.js')) {
  runSeed()
    .catch((err) => {
      console.error(err);
      process.exit(1);
    })
    .finally(async () => {
      await closeDB(true);
    });
}
