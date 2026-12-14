import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowRight, SlidersHorizontal } from 'lucide-react';
import { motion } from 'framer-motion';
import { SEO } from '@/components/common/SEO';

import { bannersApi } from '@/api/banners.api';
import { productsApi } from '@/api/products.api';
import { categoriesApi } from '@/api/categories.api';
import { collectionsApi } from '@/api/collections.api';
import { siteSettingsApi } from '@/api/siteSettings.api';

import { HeroSlider } from '@/components/home/HeroSlider';
import { ProductGrid } from '@/components/product/ProductGrid';
import { FilterSortDrawer, applyProductFiltersAndSort } from '@/components/product/FilterSortDrawer';

const EditorialBanner = ({ tag, title, subtitle, ctaText = 'Shop Now', ctaLink, imageUrl }) => (
  <div className="group relative w-full h-[44vh] sm:h-[52vh] md:h-[58vh] min-h-[320px] max-h-[540px] bg-form-black text-white overflow-hidden">
    <img
      src={imageUrl}
      alt={title}
      className="absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.65] transition-transform duration-1000 ease-out group-hover:scale-105"
      loading="lazy"
    />
    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/15" />
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="relative z-10 h-full max-w-5xl mx-auto px-4 flex flex-col items-center justify-end pb-8 sm:pb-12 text-center"
    >
      {tag && (
        <span className="font-sans text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-white/90 mb-1.5">
          {tag}
        </span>
      )}
      <h2 className="font-display font-extrabold text-2xl sm:text-4xl md:text-5xl uppercase tracking-wide text-white leading-tight mb-2">
        {title}
      </h2>
      {subtitle && (
        <p className="font-sans text-xs sm:text-sm text-white/80 max-w-md mb-4">
          {subtitle}
        </p>
      )}
      <Link
        to={ctaLink}
        className="group/btn inline-flex items-center gap-3 rounded-full border border-white/75 p-1 pr-4 backdrop-blur-sm bg-black/20 hover:bg-black/45 hover:scale-105 active:scale-95 transition-all duration-300"
      >
        <span className="rounded-full bg-white/30 group-hover/btn:bg-white/45 px-5 py-1.5 text-xs sm:text-sm font-semibold tracking-wide text-white transition-colors">
          {ctaText}
        </span>
        <ArrowRight className="w-4 h-4 text-white group-hover/btn:translate-x-1 transition-transform" />
      </Link>
    </motion.div>
  </div>
);

