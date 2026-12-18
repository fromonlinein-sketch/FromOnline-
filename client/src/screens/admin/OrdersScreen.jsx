import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Eye, Truck, Loader2, Trash2 } from 'lucide-react';
import { ordersApi } from '@/api/orders.api';
import { DataTable } from '@/components/admin/DataTable';
import { formatPrice } from '@/utils/formatPrice';
import { Badge } from '@/components/ui/Badge';
import { useUIStore } from '@/store/ui.store';

export const OrdersScreen = () => {
  const { addToast } = useUIStore();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [shippingOrderId, setShippingOrderId] = useState(null);
  const [deletingOrderId, setDeletingOrderId] = useState(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-orders', page, search, statusFilter],
    queryFn: () => ordersApi.getAllAdmin({ page, search, status: statusFilter || undefined, limit: 15 }),
  });

  const orders = data?.data || [];
  const pagination = data?.pagination;

  const handleQuickShip = async (orderId) => {
    try {
      setShippingOrderId(orderId);
      const res = await ordersApi.shipOrderAdmin(orderId);
      addToast({ type: 'success', message: res?.message || 'Shipment scheduled via Shiprocket' });
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message || 'Shiprocket dispatch failed' });
    } finally {
      setShippingOrderId(null);
    }
  };

  const handleDeleteOrder = async (row) => {
    const ok = window.confirm(`Delete order #${row.orderNumber}? This cannot be undone.`);
    if (!ok) return;
    try {
      setDeletingOrderId(row._id);
      const res = await ordersApi.deleteOrderAdmin(row._id);
      addToast({ type: 'success', message: res?.message || `Order #${row.orderNumber} deleted` });
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message || 'Failed to delete order' });
    } finally {
      setDeletingOrderId(null);
    }
  };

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
      header: 'Shipping',
      cell: (row) => (
        <div className="font-mono text-[10px] space-y-0.5">
          <p className="uppercase text-gray-300 font-bold">
            {String(row.shippingStatus || 'pending_shipment').replace(/_/g, ' ')}
          </p>
          {row.courierName && <p className="text-gray-400">{row.courierName}</p>}
          {row.awbCode && <p className="text-form-copper font-bold">AWB: {row.awbCode}</p>}
        </div>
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
      cell: (row) => {
        const canShip =
          !row.awbCode &&
          !['cancelled', 'returned', 'delivered'].includes(row.orderStatus) &&
          !(row.paymentMethod === 'RAZORPAY' && row.paymentStatus !== 'PAID');
        return (
          <div className="flex items-center gap-1.5">
            {canShip && (
              <button
                type="button"
                onClick={() => handleQuickShip(row._id)}
                disabled={shippingOrderId === row._id}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-form-copper hover:bg-form-saffron text-white font-mono text-[11px] font-bold transition-colors disabled:opacity-50"
              >
                {shippingOrderId === row._id ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Truck className="w-3 h-3" />
                )}
                Ship
              </button>
            )}
            <Link
              to={`/admin/orders/${row._id}`}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#202432] text-form-copper hover:bg-form-copper hover:text-white font-mono text-[11px] font-bold transition-colors"
            >
              <Eye className="w-3 h-3" /> Details
            </Link>
            <button
              type="button"
              onClick={() => handleDeleteOrder(row)}
              disabled={deletingOrderId === row._id}
              title={`Delete #${row.orderNumber}`}
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-rose-500/15 text-rose-400 hover:bg-rose-600 hover:text-white font-mono text-[11px] font-bold transition-colors disabled:opacity-50"
            >
              {deletingOrderId === row._id ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Trash2 className="w-3 h-3" />
              )}
              Delete
            </button>
          </div>
        );
      },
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
