import React, { useState } from 'react';
import { X, MessageCircle, Gift } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const STORE_WHATSAPP_NUMBER = '917588145768'; // Replace with your store's WhatsApp number in international format without '+' or leading zeros


const CheckoutModal: React.FC<CheckoutModalProps> = ({ isOpen, onClose }) => {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { user } = useAuth();

  const [fullName, setFullName] = useState(user?.name || '');
  const [whatsappPhone, setWhatsappPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [giftMessage, setGiftMessage] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleWhatsAppOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Save order to MongoDB if user is logged in and items are real DB products
      const hasOnlyDbProducts = cartItems.every(
        (item) => !item.product._id.startsWith('prod-')
      );

      if (user && hasOnlyDbProducts) {
        const orderItems = cartItems.map((item) => ({
          title: item.product.title,
          quantity: item.quantity,
          image: item.product.images[0],
          price: item.product.price,
          product: item.product._id,
        }));

        const { data } = await API.post('/orders', {
          orderItems,
          shippingAddress: {
            fullName,
            address,
            city,
            pincode,
            whatsappPhone,
          },
          giftMessage,
          totalPrice: cartTotal,
        });

        window.open(data.whatsappUrl, '_blank', 'noopener,noreferrer');
      } else {
        // Fallback for guest checkout or sample products
        const itemsText = cartItems
          .map(
            (item, idx) =>
              `${idx + 1}. ${item.product.title} (x${item.quantity}) - ₹${
                item.product.price * item.quantity
              }`
          )
          .join('\n');

        const message = `Hello! I'd like to place a handicraft order:\n\n*Items:*\n${itemsText}\n\n*Total Amount:* ₹${cartTotal}\n*Name:* ${fullName}\n*Delivery Address:* ${address}, ${city} - ${pincode}\n*Customer WhatsApp:* ${whatsappPhone}${
          giftMessage.trim()
            ? `\n*Handwritten Gift Note:* "${giftMessage.trim()}"`
            : ''
        }\n\nPlease share UPI / payment details to confirm my order!`;

        const whatsappUrl = `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(
          message
        )}`;
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      }

      clearCart();
      onClose();
    } catch (error) {
      alert('Could not save order to database. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-charcoal/50 backdrop-blur-xs"
      />

      <div className="relative z-10 bg-cream rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-sand p-6 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-serif text-2xl font-bold text-charcoal">
            Confirm Order on WhatsApp
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-sand transition-colors"
          >
            <X className="w-5 h-5 text-charcoal" />
          </button>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-sand mb-5 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-charcoal/50">
            Order Summary ({cartItems.length} items)
          </div>
          {cartItems.map(({ product, quantity }) => (
            <div
              key={product._id}
              className="flex justify-between text-sm text-charcoal"
            >
              <span>
                {product.title} × {quantity}
              </span>
              <span className="font-semibold">₹{product.price * quantity}</span>
            </div>
          ))}
          <div className="border-t border-sand pt-2 flex justify-between font-bold text-base text-charcoal">
            <span>Total</span>
            <span className="text-terracotta">₹{cartTotal}</span>
          </div>
        </div>

        <form onSubmit={handleWhatsAppOrder} className="space-y-3.5">
          <input
            type="text"
            required
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-white focus:outline-none focus:border-terracotta"
          />

          <input
            type="tel"
            required
            placeholder="Your WhatsApp Number (e.g. 9876543210)"
            value={whatsappPhone}
            onChange={(e) => setWhatsappPhone(e.target.value)}
            className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-white focus:outline-none focus:border-terracotta"
          />

          <textarea
            required
            rows={2}
            placeholder="Full Delivery Address (House No, Street, Area)"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-white focus:outline-none focus:border-terracotta resize-none"
          />

          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-white focus:outline-none focus:border-terracotta"
            />
            <input
              type="text"
              required
              placeholder="Pincode"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-white focus:outline-none focus:border-terracotta"
            />
          </div>

          <div className="pt-1">
            <label className="flex items-center gap-1.5 text-xs font-medium text-charcoal/70 mb-1.5">
              <Gift className="w-3.5 h-3.5 text-terracotta" />
              Optional Handwritten Gift Note
            </label>
            <input
              type="text"
              placeholder="e.g. Happy Birthday Aarav! Love, Maasi"
              value={giftMessage}
              onChange={(e) => setGiftMessage(e.target.value)}
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-white focus:outline-none focus:border-terracotta"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] disabled:opacity-60 text-white font-semibold py-3.5 rounded-full transition-colors shadow-sm"
          >
            <MessageCircle className="w-5 h-5" />
            {loading ? 'Creating Order...' : 'Send Order on WhatsApp'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CheckoutModal;