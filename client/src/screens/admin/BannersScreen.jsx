import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { bannersApi } from '@/api/banners.api';
import { DataTable } from '@/components/admin/DataTable';
import { Modal } from '@/components/ui/Modal';
import { ImageUploader } from '@/components/admin/ImageUploader';
import { FormField } from '@/components/admin/FormField';
import { useUIStore } from '@/store/ui.store';
import { Button } from '@/components/ui/Button';

export const BannersScreen = () => {
  const { addToast } = useUIStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    tag: '',
    ctaText: 'SHOP NOW →',
    ctaLink: '/category/all-products',
    placement: 'hero',
    order: 0,
    isActive: true,
    desktopImage: { url: '', publicId: '' },
    mobileImage: { url: '', publicId: '' },
  });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-banners'],
    queryFn: bannersApi.getAllAdmin,
  });

  const banners = data?.data || [];

  const handleOpenModal = (banner = null) => {
    if (banner) {
      setEditingItem(banner);
      setFormData({
        title: banner.title,
        subtitle: banner.subtitle || '',
        tag: banner.tag || '',
        ctaText: banner.ctaText || 'SHOP NOW →',
        ctaLink: banner.ctaLink || '/category/all-products',
        placement: banner.placement || 'hero',
        order: banner.order || 0,
        isActive: banner.isActive !== undefined ? banner.isActive : true,
        desktopImage: banner.desktopImage || { url: '', publicId: '' },
        mobileImage: banner.mobileImage || { url: '', publicId: '' },
      });
    } else {
      setEditingItem(null);
      setFormData({
        title: '',
        subtitle: '',
        tag: '',
        ctaText: 'SHOP NOW →',
        ctaLink: '/category/all-products',
        placement: 'hero',
        order: banners.length,
        isActive: true,
        desktopImage: { url: '', publicId: '' },
        mobileImage: { url: '', publicId: '' },
      });
    }
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.desktopImage?.url) {
      addToast({ type: 'error', message: 'Title and desktop image are required' });
      return;
    }

    try {
      if (editingItem) {
        await bannersApi.update(editingItem._id, formData);
        addToast({ type: 'success', message: 'Banner updated' });
      } else {
        await bannersApi.create(formData);
        addToast({ type: 'success', message: 'Banner created' });
      }
      setModalOpen(false);
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this banner?')) return;
    try {
      await bannersApi.delete(id);
      addToast({ type: 'success', message: 'Banner deleted' });
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    }
  };

  const columns = [
    {
      header: 'Banner',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-16 h-10 rounded bg-[#101217] overflow-hidden border border-[#2d3243]">
            <img src={row.desktopImage?.url} alt={row.title} className="w-full h-full object-cover" />
          </div>
          <div>
            <p className="font-bold text-white line-clamp-1">{row.title}</p>
            <p className="font-mono text-[10px] text-gray-400">{row.tag || 'Slide'}</p>
          </div>
        </div>
      ),
    },
    { header: 'Placement', accessor: 'placement', className: 'font-mono uppercase text-form-copper' },
    { header: 'CTA', accessor: 'ctaText', className: 'font-mono text-gray-400' },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <button onClick={() => handleOpenModal(row)} className="p-1 text-gray-400 hover:text-form-copper">
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => handleDelete(row._id)} className="p-1 text-gray-400 hover:text-rose-400">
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
            Storefront Presentation
          </span>
          <h1 className="font-display font-extrabold text-2xl uppercase tracking-wider text-white">
            HERO & PROMO BANNERS ({banners.length})
          </h1>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-form-copper hover:bg-form-saffron text-white font-mono text-xs font-bold uppercase transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Banner
        </button>
      </div>

      <DataTable columns={columns} data={banners} isLoading={isLoading} />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Banner' : 'Create Banner'}
      >
        <form onSubmit={handleSave} className="space-y-4 font-mono text-xs text-gray-800">
          <FormField label="Banner Title *">
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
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
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Tag (e.g. OCT EDIT)">
              <input
                type="text"
                value={formData.tag}
                onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-black"
              />
            </FormField>
            <FormField label="Placement">
              <select
                value={formData.placement}
                onChange={(e) => setFormData({ ...formData, placement: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-black"
              >
                <option value="hero">Hero Slider</option>
                <option value="promo">Promo Banner</option>
              </select>
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="CTA Text">
              <input
                type="text"
                value={formData.ctaText}
                onChange={(e) => setFormData({ ...formData, ctaText: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-black"
              />
            </FormField>
            <FormField label="CTA Target URL">
              <input
                type="text"
                value={formData.ctaLink}
                onChange={(e) => setFormData({ ...formData, ctaLink: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-black"
              />
            </FormField>
          </div>
          <ImageUploader
            multiple={false}
            images={formData.desktopImage}
            onChange={(img) => setFormData({ ...formData, desktopImage: img })}
            label="Desktop Image (1920x800)"
          />
          <ImageUploader
            multiple={false}
            images={formData.mobileImage}
            onChange={(img) => setFormData({ ...formData, mobileImage: img })}
            label="Mobile Image (800x1000)"
          />
          <Button type="submit" variant="primary" size="md" className="w-full">
            Save Banner
          </Button>
        </form>
      </Modal>
    </div>
  );
};
