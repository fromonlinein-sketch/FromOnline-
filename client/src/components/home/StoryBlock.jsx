import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../ui/Button';

export const StoryBlock = ({ settings }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left: Atelier Photo & Coordinates */}
      <div className="lg:col-span-5 relative aspect-[4/5] bg-form-black overflow-hidden border border-form-copper/30 shadow-2xl rounded-sm group">
        <img
          src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1000&q=85"
          alt="FORM Philosophy and Indian Atelier Craftsmanship"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
        <div className="absolute bottom-6 left-6 right-6 text-white font-mono text-[11px] uppercase tracking-wider">
          <p className="text-form-saffron font-bold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-form-saffron animate-pulse" />
            Atelier Coordinates
          </p>
          <p className="text-form-sand/90 mt-1 font-semibold">28.5355° N, 77.2662° E — New Delhi, India</p>
        </div>
      </div>

      {/* Right: The Atelier Manifesto with Razor-Sharp High Contrast Typography */}
      <div className="lg:col-span-7 space-y-6">
        <span className="inline-block font-mono text-xs uppercase tracking-widest text-form-saffron font-bold bg-white/5 border border-white/10 px-3 py-1">
          04 / The Atelier Manifesto
        </span>

        <blockquote className="font-serif-title text-xl sm:text-2xl md:text-3xl text-white font-medium leading-relaxed tracking-wide">
          "An endeavor to unveil the grand divide, the gap between the vast and what we can derive."
        </blockquote>

        <div className="space-y-4 text-sm sm:text-base text-form-sand/90 leading-relaxed font-sans">
          <p>
            FORM was born out of a rebellion against ephemeral fast fashion and disposable apparel.
            We look inward to ancient Indian cosmological geometries and translate them into wearable,
            heavyweight brutalist street silhouettes.
          </p>
          <p className="text-form-sand/80">
            Milled from 280 to 450 GSM pure combed Indian cottons, each garment represents a balance
            of three fundamental pillars:
          </p>
        </div>

        {/* 01 / 02 / 03 mini-points */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-white/15">
          <div className="space-y-1.5">
            <span className="font-mono text-xs text-form-saffron font-bold block">01</span>
            <h4 className="font-display uppercase tracking-wider text-xs sm:text-sm font-bold text-white">
              Reality
            </h4>
            <p className="text-xs text-form-sand/75 leading-relaxed">
              Unyielding raw textures and enduring heavyweight weaves.
            </p>
          </div>
          <div className="space-y-1.5">
            <span className="font-mono text-xs text-form-saffron font-bold block">02</span>
            <h4 className="font-display uppercase tracking-wider text-xs sm:text-sm font-bold text-white">
              Spirituality
            </h4>
            <p className="text-xs text-form-sand/75 leading-relaxed">
              Vedic cosmology and introspective sacred typography.
            </p>
          </div>
          <div className="space-y-1.5">
            <span className="font-mono text-xs text-form-saffron font-bold block">03</span>
            <h4 className="font-display uppercase tracking-wider text-xs sm:text-sm font-bold text-white">
              Modernity
            </h4>
            <p className="text-xs text-form-sand/75 leading-relaxed">
              Architectural boxy cuts built for global streetwear culture.
            </p>
          </div>
        </div>

        <div className="pt-4">
          <Link to="/page/about-form">
            <Button variant="copper" size="lg">
              Read Full Story →
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
