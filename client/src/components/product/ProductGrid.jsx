import React from 'react';
import { ProductCard } from './ProductCard';
import { Skeleton } from '../ui/Skeleton';
import { EmptyState } from '../ui/EmptyState';

export const ProductGrid = ({ products = [], isLoading = false, columns = 4, className }) => {
  const colClasses = {
    2: 'grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
  };

  if (isLoading) {
    return (
      <div className={`grid ${colClasses[columns]} gap-4 sm:gap-6 ${className || ''}`}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex flex-col border border-form-border/40 p-3 space-y-3">
            <Skeleton className="aspect-[3/4] w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        ))}
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <EmptyState
        title="No Products Found"
        description="Try adjusting your filters or search keywords to discover other FORM pieces."
      />
    );
  }

  const expandedItems = products.flatMap((prod) => {
    const colors = prod?.colors || [];
    if (colors.length > 1) {
      return colors.map((_, colorIndex) => ({
        key: `${prod._id}-color-${colorIndex}`,
        product: prod,
        initialColorIndex: colorIndex,
      }));
    }
    return [{ key: prod._id, product: prod, initialColorIndex: 0 }];
  });

  return (
    <div className={`grid ${colClasses[columns]} gap-4 sm:gap-6 ${className || ''}`}>
      {expandedItems.map((item) => (
        <ProductCard
          key={item.key}
          product={item.product}
          initialColorIndex={item.initialColorIndex}
        />
      ))}
    </div>
  );
};
