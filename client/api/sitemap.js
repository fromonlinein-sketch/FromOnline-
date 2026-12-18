const SITE_URL = (
  process.env.SITE_URL ||
  process.env.VITE_SITE_URL ||
  'https://www.fromonline.in'
).replace(/\/+$/, '');
const API_BASE = (
  process.env.BACKEND_API_URL ||
  process.env.VITE_API_BASE_URL ||
  'https://fromonline.fromonline-in.workers.dev/api/v1'
).replace(/\/+$/, '');

const safeFetch = async (url) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const r = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!r.ok) return [];
    const j = await r.json();
    return Array.isArray(j?.data) ? j.data : [];
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
};

export default async function handler(req, res) {
  const [products, collections, categories, pages] = await Promise.all([
    safeFetch(`${API_BASE}/products?limit=500`),
    safeFetch(`${API_BASE}/collections`),
    safeFetch(`${API_BASE}/categories`),
    safeFetch(`${API_BASE}/pages`),
  ]);

  const now = new Date().toISOString();
  const urls = [
    { loc: `${SITE_URL}/`, lastmod: now, changefreq: 'daily', priority: '1.0' },
    { loc: `${SITE_URL}/category/all-products`, lastmod: now, changefreq: 'daily', priority: '0.9' },
    { loc: `${SITE_URL}/contact`, lastmod: now, changefreq: 'monthly', priority: '0.6' },
  ];

  categories.forEach((c) => {
    if (c?.slug) {
      urls.push({
        loc: `${SITE_URL}/category/${c.slug}`,
        lastmod: c.updatedAt ? new Date(c.updatedAt).toISOString() : now,
        changefreq: 'weekly',
        priority: '0.8',
      });
    }
  });

  collections.forEach((col) => {
    if (col?.slug && col.isActive !== false) {
      urls.push({
        loc: `${SITE_URL}/collection/${col.slug}`,
        lastmod: col.updatedAt ? new Date(col.updatedAt).toISOString() : now,
        changefreq: 'weekly',
        priority: '0.8',
      });
    }
  });

  products.forEach((p) => {
    if (p?.slug && p.status !== 'draft') {
      urls.push({
        loc: `${SITE_URL}/product/${p.slug}`,
        lastmod: p.updatedAt ? new Date(p.updatedAt).toISOString() : now,
        changefreq: 'daily',
        priority: '0.9',
      });
    }
  });

  pages.forEach((pg) => {
    if (pg?.slug) {
      urls.push({
        loc: `${SITE_URL}/page/${pg.slug}`,
        lastmod: pg.updatedAt ? new Date(pg.updatedAt).toISOString() : now,
        changefreq: 'monthly',
        priority: '0.5',
      });
    }
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(xml);
}
