import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { faqsApi } from '@/api/faqs.api';
import { DataTable } from '@/components/admin/DataTable';
import { Modal } from '@/components/ui/Modal';
import { FormField } from '@/components/admin/FormField';
import { useUIStore } from '@/store/ui.store';
import { Button } from '@/components/ui/Button';

export const FaqsScreen = () => {
  const { addToast } = useUIStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    question: '',
    answer: '',
    category: 'General',
    order: 0,
    isActive: true,
  });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-faqs'],
    queryFn: faqsApi.getAllAdmin,
  });

  const faqs = data?.data || [];

  const handleOpenModal = (faq = null) => {
    if (faq) {
      setEditingItem(faq);
      setFormData({
        question: faq.question,
        answer: faq.answer,
        category: faq.category || 'General',
        order: faq.order || 0,
        isActive: faq.isActive !== undefined ? faq.isActive : true,
      });
    } else {
      setEditingItem(null);
      setFormData({
        question: '',
        answer: '',
        category: 'General',
        order: faqs.length,
        isActive: true,
      });
    }
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await faqsApi.update(editingItem._id, formData);
        addToast({ type: 'success', message: 'FAQ updated' });
      } else {
        await faqsApi.create(formData);
        addToast({ type: 'success', message: 'FAQ created' });
      }
      setModalOpen(false);
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete FAQ?')) return;
    try {
      await faqsApi.delete(id);
      addToast({ type: 'success', message: 'FAQ deleted' });
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    }
  };

  const columns = [
    { header: 'Question', accessor: 'question', className: 'font-bold text-white' },
    { header: 'Category', accessor: 'category', className: 'font-mono text-form-copper' },
    {
      header: 'Answer',
      cell: (row) => <p className="text-gray-400 text-xs line-clamp-1 max-w-sm">{row.answer}</p>,
    },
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
            Customer Guidance
          </span>
          <h1 className="font-display font-extrabold text-2xl uppercase tracking-wider text-white">
            FAQS ({faqs.length})
          </h1>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-form-copper hover:bg-form-saffron text-white font-mono text-xs font-bold uppercase transition-colors"
        >
          <Plus className="w-4 h-4" /> Add FAQ
        </button>
      </div>

      <DataTable columns={columns} data={faqs} isLoading={isLoading} />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit FAQ' : 'Create FAQ'}
      >
        <form onSubmit={handleSave} className="space-y-4 font-mono text-xs text-gray-800">
          <FormField label="Question *">
            <input
              type="text"
              value={formData.question}
              onChange={(e) => setFormData({ ...formData, question: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded font-bold"
              required
            />
          </FormField>
          <FormField label="Category">
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded"
            >
              <option value="Ordering">Ordering</option>
              <option value="Sizing">Sizing</option>
              <option value="Shipping">Shipping</option>
              <option value="Craft">Craft & Fabric</option>
              <option value="Returns">Returns</option>
              <option value="General">General</option>
            </select>
          </FormField>
          <FormField label="Answer *">
            <textarea
              rows={4}
              value={formData.answer}
              onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded"
              required
            />
          </FormField>
          <Button type="submit" variant="primary" size="md" className="w-full">
            Save FAQ
          </Button>
        </form>
      </Modal>
    </div>
  );
};
