import React from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';

interface CartDrawerProps {
  onProceedToCheckout: () => void;
}

const FREE_SHIPPING_THRESHOLD = 1000;

const CartDrawer: React.FC<CartDrawerProps> = ({ onProceedToCheckout }) => {
  const {
    cartItems,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    cartTotal,
  } = useCart();

  if (!isCartOpen) return null;

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - cartTotal
  );
  const shippingProgress = Math.min(
    100,
    (cartTotal / FREE_SHIPPING_THRESHOLD) * 100
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="fixed inset-0 bg-charcoal/40 backdrop-blur-xs"
      />

      {/* Drawer Panel */}
      <div className="relative z-10 w-full max-w-md bg-cream h-full shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-sand">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-terracotta" />
            <h2 className="font-serif text-xl font-bold text-charcoal">
              Your Craft Basket
            </h2>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="p-1.5 rounded-full hover:bg-sand/70 transition-colors"
            aria-label="Close cart"
          >
            <X className="w-5 h-5 text-charcoal" />
          </button>
        </div>

        {/* Free Shipping Progress Bar */}
        {cartItems.length > 0 && (
          <div className="px-6 py-3 bg-white/70 border-b border-sand">
            <div className="flex items-center gap-2 text-xs font-medium text-charcoal mb-1.5">
              <Truck className="w-4 h-4 text-terracotta" />
              {remainingForFreeShipping > 0 ? (
                <span>
                  Add <strong>₹{remainingForFreeShipping}</strong> more for Free
                  Shipping!
                </span>
              ) : (
                <span className="text-green-700 font-semibold">
                  You unlocked Free Express Shipping!
                </span>
              )}
            </div>
            <div className="w-full h-1.5 bg-sand rounded-full overflow-hidden">
              <div
                className="h-full bg-terracotta transition-all duration-300"
                style={{ width: `${shippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-12 h-12 text-charcoal/25 mb-3" />
              <p className="font-serif text-lg font-semibold text-charcoal">
                Your basket is empty
              </p>
              <p className="text-sm text-charcoal/60 mt-1">
                Explore handmade toys and DIY kits to add them here.
              </p>
            </div>
          ) : (
            cartItems.map(({ product, quantity }) => (
              <div
                key={product._id}
                className="flex gap-4 bg-white p-3 rounded-2xl border border-sand"
              >
                <img
                  src={product.images[0]}
                  alt={product.title}
                  className="w-20 h-20 rounded-xl object-cover bg-sand/30"
                />
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="font-semibold text-sm text-charcoal leading-snug">
                      {product.title}
                    </h3>
                    <button
                      onClick={() => removeFromCart(product._id)}
                      className="text-charcoal/40 hover:text-red-500 transition-colors"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    <div className="inline-flex items-center border border-sand rounded-full bg-cream">
                      <button
                        onClick={() => updateQuantity(product._id, quantity - 1)}
                        className="p-1.5 hover:text-terracotta"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold">
                        {quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(product._id, quantity + 1)}
                        className="p-1.5 hover:text-terracotta"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="font-bold text-sm text-charcoal">
                      ₹{product.price * quantity}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cartItems.length > 0 && (
          <div className="p-6 bg-white border-t border-sand space-y-4">
            <div className="flex items-center justify-between text-base">
              <span className="text-charcoal/70 font-medium">Subtotal</span>
              <span className="font-serif text-2xl font-bold text-charcoal">
                ₹{cartTotal}
              </span>
            </div>

            <button
              onClick={() => {
                setIsCartOpen(false);
                onProceedToCheckout();
              }}
              className="w-full bg-terracotta hover:bg-terracotta-dark text-white font-semibold py-3.5 rounded-full transition-colors shadow-sm"
            >
              Proceed to Order via WhatsApp
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;