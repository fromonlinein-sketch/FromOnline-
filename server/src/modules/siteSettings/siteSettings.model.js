import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema(
  {
    brandName: { type: String, default: 'FORM' },
    tagline: {
      type: String,
      default: 'An endeavor to unveil the grand divide, the gap between the vast and what we can derive.',
    },
    subTagline: {
      type: String,
      default: 'Reality | Spirituality | Modernity',
    },
    logo: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
      alt: { type: String, default: 'FORM Logo' },
    },
    announcementMessages: [
      {
        type: String,
        default: '5% off on prepaid orders • Hassle free return & exchange policy • Delivered seamlessly Worldwide',
      },
    ],
    announcementEnabled: { type: Boolean, default: true },
    navMenu: [
      {
        label: { type: String, required: true },
        path: { type: String, required: true },
        isPrimary: { type: Boolean, default: false },
      },
    ],
    footerColumns: [
      {
        title: { type: String, required: true },
        links: [
          {
            label: { type: String, required: true },
            path: { type: String, required: true },
          },
        ],
      },
    ],
    socialLinks: {
      instagram: { type: String, default: '' },
      twitter: { type: String, default: '' },
      youtube: { type: String, default: '' },
      spotify: { type: String, default: '' },
    },
    contactDetails: {
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      address: { type: String, default: '' },
      workingHours: { type: String, default: 'Mon - Sat: 10:00 AM - 7:00 PM IST' },
    },
    highlightStats: [
      {
        title: { type: String, default: '5% PREPAID' },
        subtitle: { type: String, default: 'Instant discount on checkout' },
        badge: { type: String, default: 'SAVINGS' },
      },
      {
        title: { type: String, default: 'EASY RETURNS' },
        subtitle: { type: String, default: '7-day doorstep replacement' },
        badge: { type: String, default: 'CONFIDENCE' },
      },
      {
        title: { type: String, default: 'WORLDWIDE' },
        subtitle: { type: String, default: 'Seamless tracked international shipping' },
        badge: { type: String, default: 'GLOBAL' },
      },
      {
        title: { type: String, default: '100% SECURE' },
        subtitle: { type: String, default: 'End-to-end encrypted checkout' },
        badge: { type: String, default: 'SAFETY' },
      },
    ],
    whyFormFeatures: [
      {
        number: { type: String, default: '01' },
        title: { type: String, default: 'Spiritual Geometry' },
        description: { type: String, default: 'Silhouette architectural cuts inspired by timeless sacred Vedic proportions and sacred geometry.' },
      },
      {
        number: { type: String, default: '02' },
        title: { type: String, default: 'Bespoke Heavyweight Weaves' },
        description: { type: String, default: 'Custom-spun 280-420 GSM pure Indian combed cotton, double-dyed for lifelong resilience.' },
      },
      {
        number: { type: String, default: '03' },
        title: { type: String, default: 'Philosophical Streetwear' },
        description: { type: String, default: 'Wearable commentary on internal exploration, detachment, and high-frequency modern life.' },
      },
      {
        number: { type: String, default: '04' },
        title: { type: String, default: 'Limited Run Drops' },
        description: { type: String, default: 'Every edition is strictly limited. No mass reprints, honoring authentic exclusivity.' },
      },
    ],
    sections: [
      { id: { type: String, default: 'hero' }, name: { type: String, default: 'Hero Slider' }, isVisible: { type: Boolean, default: true }, order: { type: Number, default: 1 } },
      { id: { type: String, default: 'stats' }, name: { type: String, default: 'Highlight Stats' }, isVisible: { type: Boolean, default: true }, order: { type: Number, default: 2 } },
      { id: { type: String, default: 'newArrivals' }, name: { type: String, default: '01 / New Arrivals' }, isVisible: { type: Boolean, default: true }, order: { type: Number, default: 3 } },
      { id: { type: String, default: 'categories' }, name: { type: String, default: '02 / Shop by Category' }, isVisible: { type: Boolean, default: true }, order: { type: Number, default: 4 } },
      { id: { type: String, default: 'collections' }, name: { type: String, default: '03 / Collections' }, isVisible: { type: Boolean, default: true }, order: { type: Number, default: 5 } },
      { id: { type: String, default: 'lookbook' }, name: { type: String, default: 'Collage / Lookbook Strip' }, isVisible: { type: Boolean, default: true }, order: { type: Number, default: 6 } },
      { id: { type: String, default: 'story' }, name: { type: String, default: '04 / Why FORM Story' }, isVisible: { type: Boolean, default: true }, order: { type: Number, default: 7 } },
      { id: { type: String, default: 'reviews' }, name: { type: String, default: '05 / Reviews' }, isVisible: { type: Boolean, default: true }, order: { type: Number, default: 8 } },
      { id: { type: String, default: 'enquiry' }, name: { type: String, default: '06 / Contact & Enquiry' }, isVisible: { type: Boolean, default: true }, order: { type: Number, default: 9 } },
      { id: { type: String, default: 'faq' }, name: { type: String, default: '07 / FAQ Accordion' }, isVisible: { type: Boolean, default: true }, order: { type: Number, default: 10 } },
    ],
    currency: {
      code: { type: String, default: 'INR' },
      symbol: { type: String, default: '₹' },
    },
    prepaidDiscountPercentage: { type: Number, default: 5 },
    cancelWindowDays: { type: Number, default: 7 },
    seo: {
      title: { type: String, default: 'FORM — Reality | Spirituality | Modernity' },
      description: { type: String, default: 'An endeavor to unveil the grand divide, the gap between the vast and what we can derive. Bold minimal spiritual streetwear.' },
      keywords: { type: [String], default: ['FORM', 'Indian streetwear', 'oversized tee', 'spiritual clothing', 'heavyweight cotton'] },
    },
  },
  { timestamps: true }
);

export const SiteSettings = mongoose.models.SiteSettings || mongoose.model('SiteSettings', siteSettingsSchema);
