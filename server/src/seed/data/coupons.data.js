export const couponsData = [
  {
    code: 'FORM10',
    description: '10% discount on orders above ₹2,999',
    discountType: 'percentage',
    discountValue: 10,
    minOrderValue: 2999,
    maxDiscountAmount: 1000,
    isActive: true,
  },
  {
    code: 'VEDIC500',
    description: '₹500 flat discount on orders above ₹4,999',
    discountType: 'flat',
    discountValue: 500,
    minOrderValue: 4999,
    isActive: true,
  },
  {
    code: 'FIRSTDROP',
    description: '15% discount for new patrons on minimum cart of ₹1,999',
    discountType: 'percentage',
    discountValue: 15,
    minOrderValue: 1999,
    maxDiscountAmount: 750,
    isActive: true,
  },
];
