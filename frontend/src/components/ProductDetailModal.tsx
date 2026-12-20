import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  X,
  Star,
  MapPin,
  ShoppingBag,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Heart,
  Share2,
  Check,
  ZoomIn,
  ZoomOut,
  MessageCircle,
  Pencil,
  Trash2,
} from 'lucide-react';
import type { Product, Review } from '../types';
import { useCart } from '../context/CartContext';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddReview: (productId: string, review: Review) => void;
  onEditReview?: (
    productId: string,
    reviewId: string,
    updated: { rating: number; comment: string }
  ) => Promise<boolean> | boolean | void;
  onDeleteReview?: (
    productId: string,
    reviewId: string
  ) => Promise<boolean> | boolean | void;
  currentUserId?: string;
  isAdmin?: boolean;
  storeName?: string;
  isWishlisted?: boolean;
  onToggleWishlist?: (productId: string) => void;
  allProducts?: Product[];
  onSelectProduct?: (product: Product) => void;
}

const PLACEHOLDER_IMAGE = 'https://placehold.co/600x600?text=No+Image';

const getReviewUserId = (reviewUser: Review['user']): string => {
  const raw: unknown = reviewUser;
  if (typeof raw === 'string') return raw;
  if (raw && typeof raw === 'object' && '_id' in raw) {
    return String((raw as { _id?: unknown })._id ?? '');
  }
  return '';
};

