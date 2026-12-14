import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AnnouncementBar } from './AnnouncementBar';
import { Navbar } from './Navbar';
import { MobileMenu } from './MobileMenu';
import { Footer } from './Footer';
import { CartDrawer } from '../cart/CartDrawer';
import { SearchOverlay } from './SearchOverlay';
import { ShipToModal } from './ShipToModal';
import { Toast } from '../ui/Toast';
import { CustomCursor } from '../animations/CustomCursor';

export const StoreLayout = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-form-cream text-form-black selection:bg-form-copper selection:text-white relative">
      <CustomCursor />
      <AnnouncementBar />
      <Navbar />
      <MobileMenu />
      <SearchOverlay />
      <ShipToModal />
      <CartDrawer />
      <Toast />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
};
