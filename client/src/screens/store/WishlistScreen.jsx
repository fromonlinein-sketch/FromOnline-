import React from 'react';
import { Navigate } from 'react-router-dom';

// Wishlist has been removed as per specification.
// This route safely redirects any legacy or direct bookmarks to home.
export const WishlistScreen = () => {
  return <Navigate to="/" replace />;
};
