import React, { useState } from 'react';
import { X, RotateCcw, FileText, CheckCircle2 } from 'lucide-react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import type { Product } from '../types';

interface ReturnModalProps {
  isOpen: boolean;
  onClose: () => void;
  storeName: string;
  products: Product[];
}

const ReturnModal: React.FC<ReturnModalProps> = ({
  isOpen,
  onClose,
  storeName,
  products,
}) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'policy' | 'request'>('policy');

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [productTitle, setProductTitle] = useState(products[0]?.title || '');
  const [orderDate, setOrderDate] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await API.post('/returns', {
        customerName,
        customerPhone,
        customerEmail,
        productTitle,
        orderDate,
        reason,
      });
      setSubmitted(true);
      setCustomerPhone('');
      setOrderDate('');
      setReason('');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Could not submit return request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={handleClose}
        className="fixed inset-0 bg-charcoal/50 backdrop-blur-xs"
      />

      <div className="relative z-10 w-full max-w-lg bg-cream rounded-3xl border border-sand shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-sand flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold text-charcoal">
            Returns &amp; Policy
          </h2>
          <button
            onClick={handleClose}
            aria-label="Close modal"
            className="p-2 rounded-full hover:bg-sand/50 transition-colors"
          >
            <X className="w-5 h-5 text-charcoal" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-sand bg-white px-6 gap-6">
          <button
            type="button"
            onClick={() => {
              setActiveTab('policy');
              setSubmitted(false);
            }}
            className={`inline-flex items-center gap-1.5 py-3 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === 'policy'
                ? 'border-terracotta text-terracotta'
                : 'border-transparent text-charcoal/60 hover:text-charcoal'
            }`}
          >
            <FileText className="w-4 h-4" />
            Return Policy
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('request')}
            className={`inline-flex items-center gap-1.5 py-3 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === 'request'
                ? 'border-terracotta text-terracotta'
                : 'border-transparent text-charcoal/60 hover:text-charcoal'
            }`}
          >
            <RotateCcw className="w-4 h-4" />
            Request a Return
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto">
          {activeTab === 'policy' ? (
            <div className="space-y-4 text-sm text-charcoal/80 leading-relaxed">
              <p>
                Every item at <strong>{storeName}</strong> is lovingly handmade
                in small batches. If something isn&apos;t right with your order,
                we&apos;re here to help.
              </p>

              <div className="bg-white rounded-2xl border border-sand p-4 space-y-2.5">
                <p>
                  <strong className="text-charcoal">7-Day Return Window:</strong>{' '}
                  You can request a return or replacement within 7 days of
                  receiving your order.
                </p>
                <p>
                  <strong className="text-charcoal">Eligible Items:</strong>{' '}
                  Items that arrive damaged, defective, or different from what
                  you ordered. Unused items must be in their original packaging.
                </p>
                <p>
                  <strong className="text-charcoal">Unboxing Proof:</strong>{' '}
                  For transit damage, please keep a short unboxing photo or
                  video handy to share on WhatsApp.
                </p>
                <p>
                  <strong className="text-charcoal">Custom Orders:</strong>{' '}
                  Personalized or custom-made crafts are non-returnable unless
                  damaged on arrival.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('request')}
                className="w-full bg-terracotta hover:bg-terracotta-dark text-white font-semibold py-3 rounded-full transition-colors"
              >
                Start a Return Request
              </button>
            </div>
          ) : submitted ? (
            <div className="text-center py-8 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto" />
              <h3 className="font-serif text-xl font-bold text-charcoal">
                Return Request Sent!
              </h3>
              <p className="text-sm text-charcoal/70 max-w-sm mx-auto">
                Our team has been notified in Admin Studio. We will review your
                request and contact you on WhatsApp/phone shortly.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-2 bg-charcoal hover:bg-terracotta text-white text-sm font-semibold px-6 py-2.5 rounded-full transition-colors"
              >
                Back to Store
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <input
                type="text"
                required
                placeholder="Your Full Name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-white focus:outline-none focus:border-terracotta"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="tel"
                  required
                  placeholder="Phone / WhatsApp Number"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-white focus:outline-none focus:border-terracotta"
                />
                <input
                  type="email"
                  placeholder="Email (optional)"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-white focus:outline-none focus:border-terracotta"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  list="store-products-list"
                  placeholder="Craft / Product Name"
                  value={productTitle}
                  onChange={(e) => setProductTitle(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-white focus:outline-none focus:border-terracotta"
                />
                <datalist id="store-products-list">
                  {products.map((p) => (
                    <option key={p._id} value={p.title} />
                  ))}
                </datalist>

                <input
                  type="date"
                  required
                  value={orderDate}
                  onChange={(e) => setOrderDate(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-white focus:outline-none focus:border-terracotta"
                />
              </div>

              <textarea
                required
                rows={3}
                placeholder="Reason for return (e.g., damaged in transit, wrong item, etc.)"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-white focus:outline-none focus:border-terracotta resize-none"
              />

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-terracotta hover:bg-terracotta-dark disabled:opacity-60 text-white font-semibold py-3 rounded-full transition-colors"
              >
                {submitting ? 'Submitting...' : 'Submit Return Request'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReturnModal;