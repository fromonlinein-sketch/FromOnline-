import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, Edit2, Copy, Trash2, Eye } from 'lucide-react';
import { productsApi } from '@/api/products.api';
import { DataTable } from '@/components/admin/DataTable';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { useUIStore } from '@/store/ui.store';
import { formatPrice } from '@/utils/formatPrice';
import { Badge } from '@/components/ui/Badge';

export const ProductsScreen = () => {
  const { addToast } = useUIStore();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-products', page, search],
    queryFn: () => productsApi.getAllAdmin({ page, search, limit: 15 }),
  });

  const products = data?.data || [];
  const pagination = data?.pagination;

  const handleDuplicate = async (id) => {
    try {
      await productsApi.duplicate(id);
      addToast({ type: 'success', message: 'Product duplicated as draft with new SKU' });
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await productsApi.delete(deleteId);
      addToast({ type: 'success', message: 'Product deleted' });
      setDeleteId(null);
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    }
  };

  const columns = [
    {
      header: 'Product',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-12 rounded bg-[#101217] border border-[#2d3243] overflow-hidden shrink-0">
            <img
              src={row.colors?.[0]?.images?.[0]?.url || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=400&q=80'}
              alt={row.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <p className="font-bold text-white line-clamp-1">{row.name}</p>
            <p className="font-mono text-[10px] text-gray-400">{row.category?.name || 'General'}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Auto SKU',
      accessor: 'sku',
      className: 'font-mono text-form-copper font-bold',
    },
    {
      header: 'Price',
      cell: (row) => <span className="font-mono font-semibold">{formatPrice(row.price)}</span>,
    },
    {
      header: 'Total Stock',
      cell: (row) => (
        <span className={`font-mono font-bold ${row.totalStock <= 5 ? 'text-rose-400' : 'text-gray-300'}`}>
          {row.totalStock} units
        </span>
      ),
    },
    {
      header: 'Status',
      cell: (row) => (
        <Badge variant={row.status === 'published' ? 'success' : 'default'}>
          {row.status}
        </Badge>
      ),
    },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Link
            to={`/product/${row.slug}`}
            target="_blank"
            className="p-1 text-gray-400 hover:text-white"
            title="View live product"
          >
            <Eye className="w-3.5 h-3.5" />
          </Link>
          <Link
            to={`/admin/products/${row._id}`}
            className="p-1 text-gray-400 hover:text-form-copper"
            title="Edit product"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </Link>
          <button
            onClick={() => handleDuplicate(row._id)}
            className="p-1 text-gray-400 hover:text-emerald-400"
            title="Duplicate product"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setDeleteId(row._id)}
            className="p-1 text-gray-400 hover:text-rose-400"
            title="Delete product"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-form-copper font-bold">
            Catalogue Management
          </span>
          <h1 className="font-display font-extrabold text-2xl uppercase tracking-wider text-white">
            PRODUCTS ({pagination?.total || products.length})
          </h1>
        </div>
        <Link to="/admin/products/new">
          <button className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-form-copper hover:bg-form-saffron text-white font-mono text-xs font-bold uppercase transition-colors">
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </Link>
      </div>

      <DataTable
        columns={columns}
        data={products}
        isLoading={isLoading}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search product by name or SKU..."
        pagination={pagination}
        onPageChange={setPage}
      />

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Product?"
        message="Are you sure you want to permanently delete this product and all associated variants?"
      />
    </div>
  );
};
