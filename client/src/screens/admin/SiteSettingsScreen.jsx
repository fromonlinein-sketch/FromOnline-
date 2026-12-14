import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Save } from 'lucide-react';
import { siteSettingsApi } from '@/api/siteSettings.api';
import { FormField } from '@/components/admin/FormField';
import { ImageUploader } from '@/components/admin/ImageUploader';
import { useUIStore } from '@/store/ui.store';

export const SiteSettingsScreen = () => {
  const { addToast } = useUIStore();
  const [formData, setFormData] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-site-settings'],
    queryFn: siteSettingsApi.getSettings,
  });

  useEffect(() => {
    if (data?.data) {
      setFormData(data.data);
    }
  }, [data]);

  if (isLoading || !formData) return <p className="text-gray-400 font-mono text-xs">Loading settings...</p>;

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      await siteSettingsApi.updateSettings(formData);
      addToast({ type: 'success', message: 'Site settings updated successfully' });
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between border-b border-[#262a38] pb-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-form-copper font-bold">
            Store Identity
          </span>
          <h1 className="font-display font-extrabold text-2xl uppercase tracking-wider text-white">
            SITE SETTINGS
          </h1>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Brand identity */}
        <div className="p-6 bg-[#171922] border border-[#262a38] rounded-xl space-y-4">
          <h3 className="font-display uppercase tracking-wider text-sm font-bold text-white border-b border-[#262a38] pb-3">
            Brand & Wordmark
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Brand Name">
              <input
                type="text"
                value={formData.brandName || 'FORM'}
                onChange={(e) => setFormData({ ...formData, brandName: e.target.value })}
                className="w-full px-3 py-2 bg-[#101217] border border-[#2d3243] rounded text-xs font-mono text-white focus:outline-none focus:border-form-copper"
              />
            </FormField>
            <FormField label="Prepaid Discount % (Razorpay)">
              <input
                type="number"
                min="0"
                max="50"
                value={formData.prepaidDiscountPercentage ?? 5}
                onChange={(e) =>
                  setFormData({ ...formData, prepaidDiscountPercentage: Number(e.target.value) })
                }
                className="w-full px-3 py-2 bg-[#101217] border border-[#2d3243] rounded text-xs font-mono text-white focus:outline-none focus:border-form-copper"
              />
            </FormField>
            <FormField label="Cancel Order Window (Days)">
              <input
                type="number"
                min="1"
                max="30"
                value={formData.cancelWindowDays ?? 7}
                onChange={(e) =>
                  setFormData({ ...formData, cancelWindowDays: Number(e.target.value) })
                }
                className="w-full px-3 py-2 bg-[#101217] border border-[#2d3243] rounded text-xs font-mono text-white focus:outline-none focus:border-form-copper"
              />
            </FormField>
          </div>

          <FormField label="Brand Tagline">
            <input
              type="text"
              value={formData.tagline || ''}
              onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
              className="w-full px-3 py-2 bg-[#101217] border border-[#2d3243] rounded text-xs font-mono text-white focus:outline-none focus:border-form-copper"
            />
          </FormField>

          <FormField label="Sub-Tagline">
            <input
              type="text"
              value={formData.subTagline || ''}
              onChange={(e) => setFormData({ ...formData, subTagline: e.target.value })}
              className="w-full px-3 py-2 bg-[#101217] border border-[#2d3243] rounded text-xs font-mono text-white focus:outline-none focus:border-form-copper"
            />
          </FormField>

          <ImageUploader
            multiple={false}
            images={formData.logo}
            onChange={(img) => setFormData({ ...formData, logo: img })}
            label="Logo Image (Optional - leaves text wordmark if blank)"
          />
        </div>

        {/* Contact details */}
        <div className="p-6 bg-[#171922] border border-[#262a38] rounded-xl space-y-4">
          <h3 className="font-display uppercase tracking-wider text-sm font-bold text-white border-b border-[#262a38] pb-3">
            Contact & Channels
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Contact Email">
              <input
                type="email"
                value={formData.contactDetails?.email || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    contactDetails: { ...formData.contactDetails, email: e.target.value },
                  })
                }
                className="w-full px-3 py-2 bg-[#101217] border border-[#2d3243] rounded text-xs font-mono text-white focus:outline-none focus:border-form-copper"
              />
            </FormField>
            <FormField label="Contact Phone">
              <input
                type="text"
                value={formData.contactDetails?.phone || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    contactDetails: { ...formData.contactDetails, phone: e.target.value },
                  })
                }
                className="w-full px-3 py-2 bg-[#101217] border border-[#2d3243] rounded text-xs font-mono text-white focus:outline-none focus:border-form-copper"
              />
            </FormField>
          </div>
          <FormField label="Physical Atelier Address">
            <input
              type="text"
              value={formData.contactDetails?.address || ''}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  contactDetails: { ...formData.contactDetails, address: e.target.value },
                })
              }
              className="w-full px-3 py-2 bg-[#101217] border border-[#2d3243] rounded text-xs font-mono text-white focus:outline-none focus:border-form-copper"
            />
          </FormField>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="px-6 py-3 rounded-lg bg-form-copper hover:bg-form-saffron text-white font-display uppercase tracking-widest text-xs font-bold transition-all flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          {isSaving ? 'Saving...' : 'Save Site Settings'}
        </button>
      </form>
    </div>
  );
};
