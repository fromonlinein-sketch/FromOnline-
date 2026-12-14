import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { productsApi } from '@/api/products.api';
import { categoriesApi } from '@/api/categories.api';
import { collectionsApi } from '@/api/collections.api';
import { ColorVariantEditor } from '@/components/admin/ColorVariantEditor';
import { FormField } from '@/components/admin/FormField';
import { useUIStore } from '@/store/ui.store';
import { formatPrice } from '@/utils/formatPrice';
import { ArrowLeft, Save } from 'lucide-react';

export const ProductFormScreen = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id && id !== 'new');
  const { addToast } = useUIStore();

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    price: '',
    compareAtPrice: '',
    category: '',
    collections: [],
    tags: '',
    flags: { isFeatured: false, isNewDrop: false, isPopular: false, isLimited: false },
    status: 'published',
    description: '',
    colors: [
      {
        name: 'Obsidian Black',
        hex: '#000000',
        code: 'BLK',
        images: [],
      },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    variants: [],
    seo: { metaTitle: '', metaDescription: '', canonicalUrl: '' },
  });

  const [isSaving, setIsSaving] = useState(false);

  // Fetch categories & collections
  const { data: catData } = useQuery({ queryKey: ['categories'], queryFn: categoriesApi.getAllAdmin });
  const { data: colData } = useQuery({ queryKey: ['collections'], queryFn: collectionsApi.getAllAdmin });

  const categories = catData?.data || [];
  const collections = colData?.data || [];

  // Fetch product if editing
  const { data: prodData } = useQuery({
    queryKey: ['product-edit', id],
    queryFn: () => productsApi.getAllAdmin(),
    enabled: isEditing,
  });

  useEffect(() => {
    if (isEditing && prodData?.data) {
      const found = prodData.data.find((p) => p._id === id);
      if (found) {
        setFormData({
          ...found,
          category: found.category?._id || found.category,
          collections: found.collections?.map((c) => c._id || c) || [],
          tags: Array.isArray(found.tags) ? found.tags.join(', ') : '',
          seo: {
            metaTitle: found.seo?.metaTitle || '',
            metaDescription: found.seo?.metaDescription || '',
            canonicalUrl: found.seo?.canonicalUrl || '',
          },
        });
      }
    } else if (!isEditing && categories.length > 0 && !formData.category) {
      setFormData((prev) => ({ ...prev, category: categories[0]._id }));
    }
  }, [isEditing, prodData, categories]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.category) {
      addToast({ type: 'error', message: 'Name, price and category are required' });
      return;
    }

    const missingAlt = (formData.colors || []).some((c) =>
      (c.images || []).some((img) => !img.altText || !img.altText.trim())
    );
    if (missingAlt) {
      addToast({
        type: 'error',
        message: 'Please add descriptive Alt Text for every uploaded product image before saving.',
      });
      return;
    }

    try {
      setIsSaving(true);
      const payload = {
        ...formData,
        price: Number(formData.price),
        compareAtPrice: Number(formData.compareAtPrice) || 0,
        tags: typeof formData.tags === 'string' ? formData.tags.split(',').map((t) => t.trim()).filter(Boolean) : formData.tags,
      };

      if (isEditing) {
        await productsApi.update(id, payload);
        addToast({ type: 'success', message: 'Product updated successfully' });
      } else {
        await productsApi.create(payload);
        addToast({ type: 'success', message: 'Product created with auto unique SKU!' });
      }
      navigate('/admin/products');
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[#262a38] pb-4">
        <button
          onClick={() => navigate('/admin/products')}
          className="flex items-center gap-1.5 text-xs font-mono text-gray-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Products
        </button>
        <span className="font-mono text-xs text-form-copper font-bold">
          {isEditing ? `Editing: ${formData.sku || 'Product'}` : 'New Piece (SKU Auto-Generated)'}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Core Fields & Color/Variant Editor */}
        <div className="lg:col-span-8 space-y-6">
          <div className="p-6 bg-[#171922] border border-[#262a38] rounded-xl space-y-4">
            <h3 className="font-display uppercase tracking-wider text-sm font-bold text-white border-b border-[#262a38] pb-3">
              Core Details
            </h3>

            <FormField label="Product Name *">
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. TORN TIDE JACKET"
                className="w-full px-4 py-2.5 bg-[#101217] border border-[#2d3243] rounded-lg text-xs font-mono text-white focus:outline-none focus:border-form-copper"
                required
              />
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Price (INR ₹) *">
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="5999"
                  className="w-full px-4 py-2.5 bg-[#101217] border border-[#2d3243] rounded-lg text-xs font-mono text-white focus:outline-none focus:border-form-copper"
                  required
                />
              </FormField>

              <FormField label="Compare-at Price (INR ₹)">
                <input
                  type="number"
                  value={formData.compareAtPrice}
                  onChange={(e) => setFormData({ ...formData, compareAtPrice: e.target.value })}
                  placeholder="7499"
                  className="w-full px-4 py-2.5 bg-[#101217] border border-[#2d3243] rounded-lg text-xs font-mono text-white focus:outline-none focus:border-form-copper"
                />
              </FormField>
            </div>

            <FormField label="Description & Atelier Story">
              <textarea
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Details on 280-450 GSM cotton, Vedic proportion, and raw trims..."
                className="w-full p-4 bg-[#101217] border border-[#2d3243] rounded-lg text-xs font-mono text-white focus:outline-none focus:border-form-copper leading-relaxed"
              />
            </FormField>
          </div>

          {/* Color & Size Variant Matrix */}
          <div className="p-6 bg-[#171922] border border-[#262a38] rounded-xl space-y-4">
            <ColorVariantEditor
              colors={formData.colors}
              onChangeColors={(colors) => setFormData({ ...formData, colors })}
              sizes={formData.sizes}
              variants={formData.variants}
              onChangeVariants={(variants) => setFormData({ ...formData, variants })}
              productName={formData.name}
            />
          </div>
        </div>

        {/* Right Column: Taxonomy, Status & Flags */}
        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 bg-[#171922] border border-[#262a38] rounded-xl space-y-4">
            <h3 className="font-display uppercase tracking-wider text-xs font-bold text-white border-b border-[#262a38] pb-3">
              Publish & Category
            </h3>

            <FormField label="Status">
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 bg-[#101217] border border-[#2d3243] rounded text-xs font-mono text-white focus:outline-none focus:border-form-copper"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </FormField>

            <FormField label="Category *">
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 bg-[#101217] border border-[#2d3243] rounded text-xs font-mono text-white focus:outline-none focus:border-form-copper"
                required
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Tags (comma-separated)">
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                placeholder="Outerwear, Raw Edge, 450 GSM"
                className="w-full px-3 py-2 bg-[#101217] border border-[#2d3243] rounded text-xs font-mono text-white focus:outline-none focus:border-form-copper"
              />
            </FormField>

            <div className="space-y-2 pt-2 border-t border-[#262a38]">
              <span className="text-[11px] font-mono text-gray-400 uppercase font-semibold block">
                Product Badges & Flags
              </span>
              <div className="space-y-1.5 font-mono text-xs">
                {['isFeatured', 'isNewDrop', 'isPopular', 'isLimited'].map((flag) => (
                  <label key={flag} className="flex items-center gap-2 cursor-pointer text-gray-300">
                    <input
                      type="checkbox"
                      checked={formData.flags?.[flag] || false}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          flags: { ...formData.flags, [flag]: e.target.checked },
                        })
                      }
                      className="rounded bg-[#101217] border-[#2d3243] text-form-copper focus:ring-0"
                    />
                    <span>{flag.replace('is', '')}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full py-3 rounded-lg bg-form-copper hover:bg-form-saffron text-white font-display uppercase tracking-widest text-xs font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {isSaving ? 'Saving...' : isEditing ? 'Update Piece' : 'Save & Generate SKU'}
            </button>
          </div>

          {/* SEO Metadata & Slug */}
          <div className="p-6 bg-[#171922] border border-[#262a38] rounded-xl space-y-4">
            <h3 className="font-display uppercase tracking-wider text-xs font-bold text-white border-b border-[#262a38] pb-3">
              SEO &amp; Search Appearance
            </h3>

            <FormField label="URL Slug (locked once published)">
              <input
                type="text"
                value={formData.slug || ''}
                disabled={isEditing && formData.status === 'published'}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                placeholder="auto-generated-from-name"
                className="w-full px-3 py-2 bg-[#101217] border border-[#2d3243] rounded text-xs font-mono text-white disabled:opacity-50 focus:outline-none focus:border-form-copper"
              />
            </FormField>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-gray-400">
                <span>Meta Title</span>
                <span className={(formData.seo?.metaTitle?.length || 0) > 60 ? 'text-rose-400' : 'text-gray-400'}>
                  {formData.seo?.metaTitle?.length || 0}/60
                </span>
              </div>
              <input
                type="text"
                maxLength={70}
                value={formData.seo?.metaTitle || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    seo: { ...formData.seo, metaTitle: e.target.value },
                  })
                }
                placeholder={`${formData.name || 'Product'} | Buy Online | FROM`}
                className="w-full px-3 py-2 bg-[#101217] border border-[#2d3243] rounded text-xs font-mono text-white focus:outline-none focus:border-form-copper"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-gray-400">
                <span>Meta Description</span>
                <span className={(formData.seo?.metaDescription?.length || 0) > 160 ? 'text-rose-400' : 'text-gray-400'}>
                  {formData.seo?.metaDescription?.length || 0}/160
                </span>
              </div>
              <textarea
                rows={3}
                maxLength={180}
                value={formData.seo?.metaDescription || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    seo: { ...formData.seo, metaDescription: e.target.value },
                  })
                }
                placeholder="Concise 150-160 char description for Google search..."
                className="w-full p-2.5 bg-[#101217] border border-[#2d3243] rounded text-xs font-mono text-white focus:outline-none focus:border-form-copper"
              />
            </div>

            <FormField label="Canonical URL Override (Optional)">
              <input
                type="url"
                value={formData.seo?.canonicalUrl || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    seo: { ...formData.seo, canonicalUrl: e.target.value },
                  })
                }
                placeholder="https://form-ecommerce.vercel.app/product/..."
                className="w-full px-3 py-2 bg-[#101217] border border-[#2d3243] rounded text-xs font-mono text-white focus:outline-none focus:border-form-copper"
              />
            </FormField>
          </div>
        </div>
      </form>
    </div>
  );
};
