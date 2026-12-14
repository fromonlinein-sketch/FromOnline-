import React from 'react';
import { Card } from '../ui/Card';

export const FeatureGrid = ({ features = [] }) => {
  const defaultFeatures = [
    {
      number: '01',
      title: 'Spiritual Geometry',
      description: 'Silhouette architectural cuts inspired by timeless sacred Vedic proportions and sacred geometry.',
    },
    {
      number: '02',
      title: 'Bespoke Heavyweight Weaves',
      description: 'Custom-spun 280-420 GSM pure Indian combed cotton, double-dyed for lifelong resilience.',
    },
    {
      number: '03',
      title: 'Philosophical Streetwear',
      description: 'Wearable commentary on internal exploration, detachment, and high-frequency modern life.',
    },
    {
      number: '04',
      title: 'Limited Run Drops',
      description: 'Every edition is strictly limited. No mass reprints, honoring authentic exclusivity.',
    },
  ];

  const list = features.length > 0 ? features : defaultFeatures;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {list.map((feat, idx) => (
        <Card
          key={idx}
          className="p-8 bg-[#18191f] border border-white/10 hover:border-form-copper/60 transition-all duration-300 shadow-xl group hover:-translate-y-1"
        >
          <span className="font-mono text-2xl font-bold text-form-saffron block mb-4 transition-transform duration-300 group-hover:scale-110">
            {feat.number || `0${idx + 1}`}
          </span>
          <h3 className="font-display uppercase tracking-wider text-sm font-bold text-white mb-2.5">
            {feat.title}
          </h3>
          <p className="text-xs text-form-sand/80 leading-relaxed font-sans">
            {feat.description}
          </p>
        </Card>
      ))}
    </div>
  );
};
