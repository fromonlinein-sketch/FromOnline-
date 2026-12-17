import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { ShoppingBag, Truck, RotateCcw, ShieldCheck, CheckCircle, Percent, Share2 } from 'lucide-react';

import { productsApi } from '@/api/products.api';
import { reviewsApi } from '@/api/reviews.api';
import { useCartStore } from '@/store/cart.store';
import { useUIStore } from '@/store/ui.store';

import { ProductGallery } from '@/components/product/ProductGallery';
import { ColorSwatches } from '@/components/product/ColorSwatches';
import { SizeSelector } from '@/components/product/SizeSelector';
import { PriceTag } from '@/components/product/PriceTag';
import { StickyAddToCart } from '@/components/product/StickyAddToCart';
import { ProductGrid } from '@/components/product/ProductGrid';
import { PincodeChecker } from '@/components/shipping/PincodeChecker';
import { Accordion } from '@/components/ui/Accordion';
import { Rating } from '@/components/ui/Rating';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Section } from '@/components/layout/Section';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { Loader } from '@/components/ui/Loader';
import { ErrorState } from '@/components/ui/ErrorState';
import { SEO } from '@/components/common/SEO';
import { trackViewItem, trackAddToCart } from '@/utils/analytics';

export const ProductScreen = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('M');
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);

  // Review submission state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReview, setNewReview] = useState({ name: '', email: '', rating: 5, comment: '' });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const { addItem, closeCartDrawer } = useCartStore();
  const { addToast } = useUIStore();

  // 1. Fetch Product by Slug
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => productsApi.getProductBySlug(slug),
    retry: 1,
  });

  const product = data?.data?.product;

  const relatedProducts = data?.data?.related || [];

  // 2. Fetch Reviews for this product
  const { data: reviewsData, refetch: refetchReviews } = useQuery({
    queryKey: ['reviews', product?._id],
    queryFn: () => reviewsApi.getReviews({ product: product?._id }),
    enabled: !!product?._id,
  });
  const reviews = reviewsData?.data || [];
  const colorParam = searchParams.get('color');

  useEffect(() => {
    if (!product?.colors?.length) return;
    if (colorParam) {
      const matchedIdx = product.colors.findIndex(
        (c) => c.name?.toLowerCase() === colorParam.toLowerCase()
      );
      if (matchedIdx !== -1) {
        setSelectedColorIndex(matchedIdx);
        return;
      }
    }
    setSelectedColorIndex(0);
  }, [product?._id, colorParam]);

  useEffect(() => {
    if (data?.redirectToSlug && data.redirectToSlug !== slug) {
      navigate(`/product/${data.redirectToSlug}`, { replace: true });
    }
  }, [data?.redirectToSlug, slug, navigate]);

  useEffect(() => {
    if (product?._id) {
      trackViewItem(product);
    }
  }, [product?._id]);

  if (isLoading || error) {
    return (
      <div className="py-32">
        <Loader text="Loading piece..." />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="py-24">
        <ErrorState title="Piece Not Found" message="This product could not be found." />
      </div>
    );
  }

  const colors = product.colors || [];
  const currentColor = colors[selectedColorIndex] || colors[0];
  const images = currentColor?.images?.length ? currentColor.images : product.colors?.[0]?.images || [];

  // Variant & Stock calculation
  const variantStockMap = {};
  (product.variants || []).forEach((v) => {
    if (v.color.toLowerCase() === currentColor?.name?.toLowerCase()) {
      variantStockMap[v.size] = v.stock;
    }
  });

  const currentVariant = product.variants?.find(
    (v) => v.color.toLowerCase() === currentColor?.name?.toLowerCase() && v.size === selectedSize
  );

  const availableStock = currentVariant?.stock ?? 0;
  const isOutOfStock = availableStock <= 0;

  const handleAddToCart = async () => {
    if (!currentVariant) return;
    setIsAdding(true);

    const res = await addItem({
      productId: product._id,
      variantSku: currentVariant.variantSku,
      color: currentColor.name,
      size: selectedSize,
      quantity,
    });

    setIsAdding(false);
    if (res.success) {
      trackAddToCart(product, quantity, selectedSize, currentColor?.name);
      addToast({
        type: 'success',
        title: 'Bag Updated',
        message: `Added ${product.name} (${selectedSize}) to your bag.`,
      });
    } else {
      addToast({ type: 'error', message: res.error });
    }
  };

  const handleBuyNow = async () => {
    if (!currentVariant) return;
    setIsAdding(true);
    const res = await addItem({
      productId: product._id,
      variantSku: currentVariant.variantSku,
      color: currentColor.name,
      size: selectedSize,
      quantity,
      openDrawer: false,
    });
    setIsAdding(false);

    if (res.success) {
      trackAddToCart(product, quantity, selectedSize, currentColor?.name);
      closeCartDrawer();
      navigate('/checkout');
    } else {
      addToast({ type: 'error', message: res.error });
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!newReview.name || !newReview.comment) {
      addToast({ type: 'error', message: 'Name and comment are required' });
      return;
    }

    try {
      setIsSubmittingReview(true);
      await reviewsApi.submitReview({
        ...newReview,
        product: product._id,
      });
      addToast({ type: 'success', message: 'Thank you for your feedback!' });
      setShowReviewForm(false);
      setNewReview({ name: '', email: '', rating: 5, comment: '' });
      refetchReviews();
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const accordionItems = (product.details || [
    { title: 'Fabric & Construction', content: '100% Combed Indian Cotton. 280-450 GSM Heavyweight construction.' },
    { title: 'Shipping & Delivery', content: 'Dispatched within 24-48 hours. Delivered in 3-5 business days across India.' },
    { title: 'Exchange & Returns', content: '7-day doorstep replacement and exchange policy for unworn items.' },
  ]).map((d) => ({
    title: d.title,
    content: d.content,
  }));

  const siteUrl = (import.meta.env.VITE_SITE_URL || 'https://form-ecommerce.vercel.app').replace(/\/+$/, '');
  const prodPath = `/product/${product.slug}`;
  const prodTitle =
    product.seo?.metaTitle || `${product.name} | Buy Online | FROM`;
  const prodDesc =
    product.seo?.metaDescription ||
    product.description ||
    `Shop ${product.name} at FROM. Breathable pure combed cotton menswear with express delivery across India.`;
  const imageUrls = images.map((img) => img.url).filter(Boolean);
  const hasStock = (product.totalStock ?? 0) > 0;

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: prodDesc,
    image: imageUrls,
    sku: currentVariant?.variantSku || product.sku,
    brand: {
      '@type': 'Brand',
      name: 'FROM',
    },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: Number(product.price) || 0,
      availability: hasStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      url: `${siteUrl}${prodPath}`,
    },
  };

  if (reviews.length > 0) {
    const avgRating =
      reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / reviews.length;
    productSchema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(avgRating.toFixed(1)),
      reviewCount: reviews.length,
    };
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      ...(product.category?.slug
        ? [
            {
              '@type': 'ListItem',
              position: 2,
              name: product.category.name,
              item: `${siteUrl}/category/${product.category.slug}`,
            },
            { '@type': 'ListItem', position: 3, name: product.name, item: `${siteUrl}${prodPath}` },
          ]
        : [{ '@type': 'ListItem', position: 2, name: product.name, item: `${siteUrl}${prodPath}` }]),
    ],
  };

  return (
    <>
      <SEO
        title={prodTitle}
        description={prodDesc}
        canonicalPath={prodPath}
        canonicalUrl={product.seo?.canonicalUrl}
        ogImage={imageUrls[0]}
        ogType="product"
        jsonLd={[productSchema, breadcrumbSchema]}
      />

      {/* Main PDP Stage */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Left: Product Images Gallery */}
          <div className="lg:col-span-7">
            <ProductGallery images={images} productName={product.name} />
          </div>

          {/* Right: Product Buy Box & Accordions */}
          <div className="lg:col-span-5 space-y-6">
            {/* Header info */}
            <div className="space-y-2 border-b border-form-border/60 pb-6">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase tracking-wider text-form-copper font-semibold">
                  {product.category?.name} • SKU: {currentVariant?.variantSku || product.sku}
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href);
                    addToast({ type: 'info', message: 'Product link copied to clipboard' });
                  }}
                  className="p-2 rounded-full border border-form-border hover:border-form-black hover:text-form-copper transition-colors"
                  aria-label="Share Piece"
                  title="Share Piece"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>

              <h1 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-wider text-form-black">
                {product.name}
              </h1>

              <PriceTag price={product.price} compareAtPrice={product.compareAtPrice} size="lg" />

              <ul className="space-y-1 text-xs font-sans text-form-black/80 pt-1">
                <li>• 100% Pure Combed 240+ GSM Breathable Cotton</li>
                <li>• Free Express Shipping Across India + 5% Off Prepaid</li>
                <li>• Easy 7-Day Return &amp; Size Exchange</li>
              </ul>

              <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200/60 p-2.5 rounded font-mono flex items-center gap-2">
                <Percent className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>Prepaid discount: Get extra 5% off automatically at checkout!</span>
              </p>
            </div>

            {/* Color Options (only shown when product has more than 1 color) */}
            {colors.length > 1 && (
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-form-muted uppercase">Selected Color:</span>
                  <span className="font-bold uppercase text-form-black">{currentColor?.name}</span>
                </div>
                <div className="space-y-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-form-muted block">
                    Available Colors ({colors.length})
                  </span>
                  <div className="flex flex-wrap gap-2.5">
                    {colors.map((color, idx) => {
                      const isSelected = idx === selectedColorIndex;
                      const thumbUrl = color.images?.[0]?.url;
                      return (
                        <button
                          key={color.name || idx}
                          type="button"
                          onClick={() => {
                            setSelectedColorIndex(idx);
                            if (color.name) {
                              setSearchParams({ color: color.name }, { replace: true });
                            }
                          }}
                          className={`flex items-center gap-2.5 p-1.5 pr-3 border transition-all text-left ${
                            isSelected
                              ? 'border-form-black bg-form-bone/70 ring-1 ring-form-black'
                              : 'border-form-border bg-white hover:border-form-copper'
                          }`}
                        >
                          {thumbUrl ? (
                            <img
                              src={thumbUrl}
                              alt={color.name}
                              className="w-9 h-11 object-cover bg-form-bone shrink-0"
                            />
                          ) : (
                            <span
                              className="w-6 h-6 rounded-full border border-black/20 shrink-0 ml-1"
                              style={{ backgroundColor: color.hex || '#111111' }}
                            />
                          )}
                          <div className="flex flex-col">
                            <span className="font-mono text-[11px] font-bold uppercase text-form-black leading-tight">
                              {color.name}
                            </span>
                            <span className="font-mono text-[9px] uppercase tracking-wider text-form-muted">
                              {isSelected ? 'Viewing' : 'Switch'}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Size Selector */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-form-muted uppercase">Select Size:</span>
                <span className="text-form-muted">
                  {isOutOfStock ? (
                    <span className="text-rose-600 font-semibold">Sold Out</span>
                  ) : (
                    <span>{availableStock} pieces in stock</span>
                  )}
                </span>
              </div>
              <SizeSelector
                sizes={(product.sizes || ['S', 'M', 'L', 'XL']).filter((sz) => sz !== 'XXL')}
                selectedSize={selectedSize}
                onSelect={(sz) => setSelectedSize(sz)}
                variantStockMap={variantStockMap}
              />
            </div>

            {/* Add to Cart & Buy Now Buttons */}
            <div className="space-y-3 pt-2">
              <Button
                variant="primary"
                size="lg"
                disabled={isOutOfStock || isAdding}
                onClick={handleAddToCart}
                className="w-full flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                {isOutOfStock ? 'Sold Out' : isAdding ? 'Adding...' : 'Add to Bag'}
              </Button>

              <Button
                variant="copper"
                size="lg"
                disabled={isOutOfStock}
                onClick={handleBuyNow}
                className="w-full"
              >
                Instant Buy Now →
              </Button>
            </div>

            <PincodeChecker />

            {/* Flipkart-style Delivery Details Card */}
            <div className="p-4 bg-white border border-form-border/80 rounded-lg space-y-2.5 text-xs">
              <h4 className="font-sans font-bold text-form-black text-sm">Delivery details</h4>
              <div className="flex items-center gap-2.5 text-form-black/80 font-sans">
                <Truck className="w-4 h-4 text-form-copper shrink-0" />
                <span>
                  Express Delivery by{' '}
                  <strong>
                    {new Date(Date.now() + 4 * 86400000).toLocaleDateString('en-IN', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'short',
                    })}
                  </strong>
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-form-black/80 font-sans">
                <RotateCcw className="w-4 h-4 text-form-copper shrink-0" />
                <span>7-Day Easy Returns &amp; Size Exchange</span>
              </div>
              <div className="flex items-center gap-2.5 text-form-muted font-mono text-[11px] pt-1 border-t border-form-border/40">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Sold by FROM Official • 100% Authentic</span>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2 text-xs sm:text-sm text-form-black/80 font-sans leading-relaxed">
              <p>{product.description}</p>
            </div>

            {/* Specifications Accordions */}
            <Accordion items={accordionItems} />
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <Section bg="bone">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-form-border">
            <div>
              <h3 className="font-display font-extrabold uppercase tracking-wider text-xl text-form-black">
                Patron Impressions ({reviews.length})
              </h3>
              <p className="text-xs text-form-muted font-sans mt-0.5">
                Verified feedback from collectors who wear this piece.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowReviewForm(!showReviewForm)}
            >
              {showReviewForm ? 'Cancel' : 'Write a Review'}
            </Button>
          </div>

          {/* New Review Form */}
          {showReviewForm && (
            <form
              onSubmit={handleSubmitReview}
              className="bg-white p-6 border border-form-border space-y-4 shadow-subtle"
            >
              <h4 className="font-display uppercase tracking-wider text-xs font-bold text-form-black">
                Submit Your Review
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Your Name *"
                  value={newReview.name}
                  onChange={(e) => setNewReview({ ...newReview, name: e.target.value })}
                  className="px-3 py-2 bg-form-bone border border-form-border text-xs focus:outline-none focus:border-form-black"
                  required
                />
                <input
                  type="email"
                  placeholder="Your Email"
                  value={newReview.email}
                  onChange={(e) => setNewReview({ ...newReview, email: e.target.value })}
                  className="px-3 py-2 bg-form-bone border border-form-border text-xs focus:outline-none focus:border-form-black"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-form-muted">Rating:</span>
                <select
                  value={newReview.rating}
                  onChange={(e) => setNewReview({ ...newReview, rating: Number(e.target.value) })}
                  className="px-2 py-1 bg-form-bone border border-form-border text-xs font-mono"
                >
                  <option value={5}>5 Stars — Masterpiece</option>
                  <option value={4}>4 Stars — Great</option>
                  <option value={3}>3 Stars — Average</option>
                </select>
              </div>
              <textarea
                rows={3}
                placeholder="Share your thoughts on fit, heavyweight fabric, and drape..."
                value={newReview.comment}
                onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                className="w-full p-3 bg-form-bone border border-form-border text-xs focus:outline-none focus:border-form-black"
                required
              />
              <Button type="submit" variant="primary" size="sm" isLoading={isSubmittingReview}>
                Post Review
              </Button>
            </form>
          )}

          {/* Reviews List */}
          {reviews.length === 0 ? (
            <p className="text-xs text-form-muted italic text-center py-6">
              Be the first to review this piece.
            </p>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div key={rev._id} className="p-5 bg-white border border-form-border space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-display uppercase tracking-wider text-xs font-bold text-form-black">
                      {rev.name}
                    </span>
                    <Rating value={rev.rating} size="sm" />
                  </div>
                  <p className="text-xs text-form-black/75 leading-relaxed font-sans">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </Section>

      {/* Product FAQs for AI Search & Customer Clarity */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-form-border/60">
        <h2 className="font-display font-bold text-lg uppercase tracking-wider text-form-black mb-5">
          Common Questions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
          <div className="p-4 bg-white border border-form-border/60 space-y-1">
            <h3 className="font-display font-bold uppercase text-form-black">What fabric is {product.name} made from?</h3>
            <p className="text-form-muted leading-relaxed">
              Crafted from breathable 240–280 GSM pure combed cotton designed for comfortable all-day wear in Indian weather.
            </p>
          </div>
          <div className="p-4 bg-white border border-form-border/60 space-y-1">
            <h3 className="font-display font-bold uppercase text-form-black">How long does delivery take?</h3>
            <p className="text-form-muted leading-relaxed">
              Orders dispatch within 24–48 hours from New Delhi and typically arrive within 3–5 business days across India.
            </p>
          </div>
          <div className="p-4 bg-white border border-form-border/60 space-y-1">
            <h3 className="font-display font-bold uppercase text-form-black">Can I exchange or return if the size doesn&apos;t fit?</h3>
            <p className="text-form-muted leading-relaxed">
              Yes, we offer a 7-day hassle-free size exchange and return policy on unused garments with original tags intact.
            </p>
          </div>
          <div className="p-4 bg-white border border-form-border/60 space-y-1">
            <h3 className="font-display font-bold uppercase text-form-black">Do I get an extra discount on prepaid orders?</h3>
            <p className="text-form-muted leading-relaxed">
              Yes, paying online via UPI, card, or net banking automatically applies an extra 5% prepaid discount at checkout.
            </p>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <Section>
          <SectionHeader
            label="Curated Pairings"
            title="COMPLEMENTARY SILHOUETTES"
            subtitle="Pieces that share the same aesthetic DNA and heavyweight weave."
          />
          <ProductGrid products={relatedProducts} columns={4} />
        </Section>
      )}

      {/* Mobile Sticky Add to Cart */}
      <StickyAddToCart
        product={product}
        selectedSize={selectedSize}
        onAddToCart={handleAddToCart}
        isOutOfStock={isOutOfStock}
      />
    </>
  );
};
