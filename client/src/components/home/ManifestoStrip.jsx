import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export const ManifestoStrip = ({ settings }) => {
  return (
    <div className="bg-form-black text-white py-16 sm:py-20 md:py-28 border-b border-form-dark relative overflow-hidden">
      {/* Decorative sacred geometry background */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px]">
          <svg viewBox="0 0 200 200" className="w-full h-full text-form-copper" fill="none" stroke="currentColor" strokeWidth="0.3">
            <circle cx="100" cy="100" r="90" strokeDasharray="3 3" />
            <polygon points="100,15 185,160 15,160" />
            <polygon points="100,185 15,40 185,40" />
            <circle cx="100" cy="100" r="60" />
            <circle cx="100" cy="100" r="30" strokeDasharray="2 2" />
          </svg>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.7 }}
          className="space-y-6"
        >
          <span className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 font-mono text-[10px] uppercase tracking-widest text-form-copper font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-form-saffron animate-pulse" />
            The Philosophy
          </span>

          <blockquote className="font-serif-title text-xl sm:text-2xl md:text-3xl lg:text-4xl text-white font-medium leading-relaxed tracking-wide">
            "An endeavor to unveil the grand divide, the gap between the vast and what we can derive."
          </blockquote>

          <p className="text-sm sm:text-base text-form-sand/80 max-w-2xl mx-auto leading-relaxed font-sans">
            {settings?.tagline || 
              'We merge ancient Indian cosmological geometries with heavyweight brutalist street silhouettes. Each garment is a wearable commentary on reality, spirituality, and modernity.'}
          </p>

          <div className="flex items-center justify-center gap-8 pt-4">
            <div className="text-center">
              <span className="font-mono text-form-saffron text-lg font-bold block">01</span>
              <span className="font-display uppercase tracking-wider text-[10px] font-bold text-white/90">Reality</span>
            </div>
            <div className="w-px h-8 bg-white/15" />
            <div className="text-center">
              <span className="font-mono text-form-saffron text-lg font-bold block">02</span>
              <span className="font-display uppercase tracking-wider text-[10px] font-bold text-white/90">Spirituality</span>
            </div>
            <div className="w-px h-8 bg-white/15" />
            <div className="text-center">
              <span className="font-mono text-form-saffron text-lg font-bold block">03</span>
              <span className="font-display uppercase tracking-wider text-[10px] font-bold text-white/90">Modernity</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
