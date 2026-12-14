import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export const CollageStrip = ({ collections = [] }) => {
  const lookbookItems = collections.slice(0, 3);

  const defaultCollage = [
    {
      name: "Winter Shift '26",
      subtitle: '450 GSM Heavy French Terry armor cuts',
      slug: 'winter-shift-26',
      image: { url: 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=800&q=80' },
    },
    {
      name: "Summer Shift '26",
      subtitle: 'Slub boxy shirts and breathable open weaves',
      slug: 'summer-shift-26',
      image: { url: 'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=800&q=80' },
    },
    {
      name: "Limited Jerseys",
      subtitle: 'Archival collegiate mesh and Vedic glyph numbers',
      slug: 'jerseys-limited-pcs',
      image: { url: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=800&q=80' },
    },
  ];

  const items = lookbookItems.length === 3 ? lookbookItems : defaultCollage;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
      {items.map((item, idx) => (
        <Link
          key={idx}
          to={`/collection/${item.slug}`}
          className="group relative aspect-[3/4] overflow-hidden bg-form-black"
        >
          <img
            src={item.image?.url}
            alt={item.name}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 filter brightness-[0.85] group-hover:brightness-100"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
          <div className="absolute inset-x-5 bottom-6 z-10 flex items-end justify-between">
            <div className="space-y-1">
              <span className="font-mono text-[9px] uppercase tracking-wider text-form-copper font-semibold">
                Collection 0{idx + 1}
              </span>
              <h3 className="font-display font-extrabold uppercase tracking-wider text-base sm:text-lg text-white">
                {item.name}
              </h3>
              <p className="text-[10px] text-form-sand/70 max-w-[220px] line-clamp-1 font-sans">
                {item.subtitle || item.description}
              </p>
            </div>
            <div className="w-8 h-8 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center text-white group-hover:bg-form-copper group-hover:text-white transition-colors shrink-0">
              <ArrowUpRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
};
