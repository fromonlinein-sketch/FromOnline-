import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';
import { cn } from '@/utils/cn';

export const Pagination = ({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  buildPageUrl,
  className,
}) => {
  if (totalPages <= 1) return null;

  const prevPage = currentPage - 1;
  const nextPage = currentPage + 1;

  return (
    <nav aria-label="Pagination" className={cn('flex items-center justify-center gap-2 pt-8', className)}>
      {buildPageUrl && currentPage > 1 ? (
        <Link
          to={buildPageUrl(prevPage)}
          className="inline-flex items-center px-3 py-1.5 text-xs font-mono uppercase tracking-wider border border-form-border bg-white hover:border-form-black transition-colors"
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Prev
        </Link>
      ) : (
        <Button
          variant="secondary"
          size="sm"
          disabled={currentPage <= 1}
          onClick={() => onPageChange && onPageChange(prevPage)}
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Prev
        </Button>
      )}

      <div className="flex items-center gap-1 px-2 font-mono text-xs font-semibold">
        <span>{currentPage}</span>
        <span className="text-form-muted">/</span>
        <span className="text-form-muted">{totalPages}</span>
      </div>

      {buildPageUrl && currentPage < totalPages ? (
        <Link
          to={buildPageUrl(nextPage)}
          className="inline-flex items-center px-3 py-1.5 text-xs font-mono uppercase tracking-wider border border-form-border bg-white hover:border-form-black transition-colors"
        >
          Next
          <ChevronRight className="w-4 h-4 ml-1" />
        </Link>
      ) : (
        <Button
          variant="secondary"
          size="sm"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange && onPageChange(nextPage)}
        >
          Next
          <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      )}
    </nav>
  );
};
