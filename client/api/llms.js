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

const safeFetchData = async (url, timeoutMs = 4500) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const r = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!r.ok) return null;
    const j = await r.json();
    return j?.data ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
};

export default async function handler(req, res) {
  const isFull = req.query.full === '1' || req.url?.includes('llms-full.txt');

  const [settings, categories, collections, products, faqs, pages] = await Promise.all([
    safeFetchData(`${API_BASE}/site-settings`),
    safeFetchData(`${API_BASE}/categories`),
    safeFetchData(`${API_BASE}/collections`),
    safeFetchData(`${API_BASE}/products?limit=${isFull ? 100 : 25}`),
    safeFetchData(`${API_BASE}/faqs`),
    safeFetchData(`${API_BASE}/pages`),
  ]);

  const catList = Array.isArray(categories) ? categories : [];
  const colList = Array.isArray(collections) ? collections.filter((c) => c.isActive !== false) : [];
  const prodList = Array.isArray(products) ? products.filter((p) => p.status !== 'draft') : [];
  const faqList = Array.isArray(faqs) ? faqs : [];
  const pageList = Array.isArray(pages) ? pages : [];

  const brandDesc =
    settings?.seo?.description ||
    'FORM (FromOnline) is an Indian contemporary menswear and streetwear label crafting breathable 240-280 GSM pure combed cotton apparel.';

  const lines = [
    `# FROM (FromOnline)`,
    '',
    `> ${brandDesc}`,
    '',
    `- Website: ${SITE_URL}`,
    `- Full Catalog Reference: ${SITE_URL}/llms-full.txt`,
    `- Sitemap: ${SITE_URL}/sitemap.xml`,
    `- Shipping: Express delivery across India (tracked via Shiprocket); Cash on Delivery (COD) and online payments (UPI/Cards/Netbanking via Razorpay with 5% instant prepaid discount).`,
    `- Returns: 7-day easy returns and size exchanges.`,
    '',
  ];

  if (catList.length > 0) {
    lines.push('## Categories', '');
    catList.forEach((c) => {
      lines.push(`- [${c.name}](${SITE_URL}/category/${c.slug})${c.description ? `: ${c.description}` : ''}`);
    });
    lines.push('');
  }

  if (colList.length > 0) {
    lines.push('## Collections', '');
    colList.forEach((col) => {
      lines.push(
        `- [${col.name}](${SITE_URL}/collection/${col.slug})${col.subtitle || col.description ? `: ${col.subtitle || col.description}` : ''}`
      );
    });
    lines.push('');
  }

  if (prodList.length > 0) {
    lines.push(`## Products (${prodList.length})`, '');
    prodList.forEach((p) => {
      const url = `${SITE_URL}/product/${p.slug}`;
      const price = Number(p.price || 0);
      const stockLabel = Number(p.totalStock || 0) > 0 ? 'In Stock' : 'Out of Stock';
      if (isFull) {
        const colors = (p.colors || []).map((c) => c.name).filter(Boolean).join(', ');
        const sizes = (p.sizes || []).join(', ');
        lines.push(`### ${p.name}`);
        lines.push(`- URL: ${url}`);
        lines.push(`- Price: ₹${price} INR`);
        lines.push(`- Availability: ${stockLabel}`);
        if (p.sku) lines.push(`- SKU: ${p.sku}`);
        if (colors) lines.push(`- Colors: ${colors}`);
        if (sizes) lines.push(`- Sizes: ${sizes}`);
        if (p.description) lines.push(`- Description: ${String(p.description).replace(/\s+/g, ' ').trim()}`);
        lines.push('');
      } else {
        lines.push(`- [${p.name}](${url}) — ₹${price} INR (${stockLabel})`);
      }
    });
    lines.push('');
  }

  if (faqList.length > 0) {
    lines.push('## Frequently Asked Questions', '');
    faqList.forEach((f) => {
      if (f?.question && f?.answer) {
        lines.push(`- **${f.question}**: ${f.answer}`);
      }
    });
    lines.push('');
  }

  if (pageList.length > 0) {
    lines.push('## Policies & Pages', '');
    pageList.forEach((pg) => {
      lines.push(`- [${pg.title || pg.slug}](${SITE_URL}/page/${pg.slug})`);
    });
    lines.push(`- [Contact Us](${SITE_URL}/contact)`);
    lines.push('');
  }

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(lines.join('\n'));
}
