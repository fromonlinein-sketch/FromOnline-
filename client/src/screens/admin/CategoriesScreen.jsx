import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { categoriesApi } from '@/api/categories.api';
import { DataTable } from '@/components/admin/DataTable';
import { Modal } from '@/components/ui/Modal';
import { ImageUploader } from '@/components/admin/ImageUploader';
import { FormField } from '@/components/admin/FormField';
import { useUIStore } from '@/store/ui.store';
import { Button } from '@/components/ui/Button';

export const CategoriesScreen = () => {
  const { addToast } = useUIStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    order: 0,
    isActive: true,
    image: { url: '', publicId: '' },
  });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: categoriesApi.getAllAdmin,
  });

  const categories = data?.data || [];

  const handleOpenModal = (cat = null) => {
    if (cat) {
      setEditingItem(cat);
      setFormData({
        name: cat.name,
        code: cat.code,
        description: cat.description || '',
        order: cat.order || 0,
        isActive: cat.isActive !== undefined ? cat.isActive : true,
        image: cat.image || { url: '', publicId: '' },
      });
    } else {
      setEditingItem(null);
      setFormData({
        name: '',
        code: '',
        description: '',
        order: categories.length,
        isActive: true,
        image: { url: '', publicId: '' },
      });
    }
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await categoriesApi.update(editingItem._id, formData);
        addToast({ type: 'success', message: 'Category updated' });
      } else {
        await categoriesApi.create(formData);
        addToast({ type: 'success', message: 'Category created' });
      }
      setModalOpen(false);
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await categoriesApi.delete(id);
      addToast({ type: 'success', message: 'Category deleted' });
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    }
  };

  const columns = [
    {
      header: 'Category',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded bg-[#101217] overflow-hidden border border-[#2d3243]">
            <img src={row.image?.url} alt={row.name} className="w-full h-full object-cover" />
          </div>
          <div>
            <p className="font-bold text-white">{row.name}</p>
            <p className="font-mono text-[10px] text-gray-400">Code: {row.code}</p>
          </div>
        </div>
      ),
    },
    { header: 'Slug', accessor: 'slug', className: 'font-mono text-gray-400' },
    { header: 'Order', accessor: 'order', className: 'font-mono' },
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
            Taxonomy
          </span>
          <h1 className="font-display font-extrabold text-2xl uppercase tracking-wider text-white">
            CATEGORIES ({categories.length})
          </h1>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-form-copper hover:bg-form-saffron text-white font-mono text-xs font-bold uppercase transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      <DataTable columns={columns} data={categories} isLoading={isLoading} />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Category' : 'Create Category'}
      >
        <form onSubmit={handleSave} className="space-y-4 font-mono text-xs text-gray-800">
          <FormField label="Category Name *">
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-black"
              required
            />
          </FormField>
          <FormField label="SKU Code (2-4 Letters) *">
            <input
              type="text"
              maxLength={4}
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              className="w-full px-3 py-2 border border-gray-300 rounded uppercase focus:outline-none focus:border-black"
              required
            />
          </FormField>
          <FormField label="Description">
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-black"
            />
          </FormField>
          <ImageUploader
            multiple={false}
            images={formData.image}
            onChange={(img) => setFormData({ ...formData, image: img })}
            label="Category Image"
          />
          <Button type="submit" variant="primary" size="md" className="w-full">
            Save Category
          </Button>
        </form>
      </Modal>
    </div>
  );
};
