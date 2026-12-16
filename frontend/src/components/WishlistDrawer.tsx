import React from 'react';
import { X, Heart, Trash2, ArrowRight } from 'lucide-react';
import type { Product } from '../types';

interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: Product[];
  onRemove: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
}

const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onRemove,
  onSelectProduct,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-charcoal/40 backdrop-blur-xs"
      />

      {/* Drawer Panel */}
      <div className="relative z-10 w-full max-w-md bg-cream h-full shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 bg-white border-b border-sand flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-terracotta fill-terracotta" />
            <h2 className="font-serif text-xl font-bold text-charcoal">
              Saved Favourites ({items.length})
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close wishlist"
            className="p-2 rounded-full hover:bg-sand/50 transition-colors"
          >
            <X className="w-5 h-5 text-charcoal" />
          </button>
        </div>

        {/* Wishlist Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16">
              <Heart className="w-12 h-12 text-sand mx-auto mb-3" />
              <p className="font-serif text-lg font-bold text-charcoal">
                No favourites yet
              </p>
              <p className="text-sm text-charcoal/60 mt-1">
                Tap the heart on any craft to save it here for later.
              </p>
            </div>
          ) : (
            items.map((product) => (
              <div
                key={product._id}
                className="bg-white rounded-2xl border border-sand p-3.5 flex items-center gap-4"
              >
                <img
                  src={product.images[0]}
                  alt={product.title}
                  onClick={() => {
                    onClose();
                    onSelectProduct(product);
                  }}
                  className="w-20 h-20 rounded-xl object-cover bg-sand/30 cursor-pointer shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-medium text-terracotta uppercase tracking-wider truncate">
                    {product.category}
                  </p>
                  <h3
                    onClick={() => {
                      onClose();
                      onSelectProduct(product);
                    }}
                    className="font-serif font-bold text-charcoal truncate cursor-pointer hover:text-terracotta transition-colors"
                  >
                    {product.title}
                  </h3>
                  <p className="text-sm font-semibold text-charcoal/80 mt-0.5">
                    ₹{product.price}
                  </p>

                  <button
                    onClick={() => {
                      onClose();
                      onSelectProduct(product);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-terracotta hover:underline mt-1.5"
                  >
                    View Craft
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                <button
                  onClick={() => onRemove(product._id)}
                  aria-label="Remove from favourites"
                  className="p-2 rounded-xl text-charcoal/50 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default WishlistDrawer;