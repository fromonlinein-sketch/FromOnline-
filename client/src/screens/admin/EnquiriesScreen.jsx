import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { enquiriesApi } from '@/api/enquiries.api';
import { DataTable } from '@/components/admin/DataTable';
import { Badge } from '@/components/ui/Badge';
import { useUIStore } from '@/store/ui.store';

export const EnquiriesScreen = () => {
  const { addToast } = useUIStore();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-enquiries'],
    queryFn: () => enquiriesApi.getAllAdmin(),
  });

  const enquiries = data?.data || [];

  const handleStatusChange = async (id, status) => {
    try {
      await enquiriesApi.update(id, { status });
      addToast({ type: 'success', message: 'Status updated' });
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete enquiry?')) return;
    try {
      await enquiriesApi.delete(id);
      addToast({ type: 'success', message: 'Enquiry deleted' });
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    }
  };

  const columns = [
    {
      header: 'Sender',
      cell: (row) => (
        <div>
          <p className="font-bold text-white">{row.name}</p>
          <p className="font-mono text-[10px] text-gray-400">{row.email} • {row.phone}</p>
        </div>
      ),
    },
    { header: 'Subject', accessor: 'subject', className: 'font-bold text-white' },
    {
      header: 'Message',
      cell: (row) => <p className="text-gray-300 text-xs line-clamp-2 max-w-sm">{row.message}</p>,
    },
    {
      header: 'Status',
      cell: (row) => (
        <select
          value={row.status}
          onChange={(e) => handleStatusChange(row._id, e.target.value)}
          className="px-2 py-1 bg-[#101217] border border-[#2d3243] rounded text-[11px] font-mono text-white"
        >
          <option value="new">New</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
        </select>
      ),
    },
    {
      header: 'Actions',
      cell: (row) => (
        <button onClick={() => handleDelete(row._id)} className="p-1 text-gray-400 hover:text-rose-400">
          <Trash2 className="w-4 h-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono text-xs uppercase tracking-widest text-form-copper font-bold">
          Inbox
        </span>
        <h1 className="font-display font-extrabold text-2xl uppercase tracking-wider text-white">
          CLIENT ENQUIRIES ({enquiries.length})
        </h1>
      </div>

      <DataTable columns={columns} data={enquiries} isLoading={isLoading} />
    </div>
  );
};
