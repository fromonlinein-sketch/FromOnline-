import React from 'react';
import { ReviewCard } from './ReviewCard';

export const ReviewsSection = ({ reviews = [] }) => {
  if (!reviews || reviews.length === 0) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {reviews.slice(0, 6).map((rev) => (
        <ReviewCard key={rev._id} review={rev} />
      ))}
    </div>
  );
};
