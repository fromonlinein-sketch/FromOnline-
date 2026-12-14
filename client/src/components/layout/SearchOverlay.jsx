import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { useUIStore } from '@/store/ui.store';
import { productsApi } from '@/api/products.api';
import { useDebounce } from '@/hooks/useDebounce';
import { formatPrice } from '@/utils/formatPrice';

export const SearchOverlay = () => {
  const { isSearchOpen, closeSearch, currency } = useUIStore();
  const [term, setTerm] = useState('');
  const debouncedTerm = useDebounce(term, 250);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isSearchOpen) setTerm('');
  }, [isSearchOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isSearchOpen) closeSearch();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSearchOpen, closeSearch]);

  const { data, isLoading } = useQuery({
    queryKey: ['overlay-search', debouncedTerm],
    queryFn: () => productsApi.getProducts({ search: debouncedTerm, limit: 8 }),
    enabled: isSearchOpen && debouncedTerm.trim().length > 0,
  });

  const results = data?.data || [];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!term.trim()) return;
    closeSearch();
    navigate(`/search?q=${encodeURIComponent(term.trim())}`);
  };

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 flex flex-col">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeSearch}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />

          {/* Top Search Panel */}
          <motion.div
            initial={{ y: '-100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '-100%', opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="relative z-10 bg-white text-form-black border-b border-form-border/40 shadow-xl w-full"
          >
            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 sm:py-6">
              <form onSubmit={handleSubmit} className="relative flex items-center gap-3">
                <Search className="w-5 h-5 text-form-muted shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  placeholder="Search T-shirts, Jerseys, Denims, SKU..."
                  className="w-full py-2 text-sm sm:text-base font-sans text-form-black placeholder:text-form-muted focus:outline-none bg-transparent"
                />
                {term && (
                  <button
                    type="button"
                    onClick={() => setTerm('')}
                    className="text-xs font-mono uppercase text-form-muted hover:text-form-black px-2"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeSearch}
                  className="p-1.5 text-form-black/70 hover:text-form-copper transition-colors"
                  aria-label="Close search"
                >
                  <X className="w-5 h-5" />
                </button>
              </form>

              {/* Live Results */}
              <div className="mt-4 pt-4 border-t border-neutral-200 max-h-[60vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-form-muted">
                    {q ? `Results for "${debouncedTerm}"` : 'Popular Pieces'}
                  </span>
                  {q && (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-form-copper hover:underline"
                    >
                      View all results <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {isLoading && q ? (
                  <p className="text-xs text-form-muted py-6 text-center font-mono">Searching...</p>
                ) : results.length === 0 ? (
                  <p className="text-xs text-form-muted py-6 text-center">
                    No matching pieces found for &ldquo;{debouncedTerm}&rdquo;.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {results.slice(0, 6).map((prod) => {
                      const imgUrl =
                        prod.colors?.[0]?.images?.[0]?.url ||
                        prod.images?.[0]?.url ||
                        'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=400&q=80';
                      return (
                        <Link
                          key={prod._id || prod.slug}
                          to={`/product/${prod.slug}`}
                          onClick={closeSearch}
                          className="flex items-center gap-3 p-2 rounded-sm hover:bg-form-bone transition-colors group"
                        >
                          <img
                            src={imgUrl}
                            alt={prod.name}
                            className="w-12 h-14 object-cover bg-form-bone shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="font-display text-xs font-bold uppercase tracking-wider text-form-black group-hover:text-form-copper truncate">
                              {prod.name}
                            </p>
                            <p className="font-mono text-[10px] text-form-muted">
                              {prod.category?.name || 'Streetwear'}
                            </p>
                            <p className="font-mono text-xs font-semibold text-form-black mt-0.5">
                              {formatPrice(prod.price, currency)}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
