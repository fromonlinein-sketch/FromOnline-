import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, Trash2, MapPin } from 'lucide-react';
import { authApi } from '@/api/auth.api';
import { useUIStore } from '@/store/ui.store';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Loader } from '@/components/ui/Loader';

export const AddressesScreen = () => {
  const { addToast } = useUIStore();
  const [showAdd, setShowAdd] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newAddress, setNewAddress] = useState({
    name: '',
    phone: '',
    street: '',
    apartment: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
  });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['addresses'],
    queryFn: () => authApi.getAddresses(),
  });

  const addresses = data?.data || [];

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await authApi.addAddress(newAddress);
      addToast({ type: 'success', message: 'Address added' });
      setShowAdd(false);
      setNewAddress({
        name: '',
        phone: '',
        street: '',
        apartment: '',
        city: '',
        state: '',
        pincode: '',
        country: 'India',
      });
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await authApi.deleteAddress(id);
      addToast({ type: 'success', message: 'Address removed' });
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    }
  };

  const handleSetPrimary = async (id) => {
    try {
      await authApi.updateAddress(id, { isDefault: true });
      addToast({ type: 'success', message: 'Primary delivery address updated' });
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    }
  };

  if (isLoading) return <Loader text="Loading addresses..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-form-border/60 pb-3">
        <h2 className="font-display uppercase tracking-wider text-sm font-bold text-form-black">
          Saved Delivery Addresses ({addresses.length})
        </h2>
        <Button variant="primary" size="sm" onClick={() => setShowAdd(!showAdd)}>
          <Plus className="w-3.5 h-3.5 mr-1" /> {showAdd ? 'Cancel' : 'Add New'}
        </Button>
      </div>

      {showAdd && (
        <form onSubmit={handleAddAddress} className="p-5 bg-form-bone border border-form-border space-y-4">
          <h4 className="font-display uppercase tracking-wider text-xs font-bold text-form-black">
            New Address Details
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Recipient Name *"
              value={newAddress.name}
              onChange={(e) => setNewAddress({ ...newAddress, name: e.target.value })}
              required
            />
            <Input
              label="Contact Phone *"
              value={newAddress.phone}
              onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
              required
            />
          </div>
          <Input
            label="Street Address *"
            value={newAddress.street}
            onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="City *"
              value={newAddress.city}
              onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
              required
            />
            <Input
              label="State *"
              value={newAddress.state}
              onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
              required
            />
            <Input
              label="Pincode *"
              value={newAddress.pincode}
              onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
              required
            />
          </div>
          <Button type="submit" variant="copper" size="sm" isLoading={isSubmitting}>
            Save Address
          </Button>
        </form>
      )}

      {addresses.length === 0 ? (
        <div className="text-center py-12 text-xs text-form-muted italic">
          No saved addresses. Add an address for frictionless 1-click checkout.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <div
              key={addr._id}
              className={`p-4 border space-y-2 relative font-mono text-xs ${
                addr.isDefault ? 'border-form-black bg-form-bone/40' : 'border-form-border'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-form-black">{addr.name}</span>
                  {addr.isDefault && (
                    <span className="px-1.5 py-0.5 bg-form-copper text-white text-[9px] uppercase font-bold">
                      Primary
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {!addr.isDefault && (
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(addr._id)}
                      className="text-[10px] uppercase text-form-copper hover:underline font-semibold"
                    >
                      Set Primary
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteAddress(addr._id)}
                    className="text-form-muted hover:text-rose-600 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-form-black/80">{addr.street}</p>
              {addr.apartment && <p className="text-form-muted">{addr.apartment}</p>}
              <p className="text-form-black/80">{addr.city}, {addr.state} - {addr.pincode}</p>
              <p className="text-form-muted">Phone: {addr.phone}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
