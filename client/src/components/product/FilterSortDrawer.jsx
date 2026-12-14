import React, { useState, useEffect } from 'react';
import { X, ArrowRight, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'relevant', label: 'Most relevant' },
  { value: 'popular', label: 'Best selling' },
  { value: 'alpha-asc', label: 'Alphabetically, A-Z' },
  { value: 'alpha-desc', label: 'Alphabetically, Z-A' },
  { value: 'price-asc', label: 'Price, low to high' },
  { value: 'price-desc', label: 'Price, high to low' },
  { value: 'date-asc', label: 'Date, old to new' },
  { value: 'newest', label: 'Date, new to old' },
];

export const applyProductFiltersAndSort = (products = [], filters = {}) => {
  const { availability = '', minPrice = '', maxPrice = '', sortBy = 'featured' } = filters;

  let list = [...products];

  if (availability === 'in-stock') {
    list = list.filter((p) => (p.totalStock ?? 1) > 0);
  } else if (availability === 'out-of-stock') {
    list = list.filter((p) => (p.totalStock ?? 0) <= 0);
  }

  if (minPrice !== '' && !isNaN(Number(minPrice))) {
    list = list.filter((p) => Number(p.price) >= Number(minPrice));
  }
  if (maxPrice !== '' && !isNaN(Number(maxPrice))) {
    list = list.filter((p) => Number(p.price) <= Number(maxPrice));
  }

  switch (sortBy) {
    case 'alpha-asc':
      list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
      break;
    case 'alpha-desc':
      list.sort((a, b) => (b.name || '').localeCompare(a.name || ''));
      break;
    case 'price-asc':
      list.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
      break;
    case 'price-desc':
      list.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
      break;
    case 'date-asc':
      list.sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
      break;
    case 'newest':
      list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      break;
    case 'popular':
      list.sort((a, b) => (b.flags?.isPopular ? 1 : 0) - (a.flags?.isPopular ? 1 : 0));
      break;
    default:
      break;
  }

  return list;
};

export const FilterSortDrawer = ({
  isOpen,
  onClose,
  totalCount = 0,
  filters,
  onApply,
}) => {
  const [availability, setAvailability] = useState(filters?.availability || '');
  const [minPrice, setMinPrice] = useState(filters?.minPrice || '');
  const [maxPrice, setMaxPrice] = useState(filters?.maxPrice || '');
  const [sortBy, setSortBy] = useState(filters?.sortBy || 'featured');
  const [openSection, setOpenSection] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setAvailability(filters?.availability || '');
      setMinPrice(filters?.minPrice || '');
      setMaxPrice(filters?.maxPrice || '');
      setSortBy(filters?.sortBy || 'featured');
    }
  }, [isOpen, filters]);

  const handleRemoveAll = () => {
    setAvailability('');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('featured');
    onApply({ availability: '', minPrice: '', maxPrice: '', sortBy: 'featured' });
    onClose();
  };

  const handleApply = () => {
    onApply({ availability, minPrice, maxPrice, sortBy });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
          />

          {/* Slide-over Panel matching screenshot */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="relative z-10 w-full max-w-sm bg-white text-form-black h-full flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
              <div className="flex-1 text-center">
                <h3 className="font-sans text-sm font-semibold text-form-black">
                  Filter and sort
                </h3>
                <p className="text-xs text-neutral-500 font-sans mt-0.5">
                  {totalCount} products
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1 text-neutral-600 hover:text-form-black transition-colors"
                aria-label="Close filters"
              >
                <X className="w-5 h-5 stroke-[1.5]" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Availability */}
              <div className="border-b border-neutral-100 pb-4">
                <button
                  type="button"
                  onClick={() => setOpenSection(openSection === 'avail' ? null : 'avail')}
                  className="w-full flex items-center justify-between py-2 text-sm font-sans text-neutral-800 hover:text-form-black"
                >
                  <span>
                    Availability
                    {availability && (
                      <span className="ml-2 text-[11px] font-mono text-form-copper">
                        ({availability === 'in-stock' ? 'In stock' : 'Out of stock'})
                      </span>
                    )}
                  </span>
                  <ArrowRight
                    className={`w-4 h-4 text-neutral-500 transition-transform ${
                      openSection === 'avail' ? 'rotate-90' : ''
                    }`}
                  />
                </button>
                {openSection === 'avail' && (
                  <div className="pt-3 space-y-2.5 pl-1">
                    {[
                      { value: '', label: 'All items' },
                      { value: 'in-stock', label: 'In stock' },
                      { value: 'out-of-stock', label: 'Out of stock' },
                    ].map((opt) => (
                      <label key={opt.value} className="flex items-center gap-2.5 text-xs font-sans text-neutral-700 cursor-pointer">
                        <input
                          type="radio"
                          name="availability"
                          checked={availability === opt.value}
                          onChange={() => setAvailability(opt.value)}
                          className="accent-form-black"
                        />
                        {opt.label}
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Price */}
              <div className="border-b border-neutral-100 pb-4">
                <button
                  type="button"
                  onClick={() => setOpenSection(openSection === 'price' ? null : 'price')}
                  className="w-full flex items-center justify-between py-2 text-sm font-sans text-neutral-800 hover:text-form-black"
                >
                  <span>
                    Price
                    {(minPrice || maxPrice) && (
                      <span className="ml-2 text-[11px] font-mono text-form-copper">
                        ({minPrice || '0'} – {maxPrice || '∞'})
                      </span>
                    )}
                  </span>
                  <ArrowRight
                    className={`w-4 h-4 text-neutral-500 transition-transform ${
                      openSection === 'price' ? 'rotate-90' : ''
                    }`}
                  />
                </button>
                {openSection === 'price' && (
                  <div className="pt-3 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-neutral-500 mb-1">From</label>
                        <input
                          type="number"
                          min="0"
                          placeholder="0"
                          value={minPrice}
                          onChange={(e) => setMinPrice(e.target.value)}
                          className="w-full px-3 py-2 border border-neutral-300 text-xs font-mono focus:outline-none focus:border-form-black"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-neutral-500 mb-1">To</label>
                        <input
                          type="number"
                          min="0"
                          placeholder="10000"
                          value={maxPrice}
                          onChange={(e) => setMaxPrice(e.target.value)}
                          className="w-full px-3 py-2 border border-neutral-300 text-xs font-mono focus:outline-none focus:border-form-black"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Sort by */}
              <div className="flex items-center justify-between gap-4 pt-1">
                <label className="text-sm font-sans text-neutral-800 shrink-0">
                  Sort by:
                </label>
                <div className="relative flex-1 max-w-[200px]">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full appearance-none px-3 py-2 pr-8 border border-neutral-400 bg-white text-xs sm:text-sm font-sans text-form-black focus:outline-none focus:border-form-black"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-neutral-500 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="px-6 py-4 border-t border-neutral-200 flex items-center justify-between gap-4 bg-white">
              <button
                type="button"
                onClick={handleRemoveAll}
                className="text-sm font-sans text-neutral-700 underline hover:text-form-black transition-colors"
              >
                Remove all
              </button>
              <button
                type="button"
                onClick={handleApply}
                className="px-10 py-3 bg-form-black text-white text-sm font-sans font-semibold hover:bg-form-copper transition-colors"
              >
                Apply
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
