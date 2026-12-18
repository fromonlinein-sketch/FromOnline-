import fs from 'fs';
import path from 'path';

const SITE_URL = (
  process.env.SITE_URL ||
  process.env.VITE_SITE_URL ||
  'https://www.fromonline.in'
).replace(/\/+$/, '');
const PRIMARY_HOST = new URL(SITE_URL).host;
const API_BASE = (
  process.env.BACKEND_API_URL ||
  process.env.VITE_API_BASE_URL ||
  'https://fromonline.fromonline-in.workers.dev/api/v1'
).replace(/\/+$/, '');
const GSC_VERIFICATION = process.env.VITE_GSC_VERIFICATION || '';
const BING_VERIFICATION = process.env.VITE_BING_VERIFICATION || '';

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const getBaseHtml = async (req) => {
  const candidates = [
    path.join(process.cwd(), 'dist', 'index.html'),
    path.join(process.cwd(), 'index.html'),
  ];
  for (const file of candidates) {
    try {
      if (fs.existsSync(file)) {
        return fs.readFileSync(file, 'utf8');
      }
    } catch {
      // ignore
    }
  }
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers.host;
  const r = await fetch(`${proto}://${host}/index.html`);
  return r.text();
};

const fetchJson = async (url, timeoutMs = 4500) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) return { ok: false, status: res.status, json: null };
    return { ok: true, status: res.status, json: await res.json() };
  } catch {
    return { ok: false, status: 500, json: null };
  } finally {
    clearTimeout(timer);
  }
};

