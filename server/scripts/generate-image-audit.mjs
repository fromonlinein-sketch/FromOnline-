import fs from 'fs';
import path from 'path';

const API_BASE = (process.env.BACKEND_API_URL || 'https://form-ecommerce-iec1.vercel.app/api/v1').replace(/\/+$/, '');
const OUT_PATH = path.resolve(process.cwd(), 'image-audit.csv');

const slugify = (s = '') =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const csvEsc = (v = '') => `"${String(v).replace(/"/g, '""')}"`;

const get = async (endpoint) => {
  try {
    const r = await fetch(`${API_BASE}${endpoint}`);
    const j = await r.json();
    return Array.isArray(j?.data) ? j.data : [];
  } catch {
    return [];
  }
};

const run = async () => {
  const [products, collections, categories, banners] = await Promise.all([
    get('/products?limit=200'),
    get('/collections'),
    get('/categories'),
    get('/banners'),
  ]);

  const rows = [
    [
      'where_used',
      'current_url',
      'current_cloudinary_public_id',
      'current_alt_text',
      'what_image_shows',
      'product_name',
      'suggested_file_name',
      'suggested_alt_text',
      'status',
    ],
  ];

  const angles = ['front-view', 'back-view', 'side-view', 'detail-view', 'studio-look'];

  products.forEach((p) => {
    (p.colors || []).forEach((c) => {
      (c.images || []).forEach((img, idx) => {
        const angle = angles[idx] || `view-${idx + 1}`;
        const pSlug = slugify(p.name).split('-').slice(0, 3).join('-');
        const cSlug = slugify(c.name || 'classic').split('-').slice(0, 2).join('-');
        const suggestedFile = [pSlug, cSlug, angle].filter(Boolean).join('-');
        const suggestedAlt = `${p.name} in ${c.name || 'classic'} ${angle.replace('-', ' ')} breathable cotton menswear`;
        rows.push([
          `Product / colors.images / /product/${p.slug}`,
          img.url || '',
          img.publicId || '',
          img.altText || '',
          'needs owner review',
          p.name,
          suggestedFile,
          suggestedAlt,
          img.altText ? 'ready' : 'needs owner review',
        ]);
      });
    });
  });

  collections.forEach((col) => {
    if (col.image?.url) {
      rows.push([
        `Collection / image / /collection/${col.slug}`,
        col.image.url,
        col.image.publicId || '',
        col.image.altText || '',
        'needs owner review',
        col.name,
        `${slugify(col.name)}-collection-cover`,
        `${col.name} menswear collection cover at FROM`,
        col.image.altText ? 'ready' : 'needs owner review',
      ]);
    }
    if (col.bannerImage?.url) {
      rows.push([
        `Collection / bannerImage / /collection/${col.slug}`,
        col.bannerImage.url,
        col.bannerImage.publicId || '',
        col.bannerImage.altText || '',
        'needs owner review',
        col.name,
        `${slugify(col.name)}-collection-banner`,
        `${col.name} menswear collection banner at FROM`,
        col.bannerImage.altText ? 'ready' : 'needs owner review',
      ]);
    }
  });

  banners.forEach((b, i) => {
    if (b.desktopImage?.url) {
      rows.push([
        'Banner / desktopImage / /',
        b.desktopImage.url,
        b.desktopImage.publicId || '',
        '',
        'needs owner review',
        b.title || `Banner ${i + 1}`,
        `${slugify(b.title || `hero-banner-${i + 1}`)}-desktop`,
        `${b.title || 'FROM menswear'} editorial campaign banner`,
        'needs owner review',
      ]);
    }
  });

  categories.forEach((cat) => {
    if (cat.image?.url) {
      rows.push([
        `Category / image / /category/${cat.slug}`,
        cat.image.url,
        cat.image.publicId || '',
        '',
        'needs owner review',
        cat.name,
        `${slugify(cat.name)}-category-card`,
        `${cat.name} menswear category at FROM`,
        'needs owner review',
      ]);
    }
  });

  fs.writeFileSync(OUT_PATH, rows.map((r) => r.map(csvEsc).join(',')).join('\n'), 'utf8');
  console.log(
    `Generated image-audit.csv with ${rows.length - 1} image rows (Products: ${products.length}, Collections: ${collections.length}, Categories: ${categories.length}, Banners: ${banners.length})`
  );
};

run();
