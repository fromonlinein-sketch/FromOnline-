import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { collectionsApi } from '@/api/collections.api';
import { DataTable } from '@/components/admin/DataTable';
import { Modal } from '@/components/ui/Modal';
import { ImageUploader } from '@/components/admin/ImageUploader';
import { FormField } from '@/components/admin/FormField';
import { useUIStore } from '@/store/ui.store';
import { Button } from '@/components/ui/Button';

export const CollectionsScreen = () => {
  const { addToast } = useUIStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    subtitle: '',
    description: '',
    isFeatured: true,
    order: 0,
    image: { url: '', publicId: '', altText: '' },
    bannerImage: { url: '', publicId: '', altText: '' },
    seo: { metaTitle: '', metaDescription: '', canonicalUrl: '' },
  });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-collections'],
    queryFn: collectionsApi.getAllAdmin,
  });

  const collections = data?.data || [];

  const handleOpenModal = (col = null) => {
    if (col) {
      setEditingItem(col);
      setFormData({
        name: col.name,
        slug: col.slug || '',
        subtitle: col.subtitle || '',
        description: col.description || '',
        isFeatured: col.isFeatured !== undefined ? col.isFeatured : true,
        order: col.order || 0,
        image: col.image || { url: '', publicId: '', altText: '' },
        bannerImage: col.bannerImage || { url: '', publicId: '', altText: '' },
        seo: {
          metaTitle: col.seo?.metaTitle || '',
          metaDescription: col.seo?.metaDescription || '',
          canonicalUrl: col.seo?.canonicalUrl || '',
        },
      });
    } else {
      setEditingItem(null);
      setFormData({
        name: '',
        slug: '',
        subtitle: '',
        description: '',
        isFeatured: true,
        order: collections.length,
        image: { url: '', publicId: '', altText: '' },
        bannerImage: { url: '', publicId: '', altText: '' },
        seo: { metaTitle: '', metaDescription: '', canonicalUrl: '' },
      });
    }
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await collectionsApi.update(editingItem._id, formData);
        addToast({ type: 'success', message: 'Collection updated' });
      } else {
        await collectionsApi.create(formData);
        addToast({ type: 'success', message: 'Collection created' });
      }
      setModalOpen(false);
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this collection?')) return;
    try {
      await collectionsApi.delete(id);
      addToast({ type: 'success', message: 'Collection deleted' });
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    }
  };

  const columns = [
    {
      header: 'Collection',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded bg-[#101217] overflow-hidden border border-[#2d3243]">
            <img src={row.image?.url} alt={row.name} className="w-full h-full object-cover" />
          </div>
          <div>
            <p className="font-bold text-white">{row.name}</p>
            <p className="font-mono text-[10px] text-gray-400 truncate max-w-xs">{row.subtitle}</p>
          </div>
        </div>
      ),
    },
    { header: 'Slug', accessor: 'slug', className: 'font-mono text-gray-400' },
    {
      header: 'Featured',
      cell: (row) => (
        <span className={row.isFeatured ? 'text-form-copper font-bold' : 'text-gray-500'}>
          {row.isFeatured ? 'Yes' : 'No'}
        </span>
      ),
    },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleOpenModal(row)}
            className="p-1 text-gray-400 hover:text-form-copper"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => handleDelete(row._id)}
            className="p-1 text-gray-400 hover:text-rose-400"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-form-copper font-bold">
            Curations
          </span>
          <h1 className="font-display font-extrabold text-2xl uppercase tracking-wider text-white">
            COLLECTIONS ({collections.length})
          </h1>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-form-copper hover:bg-form-saffron text-white font-mono text-xs font-bold uppercase transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Collection
        </button>
      </div>

      <DataTable columns={columns} data={collections} isLoading={isLoading} />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Collection' : 'Create Collection'}
      >
        <form onSubmit={handleSave} className="space-y-4 font-mono text-xs text-gray-800">
          <FormField label="Collection Title *">
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-black"
              required
            />
          </FormField>
          <FormField label="Subtitle">
            <input
              type="text"
              value={formData.subtitle}
              onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-black"
            />
          </FormField>
          <ImageUploader
            multiple={false}
            images={formData.image}
            onChange={(img) => setFormData({ ...formData, image: img })}
            label="Square / Card Image"
          />
          <ImageUploader
            multiple={false}
            images={formData.bannerImage}
            onChange={(img) => setFormData({ ...formData, bannerImage: img })}
            label="Wide Hero Banner Image"
          />
          <FormField label="URL Slug (locked once active)">
            <input
              type="text"
              value={formData.slug || ''}
              disabled={Boolean(editingItem?.isActive)}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              placeholder="auto-generated-from-title"
              className="w-full px-3 py-2 border border-gray-300 rounded disabled:bg-gray-100 focus:outline-none focus:border-black"
            />
          </FormField>
          <FormField label="Description (Intro paragraph for SEO)">
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-black"
            />
          </FormField>
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] text-gray-600">
              <span>SEO Meta Title</span>
              <span>{formData.seo?.metaTitle?.length || 0}/60</span>
            </div>
            <input
              type="text"
              maxLength={70}
              value={formData.seo?.metaTitle || ''}
              onChange={(e) =>
                setFormData({ ...formData, seo: { ...formData.seo, metaTitle: e.target.value } })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-black"
            />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] text-gray-600">
              <span>SEO Meta Description</span>
              <span>{formData.seo?.metaDescription?.length || 0}/160</span>
            </div>
            <textarea
              rows={2}
              maxLength={180}
              value={formData.seo?.metaDescription || ''}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  seo: { ...formData.seo, metaDescription: e.target.value },
                })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-black"
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer pt-2">
            <input
              type="checkbox"
              checked={formData.isFeatured}
              onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
            />
            <span>Feature on Homepage Lookbook</span>
          </label>
          <Button type="submit" variant="primary" size="md" className="w-full">
            Save Collection
          </Button>
        </form>
      </Modal>
    </div>
  );
};
