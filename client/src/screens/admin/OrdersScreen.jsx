import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Eye, Edit } from 'lucide-react';
import { ordersApi } from '@/api/orders.api';
import { DataTable } from '@/components/admin/DataTable';
import { formatPrice } from '@/utils/formatPrice';
import { Badge } from '@/components/ui/Badge';

export const OrdersScreen = () => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', page, search, statusFilter],
    queryFn: () => ordersApi.getAllAdmin({ page, search, status: statusFilter || undefined, limit: 15 }),
  });

  const orders = data?.data || [];
  const pagination = data?.pagination;

  const columns = [
    {
      header: 'Order #',
      accessor: 'orderNumber',
      className: 'font-mono text-form-copper font-bold',
    },
    {
      header: 'Customer',
      cell: (row) => (
        <div>
          <p className="font-bold text-white">{row.customerName}</p>
          <p className="font-mono text-[10px] text-gray-400">{row.customerEmail}</p>
        </div>
      ),
    },
    {
      header: 'Total',
      cell: (row) => <span className="font-mono font-bold text-white">{formatPrice(row.total)}</span>,
    },
    {
      header: 'Payment',
      cell: (row) => (
        <div>
          <span className="font-mono text-[11px] block">{row.paymentMethod}</span>
          <Badge variant={row.paymentStatus === 'PAID' ? 'success' : 'default'}>
            {row.paymentStatus}
          </Badge>
        </div>
      ),
    },
    {
      header: 'Status',
      cell: (row) => (
        <Badge variant={row.orderStatus === 'delivered' ? 'success' : row.orderStatus === 'cancelled' ? 'danger' : 'default'}>
          {row.orderStatus}
        </Badge>
      ),
    },
    {
      header: 'Date',
      cell: (row) => (
        <span className="font-mono text-[10px] text-gray-400">
          {new Date(row.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
        </span>
      ),
    },
    {
      header: 'Actions',
      cell: (row) => (
        <Link
          to={`/admin/orders/${row._id}`}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#202432] text-form-copper hover:bg-form-copper hover:text-white font-mono text-[11px] font-bold transition-colors"
        >
          <Eye className="w-3 h-3" /> Details
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-form-copper font-bold">
            Fulfillment
          </span>
          <h1 className="font-display font-extrabold text-2xl uppercase tracking-wider text-white">
            ORDERS ({pagination?.total || orders.length})
          </h1>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-[#171922] border border-[#2d3243] rounded-lg text-xs font-mono text-white focus:outline-none focus:border-form-copper"
        >
          <option value="">All Statuses</option>
          <option value="placed">Placed</option>
          <option value="packed">Packed</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <DataTable
        columns={columns}
        data={orders}
        isLoading={isLoading}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search order number or customer..."
        pagination={pagination}
        onPageChange={setPage}
      />
    </div>
  );
};
