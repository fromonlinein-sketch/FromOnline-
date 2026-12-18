const SITE_URL = (
  process.env.SITE_URL ||
  process.env.VITE_SITE_URL ||
  'https://www.fromonline.in'
).replace(/\/+$/, '');

const DISALLOW_PATHS = `Disallow: /admin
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
Disallow: /api/`;

export default function handler(req, res) {
  const aiBots = [
    'OAI-SearchBot',
    'ChatGPT-User',
    'GPTBot',
    'ClaudeBot',
    'Claude-Web',
    'anthropic-ai',
    'PerplexityBot',
    'Perplexity-User',
    'Google-Extended',
    'Googlebot',
    'Bingbot',
    'Applebot',
    'Applebot-Extended',
  ];

  const botBlocks = aiBots
    .map(
      (bot) => `User-agent: ${bot}
Allow: /
Allow: /llms.txt
Allow: /llms-full.txt
${DISALLOW_PATHS}`
    )
    .join('\n\n');

  const robots = `User-agent: *
Allow: /
Allow: /llms.txt
Allow: /llms-full.txt
${DISALLOW_PATHS}

${botBlocks}

Sitemap: ${SITE_URL}/sitemap.xml
# AI Context: ${SITE_URL}/llms.txt
`;

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(robots);
}
