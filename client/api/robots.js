const SITE_URL = (
  process.env.SITE_URL ||
  process.env.VITE_SITE_URL ||
  'https://form-ecommerce.vercel.app'
).replace(/\/+$/, '');

export default function handler(req, res) {
  const robots = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin-login
Disallow: /cart
Disallow: /checkout
Disallow: /account
Disallow: /login
Disallow: /register
Disallow: /forgot-password
Disallow: /reset-password
Disallow: /order-success
Disallow: /track-order
Disallow: /search
Disallow: /api/

Sitemap: ${SITE_URL}/sitemap.xml
`;

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(robots);
}
