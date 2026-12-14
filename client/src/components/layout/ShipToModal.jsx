import React, { useState, useMemo } from 'react';
import { X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUIStore } from '@/store/ui.store';

const COUNTRIES = [
  { country: 'India', code: 'INR', symbol: '₹', rate: 1 },
  { country: 'United States', code: 'USD', symbol: '$', rate: 0.012 },
  { country: 'United Kingdom', code: 'GBP', symbol: '£', rate: 0.0094 },
  { country: 'United Arab Emirates', code: 'AED', symbol: 'AED ', rate: 0.044 },
  { country: 'Afghanistan', code: 'AFN', symbol: '؋', rate: 0.85 },
  { country: 'Åland Islands', code: 'EUR', symbol: '€', rate: 0.011 },
  { country: 'Albania', code: 'ALL', symbol: 'L ', rate: 1.08 },
  { country: 'Algeria', code: 'DZD', symbol: 'DA ', rate: 1.6 },
  { country: 'Andorra', code: 'EUR', symbol: '€', rate: 0.011 },
  { country: 'Angola', code: 'AOA', symbol: 'Kz ', rate: 10.8 },
  { country: 'Anguilla', code: 'XCD', symbol: 'EC$', rate: 0.032 },
  { country: 'Antigua & Barbuda', code: 'XCD', symbol: 'EC$', rate: 0.032 },
  { country: 'Argentina', code: 'ARS', symbol: 'ARS ', rate: 11.8 },
  { country: 'Armenia', code: 'AMD', symbol: '֏', rate: 4.65 },
  { country: 'Aruba', code: 'AWG', symbol: 'ƒ', rate: 0.021 },
  { country: 'Australia', code: 'AUD', symbol: 'A$', rate: 0.018 },
  { country: 'Canada', code: 'CAD', symbol: 'CA$', rate: 0.0165 },
  { country: 'France', code: 'EUR', symbol: '€', rate: 0.011 },
  { country: 'Germany', code: 'EUR', symbol: '€', rate: 0.011 },
  { country: 'Japan', code: 'JPY', symbol: '¥', rate: 1.82 },
  { country: 'Singapore', code: 'SGD', symbol: 'S$', rate: 0.016 },
  { country: 'South Korea', code: 'KRW', symbol: '₩', rate: 16.5 },
];

export const ShipToModal = () => {
  const { isShipToOpen, closeShipTo, currency, setCurrency, addToast } = useUIStore();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.country.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [query]);

  const handleSelect = (item) => {
    setCurrency(item);
    closeShipTo();
    setQuery('');
    addToast({
      type: 'success',
      message: `Currency updated to ${item.country} (${item.code})`,
      duration: 2500,
    });
  };

  return (
    <AnimatePresence>
      {isShipToOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeShipTo}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />

          {/* Rounded Modal Card matching owr.life */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="relative z-10 w-full max-w-md bg-white text-form-black rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[82vh]"
          >
            {/* Header */}
            <div className="px-6 pt-5 pb-3 flex items-center justify-between">
              <h3 className="font-sans text-sm font-semibold uppercase tracking-wider text-form-black">
                SHIP TO
              </h3>
              <button
                type="button"
                onClick={closeShipTo}
                className="p-1 text-neutral-500 hover:text-form-black transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search Countries Input */}
            <div className="px-6 pb-3">
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search countries"
                className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm font-sans text-form-black placeholder:text-neutral-400 focus:outline-none focus:border-form-black transition-colors"
              />
            </div>

            {/* Countries List */}
            <div className="flex-1 overflow-y-auto px-6 py-1 divide-y divide-neutral-100">
              {filtered.length === 0 ? (
                <p className="text-xs text-neutral-500 py-8 text-center">
                  No matching countries found.
                </p>
              ) : (
                filtered.map((item) => {
                  const isSelected = currency?.country === item.country;
                  return (
                    <button
                      key={item.country}
                      type="button"
                      onClick={() => handleSelect(item)}
                      className={`w-full py-3 flex items-center justify-between text-left transition-colors hover:bg-neutral-50 px-1 rounded ${
                        isSelected ? 'font-semibold text-form-black' : 'text-neutral-800'
                      }`}
                    >
                      <span className="text-sm font-sans flex items-center gap-2">
                        {item.country}
                        {isSelected && <Check className="w-3.5 h-3.5 text-form-copper" />}
                      </span>
                      <span className="text-xs font-mono text-neutral-500">
                        {item.code}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer Note */}
            <div className="px-6 py-4 bg-neutral-50 border-t border-neutral-100">
              <p className="text-xs text-neutral-500 font-sans leading-relaxed">
                Prices are shown and charged in your local currency.
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
