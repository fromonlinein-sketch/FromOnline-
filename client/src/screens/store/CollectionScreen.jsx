import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { SlidersHorizontal } from 'lucide-react';

import { collectionsApi } from '@/api/collections.api';
import { productsApi } from '@/api/products.api';
import { ProductGrid } from '@/components/product/ProductGrid';
import { SEO } from '@/components/common/SEO';
import { optimizeCloudinaryUrl } from '@/utils/imageUrl';
import { Section } from '@/components/layout/Section';
import { Pagination } from '@/components/ui/Pagination';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { STANDARD_SIZES } from '@/utils/constants';

export const CollectionScreen = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const page = parseInt(searchParams.get('page') || '1', 10);
  const sort = searchParams.get('sort') || 'newest';
  const size = searchParams.get('size') || '';
  const inStock = searchParams.get('inStock') || '';

  // 1. Fetch collection details
  const { data: colData, isLoading: colLoading } = useQuery({
    queryKey: ['collection', slug],
    queryFn: () => collectionsApi.getCollectionBySlug(slug),
  });
  const collection = colData?.data;

  useEffect(() => {
    if (colData?.redirectToSlug && colData.redirectToSlug !== slug) {
      navigate(`/collection/${colData.redirectToSlug}`, { replace: true });
    }
  }, [colData?.redirectToSlug, slug, navigate]);

  // 2. Fetch products for this collection
  const { data: prodData, isLoading: prodLoading, isError: prodError } = useQuery({
    queryKey: ['products-collection', slug, page, sort, size, inStock],
    queryFn: () =>
      productsApi.getProducts({
        collection: slug,
        page,
        sort,
        size: size || undefined,
        inStock: inStock || undefined,
        limit: 12,
      }),
  });

  const products = prodData?.data || [];
  const pagination = prodData?.pagination;

  const updateParam = (key, val) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set(key, val);
    else next.delete(key);
    next.set('page', '1');
    setSearchParams(next);
  };

  const siteUrl = (import.meta.env.VITE_SITE_URL || 'https://form-ecommerce.vercel.app').replace(/\/+$/, '');
  const colTitle =
    collection?.seo?.metaTitle ||
    (collection ? `${collection.name} Online in India – FROM`.slice(0, 60) : 'Collection – FROM');
  const colDesc =
    collection?.seo?.metaDescription ||
    collection?.description ||
    collection?.subtitle ||
    `Shop ${collection?.name || 'curated'} breathable cotton menswear online in India at FROM with express delivery and 7-day returns.`;
  const colPathBase = `/collection/${collection?.slug || slug}`;
  const colPath = page > 1 ? `${colPathBase}?page=${page}` : colPathBase;
  const colSchemas = collection
    ? [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: collection.name,
        description: colDesc,
        url: `${siteUrl}${colPathBase}`,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: collection.name, item: `${siteUrl}${colPathBase}` },
        ],
      },
    ]
    : null;

  return (
    <>
      <SEO
        title={colTitle}
        description={colDesc}
        canonicalPath={colPath}
        canonicalUrl={collection?.seo?.canonicalUrl}
        ogImage={collection?.bannerImage?.url || collection?.image?.url}
        jsonLd={colSchemas}
      />

      {/* Collection Hero Banner */}
      <div className="relative bg-form-black text-white py-20 px-4 sm:px-6 lg:px-8 border-b border-form-border">
        {collection?.bannerImage?.url && (
          <div className="absolute inset-0 z-0 opacity-30">
            <img
              src={optimizeCloudinaryUrl(collection.bannerImage.url, 1600)}
              alt={collection.bannerImage.altText || collection.name}
              width="1600"
              height="600"
              loading="eager"
              fetchPriority="high"
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-3">
          <span className="font-mono text-xs uppercase tracking-widest text-form-copper font-bold">
            Curated Collection
          </span>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl uppercase tracking-wider text-white">
            {collection?.name || 'Collection'}
          </h1>
          {collection?.subtitle && (
            <p className="text-sm sm:text-base text-form-sand/80 max-w-xl mx-auto font-sans leading-relaxed">
              {collection.subtitle}
            </p>
          )}
        </div>
      </div>

      <Section>
        {/* Filter and Sort Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 mb-8 border-b border-form-border/60">
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setFilterDrawerOpen(true)}
              className="flex items-center gap-2"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters {size ? `(1)` : ''}</span>
            </Button>
            <span className="font-mono text-xs text-form-muted hidden sm:inline">
              Showing {products.length} of {pagination?.total || products.length} pieces
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-form-muted uppercase hidden sm:inline">Sort:</span>
            <select
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="px-3 py-2 bg-white border border-form-border font-mono text-xs uppercase focus:outline-none focus:border-form-black"
            >
              <option value="newest">Newest First</option>
              <option value="popular">Most Popular</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        <ProductGrid products={products} isLoading={prodLoading || prodError} columns={4} />

        {/* Pagination */}
        {pagination && pagination.pages > 1 && (
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.pages}
            onPageChange={(p) => updateParam('page', String(p))}
            buildPageUrl={(p) => {
              const next = new URLSearchParams(searchParams);
              if (p > 1) next.set('page', String(p));
              else next.delete('page');
              const qs = next.toString();
              return `${colPathBase}${qs ? `?${qs}` : ''}`;
            }}
          />
        )}
      </Section>

      {/* Filter Bottom-Sheet / Drawer */}
      <Drawer
        isOpen={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        title="FILTERS"
        position="left"
        width="max-w-xs"
      >
        <div className="space-y-6">
          {/* Size Filter */}
          <div className="space-y-3">
            <h4 className="font-display uppercase tracking-wider text-xs font-bold text-form-black">
              Size
            </h4>
            <div className="flex flex-wrap gap-2">
              {STANDARD_SIZES.map((sz) => (
                <button
                  key={sz}
                  onClick={() => updateParam('size', size === sz ? '' : sz)}
                  className={`w-10 h-10 border font-mono text-xs uppercase font-semibold flex items-center justify-center transition-colors ${size === sz
                    ? 'bg-form-black text-white border-form-black'
                    : 'bg-white text-form-black border-form-border hover:border-form-black'
                    }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* In Stock toggle */}
          <div className="space-y-3 pt-4 border-t border-form-border/60">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={inStock === 'true'}
                onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : '')}
                className="w-4 h-4 border border-form-border text-form-black focus:ring-0"
              />
              <span className="font-mono text-xs uppercase font-medium">In-Stock Pieces Only</span>
            </label>
          </div>

          {/* Clear Filters */}
          <div className="pt-6 border-t border-form-border">
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => {
                setSearchParams({});
                setFilterDrawerOpen(false);
              }}
            >
              Clear All Filters
            </Button>
          </div>
        </div>
      </Drawer>
    </>
  );
};
