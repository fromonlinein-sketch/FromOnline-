import { useUIStore } from '@/store/ui.store';

/**
 * Format number into the active currency (defaults to Indian Rupee ₹X,XXX)
 */
export const formatPrice = (amount, currencyOverride) => {
  const active = currencyOverride || useUIStore.getState().currency || {
    code: 'INR',
    symbol: '₹',
    rate: 1,
  };

  if (amount === undefined || amount === null || isNaN(amount)) {
    return `${active.symbol}0`;
  }

  const converted = Number(amount) * (active.rate || 1);

  if (active.code === 'INR') {
    const rounded = Math.round(converted);
    return `${active.symbol}${rounded.toLocaleString('en-IN')}`;
  }

  if (active.code === 'JPY' || active.code === 'KRW') {
    const rounded = Math.round(converted);
    return `${active.symbol}${rounded.toLocaleString('en-US')}`;
  }

  return `${active.symbol}${converted.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};
