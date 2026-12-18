import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, User as UserIcon, Menu } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { useCartStore } from '@/store/cart.store';
import { useAuthStore } from '@/store/auth.store';
import { useUIStore } from '@/store/ui.store';
import { Button } from '../ui/Button';

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const { data } = useSiteSettings();
  const settings = data?.data;

  const { openCartDrawer, getItemsCount } = useCartStore();
  const { user, isAuthenticated, isAdmin } = useAuthStore();
  const { openMobileMenu, openSearch, openShipTo, currency } = useUIStore();
  const cartCount = getItemsCount();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = settings?.navMenu?.length
    ? settings.navMenu
    : [
        { label: 'Shop All', path: '/category/all-products' },
        { label: 'T-Shirts', path: '/category/t-shirts' },
        { label: 'Shirts', path: '/category/shirts' },
        { label: 'Jerseys', path: '/category/jersey' },
        { label: 'Bottoms', path: '/category/bottoms' },
      ];

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        isScrolled
          ? 'bg-form-cream/95 backdrop-blur-md border-b border-form-border/60 py-3 shadow-subtle'
          : 'bg-form-cream border-b border-form-border/40 py-4 sm:py-5'
      }`}
    >
      <div className="w-full px-3 sm:px-8 lg:px-12 xl:px-16 flex items-center justify-between gap-2 sm:gap-6">
        {/* Left: Mobile Hamburger & Desktop Navigation Links */}
        <div className="flex-none lg:flex-1 flex items-center gap-4 lg:gap-6 xl:gap-8">
          <button
            onClick={openMobileMenu}
            className="lg:hidden p-1 text-form-black hover:text-form-copper transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6" />
          </button>

          <nav className="hidden lg:flex items-center gap-6 xl:gap-9">
            {navLinks.map((item, idx) => (
              <Link
                key={idx}
                to={item.path}
                className="font-display uppercase tracking-widest text-[11px] font-semibold text-form-black/80 hover:text-form-copper transition-colors whitespace-nowrap"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Center: Brand Logo */}
        <div className="shrink-0 px-2 sm:px-6 text-center">
          <Link to="/" className="inline-block group">
            {settings?.logo?.url ? (
              <img
                src={settings.logo.url}
                alt={settings.brandName || 'FROM'}
                className="h-7 sm:h-8 max-w-[120px] sm:max-w-[140px] object-contain mx-auto"
              />
            ) : (
              <span className="font-display font-extrabold text-xl sm:text-3xl tracking-ultra uppercase text-form-black transition-colors group-hover:text-form-copper">
                {settings?.brandName || 'FROM'}
              </span>
            )}
          </Link>
        </div>

        {/* Right: Actions (Currency, Search, Account, Cart, Shop CTA) */}
        <div className="flex-none lg:flex-1 flex items-center justify-end gap-1.5 sm:gap-6 pr-1 sm:pr-0">
          <button
            type="button"
            onClick={openShipTo}
            className="text-xs font-sans text-form-black/80 hover:text-form-copper font-medium transition-colors px-1 py-1"
            aria-label="Select country and currency"
          >
            ({currency?.symbol?.trim() || '₹'})
          </button>
          <button
            onClick={openSearch}
            className="p-1.5 text-form-black/80 hover:text-form-copper transition-all hover:scale-110 active:scale-95"
            aria-label="Search"
          >
            <Search className="w-5 h-5" />
          </button>

          <Link
            to={isAuthenticated ? (isAdmin ? '/admin' : '/account') : '/login'}
            className="p-1.5 text-form-black/80 hover:text-form-copper transition-all hover:scale-110 active:scale-95"
            aria-label="Account"
          >
            <UserIcon className="w-5 h-5" />
          </Link>

          {/* Cart Drawer Trigger */}
          <button
            onClick={openCartDrawer}
            className="relative p-1.5 text-form-black/80 hover:text-form-copper transition-all hover:scale-110 active:scale-95 flex items-center"
            aria-label="Cart"
          >
            <ShoppingBag className="w-5 h-5" />
            <AnimatePresence>
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: [1.2, 0.95, 1], opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-form-copper text-white text-[9px] font-mono font-bold flex items-center justify-center shadow-sm"
                >
                  {cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          <Link to="/category/all-products" className="hidden sm:inline-block">
            <Button variant="primary" size="sm" className="relative group overflow-hidden">
              <span className="relative z-10">Shop Now</span>
              <span className="absolute inset-0 bg-gradient-to-r from-form-copper via-form-saffron to-form-copper opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
};
