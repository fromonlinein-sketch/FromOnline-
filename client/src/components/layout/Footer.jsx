import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSiteSettings } from '@/hooks/useSiteSettings';

export const Footer = () => {
  const { data } = useSiteSettings();
  const settings = data?.data;
  const [openSection, setOpenSection] = useState(null);

  const currentYear = 2026;

  const footerSections = settings?.footerColumns?.length
    ? settings.footerColumns
    : [
        {
          title: 'SHOP',
          links: [
            { label: 'All Products', path: '/category/all-products' },
            { label: "Men's T-shirts", path: '/category/t-shirts' },
            { label: "Men's Shirts", path: '/category/shirts' },
            { label: "Men's Jerseys", path: '/category/jersey' },
            { label: "Men's Denims", path: '/category/denims' },
            { label: "Men's Bottoms", path: '/category/bottoms' },
            { label: "Men's Tanks", path: '/category/tanks' },
          ],
        },
        {
          title: 'SUPPORT',
          links: [
            { label: 'Socials', path: '/contact' },
            { label: 'Contact Us', path: '/contact' },
            { label: 'Return & Refunds', path: '/page/returns-and-refunds' },
            { label: 'Track your Order', path: '/track-order' },
            { label: 'Admin Portal', path: '/admin' },
          ],
        },
        {
          title: 'POLICIES',
          links: [
            { label: 'Refund policy', path: '/page/returns-and-refunds' },
            { label: 'Shipping policy', path: '/page/shipping-policy' },
            { label: 'Privacy policy', path: '/page/privacy-policy' },
            { label: 'Terms of service', path: '/page/terms-of-service' },
          ],
        },
      ];

  const socialLinks = settings?.socialLinks || {};
  const instagramUrl = socialLinks.instagram || 'https://instagram.com';
  const contactEmail = settings?.contactEmail || 'support@from.store';
  const brandWord = settings?.brandName || 'FROM';

  const toggleSection = (idx) => {
    setOpenSection((prev) => (prev === idx ? null : idx));
  };

  return (
    <footer className="bg-white text-form-black border-t border-neutral-200 overflow-hidden">
      {/* ================= MOBILE FOOTER (Animated Accordions + Taller Wordmark) ================= */}
      <div className="md:hidden pt-4">
        <div className="px-4">
          <div className="divide-y divide-neutral-200 border-b border-neutral-200">
            {footerSections.map((col, idx) => {
              const isOpen = openSection === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    onClick={() => toggleSection(idx)}
                    className="w-full py-5 flex items-center justify-between text-left"
                  >
                    <span className="font-sans text-xs font-medium uppercase tracking-wider text-form-black">
                      {col.title}
                    </span>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.25 }}
                      className="inline-flex"
                    >
                      {isOpen ? (
                        <Minus className="w-4 h-4 text-form-black/70 stroke-[1.5]" />
                      ) : (
                        <Plus className="w-4 h-4 text-form-black/70 stroke-[1.5]" />
                      )}
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.ul
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: 'easeInOut' }}
                        className="overflow-hidden pb-5 space-y-3"
                      >
                        {col.links.map((link, lIdx) => (
                          <li key={lIdx}>
                            <Link
                              to={link.path}
                              className="block text-xs text-neutral-600 hover:text-form-copper hover:translate-x-1 transition-all duration-200 font-sans"
                            >
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div className="py-6 flex items-center justify-between text-xs font-semibold text-form-black">
            <a href={instagramUrl} target="_blank" rel="noreferrer" className="hover:text-form-copper transition-colors">
              Instagram
            </a>
            <a href={`mailto:${contactEmail}`} className="hover:text-form-copper transition-colors">
              Email
            </a>
          </div>
        </div>

        {/* Taller uncropped FORM wordmark + copyright */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="w-full px-4 pt-4 pb-6 text-center space-y-4 select-none"
        >
          <div className="font-display font-black uppercase text-[18vw] leading-none tracking-tight text-neutral-800 transform scale-y-125 origin-center py-2">
            {brandWord}
          </div>
          <p className="text-[11px] text-neutral-500 font-sans pt-1">
            © {currentYear} {brandWord}. All rights reserved.
          </p>
        </motion.div>
      </div>

      {/* ================= DESKTOP FOOTER (Generous Gap + Centered + Animated Reveal) ================= */}
      <div className="hidden md:block pt-14 pb-10">
        <div className="max-w-6xl mx-auto px-10">
          {/* 3 Evenly Spaced Columns with generous gap */}
          <div className="grid grid-cols-3 gap-20 lg:gap-32 pb-12 justify-items-center">
            {footerSections.map((col, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.1 }}
                className="space-y-4 text-left"
              >
                <h4 className="font-sans text-[11px] font-semibold uppercase tracking-widest text-neutral-500">
                  {col.title}
                </h4>
                <ul className="space-y-2.5">
                  {col.links.map((link, lIdx) => (
                    <li key={lIdx}>
                      <Link
                        to={link.path}
                        className="inline-block text-xs text-neutral-700 hover:text-form-copper hover:translate-x-1 transition-all duration-200 font-sans"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>

          {/* Instagram & Email centered */}
          <div className="flex items-center justify-center gap-10 text-xs font-semibold text-form-black pb-12">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-form-copper hover:-translate-y-0.5 transition-all duration-200"
            >
              Instagram
            </a>
            <a
              href={`mailto:${contactEmail}`}
              className="hover:text-form-copper hover:-translate-y-0.5 transition-all duration-200"
            >
              Email
            </a>
          </div>

          {/* Centered Large Wordmark & Copyright */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="text-center space-y-4 pt-2"
          >
            <div className="font-display font-black uppercase text-7xl lg:text-8xl tracking-tight text-neutral-800 leading-none select-none">
              {brandWord}
            </div>
            <p className="text-[10px] text-neutral-500 font-sans">
              © {currentYear} {brandWord}. All rights reserved.
            </p>
          </motion.div>
        </div>
      </div>
    </footer>
  );
};