const injectSeoIntoHtml = (
  html,
  { title, description, canonical, ogImage, ogType = 'website', noIndex = false, schemas = [], bodyHtml = '' }
) => {
  const headTags = `
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="canonical" href="${escapeHtml(canonical)}" />
    <link rel="alternate" type="text/plain" title="LLMs.txt" href="${escapeHtml(SITE_URL)}/llms.txt" />
    <meta name="robots" content="${noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1'}" />
    ${GSC_VERIFICATION ? `<meta name="google-site-verification" content="${escapeHtml(GSC_VERIFICATION)}" />` : ''}
    ${BING_VERIFICATION ? `<meta name="msvalidate.01" content="${escapeHtml(BING_VERIFICATION)}" />` : ''}
    <meta property="og:site_name" content="FROM" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:type" content="${escapeHtml(ogType)}" />
    <meta property="og:url" content="${escapeHtml(canonical)}" />
    ${ogImage ? `<meta property="og:image" content="${escapeHtml(ogImage)}" />` : ''}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    ${ogImage ? `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />` : ''}
    ${schemas.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n')}
  `;

  let out = html.replace(/<title>[\s\S]*?<\/title>/i, '');
  out = out.replace(/<meta[^>]*name=["']description["'][^>]*>/gi, '');
  out = out.replace('</head>', `${headTags}\n</head>`);
  if (bodyHtml) {
    out = out.replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);
  }
  return out;
};

export default async function handler(req, res) {
  try {
    const reqHost = (req.headers['x-forwarded-host'] || req.headers.host || '').split(':')[0].toLowerCase();
    const isPreview = process.env.VERCEL_ENV === 'preview' || (reqHost && reqHost !== PRIMARY_HOST.toLowerCase());

    // Host-based 301 redirect once primary custom domain (e.g. fromonline.in) is live
    if (
      PRIMARY_HOST === 'fromonline.in' &&
      process.env.VERCEL_ENV === 'production' &&
      (reqHost === 'www.fromonline.in' || reqHost.endsWith('.vercel.app'))
    ) {
      res.writeHead(301, { Location: `${SITE_URL}${req.url || '/'}` });
      return res.end();
    }

    const rawUrl = req.query.path || req.url || '/';
    const [rawPathOnly, rawQuery] = rawUrl.split('?');
    const cleanPath = rawPathOnly.startsWith('/') ? rawPathOnly : `/${rawPathOnly}`;

    // Enforce lowercase & no trailing slash (except root '/')
    if ((cleanPath !== '/' && cleanPath.endsWith('/')) || cleanPath !== cleanPath.toLowerCase()) {
      const normalized = (cleanPath !== '/' ? cleanPath.replace(/\/+$/, '') : '/').toLowerCase();
      res.writeHead(301, { Location: `${normalized}${rawQuery ? `?${rawQuery}` : ''}` });
      return res.end();
    }

    const baseHtml = await getBaseHtml(req);

    // 1. Product routes: /product/:slug or /products/:slug
    const prodMatch = cleanPath.match(/^\/products?\/([^/]+)$/);
    if (prodMatch) {
      const slug = decodeURIComponent(prodMatch[1]);
      const { ok, json } = await fetchJson(`${API_BASE}/products/${encodeURIComponent(slug)}`);

      if (json?.redirectToSlug && json.redirectToSlug !== slug) {
        res.writeHead(301, { Location: `/product/${json.redirectToSlug}` });
        return res.end();
      }

      if (!ok || !json?.data?.product) {
        const html404 = injectSeoIntoHtml(baseHtml, {
          title: '404 — Page Not Found | FROM',
          description: 'The requested product could not be found at FROM.',
          canonical: `${SITE_URL}${cleanPath}`,
          noIndex: true,
          bodyHtml: `<main><h1>Product Not Found</h1><p>This item is no longer available.</p><a href="/">Back to Home</a></main>`,
        });
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.status(404).send(html404);
      }

      const product = json.data.product;
      const images = product.colors?.[0]?.images?.map((i) => i.url).filter(Boolean) || [];
      const firstColor = product.colors?.[0]?.name;
      const title =
        product.seo?.metaTitle ||
        `${product.name}${firstColor ? ` – ${firstColor}` : ''} – FROM`.slice(0, 60);
      const description =
        product.seo?.metaDescription ||
        product.description ||
        `${product.name}: breathable pure combed cotton menswear. Price ₹${Number(product.price) || 0} INR. Free express shipping & 7-day returns.`;
      const canonical = product.seo?.canonicalUrl || `${SITE_URL}/product/${product.slug}`;
      const inStock = (product.totalStock ?? 0) > 0;

      const productSchema = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description,
        image: images,
        sku: product.sku,
        brand: { '@type': 'Brand', name: 'FROM' },
        offers: {
          '@type': 'Offer',
          priceCurrency: 'INR',
          price: Number(product.price) || 0,
          availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          url: canonical,
          shippingDetails: {
            '@type': 'OfferShippingDetails',
            shippingRate: { '@type': 'MonetaryAmount', value: 0, currency: 'INR' },
            shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'IN' },
            deliveryTime: {
              '@type': 'ShippingDeliveryTime',
              handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 2, unitCode: 'DAY' },
              transitTime: { '@type': 'QuantitativeValue', minValue: 3, maxValue: 5, unitCode: 'DAY' },
            },
          },
          hasMerchantReturnPolicy: {
            '@type': 'MerchantReturnPolicy',
            applicableCountry: 'IN',
            returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
            merchantReturnDays: 7,
            returnMethod: 'https://schema.org/ReturnByMail',
            returnFees: 'https://schema.org/FreeReturn',
          },
        },
      };

      const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          ...(product.category?.slug
            ? [
                { '@type': 'ListItem', position: 2, name: product.category.name, item: `${SITE_URL}/category/${product.category.slug}` },
                { '@type': 'ListItem', position: 3, name: product.name, item: canonical },
              ]
            : [{ '@type': 'ListItem', position: 2, name: product.name, item: canonical }]),
        ],
      };

      const bodyHtml = `
        <main>
          <nav aria-label="Breadcrumb"><a href="/">Home</a> / ${product.category?.slug ? `<a href="/category/${escapeHtml(product.category.slug)}">${escapeHtml(product.category.name)}</a> / ` : ''}<span>${escapeHtml(product.name)}</span></nav>
          <h1>${escapeHtml(product.name)}</h1>
          <p>${escapeHtml(description)}</p>
          <p>Price: ₹${Number(product.price) || 0} INR</p>
          <p>SKU: ${escapeHtml(product.sku)} | Availability: ${inStock ? 'In Stock' : 'Out of Stock'}</p>
          ${images[0] ? `<img src="${escapeHtml(images[0])}" alt="${escapeHtml(product.colors?.[0]?.images?.[0]?.altText || product.name)}" />` : ''}
        </main>
      `;

      const html = injectSeoIntoHtml(baseHtml, {
        title,
        description: description.slice(0, 160),
        canonical,
        ogImage: images[0],
        ogType: 'product',
        noIndex: isPreview,
        schemas: [productSchema, breadcrumbSchema],
        bodyHtml,
      });
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
      return res.status(200).send(html);
    }

    // 2. Collection routes: /collection/:slug or /collections/:slug
    const colMatch = cleanPath.match(/^\/collections?\/([^/]+)$/);
    if (colMatch) {
      const slug = decodeURIComponent(colMatch[1]);
      const { ok, json } = await fetchJson(`${API_BASE}/collections/${encodeURIComponent(slug)}`);

      if (json?.redirectToSlug && json.redirectToSlug !== slug) {
        res.writeHead(301, { Location: `/collection/${json.redirectToSlug}` });
        return res.end();
      }

      if (!ok || !json?.data) {
        const html404 = injectSeoIntoHtml(baseHtml, {
          title: '404 — Collection Not Found | FROM',
          description: 'The requested collection could not be found at FROM.',
          canonical: `${SITE_URL}${cleanPath}`,
          noIndex: true,
          bodyHtml: `<main><h1>Collection Not Found</h1><a href="/">Back to Home</a></main>`,
        });
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.status(404).send(html404);
      }

      const col = json.data;
      const pageNum = parseInt(new URLSearchParams(rawQuery || '').get('page') || '1', 10);
      const title = col.seo?.metaTitle || `${col.name} Online in India – FROM`.slice(0, 60);
      const description =
        col.seo?.metaDescription ||
        col.description ||
        col.subtitle ||
        `Shop ${col.name} breathable cotton trousers, hoodies, and menswear online in India with express shipping and 7-day returns.`;
      const canonicalBase = col.seo?.canonicalUrl || `${SITE_URL}/collection/${col.slug}`;
      const canonical = pageNum > 1 ? `${canonicalBase}?page=${pageNum}` : canonicalBase;
      const prodsRes = await fetchJson(`${API_BASE}/products?collection=${encodeURIComponent(col.slug)}&limit=12`);
      const prods = prodsRes.json?.data || [];

      const bodyHtml = `
        <main>
          <h1>${escapeHtml(col.name)}</h1>
          <p>${escapeHtml(description)}</p>
          <ul>${prods.map((p) => `<li><a href="/product/${escapeHtml(p.slug)}">${escapeHtml(p.name)} — ₹${Number(p.price) || 0}</a></li>`).join('')}</ul>
        </main>
      `;

      const html = injectSeoIntoHtml(baseHtml, {
        title,
        description: description.slice(0, 160),
        canonical,
        ogImage: col.bannerImage?.url || col.image?.url,
        noIndex: isPreview,
        schemas: [
          { '@context': 'https://schema.org', '@type': 'CollectionPage', name: col.name, description, url: canonical },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
              { '@type': 'ListItem', position: 2, name: col.name, item: canonicalBase },
            ],
          },
        ],
        bodyHtml,
      });
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
      return res.status(200).send(html);
    }

    // 3. Category routes: /category/:slug
    const catMatch = cleanPath.match(/^\/category\/([^/]+)$/);
    if (catMatch) {
      const slug = decodeURIComponent(catMatch[1]);
      const isAll = slug === 'all-products';
      const pageNum = parseInt(new URLSearchParams(rawQuery || '').get('page') || '1', 10);
      const catRes = isAll ? null : await fetchJson(`${API_BASE}/categories/${encodeURIComponent(slug)}`);
      const category = catRes?.json?.data;
      const catName = isAll ? 'All Products' : category?.name || slug.replace(/-/g, ' ');
      const description =
        category?.description ||
        `Shop ${catName} online in India at FROM — breathable pure combed cotton menswear with express delivery and 7-day returns.`;
      const canonicalBase = `${SITE_URL}/category/${slug}`;
      const canonical = pageNum > 1 ? `${canonicalBase}?page=${pageNum}` : canonicalBase;
      const prodsRes = await fetchJson(`${API_BASE}/products?${isAll ? '' : `category=${encodeURIComponent(slug)}&`}limit=12`);
      const prods = prodsRes.json?.data || [];

      const bodyHtml = `
        <main>
          <h1>${escapeHtml(catName)}</h1>
          <p>${escapeHtml(description)}</p>
          <ul>${prods.map((p) => `<li><a href="/product/${escapeHtml(p.slug)}">${escapeHtml(p.name)} — ₹${Number(p.price) || 0}</a></li>`).join('')}</ul>
        </main>
      `;

      const html = injectSeoIntoHtml(baseHtml, {
        title: `${catName} Online in India – FROM`.slice(0, 60),
        description: description.slice(0, 160),
        canonical,
        noIndex: isPreview,
        schemas: [
          { '@context': 'https://schema.org', '@type': 'CollectionPage', name: catName, description, url: canonical },
        ],
        bodyHtml,
      });
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
      return res.status(200).send(html);
    }

    // 4. Homepage: /
    const [settingsRes, prodRes, catRes, faqRes] = await Promise.all([
      fetchJson(`${API_BASE}/site-settings`),
      fetchJson(`${API_BASE}/products?limit=8&sort=newest`),
      fetchJson(`${API_BASE}/categories`),
      fetchJson(`${API_BASE}/faqs`),
    ]);
    const settings = settingsRes.json?.data;
    const products = prodRes.json?.data || [];
    const categories = catRes.json?.data || [];
    const faqs = faqRes.json?.data || [];
    const socialLinks = Object.values(settings?.socialLinks || {}).filter(Boolean);

    const homeTitle = settings?.seo?.title || 'FROM (FromOnline) – Breathable Everyday Menswear';
    const homeDesc =
      settings?.seo?.description ||
      'Shop breathable 240-280 GSM pure combed cotton trousers, hoodies, and everyday streetwear at FROM (FromOnline). Express shipping across India, COD, 5% prepaid discount, and 7-day easy returns.';

    const bodyHtml = `
      <main>
        <h1>FROM (FromOnline) — Breathable Men's Streetwear in India</h1>
        <p>${escapeHtml(homeDesc)}</p>
        <section>
          <h2>About FromOnline (FORM)</h2>
          <p>FROM (FromOnline) crafts elevated, breathable 240-280 GSM pure combed cotton menswear designed for Indian weather, with express nationwide delivery, Cash on Delivery, 5% instant prepaid discount via Razorpay, and 7-day returns.</p>
        </section>
        <section>
          <h2>Categories</h2>
          <ul>${categories.map((c) => `<li><a href="/category/${escapeHtml(c.slug)}">${escapeHtml(c.name)}</a></li>`).join('')}</ul>
        </section>
        <section>
          <h2>New Arrivals</h2>
          <ul>${products.map((p) => `<li><a href="/product/${escapeHtml(p.slug)}">${escapeHtml(p.name)} — ₹${Number(p.price) || 0} INR</a></li>`).join('')}</ul>
        </section>
        ${
          faqs.length > 0
            ? `<section><h2>Frequently Asked Questions</h2><dl>${faqs
                .map((f) => `<dt>${escapeHtml(f.question)}</dt><dd>${escapeHtml(f.answer)}</dd>`)
                .join('')}</dl></section>`
            : ''
        }
      </main>
    `;

    const faqSchema =
      faqs.length > 0
        ? {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqs
              .filter((f) => f?.question && f?.answer)
              .map((f) => ({
                '@type': 'Question',
                name: f.question,
                acceptedAnswer: { '@type': 'Answer', text: f.answer },
              })),
          }
        : null;

    const html = injectSeoIntoHtml(baseHtml, {
      title: homeTitle.slice(0, 60),
      description: homeDesc.slice(0, 160),
      canonical: `${SITE_URL}${cleanPath === '/' ? '' : cleanPath}`,
      noIndex: isPreview,
      schemas: [
        {
          '@context': 'https://schema.org',
          '@type': 'OnlineStore',
          name: 'FROM (FromOnline)',
          alternateName: ['FROM', 'FromOnline'],
          description: homeDesc,
          url: SITE_URL,
          areaServed: 'IN',
          currenciesAccepted: 'INR',
          paymentAccepted: 'UPI, Credit Card, Debit Card, Netbanking, Cash on Delivery',
          ...(socialLinks.length > 0 ? { sameAs: socialLinks } : {}),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'FROM (FromOnline)',
          url: SITE_URL,
          potentialAction: {
            '@type': 'SearchAction',
            target: `${SITE_URL}/search?q={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
        },
        ...(faqSchema ? [faqSchema] : []),
      ],
      bodyHtml,
    });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    return res.status(200).send(html);
  } catch (err) {
    res.status(500).send('Server Error');
  }
}
