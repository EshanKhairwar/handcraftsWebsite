import React from 'react';
import { Star, ShoppingBag, MapPin, Heart } from 'lucide-react';
import type { Product } from '../types';
import { useCart } from '../context/CartContext';

interface ProductCardProps {
  product: Product;
  onSelectProduct: (product: Product) => void;
  isWishlisted?: boolean;
  onToggleWishlist?: (productId: string) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelectProduct,
  isWishlisted = false,
  onToggleWishlist,
}) => {
  const { addToCart } = useCart();

  return (
    <div className="group bg-white rounded-2xl border border-sand overflow-hidden hover:shadow-md transition-all duration-300 flex flex-col">
      {/* Product Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-sand/30">
        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className="w-full h-full text-left block"
        >
          <img
            src={product.images[0]}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </button>

        <span className="pointer-events-none absolute top-3 left-3 bg-cream/90 backdrop-blur-sm text-charcoal text-[11px] font-medium px-2.5 py-1 rounded-full inline-flex items-center gap-1">
          <MapPin className="w-3 h-3 text-terracotta" />
          {product.origin}
        </span>

        {onToggleWishlist && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product._id);
            }}
            aria-label={
              isWishlisted ? 'Remove from favourites' : 'Add to favourites'
            }
            className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white shadow-sm transition-transform hover:scale-105"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isWishlisted
                  ? 'text-terracotta fill-terracotta'
                  : 'text-charcoal/70 hover:text-terracotta'
              }`}
            />
          </button>
        )}
      </div>

      {/* Product Info */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs text-charcoal/55">{product.category}</span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-charcoal">
              <Star className="w-3.5 h-3.5 fill-warm-yellow text-warm-yellow" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onSelectProduct(product)}
            className="font-serif text-lg font-bold text-charcoal hover:text-terracotta transition-colors text-left line-clamp-1"
          >
            {product.title}
          </button>

          <p className="text-xs text-charcoal/60 mt-1 line-clamp-2">
            By {product.artisan.name}
          </p>
        </div>

        {/* Price & Add to Cart */}
        <div className="flex items-center justify-between pt-2 border-t border-sand/60">
          <span className="text-lg font-bold text-charcoal">
            ₹{product.price}
          </span>

          <button
            type="button"
            onClick={() => addToCart(product)}
            className="inline-flex items-center gap-1.5 bg-terracotta hover:bg-terracotta-dark text-white text-xs font-semibold px-3.5 py-2 rounded-full transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;