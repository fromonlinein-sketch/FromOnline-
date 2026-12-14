import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { couponsApi } from '@/api/coupons.api';
import { DataTable } from '@/components/admin/DataTable';
import { Modal } from '@/components/ui/Modal';
import { FormField } from '@/components/admin/FormField';
import { useUIStore } from '@/store/ui.store';
import { Button } from '@/components/ui/Button';

export const CouponsScreen = () => {
  const { addToast } = useUIStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: 10,
    minOrderValue: 0,
    maxDiscountAmount: '',
    isActive: true,
  });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-coupons'],
    queryFn: couponsApi.getAllAdmin,
  });

  const coupons = data?.data || [];

  const handleOpenModal = (coup = null) => {
    if (coup) {
      setEditingItem(coup);
      setFormData({
        code: coup.code,
        description: coup.description || '',
        discountType: coup.discountType,
        discountValue: coup.discountValue,
        minOrderValue: coup.minOrderValue || 0,
        maxDiscountAmount: coup.maxDiscountAmount || '',
        isActive: coup.isActive,
      });
    } else {
      setEditingItem(null);
      setFormData({
        code: '',
        description: '',
        discountType: 'percentage',
        discountValue: 10,
        minOrderValue: 0,
        maxDiscountAmount: '',
        isActive: true,
      });
    }
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await couponsApi.update(editingItem._id, formData);
        addToast({ type: 'success', message: 'Coupon updated' });
      } else {
        await couponsApi.create(formData);
        addToast({ type: 'success', message: 'Coupon created' });
      }
      setModalOpen(false);
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete coupon?')) return;
    try {
      await couponsApi.delete(id);
      addToast({ type: 'success', message: 'Coupon deleted' });
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    }
  };

  const columns = [
    { header: 'Code', accessor: 'code', className: 'font-mono text-form-copper font-bold' },
    {
      header: 'Discount',
      cell: (row) => (
        <span className="font-mono font-bold text-white">
          {row.discountType === 'percentage' ? `${row.discountValue}%` : `₹${row.discountValue}`}
        </span>
      ),
    },
    {
      header: 'Min Order',
      cell: (row) => <span className="font-mono">₹{row.minOrderValue || 0}</span>,
    },
    {
      header: 'Times Used',
      accessor: 'timesUsed',
      className: 'font-mono',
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
            Promotion Engine
          </span>
          <h1 className="font-display font-extrabold text-2xl uppercase tracking-wider text-white">
            COUPONS ({coupons.length})
          </h1>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-form-copper hover:bg-form-saffron text-white font-mono text-xs font-bold uppercase transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Coupon
        </button>
      </div>

      <DataTable columns={columns} data={coupons} isLoading={isLoading} />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Coupon' : 'Create Coupon'}
      >
        <form onSubmit={handleSave} className="space-y-4 font-mono text-xs text-gray-800">
          <FormField label="Coupon Code *">
            <input
              type="text"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              className="w-full px-3 py-2 border border-gray-300 rounded uppercase focus:outline-none focus:border-black font-bold"
              required
            />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Type">
              <select
                value={formData.discountType}
                onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="flat">Flat Amount (₹)</option>
              </select>
            </FormField>
            <FormField label="Value *">
              <input
                type="number"
                value={formData.discountValue}
                onChange={(e) => setFormData({ ...formData, discountValue: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded"
                required
              />
            </FormField>
          </div>
          <FormField label="Min Order Value (₹)">
            <input
              type="number"
              value={formData.minOrderValue}
              onChange={(e) => setFormData({ ...formData, minOrderValue: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded"
            />
          </FormField>
          <Button type="submit" variant="primary" size="md" className="w-full">
            Save Coupon
          </Button>
        </form>
      </Modal>
    </div>
  );
};