const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddReview,
  onEditReview,
  onDeleteReview,
  currentUserId,
  isAdmin = false,
  storeName = 'Rainbow by Rashmi',
  isWishlisted = false,
  onToggleWishlist,
  allProducts = [],
  onSelectProduct,
}) => {
  const { addToCart } = useCart();

  const modalRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const copyTimeoutRef = useRef<number | null>(null);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [shareCopied, setShareCopied] = useState(false);

  // New Review Form State
  const [reviewerName, setReviewerName] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');

  // Edit / Delete Review State
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editHoverRating, setEditHoverRating] = useState(0);
  const [editComment, setEditComment] = useState('');
  const [savingReviewId, setSavingReviewId] = useState<string | null>(null);
  const [deletingReviewId, setDeletingReviewId] = useState<string | null>(null);

  const images = useMemo(() => {
    if (!product?.images?.length) return [PLACEHOLDER_IMAGE];
    const cleaned = product.images.filter((url) => url?.trim());
    return cleaned.length > 0 ? cleaned : [PLACEHOLDER_IMAGE];
  }, [product?.images]);

  const hasMultipleImages = images.length > 1;
  const safeIndex = activeImageIndex < images.length ? activeImageIndex : 0;

  const relatedProducts = useMemo(() => {
    if (!product || allProducts.length === 0) return [];
    const others = allProducts.filter((p) => p._id !== product._id);
    const sameCategory = others.filter((p) => p.category === product.category);
    const otherCategories = others.filter((p) => p.category !== product.category);
    return [...sameCategory, ...otherCategories].slice(0, 4);
  }, [product, allProducts]);

  const handlePrevImage = useCallback(() => {
    if (images.length <= 1) return;
    setActiveImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  }, [images.length]);

  const handleNextImage = useCallback(() => {
    if (images.length <= 1) return;
    setActiveImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  }, [images.length]);

  const cancelEditingReview = useCallback(() => {
    setEditingReviewId(null);
    setEditRating(5);
    setEditHoverRating(0);
    setEditComment('');
  }, []);

  // Reset gallery, lightbox, share & review edit state when switching crafts
  useEffect(() => {
    setActiveImageIndex(0);
    setIsLightboxOpen(false);
    setIsZoomed(false);
    setShareCopied(false);
    cancelEditingReview();
    setSavingReviewId(null);
    setDeletingReviewId(null);
    modalRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product?._id, cancelEditingReview]);

  // Reset zoom when changing active image or closing lightbox
  useEffect(() => {
    setIsZoomed(false);
    setZoomOrigin({ x: 50, y: 50 });
  }, [activeImageIndex, isLightboxOpen]);

  // Clear copy toast timer on unmount
  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  // Lock background page scroll while modal is open
  const isOpen = Boolean(product);
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Keyboard shortcuts: ArrowLeft / ArrowRight / Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTypingField =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        if (isLightboxOpen) {
          setIsLightboxOpen(false);
        } else if (editingReviewId) {
          cancelEditingReview();
        } else {
          onClose();
        }
        return;
      }

      if (isTypingField || !hasMultipleImages) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevImage();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextImage();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isOpen,
    isLightboxOpen,
    editingReviewId,
    cancelEditingReview,
    hasMultipleImages,
    handlePrevImage,
    handleNextImage,
    onClose,
  ]);

  // Touch swipe handlers (ignores vertical scroll gestures & zoomed lightbox panning)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!hasMultipleImages || (isLightboxOpen && isZoomed)) return;
    const touch = e.touches[0];
    touchStartX.current = touch.clientX;
    touchStartY.current = touch.clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartX.current;
    const deltaY = touch.clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0) {
        handleNextImage();
      } else {
        handlePrevImage();
      }
    }
  };

  if (!product) return null;

  const isSampleProduct = product._id.startsWith('prod-');

  const getDeepLinkUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('product', product._id);
    url.hash = '';
    return url.toString();
  };

  const copyToClipboard = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fall through to legacy copy fallback
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied;
    } catch {
      return false;
    }
  };

  const handleShare = async () => {
    const shareUrl = getDeepLinkUrl();
    const shareText = `Check out "${product.title}" (₹${product.price}) at ${storeName}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: product.title,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') return;
      }
    }

    const copied = await copyToClipboard(shareUrl);
    if (copied) {
      setShareCopied(true);
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = window.setTimeout(() => {
        setShareCopied(false);
      }, 2200);
    }
  };

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `Check out "${product.title}" (₹${product.price}) at ${storeName}: ${getDeepLinkUrl()}`
  )}`;

  const updateZoomOrigin = (
    clientX: number,
    clientY: number,
    rect: DOMRect
  ) => {
    const x = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const handleLightboxImageClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    if (!isZoomed) {
      updateZoomOrigin(e.clientX, e.clientY, rect);
      setIsZoomed(true);
    } else {
      setIsZoomed(false);
    }
  };

  const handleLightboxMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!isZoomed) return;
    updateZoomOrigin(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim() || !comment.trim()) return;

    const newReview: Review = {
      _id: Date.now().toString(),
      user: currentUserId || 'guest',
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

  const startEditingReview = (rev: Review) => {
    if (!rev._id) return;
    setEditingReviewId(rev._id);
    setEditRating(rev.rating);
    setEditHoverRating(0);
    setEditComment(rev.comment);
  };

  const handleSaveEditedReview = async (e: React.FormEvent, reviewId: string) => {
    e.preventDefault();
    if (!onEditReview || !editComment.trim()) return;

    setSavingReviewId(reviewId);
    try {
      const result = await onEditReview(product._id, reviewId, {
        rating: editRating,
        comment: editComment.trim(),
      });
      if (result !== false) {
        cancelEditingReview();
      }
    } finally {
      setSavingReviewId(null);
    }
  };

  const handleDeleteReviewClick = async (reviewId: string) => {
    if (!onDeleteReview) return;
    if (!window.confirm('Delete this review?')) return;

    setDeletingReviewId(reviewId);
    try {
      await onDeleteReview(product._id, reviewId);
      if (editingReviewId === reviewId) {
        cancelEditingReview();
      }
    } finally {
      setDeletingReviewId(null);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <div
          onClick={onClose}
          className="fixed inset-0 bg-charcoal/50 backdrop-blur-xs"
        />

        {/* Modal Container */}
        <div
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-label={product.title}
          className="relative z-10 bg-cream rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-sand"
        >
          <button
            type="button"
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
                {/* Main Active Image (Swipeable + Click-to-Zoom) */}
                <div
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                  className="relative aspect-square rounded-2xl overflow-hidden bg-sand/30 border border-sand group touch-pan-y"
                >
                  <button
                    type="button"
                    onClick={() => setIsLightboxOpen(true)}
                    aria-label={`Open full-screen view of ${product.title}`}
                    className="w-full h-full block cursor-zoom-in"
                  >
                    <img
                      src={images[safeIndex]}
                      alt={`${product.title} — photo ${safeIndex + 1}`}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </button>

                  {/* Zoom Hint Badge */}
                  <span className="pointer-events-none absolute top-3 left-3 bg-charcoal/65 text-white text-[11px] font-medium px-2.5 py-1 rounded-full backdrop-blur-xs inline-flex items-center gap-1 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <ZoomIn className="w-3.5 h-3.5" />
                    Tap to zoom
                  </span>

                  {hasMultipleImages && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePrevImage();
                        }}
                        aria-label="Previous photo"
                        className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/85 hover:bg-white text-charcoal shadow-sm opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleNextImage();
                        }}
                        aria-label="Next photo"
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/85 hover:bg-white text-charcoal shadow-sm opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>

                      <span className="pointer-events-none absolute bottom-3 right-3 bg-charcoal/70 text-white text-xs font-medium px-2.5 py-1 rounded-full backdrop-blur-xs">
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

            {/* Right: Details, Share, Wishlist & Add to Cart */}
            <div className="flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                {/* Origin Pill + Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-2 pr-8 md:pr-10">
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-charcoal/70 bg-white px-3 py-1 rounded-full border border-sand">
                    <MapPin className="w-3.5 h-3.5 text-terracotta" />
                    {product.origin}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {onToggleWishlist && (
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(product._id)}
                        aria-label={
                          isWishlisted
                            ? 'Remove from favourites'
                            : 'Add to favourites'
                        }
                        title={
                          isWishlisted
                            ? 'Remove from favourites'
                            : 'Save to favourites'
                        }
                        className="p-2 rounded-full bg-white border border-sand hover:border-terracotta transition-colors"
                      >
                        <Heart
                          className={`w-4 h-4 transition-colors ${
                            isWishlisted
                              ? 'text-terracotta fill-terracotta'
                              : 'text-charcoal/75 hover:text-terracotta'
                          }`}
                        />
                      </button>
                    )}

                    <a
                      href={whatsappShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Share on WhatsApp"
                      title="Share on WhatsApp"
                      className="p-2 rounded-full bg-white border border-sand hover:border-[#25D366] text-charcoal/75 hover:text-[#25D366] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </a>

                    <button
                      type="button"
                      onClick={handleShare}
                      aria-label="Share link to this craft"
                      title="Share link"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-sand hover:border-terracotta text-xs font-medium text-charcoal/80 hover:text-terracotta transition-colors"
                    >
                      {shareCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-green-600" />
                          <span className="text-green-700">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="w-3.5 h-3.5" />
                          <span>Share</span>
                        </>
                      )}
                    </button>
                  </div>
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
                  <strong>The Beauty of Handmade:</strong> Each piece is crafted
                  by hand, so slight variations in color, grain, or weave make
                  yours one of a kind.
                </div>
              </div>

              <button
                type="button"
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
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {product.reviews.map((rev, idx) => {
                    const reviewId = rev._id;
                    const revUserId = getReviewUserId(rev.user);
                    const isOwner = Boolean(
                      (currentUserId && revUserId === currentUserId) ||
                        (isSampleProduct && revUserId === 'guest')
                    );
                    const canEdit = Boolean(reviewId && onEditReview && isOwner);
                    const canDelete = Boolean(
                      reviewId && onDeleteReview && (isOwner || isAdmin)
                    );
                    const isEditingThis = Boolean(
                      reviewId && editingReviewId === reviewId
                    );
                    const isSavingThis = Boolean(
                      reviewId && savingReviewId === reviewId
                    );
                    const isDeletingThis = Boolean(
                      reviewId && deletingReviewId === reviewId
                    );

                    return (
                      <div
                        key={reviewId || idx}
                        className="bg-white p-4 rounded-2xl border border-sand space-y-2"
                      >
                        {isEditingThis && reviewId ? (
                          <form
                            onSubmit={(e) => handleSaveEditedReview(e, reviewId)}
                            className="space-y-2.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-sm text-charcoal">
                                {rev.name}
                              </span>
                              <div className="flex items-center gap-0.5">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    type="button"
                                    key={star}
                                    onClick={() => setEditRating(star)}
                                    onMouseEnter={() => setEditHoverRating(star)}
                                    onMouseLeave={() => setEditHoverRating(0)}
                                    aria-label={`Set rating to ${star}`}
                                    className="p-0.5"
                                  >
                                    <Star
                                      className={`w-4 h-4 transition-colors ${
                                        star <= (editHoverRating || editRating)
                                          ? 'fill-warm-yellow text-warm-yellow'
                                          : 'text-charcoal/25'
                                      }`}
                                    />
                                  </button>
                                ))}
                              </div>
                            </div>

                            <textarea
                              required
                              rows={3}
                              value={editComment}
                              onChange={(e) => setEditComment(e.target.value)}
                              className="w-full px-3 py-2 text-xs rounded-xl border border-sand bg-cream/50 focus:outline-none focus:border-terracotta resize-none"
                            />

                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={cancelEditingReview}
                                disabled={isSavingThis}
                                className="px-3 py-1.5 text-xs font-medium rounded-full border border-sand text-charcoal/75 hover:bg-sand/40 transition-colors"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                disabled={isSavingThis || !editComment.trim()}
                                className="px-3.5 py-1.5 text-xs font-semibold rounded-full bg-terracotta hover:bg-terracotta-dark disabled:opacity-60 text-white transition-colors"
                              >
                                {isSavingThis ? 'Saving...' : 'Save'}
                              </button>
                            </div>
                          </form>
                        ) : (
                          <>
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-sm text-charcoal truncate">
                                {rev.name}
                              </span>

                              <div className="flex items-center gap-2 shrink-0">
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

                                {(canEdit || canDelete) && reviewId && (
                                  <div className="flex items-center gap-1 pl-1 border-l border-sand">
                                    {canEdit && (
                                      <button
                                        type="button"
                                        onClick={() => startEditingReview(rev)}
                                        disabled={isDeletingThis}
                                        aria-label="Edit review"
                                        title="Edit review"
                                        className="p-1 rounded-full text-charcoal/55 hover:text-terracotta hover:bg-cream transition-colors disabled:opacity-40"
                                      >
                                        <Pencil className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                    {canDelete && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleDeleteReviewClick(reviewId)
                                        }
                                        disabled={isDeletingThis}
                                        aria-label="Delete review"
                                        title={
                                          isOwner
                                            ? 'Delete review'
                                            : 'Delete review (Admin)'
                                        }
                                        className="p-1 rounded-full text-charcoal/55 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-40"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>

                            <p className="text-xs text-charcoal/75 leading-relaxed">
                              {rev.comment}
                            </p>
                          </>
                        )}
                      </div>
                    );
                  })}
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

          {/* Related Crafts Strip */}
          {onSelectProduct && relatedProducts.length > 0 && (
            <div className="px-6 sm:px-8 pb-8 pt-6 border-t border-sand">
              <h3 className="font-serif text-xl font-bold text-charcoal mb-4">
                You Might Also Like
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {relatedProducts.map((rel) => (
                  <button
                    key={rel._id}
                    type="button"
                    onClick={() => onSelectProduct(rel)}
                    className="group bg-white rounded-2xl border border-sand overflow-hidden text-left hover:border-terracotta/70 hover:shadow-sm transition-all flex flex-col"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-sand/30">
                      <img
                        src={rel.images?.[0] || PLACEHOLDER_IMAGE}
                        alt={rel.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-2.5 space-y-0.5">
                      <p className="text-[11px] text-charcoal/55 truncate">
                        {rel.category}
                      </p>
                      <p className="font-serif text-sm font-bold text-charcoal line-clamp-1 group-hover:text-terracotta transition-colors">
                        {rel.title}
                      </p>
                      <p className="text-xs font-semibold text-terracotta">
                        ₹{rel.price}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Full-Screen Zoom Lightbox */}
      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${product.title} full-screen photo`}
          onClick={() => setIsLightboxOpen(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="fixed inset-0 z-[60] bg-black/92 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-6 touch-pan-y"
        >
          {/* Top Bar */}
          <div className="w-full max-w-5xl flex items-center justify-between gap-3 mb-3 text-white">
            <span className="text-xs sm:text-sm font-medium bg-white/10 px-3 py-1 rounded-full">
              {safeIndex + 1} / {images.length}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsZoomed((prev) => !prev);
                }}
                aria-label={isZoomed ? 'Zoom out' : 'Zoom in'}
                className="inline-flex items-center gap-1.5 text-xs font-medium bg-white/15 hover:bg-white/25 px-3 py-2 rounded-full transition-colors"
              >
                {isZoomed ? (
                  <>
                    <ZoomOut className="w-4 h-4" />
                    <span className="hidden sm:inline">Reset</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="w-4 h-4" />
                    <span className="hidden sm:inline">Zoom</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsLightboxOpen(false);
                }}
                aria-label="Close full-screen photo"
                className="p-2 rounded-full bg-white/15 hover:bg-white/25 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Main Zoomable Image */}
          <div className="relative flex-1 w-full max-w-5xl flex items-center justify-center min-h-0">
            {hasMultipleImages && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrevImage();
                }}
                aria-label="Previous photo"
                className="absolute left-0 sm:left-2 top-1/2 -translate-y-1/2 z-10 p-2.5 rounded-full bg-white/15 hover:bg-white/30 text-white transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <button
              type="button"
              onClick={handleLightboxImageClick}
              onMouseMove={handleLightboxMouseMove}
              aria-label={isZoomed ? 'Click to zoom out' : 'Click to zoom in'}
              className={`relative max-w-full max-h-[75vh] overflow-hidden rounded-xl ${
                isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
              }`}
            >
              <img
                src={images[safeIndex]}
                alt={`${product.title} — zoomed view ${safeIndex + 1}`}
                style={{
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                }}
                className={`max-w-full max-h-[75vh] object-contain transition-transform duration-200 select-none ${
                  isZoomed ? 'scale-[1.75]' : 'scale-100'
                }`}
                draggable={false}
              />
            </button>

            {hasMultipleImages && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNextImage();
                }}
                aria-label="Next photo"
                className="absolute right-0 sm:right-2 top-1/2 -translate-y-1/2 z-10 p-2.5 rounded-full bg-white/15 hover:bg-white/30 text-white transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Thumbnail Strip in Lightbox */}
          {hasMultipleImages && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="mt-4 flex items-center gap-2 overflow-x-auto max-w-full pb-1"
            >
              {images.map((img, idx) => (
                <button
                  key={`${img}-lb-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  aria-label={`View photo ${idx + 1}`}
                  className={`w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                    idx === safeIndex
                      ? 'border-white scale-105'
                      : 'border-white/25 opacity-60 hover:opacity-100'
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
      )}
    </>
  );
};

export default ProductDetailModal;