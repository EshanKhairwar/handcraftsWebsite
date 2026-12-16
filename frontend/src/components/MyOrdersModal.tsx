import React, { useEffect, useState } from 'react';
import {
  X,
  Package,
  Clock,
  CheckCircle2,
  Hammer,
  Truck,
} from 'lucide-react';
import API from '../api/axios';
import type { Order, OrderStatus } from '../types';

interface MyOrdersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const STATUS_STYLES: Record<
  OrderStatus,
  { badge: string; icon: React.ReactNode }
> = {
  'Pending WhatsApp Confirmation': {
    badge: 'bg-amber-100 text-amber-800',
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  Confirmed: {
    badge: 'bg-blue-100 text-blue-800',
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  'Artisan Preparing': {
    badge: 'bg-orange-100 text-orange-800',
    icon: <Hammer className="w-3.5 h-3.5" />,
  },
  Shipped: {
    badge: 'bg-purple-100 text-purple-800',
    icon: <Truck className="w-3.5 h-3.5" />,
  },
  Delivered: {
    badge: 'bg-green-100 text-green-800',
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
};

const MyOrdersModal: React.FC<MyOrdersModalProps> = ({ isOpen, onClose }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    API.get<Order[]>('/orders/myorders')
      .then((res) => setOrders(res.data))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-charcoal/40 backdrop-blur-xs"
      />

      <div className="relative z-10 w-full max-w-lg bg-cream h-full shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 bg-white border-b border-sand flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-terracotta" />
            <h2 className="font-serif text-xl font-bold text-charcoal">
              My Orders
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close my orders"
            className="p-2 rounded-full hover:bg-sand/50 transition-colors"
          >
            <X className="w-5 h-5 text-charcoal" />
          </button>
        </div>

        {/* Orders List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {loading ? (
            <p className="text-center text-sm text-charcoal/60 py-12">
              Loading your orders...
            </p>
          ) : orders.length === 0 ? (
            <div className="text-center py-16">
              <Package className="w-12 h-12 text-sand mx-auto mb-3" />
              <p className="font-serif text-lg font-bold text-charcoal">
                No orders yet
              </p>
              <p className="text-sm text-charcoal/60 mt-1">
                Once you place an order, you can track its status here.
              </p>
            </div>
          ) : (
            orders.map((order) => {
              const style =
                STATUS_STYLES[order.orderStatus] ||
                STATUS_STYLES['Pending WhatsApp Confirmation'];

              return (
                <div
                  key={order._id}
                  className="bg-white rounded-2xl border border-sand p-4 space-y-3"
                >
                  {/* Order Header */}
                  <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-sand/60">
                    <div>
                      <p className="text-xs font-semibold text-charcoal">
                        Order #{order._id.slice(-6).toUpperCase()}
                      </p>
                      <p className="text-[11px] text-charcoal/55">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full ${style.badge}`}
                    >
                      {style.icon}
                      {order.orderStatus}
                    </span>
                  </div>

                  {/* Items */}
                  <div className="space-y-2">
                    {order.orderItems.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-12 h-12 rounded-lg object-cover bg-sand/30 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-charcoal truncate">
                            {item.title}
                          </p>
                          <p className="text-xs text-charcoal/60">
                            Qty: {item.quantity} × ₹{item.price}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Gift Message (if any) */}
                  {order.giftMessage && (
                    <p className="text-xs text-charcoal/70 bg-cream/60 rounded-xl px-3 py-2 border border-sand/60">
                      Gift note: &ldquo;{order.giftMessage}&rdquo;
                    </p>
                  )}

                  {/* Footer */}
                  <div className="pt-2.5 border-t border-sand/60 flex items-center justify-between gap-2 text-sm">
                    <span className="text-xs text-charcoal/60 truncate">
                      {order.shippingAddress.city} -{' '}
                      {order.shippingAddress.pincode}
                    </span>
                    <span className="font-bold text-charcoal shrink-0">
                      Total: ₹{order.totalPrice}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default MyOrdersModal;