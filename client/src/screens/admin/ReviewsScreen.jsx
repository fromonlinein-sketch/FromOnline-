import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Trash2, CheckCircle, EyeOff } from 'lucide-react';
import { reviewsApi } from '@/api/reviews.api';
import { DataTable } from '@/components/admin/DataTable';
import { Rating } from '@/components/ui/Rating';
import { useUIStore } from '@/store/ui.store';

export const ReviewsScreen = () => {
  const { addToast } = useUIStore();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-reviews'],
    queryFn: reviewsApi.getAllAdmin,
  });

  const reviews = data?.data || [];

  const handleToggle = async (id, isApproved) => {
    try {
      await reviewsApi.toggleStatus(id, { isApproved: !isApproved });
      addToast({ type: 'success', message: 'Review status updated' });
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete review?')) return;
    try {
      await reviewsApi.delete(id);
      addToast({ type: 'success', message: 'Review deleted' });
      refetch();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    }
  };

  const columns = [
    {
      header: 'Author',
      cell: (row) => (
        <div>
          <p className="font-bold text-white">{row.name}</p>
          <p className="font-mono text-[10px] text-gray-400">{row.email || 'Patron'}</p>
        </div>
      ),
    },
    {
      header: 'Rating',
      cell: (row) => <Rating value={row.rating} size="sm" />,
    },
    {
      header: 'Product',
      cell: (row) => (
        <span className="font-mono text-[11px] text-gray-300">
          {row.product?.name || 'General Brand'}
        </span>
      ),
    },
    {
      header: 'Comment',
      cell: (row) => <p className="text-gray-300 text-xs line-clamp-2 max-w-sm">{row.comment}</p>,
    },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleToggle(row._id, row.isApproved)}
            className={`p-1 ${row.isApproved ? 'text-emerald-400' : 'text-gray-500 hover:text-white'}`}
            title={row.isApproved ? 'Approved (Click to hide)' : 'Hidden (Click to approve)'}
          >
            {row.isApproved ? <CheckCircle className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>
          <button
            onClick={() => handleDelete(row._id)}
            className="p-1 text-gray-400 hover:text-rose-400"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono text-xs uppercase tracking-widest text-form-copper font-bold">
          Social Proof
        </span>
        <h1 className="font-display font-extrabold text-2xl uppercase tracking-wider text-white">
          REVIEWS & TESTIMONIALS ({reviews.length})
        </h1>
      </div>

      <DataTable columns={columns} data={reviews} isLoading={isLoading} />
    </div>
  );
};
