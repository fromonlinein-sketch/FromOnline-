import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { pagesApi } from '@/api/pages.api';
import { DataTable } from '@/components/admin/DataTable';
import { Modal } from '@/components/ui/Modal';
import { FormField } from '@/components/admin/FormField';
import { RichTextEditor } from '@/components/admin/RichTextEditor';
import { useUIStore } from '@/store/ui.store';
import { Button } from '@/components/ui/Button';

export const PagesScreen = () => {
  const { addToast } = useUIStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    isPublished: true,
    order: 0,
  });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-pages'],
    queryFn: pagesApi.getAllAdmin,
  });

  const pages = data?.data || [];

  const handleOpenModal = (page = null) => {
    if (page) {
      setEditingItem(page);
      setFormData({
        title: page.title,
        content: page.content || '',
        isPublished: page.isPublished !== undefined ? page.isPublished : true,
        order: page.order || 0,
      });
    } else {
      setEditingItem(null);
      setFormData({
        title: '',
        content: '',
        isPublished: true,
        order: pages.length,
      });
    }
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await pagesApi.update(editingItem._id, formData);
        addToast({ type: 'success', message: 'Page updated' });
      } else {
        await pagesApi.create(formData);
        addToast({ type: 'success', message: 'Page created' });
      }
      setModalOpen(false);
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete page?')) return;
    try {
      await pagesApi.delete(id);
      addToast({ type: 'success', message: 'Page deleted' });
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    }
  };

  const columns = [
    { header: 'Title', accessor: 'title', className: 'font-bold text-white' },
    { header: 'Slug', accessor: 'slug', className: 'font-mono text-gray-400' },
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
            CMS & Content
          </span>
          <h1 className="font-display font-extrabold text-2xl uppercase tracking-wider text-white">
            PAGES & POLICIES ({pages.length})
          </h1>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-form-copper hover:bg-form-saffron text-white font-mono text-xs font-bold uppercase transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Page
        </button>
      </div>

      <DataTable columns={columns} data={pages} isLoading={isLoading} />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Page' : 'Create Page'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4 font-mono text-xs text-gray-800">
          <FormField label="Page Title *">
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-black font-bold"
              required
            />
          </FormField>
          <RichTextEditor
            label="Page Content (HTML/Markdown)"
            value={formData.content}
            onChange={(val) => setFormData({ ...formData, content: val })}
          />
          <Button type="submit" variant="primary" size="md" className="w-full">
            Save Page
          </Button>
        </form>
      </Modal>
    </div>
  );
};
