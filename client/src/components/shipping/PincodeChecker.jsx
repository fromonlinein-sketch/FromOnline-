import React, { useState, useEffect } from 'react';
import { MapPin, Truck, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { shippingApi } from '@/api/shipping.api';
import { formatPrice } from '@/utils/formatPrice';

export const PincodeChecker = ({
  initialPincode = '',
  cod = false,
  weight = 0.5,
  compact = false,
  onResult,
}) => {
  const [pincode, setPincode] = useState(initialPincode);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialPincode && initialPincode !== pincode) {
      setPincode(initialPincode);
    }
  }, [initialPincode]);

  const handleCheck = async (e) => {
    if (e) e.preventDefault();
    const clean = String(pincode || '').trim();
    if (!/^\d{6}$/.test(clean)) {
      setError('Enter a valid 6-digit pincode');
      setResult(null);
      return;
    }

    try {
      setLoading(true);
      setError('');
      const res = await shippingApi.checkPincode(clean, {
        weight,
        cod: cod ? 1 : 0,
      });
      const data = res?.data;
      setResult(data);
      if (onResult) onResult(data);
    } catch (err) {
      setResult(null);
      setError(err.message || 'Unable to check delivery availability');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`border border-form-border bg-white ${
        compact ? 'p-3 space-y-2' : 'p-4 space-y-2.5'
      }`}
    >
      <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider font-semibold text-form-black">
        <MapPin className="w-3.5 h-3.5 text-form-copper shrink-0" />
        <span>Check Delivery &amp; Pincode Serviceability</span>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={pincode}
          onChange={(e) => {
            const val = e.target.value.replace(/\D/g, '').slice(0, 6);
            setPincode(val);
            if (error) setError('');
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleCheck();
            }
          }}
          placeholder="Enter 6-digit pincode (e.g. 110020)"
          className="flex-1 min-w-0 px-3 py-2 bg-form-cream/50 border border-form-border text-xs font-mono text-form-black placeholder:text-form-muted focus:outline-none focus:border-form-black"
        />
        <button
          type="button"
          onClick={handleCheck}
          disabled={loading}
          className="px-4 py-2 bg-form-black hover:bg-form-copper text-white font-mono text-[11px] uppercase tracking-wider font-bold transition-colors disabled:opacity-50 shrink-0 inline-flex items-center gap-1.5"
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Checking</span>
            </>
          ) : (
            <span>Check</span>
          )}
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-1.5 text-[11px] font-mono text-rose-600">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div
          className={`p-2.5 border text-[11px] font-mono space-y-1 ${
            result.serviceable
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {result.serviceable ? (
            <>
              <div className="flex items-center gap-1.5 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>
                  Delivery available to {result.pincode}
                  {result.estimatedDays ? ` in ~${result.estimatedDays} days` : ''}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] text-emerald-800 pl-5">
                <span className="inline-flex items-center gap-1">
                  <Truck className="w-3 h-3" /> {result.courierName}
                </span>
                <span>
                  Courier Est: {result.estimatedCharge > 0 ? formatPrice(result.estimatedCharge) : 'Free'}
                </span>
                <span>{result.codAvailable ? 'COD Available' : 'Prepaid Only'}</span>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-1.5 font-semibold">
              <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
              <span>{result.message || 'Delivery not available at this pincode'}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
