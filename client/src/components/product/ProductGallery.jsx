import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { optimizeCloudinaryUrl, getCloudinarySrcSet } from '@/utils/imageUrl';

export const ProductGallery = ({ images = [], productName = 'FROM Apparel' }) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const activeImage = images[activeImageIndex]?.url || images[0]?.url || '';

  return (
    <div className="space-y-4">
      {/* Desktop Flipkart-style 2-Column Photo Grid (when 2+ images) */}
      {images.length > 1 ? (
        <div className="hidden lg:grid grid-cols-2 gap-3">
          {images.map((img, idx) => (
            <div
              key={idx}
              onClick={() => setActiveImageIndex(idx)}
              className={`relative aspect-[3/4] bg-form-bone overflow-hidden rounded-lg border cursor-pointer group ${
                activeImageIndex === idx
                  ? 'border-form-black/60'
                  : 'border-form-border/50'
              }`}
            >
              <img
                src={optimizeCloudinaryUrl(img.url, 800)}
                srcSet={getCloudinarySrcSet(img.url, [400, 800, 1200])}
                sizes="(min-width: 1024px) 30vw, 90vw"
                width="800"
                height="1067"
                loading={idx === 0 ? 'eager' : 'lazy'}
                fetchPriority={idx === 0 ? 'high' : 'auto'}
                alt={img.altText || `${productName} — view ${idx + 1}`}
                className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          ))}
        </div>
      ) : null}

      {/* Mobile Gallery (or Desktop single-image fallback) */}
      <div className={`${images.length > 1 ? 'lg:hidden' : ''} flex flex-col-reverse gap-3`}>
        {images.length > 1 && (
          <div className="flex gap-2.5 overflow-x-auto py-1">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImageIndex(idx)}
                className={`relative aspect-[3/4] w-16 sm:w-20 shrink-0 rounded-md border overflow-hidden transition-all duration-200 ${
                  activeImageIndex === idx
                    ? 'border-form-black ring-1 ring-form-black'
                    : 'border-form-border opacity-70 hover:opacity-100'
                }`}
              >
                <img
                  src={optimizeCloudinaryUrl(img.url, 200)}
                  width="80"
                  height="107"
                  loading="lazy"
                  alt={img.altText || `${productName} thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* Main Large Stage */}
        <div className="relative w-full aspect-[3/4] bg-form-bone overflow-hidden rounded-lg border border-form-border/60">
          <AnimatePresence mode="wait">
            <motion.img
              key={activeImage}
              src={optimizeCloudinaryUrl(activeImage, 800)}
              srcSet={getCloudinarySrcSet(activeImage, [400, 800, 1200])}
              sizes="(min-width: 1024px) 50vw, 100vw"
              width="800"
              height="1067"
              loading="eager"
              fetchPriority="high"
              alt={images[activeImageIndex]?.altText || productName}
              initial={{ opacity: 1 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="w-full h-full object-cover object-center"
            />
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
