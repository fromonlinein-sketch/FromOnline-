import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Layers,
  FolderTree,
  Image as ImageIcon,
  Settings,
  FileText,
  HelpCircle,
  Star,
  ShoppingBag,
  Users,
  Tag,
  Mail,
  ExternalLink,
  X,
} from 'lucide-react';
import { cn } from '@/utils/cn';

const navItems = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Products', path: '/admin/products', icon: Package },
  { label: 'Categories', path: '/admin/categories', icon: FolderTree },
  { label: 'Collections', path: '/admin/collections', icon: Layers },
  { label: 'Banners', path: '/admin/banners', icon: ImageIcon },
  { label: 'Orders', path: '/admin/orders', icon: ShoppingBag },
  { label: 'Customers', path: '/admin/customers', icon: Users },
  { label: 'Coupons', path: '/admin/coupons', icon: Tag },
  { label: 'Reviews', path: '/admin/reviews', icon: Star },
  { label: 'Enquiries', path: '/admin/enquiries', icon: Mail },
  { label: 'Pages & Policies', path: '/admin/pages', icon: FileText },
  { label: 'FAQs', path: '/admin/faqs', icon: HelpCircle },
  { label: 'Site Settings', path: '/admin/site-settings', icon: Settings },
];

export const AdminSidebar = ({ isOpen, onClose }) => {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-[#13151b] border-r border-[#222530] flex flex-col transition-transform duration-300 lg:static lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Brand header */}
        <div className="h-16 px-6 border-b border-[#222530] flex items-center justify-between">
          <Link to="/admin" className="flex items-center gap-2">
            <span className="font-display font-extrabold text-lg tracking-ultra uppercase text-white">
              FROM
            </span>
            <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-form-copper text-white font-bold">
              Admin
            </span>
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden p-1 text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-mono font-medium transition-colors',
                    isActive
                      ? 'bg-form-copper text-white font-bold'
                      : 'text-gray-400 hover:bg-[#1c1f28] hover:text-gray-200'
                  )
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Footer Link to live store */}
        <div className="p-4 border-t border-[#222530]">
          <Link
            to="/"
            target="_blank"
            className="flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-mono text-gray-400 hover:text-white hover:bg-[#1c1f28] transition-colors"
          >
            <span>View Live Store</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </aside>
    </>
  );
};
