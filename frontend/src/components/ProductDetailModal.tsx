import React, { useState, useEffect } from 'react';
import {
  X,
  Star,
  MapPin,
  ShoppingBag,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { Product, Review } from '../types';
import { useCart } from '../context/CartContext';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddReview: (productId: string, review: Review) => void;
}

const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddReview,
}) => {
  const { addToCart } = useCart();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [reviewerName, setReviewerName] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');

  // Reset gallery to the cover photo whenever a different craft is opened
  useEffect(() => {
    setActiveImageIndex(0);
  }, [product?._id]);

  if (!product) return null;

  const images =
    product.images?.length > 0
      ? product.images
      : ['https://placehold.co/600x600?text=No+Image'];

  const hasMultipleImages = images.length > 1;
  const safeIndex = activeImageIndex < images.length ? activeImageIndex : 0;

  const handlePrevImage = () => {
    setActiveImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim() || !comment.trim()) return;

    const newReview: Review = {
      _id: Date.now().toString(),
      user: 'guest',
      name: reviewerName.trim(),
      rating,
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
    };

    onAddReview(product._id, newReview);
    setReviewerName('');
    setRating(5);
    setComment('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-charcoal/50 backdrop-blur-xs"
      />

      {/* Modal Container */}
      <div className="relative z-10 bg-cream rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-sand">
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="sticky top-4 float-right mr-4 mt-4 p-2 rounded-full bg-white/90 hover:bg-sand transition-colors z-20"
        >
          <X className="w-5 h-5 text-charcoal" />
        </button>

        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left: Product Image Gallery & Artisan Card */}
          <div className="space-y-4">
            <div className="space-y-3">
              {/* Main Active Image */}
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-sand/30 border border-sand group">
                <img
                  src={images[safeIndex]}
                  alt={`${product.title} — photo ${safeIndex + 1}`}
                  className="w-full h-full object-cover transition-all duration-300"
                />

                {hasMultipleImages && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevImage}
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/85 hover:bg-white text-charcoal shadow-sm opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={handleNextImage}
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/85 hover:bg-white text-charcoal shadow-sm opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>

                    <span className="absolute bottom-3 right-3 bg-charcoal/70 text-white text-xs font-medium px-2.5 py-1 rounded-full backdrop-blur-xs">
                      {safeIndex + 1} / {images.length}
                    </span>
                  </>
                )}
              </div>

              {/* Clickable Thumbnail Strip */}
              {hasMultipleImages && (
                <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      aria-label={`View photo ${idx + 1}`}
                      className={`relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                        idx === safeIndex
                          ? 'border-terracotta ring-2 ring-terracotta/20'
                          : 'border-sand opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${product.title} thumbnail ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl p-4 border border-sand">
              <div className="flex items-center gap-2 text-xs font-semibold text-terracotta uppercase tracking-wider mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                Meet the Artisan
              </div>
              <p className="font-serif font-bold text-charcoal">
                {product.artisan.name} — {product.artisan.location}
              </p>
              {product.artisan.story && (
                <p className="text-xs text-charcoal/70 mt-1 leading-relaxed">
                  {product.artisan.story}
                </p>
              )}
            </div>
          </div>

          {/* Right: Details & Add to Cart */}
          <div className="flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-charcoal/70 bg-white px-3 py-1 rounded-full border border-sand">
                <MapPin className="w-3.5 h-3.5 text-terracotta" />
                {product.origin}
              </div>

              <h2 className="font-serif text-3xl font-bold text-charcoal">
                {product.title}
              </h2>

              <div className="flex items-center gap-2">
                <div className="flex items-center">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= Math.round(product.rating)
                          ? 'fill-warm-yellow text-warm-yellow'
                          : 'text-charcoal/20'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-medium text-charcoal/70">
                  {product.rating.toFixed(1)} ({product.numReviews} reviews)
                </span>
              </div>

              <p className="text-2xl font-bold text-terracotta pt-1">
                ₹{product.price}
              </p>

              <p className="text-sm text-charcoal/80 leading-relaxed pt-2">
                {product.description}
              </p>

              <div className="bg-white/70 border border-sand rounded-xl p-3 text-xs text-charcoal/70">
                <strong>The Beauty of Handmade:</strong> Each piece is crafted by
                hand, so slight variations in color, grain, or weave make yours
                one of a kind.
              </div>
            </div>

            <button
              onClick={() => {
                addToCart(product);
                onClose();
              }}
              className="w-full inline-flex items-center justify-center gap-2 bg-terracotta hover:bg-terracotta-dark text-white font-semibold py-3.5 rounded-full transition-colors shadow-sm"
            >
              <ShoppingBag className="w-4 h-4" />
              Add to Basket — ₹{product.price}
            </button>
          </div>
        </div>

        {/* Bottom: Customer Reviews & Write a Review */}
        <div className="px-6 sm:px-8 pb-8 pt-6 border-t border-sand grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Existing Reviews */}
          <div>
            <h3 className="font-serif text-xl font-bold text-charcoal mb-4">
              Customer Reviews ({product.reviews.length})
            </h3>
            {product.reviews.length === 0 ? (
              <p className="text-sm text-charcoal/60 bg-white p-4 rounded-2xl border border-sand">
                No reviews yet. Be the first to share your thoughts!
              </p>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {product.reviews.map((rev, idx) => (
                  <div
                    key={rev._id || idx}
                    className="bg-white p-4 rounded-2xl border border-sand space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-charcoal">
                        {rev.name}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= rev.rating
                                ? 'fill-warm-yellow text-warm-yellow'
                                : 'text-charcoal/20'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-charcoal/75 leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Write a Review Form */}
          <form
            onSubmit={handleReviewSubmit}
            className="bg-white p-5 rounded-2xl border border-sand space-y-3"
          >
            <h3 className="font-serif text-lg font-bold text-charcoal">
              Write a Review
            </h3>

            {/* Interactive Star Picker */}
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-0.5"
                >
                  <Star
                    className={`w-6 h-6 transition-colors ${
                      star <= (hoverRating || rating)
                        ? 'fill-warm-yellow text-warm-yellow'
                        : 'text-charcoal/25'
                    }`}
                  />
                </button>
              ))}
            </div>

            <input
              type="text"
              required
              placeholder="Your Name"
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-sand bg-cream/50 focus:outline-none focus:border-terracotta"
            />

            <textarea
              required
              rows={3}
              placeholder="How did you like the craftsmanship and packaging?"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-sand bg-cream/50 focus:outline-none focus:border-terracotta resize-none"
            />

            <button
              type="submit"
              className="w-full bg-charcoal hover:bg-terracotta text-white text-sm font-semibold py-2.5 rounded-full transition-colors"
            >
              Submit Review
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailModal;