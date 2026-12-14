import mongoose from 'mongoose';
import { ENV } from '../src/config/env.js';
import { Product } from '../src/modules/products/product.model.js';
import { Category } from '../src/modules/categories/category.model.js';

const IS_DRY_RUN = !process.argv.includes('--apply');

const CATALOG_UPDATES = [
  // 1. White Distressed Baggy Pants (Row 1, 1st)
  {
    sku: 'FORM-TK-000108',
    name: 'White Distressed Baggy Pants',
    categorySlug: 'bottoms',
    description:
      'Washed white baggy pants with a distressed texture and loose wide-leg cut. Elastic waist for comfort, easy to pair with oversized tees or hoodies.',
    colorRenames: { 'Off White': 'Off White' },
    seo: {
      metaTitle: 'Distressed Baggy Pants for Men – Washed White Wide Leg | FROM',
      metaDescription:
        "Shop men's white distressed baggy pants with a relaxed wide-leg fit and washed finish. Streetwear style with all-day comfort. Order online at FROM.",
    },
    altTemplate: () => 'White distressed baggy pants for men wide-leg streetwear fit',
  },
  // 2 & 3. Black & Beige Oversized Baggy Trousers (Row 1, 2nd & 3rd)
  {
    sku: 'FORM-TS-000107',
    name: 'Oversized Baggy Trousers',
    categorySlug: 'bottoms',
    description:
      'Relaxed wide-leg trousers with a roomy silhouette and drawstring waist. Available in Jet Black and Beige — a versatile everyday bottom that works with tees, hoodies, and shirts.',
    colorRenames: { 'Beige Color ': 'Beige', 'Beige Color': 'Beige' },
    seo: {
      metaTitle: 'Oversized Baggy Trousers for Men – Wide Leg Streetwear | FROM',
      metaDescription:
        'Buy black and beige oversized baggy trousers for men. Wide-leg fit, soft breathable fabric and a clean streetwear look. Shop online at FROM.',
    },
    altTemplate: (color) => `${color} oversized baggy trousers for men relaxed wide-leg fit`,
  },
  // 4 & 5. Washed Print Zip Hoodie & Washed Utility Hoodie Jacket (Row 1, 4th & Row 2, 1st)
  {
    sku: 'FORM-BT-000106',
    name: 'Washed Print Zip Hoodie',
    categorySlug: 'jersey',
    description:
      'Oversized zip hoodie with a washed finish and artistic distressed print details. Soft inner feel, roomy fit, and ideal for effortless everyday layering.',
    seo: {
      metaTitle: 'Washed Graphic Zip Hoodie for Men – Oversized Streetwear | FROM',
      metaDescription:
        "Buy men's washed graphic zip hoodie with an oversized fit and distressed print. Warm, stylish and perfect for layering. Shop now at FROM.",
    },
    altTemplate: (color) => `Washed graphic zip hoodie in ${color} oversized streetwear fit`,
  },
  // 6. Black Relaxed Fit Jacket (Row 2, 2nd)
  {
    sku: 'FORM-DN-000105',
    name: 'Black Relaxed Fit Jacket',
    categorySlug: 'jersey',
    description:
      'Sleek black jacket with a relaxed boxy fit and a clean finish. Ideal for layering over tees, shirts or hoodies.',
    colorRenames: { 'Washed Indigo': 'Jet Black' },
    seo: {
      metaTitle: 'Black Relaxed Fit Jacket for Men – Casual Streetwear Outerwear | FROM',
      metaDescription:
        "Shop the men's black relaxed fit jacket with a bold streetwear style. Easy to layer and made for everyday wear. Buy online at FROM.",
    },
    altTemplate: () => 'Black relaxed fit casual streetwear jacket for men',
  },
  // 7. Red Print Cuban Collar Shirt (Row 2, 3rd)
  {
    sku: 'FORM-SH-000104',
    name: 'Red Print Cuban Collar Shirt',
    categorySlug: 'shirts',
    description:
      'Statement Cuban collar shirt with an eye-catching red print on a white base. Loose, breathable fit for a stylish casual look.',
    colorRenames: { 'Off White ': 'White' },
    seo: {
      metaTitle: 'Cuban Collar Shirt for Men – White with Red Graphic Print | FROM',
      metaDescription:
        "Buy a men's white Cuban collar shirt with a bold red graphic print. Relaxed fit, breathable fabric, great for parties and casual outings. Shop at FROM.",
    },
    altTemplate: () => 'White Cuban collar shirt for men with red graphic print',
  },
  // 8. Beige Graphic Cotton T-Shirt (Row 2, 4th)
  {
    sku: 'FORM-JR-000103',
    name: 'Beige Graphic Cotton T-Shirt',
    categorySlug: 't-shirts',
    description:
      'Soft cotton tee in beige with a bold graphic print. Regular fit, easy to wear every day.',
    colorRenames: { 'Dharma Cream': 'Beige' },
    seo: {
      metaTitle: 'Beige Graphic Cotton T-Shirt for Men – Regular Fit | FROM',
      metaDescription:
        "Shop a men's beige graphic cotton t-shirt with a red print detail. Soft, breathable and comfortable for daily wear. Order online at FROM.",
    },
    altTemplate: () => 'Beige graphic cotton t-shirt for men with red print detail',
  },
  // 9. Red Half Sleeve T-Shirt (Row 3, 1st)
  {
    sku: 'FORM-TS-000102',
    name: 'Red Half Sleeve T-Shirt',
    categorySlug: 't-shirts',
    description:
      'Vibrant red tee in breathable cotton with a classic crew neck and comfortable fit. A basic that adds colour to any outfit.',
    colorRenames: { 'Raw Sand': 'Red' },
    seo: {
      metaTitle: 'Red Half Sleeve T-Shirt for Men – Solid Cotton Tee | FROM',
      metaDescription:
        "Buy a men's red half sleeve t-shirt in soft cotton with a regular fit. A bold essential for your casual wardrobe. Shop at FROM.",
    },
    altTemplate: () => 'Red half sleeve cotton crew neck t-shirt for men',
  },
  // 10. Off-White Wide Leg Trousers (Row 3, 2nd)
  {
    sku: 'FORM-TS-000101',
    name: 'Off-White Wide Leg Trousers',
    categorySlug: 'bottoms',
    description:
      'Light off-white trousers with a relaxed wide-leg shape and a comfortable waistband. A clean, minimal bottom that goes with any top.',
    colorRenames: { 'Chalk White': 'Off White' },
    seo: {
      metaTitle: 'Off-White Wide Leg Trousers for Men – Casual Baggy Fit | FROM',
      metaDescription:
        "Shop men's off-white wide-leg trousers with a casual baggy fit. Soft, breathable fabric for everyday wear. Available online at FROM.",
    },
    altTemplate: () => 'Off-white wide leg casual baggy trousers for men',
  },
];

const run = async () => {
  const uri = process.env.MONGODB_URI || ENV.MONGODB_URI;
  console.log(`Mode: ${IS_DRY_RUN ? 'DRY RUN (pass --apply to update DB)' : 'APPLY LIVE'}`);

  if (IS_DRY_RUN) {
    CATALOG_UPDATES.forEach((u, i) => {
      console.log(`[DRY RUN ${i + 1}] ${u.sku} -> "${u.name}" (${u.categorySlug})`);
      console.log(`   Title: ${u.seo.metaTitle}`);
      console.log(`   Desc : ${u.seo.metaDescription}`);
    });
    return;
  }

  await mongoose.connect(uri);

  // Keep Jerseys active and hide unused Tanks/Denims/Bags/Hoodies-Jackets categories
  await Category.updateMany(
    { slug: 'jersey' },
    { $set: { isActive: true } }
  );
  await Category.updateMany(
    { slug: { $in: ['tanks', 'denims', 'bags', 'hoodies-jackets'] } },
    { $set: { isActive: false } }
  );

  const categories = await Category.find({});
  const catBySlug = Object.fromEntries(categories.map((c) => [c.slug, c._id]));

  for (const item of CATALOG_UPDATES) {
    const product = await Product.findOne({ sku: item.sku });
    if (!product) {
      console.warn(`[SKIP] Product not found for SKU: ${item.sku}`);
      continue;
    }

    product.name = item.name;
    product.description = item.description;
    if (catBySlug[item.categorySlug]) {
      product.category = catBySlug[item.categorySlug];
    }
    product.seo = {
      ...(product.seo || {}),
      metaTitle: item.seo.metaTitle,
      metaDescription: item.seo.metaDescription,
    };

    (product.colors || []).forEach((col) => {
      if (item.colorRenames && item.colorRenames[col.name]) {
        const oldName = col.name;
        const newName = item.colorRenames[oldName];
        col.name = newName;
        (product.variants || []).forEach((v) => {
          if (v.color === oldName) v.color = newName;
        });
      }
      (col.images || []).forEach((img, idx) => {
        img.altText = `${item.altTemplate(col.name)} view ${idx + 1}`;
      });
    });

    await product.save();
    console.log(`[UPDATED] ${item.sku} -> ${item.name}`);
  }

  await mongoose.disconnect();
  console.log('Done.');
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
