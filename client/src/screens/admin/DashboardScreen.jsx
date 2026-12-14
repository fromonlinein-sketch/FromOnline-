import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { dashboardApi } from '@/api/dashboard.api';
import { StatCard } from '@/components/admin/StatCard';
import { formatPrice } from '@/utils/formatPrice';
import { Badge } from '@/components/ui/Badge';
import { Loader } from '@/components/ui/Loader';

export const DashboardScreen = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard-stats'],
    queryFn: () => dashboardApi.getStats(),
  });

  const stats = data?.data;

  if (isLoading) return <Loader text="Calculating metrics..." />;

  const metrics = stats?.metrics || {
    totalRevenue: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalProducts: 0,
  };

  const lowStock = stats?.lowStockProducts || [];
  const recentOrders = stats?.recentOrders || [];

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-form-copper font-bold">
            Analytics Overview
          </span>
          <h1 className="font-display font-extrabold text-2xl uppercase tracking-wider text-white">
            STORE DASHBOARD
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/admin/products/new">
            <button className="px-4 py-2 rounded-lg bg-form-copper hover:bg-form-saffron text-white font-mono text-xs font-bold uppercase transition-colors">
              + New Product
            </button>
          </Link>
        </div>
      </div>

      {/* 4 Primary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          title="Total Revenue"
          value={formatPrice(metrics.totalRevenue)}
          description="Verified paid customer volume"
          icon={DollarSign}
        />
        <StatCard
          title="Total Orders"
          value={metrics.totalOrders}
          description="Orders placed across India & Global"
          icon={ShoppingBag}
        />
        <StatCard
          title="Registered Patrons"
          value={metrics.totalCustomers}
          description="Active client community members"
          icon={Users}
        />
        <StatCard
          title="Catalogue Silhouettes"
          value={metrics.totalProducts}
          description="Published products & variants"
          icon={Package}
        />
      </div>

      {/* Low Stock Alerts & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Orders */}
        <div className="lg:col-span-7 bg-[#171922] border border-[#262a38] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#262a38] pb-3">
            <h3 className="font-display uppercase tracking-wider text-xs font-bold text-white">
              Recent Orders
            </h3>
            <Link to="/admin/orders" className="text-xs font-mono text-form-copper hover:underline">
              View All ({metrics.totalOrders}) →
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="text-xs font-mono text-gray-500 py-6 text-center">No orders placed yet.</p>
          ) : (
            <div className="divide-y divide-[#202430]">
              {recentOrders.map((ord) => (
                <div key={ord._id} className="py-3 flex items-center justify-between gap-4 font-mono text-xs">
                  <div>
                    <span className="font-bold text-form-copper">#{ord.orderNumber}</span>
                    <p className="text-[11px] text-gray-400">{ord.customerName} • {ord.items?.length} items</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-white">{formatPrice(ord.total)}</p>
                    <Badge variant={ord.orderStatus === 'delivered' ? 'success' : 'default'}>
                      {ord.orderStatus}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock Alerts */}
        <div className="lg:col-span-5 bg-[#171922] border border-[#262a38] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#262a38] pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <h3 className="font-display uppercase tracking-wider text-xs font-bold text-white">
                Low Stock Threshold Alerts
              </h3>
            </div>
          </div>

          {lowStock.length === 0 ? (
            <p className="text-xs font-mono text-gray-500 py-6 text-center">
              All inventory levels healthy.
            </p>
          ) : (
            <div className="divide-y divide-[#202430]">
              {lowStock.map((prod) => (
                <div key={prod._id} className="py-2.5 flex items-center justify-between font-mono text-xs">
                  <div>
                    <p className="font-bold text-white truncate max-w-[200px]">{prod.name}</p>
                    <p className="text-[10px] text-gray-400">{prod.sku}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 font-bold text-[11px]">
                    {prod.totalStock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
