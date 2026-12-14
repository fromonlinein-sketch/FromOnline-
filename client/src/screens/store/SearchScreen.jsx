import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';

import { productsApi } from '@/api/products.api';
import { ProductGrid } from '@/components/product/ProductGrid';
import { Section } from '@/components/layout/Section';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { useDebounce } from '@/hooks/useDebounce';
import { SEO } from '@/components/common/SEO';

export const SearchScreen = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || '';
  const [term, setTerm] = useState(queryParam);
  const debouncedTerm = useDebounce(term, 350);

  const { data, isLoading } = useQuery({
    queryKey: ['search-products', debouncedTerm],
    queryFn: () => productsApi.getProducts({ search: debouncedTerm, limit: 16 }),
    enabled: !!debouncedTerm.trim(),
  });

  const products = data?.data || [];

  const handleSearchChange = (val) => {
    setTerm(val);
    if (val) setSearchParams({ q: val });
    else setSearchParams({});
  };

  return (
    <>
      <SEO
        title={term ? `Search: "${term}" | FROM` : 'Search Menswear | FROM'}
        description="Search trousers, hoodies, t-shirts, and everyday menswear at FROM."
        canonicalPath="/search"
        robotsContent="noindex, follow"
      />

      <div className="bg-form-bone border-b border-form-border/60 py-12 px-4">
        <div className="max-w-2xl mx-auto space-y-4 text-center">
          <span className="font-mono text-xs uppercase tracking-widest text-form-copper font-bold">
            Live Search
          </span>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-wider text-form-black">
            DISCOVER PIECES & ARCHIVES
          </h1>

          <div className="relative pt-2">
            <Search className="w-5 h-5 text-form-muted absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              value={term}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search by piece name, SKU, category, or fabric..."
              className="w-full pl-12 pr-4 py-3.5 bg-white border border-form-border text-sm font-sans text-form-black placeholder:text-form-muted focus:outline-none focus:border-form-black shadow-subtle"
            />
          </div>
        </div>
      </div>

      <Section>
        {debouncedTerm && (
          <div className="mb-6 font-mono text-xs text-form-muted">
            Found {products.length} results for <span className="font-bold text-form-black">"{debouncedTerm}"</span>
          </div>
        )}
        <ProductGrid products={products} isLoading={isLoading} columns={4} />
      </Section>
    </>
  );
};
