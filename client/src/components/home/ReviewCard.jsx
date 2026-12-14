import React from 'react';
import { Rating } from '../ui/Rating';
import { CheckCircle } from 'lucide-react';

export const ReviewCard = ({ review }) => {
  const initial = review.name ? review.name.charAt(0).toUpperCase() : 'U';

  return (
    <div className="flex flex-col justify-between p-6 bg-white border border-form-border/60 hover:shadow-subtle transition-all duration-300 h-full">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Rating value={review.rating || 5} size="sm" />
          {review.verifiedPurchase && (
            <span className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded">
              <CheckCircle className="w-3 h-3" /> Verified Patron
            </span>
          )}
        </div>
        {review.title && (
          <h4 className="font-display uppercase tracking-wider text-xs font-bold text-form-black">
            "{review.title}"
          </h4>
        )}
        <p className="text-xs text-form-black/75 leading-relaxed font-sans italic">
          "{review.comment}"
        </p>
      </div>

      <div className="flex items-center gap-3 pt-4 mt-4 border-t border-form-border/40">
        <div className="w-8 h-8 rounded-full bg-form-black text-form-bone flex items-center justify-center font-mono text-xs font-bold shrink-0">
          {initial}
        </div>
        <div className="min-w-0">
          <p className="font-display uppercase tracking-wider text-xs font-bold text-form-black truncate">
            {review.name}
          </p>
          {review.product?.name && (
            <p className="font-mono text-[9px] text-form-muted truncate">
              {review.product.name}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