export const HomeScreen = () => {
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    availability: '',
    minPrice: '',
    maxPrice: '',
    sortBy: 'featured',
  });

  const { data: settingsData } = useQuery({
    queryKey: ['site-settings'],
    queryFn: () => siteSettingsApi.getSettings(),
  });
  const settings = settingsData?.data;

  const { data: bannersData, isLoading: bannersLoading, isError: bannersError } = useQuery({
    queryKey: ['banners'],
    queryFn: () => bannersApi.getBanners(),
  });

  const { data: productsData, isLoading: productsLoading, isError: productsError } = useQuery({
    queryKey: ['products-home-all'],
    queryFn: () => productsApi.getProducts({ limit: 8, sort: 'newest' }),
  });

  const { data: categoriesData, isLoading: categoriesLoading, isError: categoriesError } = useQuery({
    queryKey: ['categories-home'],
    queryFn: () => categoriesApi.getCategories(),
  });

  const { data: collectionsData, isLoading: collectionsLoading, isError: collectionsError } = useQuery({
    queryKey: ['collections-home'],
    queryFn: () => collectionsApi.getCollections({ featured: true }),
  });

  const banners = bannersData?.data || [];
  const rawProducts = productsData?.data || [];

  const visibleProducts = useMemo(
    () => applyProductFiltersAndSort(rawProducts, filters).slice(0, 8),
    [rawProducts, filters]
  );

  const activeFilterCount =
    (filters.availability ? 1 : 0) +
    (filters.minPrice || filters.maxPrice ? 1 : 0) +
    (filters.sortBy && filters.sortBy !== 'featured' ? 1 : 0);

  const categories = categoriesData?.data || [];
  const collections = collectionsData?.data || [];
  const featuredCol = collections.find((c) => c.slug === 'summer-shift-26') || collections[0];

  const siteUrl = (import.meta.env.VITE_SITE_URL || 'https://form-ecommerce.vercel.app').replace(/\/+$/, '');
  const homeSchemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'FROM',
      url: siteUrl,
      logo: `${siteUrl}/favicon.ico`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'FROM',
      url: siteUrl,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${siteUrl}/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ];

  return (
    <>
      <SEO
        title={settings?.seo?.title || 'FROM — Breathable Men’s Streetwear | Shop Online'}
        description={
          settings?.seo?.description ||
          'Discover FROM — breathable 240-280 GSM pure combed cotton all-season menswear. Shop trousers, hoodies, t-shirts, and everyday essentials across India.'
        }
        canonicalPath="/"
        jsonLd={homeSchemas}
      />

      {/* 1. Compact Hero Slideshow */}
      <HeroSlider banners={banners} isLoading={bannersLoading || bannersError} />

      {/* 2. Featured / New Arrivals Grid (Direct buy from front page) */}
      <section className="py-8 sm:py-12 bg-form-cream">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-10"
        >
          <div className="flex items-center justify-between mb-5 sm:mb-7 gap-3">
            <h2 className="font-display font-bold text-base sm:text-xl md:text-2xl tracking-tight text-form-black">
              New Arrivals
            </h2>
            <div className="flex items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => setFilterOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-form-border/70 bg-white hover:border-form-black text-[11px] font-sans font-medium text-form-black transition-colors"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filter &amp; Sort{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
              </button>
              <Link
                to="/category/all-products"
                className="group inline-flex items-center gap-1 font-sans text-xs sm:text-sm font-semibold text-form-black hover:text-form-copper transition-colors"
              >
                View All <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          <ProductGrid products={visibleProducts} isLoading={productsLoading || productsError} columns={4} />
        </motion.div>
      </section>

      {/* 3. Shop by Category (Compact 4-item row/grid) */}
      <section className="py-8 sm:py-12 bg-form-bone border-t border-form-border/40">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-10">
          <div className="flex items-center justify-between mb-5 sm:mb-6">
            <h2 className="font-display font-bold text-base sm:text-xl md:text-2xl tracking-tight text-form-black">
              Shop by Category
            </h2>
            <Link
              to="/category/all-products"
              className="inline-flex items-center gap-1 font-sans text-xs sm:text-sm font-semibold text-form-black hover:text-form-copper transition-colors"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {categoriesLoading || categoriesError || categories.length === 0
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="aspect-[3/4] bg-form-black/10 border border-form-border/40 animate-pulse"
                  />
                ))
              : categories
                  .filter((c) => c.slug !== 'all-products')
                  .slice(0, 4)
                  .map((cat) => (
                    <Link
                      key={cat._id}
                      to={`/category/${cat.slug}`}
                      className="group relative aspect-[3/4] overflow-hidden bg-form-black"
                    >
                      <img
                        src={cat.image?.url}
                        alt={cat.name}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 filter brightness-[0.85] group-hover:brightness-100"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                      <div className="absolute inset-x-3 sm:inset-x-4 bottom-3 sm:bottom-4 z-10 flex items-center justify-between">
                        <h3 className="font-display uppercase tracking-wider text-xs sm:text-sm font-bold text-white group-hover:text-form-copper transition-colors">
                          {cat.name}
                        </h3>
                        <ArrowRight className="w-3.5 h-3.5 text-white/80 group-hover:text-form-copper group-hover:translate-x-1 transition-all" />
                      </div>
                    </Link>
                  ))}
          </div>
        </div>
      </section>

      {/* 4. Single Closing Editorial Banner right above Footer */}
      {collectionsLoading || collectionsError || !featuredCol ? (
        <div
          aria-label="Loading editorial banner"
          className="relative w-full h-[44vh] sm:h-[52vh] md:h-[58vh] min-h-[320px] max-h-[540px] bg-form-black/90 animate-pulse"
        />
      ) : (
        <EditorialBanner
          tag="INTRODUCING"
          title={featuredCol.name}
          subtitle={featuredCol.subtitle || featuredCol.description || ''}
          ctaText="Shop Now"
          ctaLink={`/collection/${featuredCol.slug}`}
          imageUrl={featuredCol.bannerImage?.url || featuredCol.image?.url}
        />
      )}

      <FilterSortDrawer
        isOpen={filterOpen}
        onClose={() => setFilterOpen(false)}
        totalCount={visibleProducts.length}
        filters={filters}
        onApply={setFilters}
      />
    </>
  );
};
