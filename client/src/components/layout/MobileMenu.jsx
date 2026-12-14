import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { X, Search, User as UserIcon, ShoppingBag, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUIStore } from '@/store/ui.store';
import { useAuthStore } from '@/store/auth.store';
import { useCartStore } from '@/store/cart.store';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { productsApi } from '@/api/products.api';

export const MobileMenu = () => {
  const { isMobileMenuOpen, closeMobileMenu, openSearch, openShipTo, currency } = useUIStore();
  const { isAuthenticated, isAdmin } = useAuthStore();
  const { openCartDrawer, getItemsCount } = useCartStore();
  const { data } = useSiteSettings();
  const settings = data?.data;
  const cartCount = getItemsCount();

  const { data: productsData } = useQuery({
    queryKey: ['products-mobile-menu'],
    queryFn: () => productsApi.getProducts({ limit: 8, sort: 'newest' }),
    enabled: isMobileMenuOpen,
  });
  const liveProducts = productsData?.data || [];

  const getProductImage = (idx) =>
    liveProducts[idx]?.colors?.[0]?.images?.[0]?.url ||
    liveProducts[0]?.colors?.[0]?.images?.[0]?.url ||
    '';

  const collectionCards = [
    {
      title: "All-Season Edit '26",
      tag: '/Men’s',
      path: '/collection/summer-shift-26',
      image: getProductImage(0),
    },
    {
      title: 'Everyday Drops',
      tag: '',
      path: '/collection/latest-summer-drops',
      image: getProductImage(1),
    },
    {
      title: 'Jerseys & Hoodies',
      tag: '/Limited Pcs',
      path: '/category/jersey',
      image: getProductImage(2),
    },
    {
      title: 'FROM Archive',
      tag: '/Atelier',
      path: '/collection/from-archive',
      image: getProductImage(4) || getProductImage(3),
    },
  ];

  const categoryLinks = [
    { label: 'All Products', path: '/category/all-products' },
    { label: "Men's T-Shirts", path: '/category/t-shirts' },
    { label: "Men's Shirts", path: '/category/shirts' },
    { label: "Men's Jersey", path: '/category/jersey' },
    { label: "Men's Bottoms", path: '/category/bottoms' },
  ];

  const handleLinkClick = () => {
    closeMobileMenu();
  };

  return (
    <AnimatePresence>
      {isMobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, x: '-100%' }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: '-100%' }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          className="fixed inset-0 z-50 bg-white text-form-black flex flex-col lg:hidden overflow-hidden"
        >
          {/* Top Header Bar matching OWR mobile view */}
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-neutral-100 shrink-0">
            <button
              onClick={closeMobileMenu}
              className="p-1 text-form-black hover:text-form-copper transition-colors"
              aria-label="Close menu"
            >
              <X className="w-6 h-6 stroke-[1.5]" />
            </button>

            <Link to="/" onClick={handleLinkClick} className="shrink-0">
              {settings?.logo?.url ? (
                <img
                  src={settings.logo.url}
                  alt={settings.brandName || 'FROM'}
                  className="h-7 max-w-[120px] object-contain"
                />
              ) : (
                <span className="font-display font-extrabold text-xl tracking-ultra uppercase text-form-black">
                  {settings?.brandName || 'FROM'}
                </span>
              )}
            </Link>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  closeMobileMenu();
                  openShipTo();
                }}
                className="text-xs font-sans text-form-black/80 hover:text-form-copper font-medium"
                aria-label="Select country and currency"
              >
                ({currency?.symbol?.trim() || '₹'})
              </button>
              <button
                onClick={() => {
                  closeMobileMenu();
                  openSearch();
                }}
                className="p-1 text-form-black/80 hover:text-form-copper"
                aria-label="Search"
              >
                <Search className="w-[18px] h-[18px] stroke-[1.5]" />
              </button>
              <Link
                to={isAuthenticated ? (isAdmin ? '/admin' : '/account') : '/login'}
                onClick={handleLinkClick}
                className="p-1 text-form-black/80 hover:text-form-copper"
                aria-label="Account"
              >
                <UserIcon className="w-[18px] h-[18px] stroke-[1.5]" />
              </Link>
              <button
                onClick={() => {
                  closeMobileMenu();
                  openCartDrawer();
                }}
                className="relative p-1 text-form-black/80 hover:text-form-copper"
                aria-label="Cart"
              >
                <ShoppingBag className="w-[18px] h-[18px] stroke-[1.5]" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-form-copper text-white text-[9px] font-mono font-bold flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-6">
            {/* 4 Horizontal Collection Banner Cards */}
            <div className="space-y-2.5">
              {collectionCards.map((card, idx) => (
                <Link
                  key={idx}
                  to={card.path}
                  onClick={handleLinkClick}
                  className="flex items-center justify-between bg-[#f4f4f4] hover:bg-[#eaeaea] transition-colors h-[72px] rounded-sm overflow-hidden"
                >
                  <div className="px-4 flex items-baseline gap-1.5 min-w-0">
                    <span className="font-sans text-[15px] font-medium text-form-black truncate">
                      {card.title}
                    </span>
                    {card.tag && (
                      <span className="font-sans text-[11px] font-semibold text-[#9b2c2c] shrink-0">
                        {card.tag}
                      </span>
                    )}
                  </div>
                  <div className="w-[42%] h-full shrink-0 overflow-hidden bg-neutral-200">
                    {card.image ? (
                      <img
                        src={card.image}
                        alt={card.title}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full animate-pulse bg-neutral-300" />
                    )}
                  </div>
                </Link>
              ))}
            </div>

            {/* Shop By Category List */}
            <div>
              <h3 className="font-sans text-[13px] text-form-black/80 mb-2">
                Shop By <span className="font-bold text-form-black">Category</span>
              </h3>
              <div className="divide-y divide-neutral-200 border-t border-b border-neutral-200">
                {categoryLinks.map((cat, idx) => (
                  <Link
                    key={idx}
                    to={cat.path}
                    onClick={handleLinkClick}
                    className="flex items-center justify-between py-3 text-[13px] font-sans text-neutral-700 hover:text-form-black transition-colors"
                  >
                    <span>{cat.label}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Pinned Bottom Footer Links */}
          <div className="px-4 py-4 border-t border-neutral-200 bg-white flex items-center justify-between shrink-0">
            <Link
              to="/page/returns-and-refunds"
              onClick={handleLinkClick}
              className="font-sans text-xs font-semibold text-[#9b2c2c] hover:underline"
            >
              Returns and Refunds
            </Link>
            <Link
              to="/contact"
              onClick={handleLinkClick}
              className="font-sans text-xs font-semibold text-[#9b2c2c] hover:underline"
            >
              Contact Us
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
