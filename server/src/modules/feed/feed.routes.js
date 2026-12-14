import express from 'express';
import { Product } from '../products/product.model.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

const router = express.Router();

const escapeXml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

/**
 * GET /api/v1/feed/google-merchant.xml
 * Live Google Merchant Center RSS 2.0 product feed
 */
router.get(
  '/google-merchant.xml',
  asyncHandler(async (req, res) => {
    const siteUrl = (
      process.env.SITE_URL ||
      process.env.VITE_SITE_URL ||
      'https://form-ecommerce.vercel.app'
    ).replace(/\/+$/, '');

    const products = await Product.find({ status: 'published' })
      .populate('category', 'name slug')
      .sort({ updatedAt: -1 });

    const itemsXml = [];

    products.forEach((product) => {
      const colors = product.colors?.length ? product.colors : [{ name: 'Classic', images: [] }];
      const link = `${siteUrl}/product/${product.slug}`;
      const desc =
        product.seo?.metaDescription ||
        product.description ||
        `${product.name} by FROM — breathable pure combed cotton menswear.`;

      colors.forEach((color) => {
        const imgs = (color.images || []).map((i) => i.url).filter(Boolean);
        const primaryImg = imgs[0] || '';
        const additionalImgs = imgs.slice(1, 5);

        const matchingVariants = (product.variants || []).filter(
          (v) => v.color?.toLowerCase() === color.name?.toLowerCase()
        );
        const colorStock =
          matchingVariants.length > 0
            ? matchingVariants.reduce((sum, v) => sum + (v.stock || 0), 0)
            : product.totalStock || 0;
        const variantSku = matchingVariants[0]?.variantSku || `${product.sku}-${color.code || 'CLR'}`;
        const availability = colorStock > 0 ? 'in_stock' : 'out_of_stock';
        const itemTitle = colors.length > 1 ? `${product.name} - ${color.name}` : product.name;

        itemsXml.push(`    <item>
      <g:id>${escapeXml(variantSku)}</g:id>
      <g:item_group_id>${escapeXml(product.sku)}</g:item_group_id>
      <g:title>${escapeXml(itemTitle)}</g:title>
      <g:description>${escapeXml(desc)}</g:description>
      <g:link>${escapeXml(link)}</g:link>
      ${primaryImg ? `<g:image_link>${escapeXml(primaryImg)}</g:image_link>` : ''}
      ${additionalImgs
        .map((url) => `<g:additional_image_link>${escapeXml(url)}</g:additional_image_link>`)
        .join('\n      ')}
      <g:availability>${availability}</g:availability>
      <g:price>${Number(product.price || 0).toFixed(2)} INR</g:price>
      <g:brand>FROM</g:brand>
      <g:condition>new</g:condition>
      <g:color>${escapeXml(color.name || 'Classic')}</g:color>
      ${product.category?.name ? `<g:product_type>${escapeXml(product.category.name)}</g:product_type>` : ''}
      <g:identifier_exists>no</g:identifier_exists>
    </item>`);
      });
    });

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>FROM — Menswear Product Feed</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>Live product catalog feed for FROM menswear in India.</description>
${itemsXml.join('\n')}
  </channel>
</rss>`;

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');
    res.status(200).send(xml);
  })
);

export default router;
