import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

const FALLBACK_SLIDES = [
  {
    title: "ALL-SEASON EDIT '26",
    tag: "FROM MEN'S DROP 01",
    ctaText: 'SHOP NOW',
    ctaLink: '/collection/summer-shift-26',
    desktopImage: {
      url: '/images/hero-banner-1.jpg',
    },
  },
  {
    title: 'EVERYDAY MENSWEAR',
    tag: 'BREATHABLE 240-280 GSM',
    ctaText: 'SHOP NOW',
    ctaLink: '/category/all-products',
    desktopImage: {
      url: '/images/hero-banner-2.jpg',
    },
  },
];

export const HeroSlider = ({ banners = [], isLoading = false }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const heroSlides = banners.filter((b) => b.placement === 'hero');
  const slides = heroSlides.length > 0 ? heroSlides : FALLBACK_SLIDES;

  useEffect(() => {
    setCurrentIndex(0);
  }, [slides.length]);

  useEffect(() => {
    if (isLoading || slides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(interval);
  }, [isLoading, slides.length]);

  if (isLoading && heroSlides.length === 0) {
    return (
      <div
        aria-label="Loading hero banner"
        className="relative w-full h-[56vh] sm:h-[65vh] md:h-[72vh] min-h-[420px] max-h-[680px] bg-form-black animate-pulse"
      />
    );
  }

  const safeIndex = currentIndex % slides.length;
  const currentSlide = slides[safeIndex];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <div className="relative w-full h-[56vh] sm:h-[65vh] md:h-[72vh] min-h-[420px] max-h-[680px] bg-form-black text-white overflow-hidden">
      {/* Background Images */}
      <AnimatePresence mode="wait">
        <motion.div
          key={safeIndex}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="absolute inset-0 z-0"
        >
          <img
            src={currentSlide.desktopImage?.url}
            alt={currentSlide.title}
            className="w-full h-full object-cover object-center filter brightness-[0.65]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/10" />
        </motion.div>
      </AnimatePresence>

      {/* Lower-Centered OWR-style Hero Content */}
      <div className="relative z-10 h-full max-w-5xl mx-auto px-4 flex flex-col items-center justify-end pb-12 sm:pb-16 text-center">
        {currentSlide.tag && (
          <motion.span
            key={`tag-${safeIndex}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="font-sans text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-white/90 mb-2"
          >
            {currentSlide.tag}
          </motion.span>
        )}

        <motion.h1
          key={`title-${safeIndex}`}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.5 }}
          className="font-display font-extrabold text-3xl sm:text-5xl md:text-6xl uppercase tracking-wide text-white leading-tight mb-6"
        >
          {currentSlide.title}
        </motion.h1>

        {/* Glassmorphic Pill Button matching owr.life */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.5 }}
        >
          <Link
            to={currentSlide.ctaLink || '/category/all-products'}
            className="group inline-flex items-center gap-3 rounded-full border border-white/75 p-1 pr-4 backdrop-blur-sm bg-black/15 hover:bg-black/35 transition-all"
          >
            <span className="rounded-full bg-white/30 group-hover:bg-white/45 px-5 py-1.5 text-xs sm:text-sm font-semibold tracking-wide text-white transition-colors">
              {currentSlide.ctaText || 'SHOP NOW'}
            </span>
            <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </motion.div>
      </div>

      {/* Desktop Left/Right Arrows */}
      {slides.length > 1 && (
        <>
          <button
            onClick={handlePrev}
            className="hidden sm:flex absolute left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 text-white backdrop-blur-sm items-center justify-center transition-colors"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={handleNext}
            className="hidden sm:flex absolute right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 text-white backdrop-blur-sm items-center justify-center transition-colors"
            aria-label="Next slide"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Centered Pagination Dots at Bottom */}
      {slides.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`rounded-full transition-all duration-300 ${safeIndex === idx
                ? 'w-2 h-2 bg-white'
                : 'w-1.5 h-1.5 bg-white/50 hover:bg-white/80'
                }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};
