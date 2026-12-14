import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { authApi } from '@/api/auth.api';
import { DataTable } from '@/components/admin/DataTable';
import { Badge } from '@/components/ui/Badge';
import { useUIStore } from '@/store/ui.store';

export const CustomersScreen = () => {
  const { addToast } = useUIStore();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-customers', page, search],
    queryFn: () => authApi.getCustomersAdmin({ page, search, limit: 15 }),
  });

  const customers = data?.data || [];
  const pagination = data?.pagination;

  const handleToggleStatus = async (id) => {
    try {
      const res = await authApi.toggleCustomerStatus(id);
      addToast({ type: 'success', message: res.message || 'Status updated' });
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    }
  };

  const columns = [
    {
      header: 'Customer',
      cell: (row) => (
        <div>
          <p className="font-bold text-white">{row.name}</p>
          <p className="font-mono text-[10px] text-gray-400">{row.email}</p>
        </div>
      ),
    },
    { header: 'Phone', accessor: 'phone', className: 'font-mono' },
    {
      header: 'Saved Addresses',
      cell: (row) => <span className="font-mono">{row.addresses?.length || 0}</span>,
    },
    {
      header: 'Joined',
      cell: (row) => (
        <span className="font-mono text-gray-400">
          {new Date(row.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
        </span>
      ),
    },
    {
      header: 'Status',
      cell: (row) => (
        <button
          onClick={() => handleToggleStatus(row._id)}
          className="cursor-pointer"
        >
          <Badge variant={row.isActive ? 'success' : 'danger'}>
            {row.isActive ? 'Active' : 'Suspended'}
          </Badge>
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono text-xs uppercase tracking-widest text-form-copper font-bold">
          Patron Directory
        </span>
        <h1 className="font-display font-extrabold text-2xl uppercase tracking-wider text-white">
          CUSTOMERS ({pagination?.total || customers.length})
        </h1>
      </div>

      <DataTable
        columns={columns}
        data={customers}
        isLoading={isLoading}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search customer by name, email, or phone..."
        pagination={pagination}
        onPageChange={setPage}
      />
    </div>
  );
};
