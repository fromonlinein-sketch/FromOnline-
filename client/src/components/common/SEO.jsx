import React from 'react';
import { Helmet } from 'react-helmet-async';

const DEFAULT_SITE_URL = (
  import.meta.env.VITE_SITE_URL ||
  (typeof window !== 'undefined' ? window.location.origin : 'https://form-ecommerce.vercel.app')
).replace(/\/+$/, '');

const GSC_VERIFICATION = import.meta.env.VITE_GSC_VERIFICATION || '';
const BING_VERIFICATION = import.meta.env.VITE_BING_VERIFICATION || '';

const DEFAULT_OG_IMAGE =
  'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1200&q=80';

export const SEO = ({
  title,
  description,
  canonicalPath,
  canonicalUrl,
  ogImage,
  ogType = 'website',
  noIndex = false,
  robotsContent = null,
  jsonLd = null,
}) => {
  const cleanTitle = title || 'FROM — Breathable Men’s Streetwear | Shop Online';
  const cleanDescription =
    description ||
    'Discover FROM — elevated breathable men’s streetwear crafted from pure combed cotton. Shop trousers, hoodies, t-shirts, and everyday menswear across India.';

  const pathname =
    canonicalPath || (typeof window !== 'undefined' ? window.location.pathname : '/');
  const resolvedCanonical =
    canonicalUrl && canonicalUrl.trim()
      ? canonicalUrl.trim()
      : `${DEFAULT_SITE_URL}${pathname.startsWith('/') ? pathname : `/${pathname}`}`;

  const resolvedImage = ogImage || DEFAULT_OG_IMAGE;

  const schemas = Array.isArray(jsonLd) ? jsonLd.filter(Boolean) : jsonLd ? [jsonLd] : [];

  return (
    <Helmet>
      <html lang="en" />
      <title>{cleanTitle}</title>
      <meta name="description" content={cleanDescription} />
      <link rel="canonical" href={resolvedCanonical} />
      <meta
        name="robots"
        content={
          robotsContent ||
          (noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large')
        }
      />
      {GSC_VERIFICATION &&
        GSC_VERIFICATION !== 'wpd55QIB6Yb747qUWjpe7ElYCjsOWE12j9pdzgwb1yY' && (
          <meta name="google-site-verification" content={GSC_VERIFICATION} />
        )}
      {BING_VERIFICATION &&
        BING_VERIFICATION !== 'DEF1D41A4B8C4F9691A60DBB5156893A' && (
          <meta name="msvalidate.01" content={BING_VERIFICATION} />
        )}

      {/* Open Graph */}
      <meta property="og:site_name" content="FROM" />
      <meta property="og:title" content={cleanTitle} />
      <meta property="og:description" content={cleanDescription} />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={resolvedCanonical} />
      <meta property="og:image" content={resolvedImage} />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={cleanTitle} />
      <meta name="twitter:description" content={cleanDescription} />
      <meta name="twitter:image" content={resolvedImage} />

      {/* Structured Data (JSON-LD) */}
      {schemas.map((schema, idx) => (
        <script key={idx} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
};

