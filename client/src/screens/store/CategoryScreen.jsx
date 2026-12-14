import React, { useState, useMemo } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { SlidersHorizontal } from 'lucide-react';

import { categoriesApi } from '@/api/categories.api';
import { productsApi } from '@/api/products.api';
import { ProductGrid } from '@/components/product/ProductGrid';
import { FilterSortDrawer, SORT_OPTIONS, applyProductFiltersAndSort } from '@/components/product/FilterSortDrawer';
import { Section } from '@/components/layout/Section';
import { Pagination } from '@/components/ui/Pagination';
import { Button } from '@/components/ui/Button';

export const CategoryScreen = () => {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const page = parseInt(searchParams.get('page') || '1', 10);
  const sort = searchParams.get('sort') || 'featured';
  const size = searchParams.get('size') || '';
  const inStock = searchParams.get('inStock') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  const isAll = slug === 'all-products';

  // 1. Fetch category info (unless 'all-products')
  const { data: catData } = useQuery({
    queryKey: ['category', slug],
    queryFn: () => (isAll ? null : categoriesApi.getCategoryBySlug(slug)),
    enabled: !isAll,
  });
  const category = catData?.data;

  // 2. Fetch products
  const { data: prodData, isLoading: prodLoading, isError: prodError } = useQuery({
    queryKey: ['products-category', slug, page, sort, size, inStock],
    queryFn: () =>
      productsApi.getProducts({
        category: isAll ? undefined : slug,
        page,
        sort: sort === 'featured' || sort === 'relevant' ? 'newest' : sort,
        size: size || undefined,
        inStock: inStock === 'in-stock' ? 'true' : undefined,
        limit: 12,
      }),
  });

  const rawProducts = prodData?.data || [];

  const products = useMemo(
    () =>
      applyProductFiltersAndSort(rawProducts, {
        availability: inStock,
        minPrice,
        maxPrice,
        sortBy: sort,
      }),
    [rawProducts, inStock, minPrice, maxPrice, sort]
  );
  const pagination = prodData?.pagination;

  const updateParam = (key, val) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set(key, val);
    else next.delete(key);
    next.set('page', '1');
    setSearchParams(next);
  };

  const applyDrawerFilters = ({ availability, minPrice: mn, maxPrice: mx, sortBy }) => {
    const next = new URLSearchParams(searchParams);
    if (availability) next.set('inStock', availability);
    else next.delete('inStock');
    if (mn) next.set('minPrice', mn);
    else next.delete('minPrice');
    if (mx) next.set('maxPrice', mx);
    else next.delete('maxPrice');
    if (sortBy && sortBy !== 'featured') next.set('sort', sortBy);
    else next.delete('sort');
    next.set('page', '1');
    setSearchParams(next);
  };

  const title = isAll ? 'ALL PRODUCTS' : category?.name || 'Category';

  return (
    <>
      <Helmet>
        <title>{`${title} — FORM Heavyweight Streetwear`}</title>
        <meta name="description" content={category?.description || 'Browse FORM pieces.'} />
      </Helmet>

      {/* Category Header */}
      <div className="bg-form-bone border-b border-form-border/60 py-12 sm:py-16 px-4 text-center">
        <div className="max-w-3xl mx-auto space-y-2">
          <span className="font-mono text-xs uppercase tracking-widest text-form-copper font-bold">
            Catalogue
          </span>
          <h1 className="font-display font-extrabold text-2xl sm:text-4xl uppercase tracking-wider text-form-black">
            {title}
          </h1>
          {category?.description && (
            <p className="text-xs sm:text-sm text-form-muted max-w-lg mx-auto font-sans leading-relaxed">
              {category.description}
            </p>
          )}
        </div>
      </div>

      <Section>
        {/* Filters Toolbar */}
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
              {pagination?.total || products.length} Pieces
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-form-muted uppercase hidden sm:inline">Sort:</span>
            <select
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="px-3 py-2 bg-white border border-form-border font-mono text-xs uppercase focus:outline-none focus:border-form-black"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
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
          />
        )}
      </Section>

      {/* Filter & Sort Drawer */}
      <FilterSortDrawer
        isOpen={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        totalCount={pagination?.total || products.length}
        filters={{
          availability: inStock,
          minPrice,
          maxPrice,
          sortBy: sort,
        }}
        onApply={applyDrawerFilters}
      />
    </>
  );
};
