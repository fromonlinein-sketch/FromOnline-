import React from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ShoppingBag, MapPin, Truck, LogOut, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { Section } from '@/components/layout/Section';
import { SEO } from '@/components/common/SEO';

export const AccountScreen = () => {
  const { user, isAdmin, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navLinks = [
    { label: 'My Orders', path: '/account/orders', icon: ShoppingBag },
    { label: 'Track Order', path: '/track-order', icon: Truck },
    { label: 'Saved Addresses', path: '/account/addresses', icon: MapPin },
  ];

  const displayName = (() => {
    const raw = user?.name?.trim();
    if (raw && !raw.includes('@')) return raw;
    const addrName = user?.addresses?.[0]?.name?.trim();
    if (addrName && !addrName.includes('@')) return addrName;
    if (user?.email) return user.email.split('@')[0];
    return 'Patron';
  })();

  return (
    <>
      <SEO title="My Account | FROM" noIndex />

      <div className="bg-form-bone border-b border-form-border/60 py-12 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-form-copper font-bold">
              Patron Portal
            </span>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-wider text-form-black">
              WELCOME, {displayName}
            </h1>
            <p className="text-xs text-form-muted font-mono">{user?.email}</p>
          </div>

          <div className="flex items-center gap-3">
            {isAdmin && (
              <Link to="/admin">
                <button className="flex items-center gap-1.5 px-3 py-2 bg-form-copper text-white text-xs font-mono font-bold hover:bg-form-saffron transition-colors">
                  <ShieldCheck className="w-4 h-4" /> Admin Portal
                </button>
              </Link>
            )}
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-2 border border-form-border bg-white text-form-black text-xs font-mono hover:text-rose-600 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </div>

      <Section>
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar */}
          <div className="lg:col-span-3 bg-white border border-form-border p-4 shadow-subtle space-y-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded font-display uppercase tracking-wider text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-form-black text-white'
                        : 'text-form-black/80 hover:bg-form-bone'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>

          {/* Account Sub-page View */}
          <div className="lg:col-span-9 bg-white border border-form-border p-6 sm:p-8 shadow-subtle min-h-[400px]">
            <Outlet />
          </div>
        </div>
      </Section>
    </>
  );
};
