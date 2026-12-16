import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IOrderItem {
  title: string;
  quantity: number;
  image: string;
  price: number;
  product: Types.ObjectId;
}

export interface IShippingAddress {
  fullName: string;
  address: string;
  city: string;
  pincode: string;
  whatsappPhone: string;
}

export interface IOrder extends Document {
  user: Types.ObjectId;
  orderItems: IOrderItem[];
  shippingAddress: IShippingAddress;
  giftMessage?: string;
  totalPrice: number;
  paymentMethod: string;
  isPaid: boolean;
  orderStatus:
    | 'Pending WhatsApp Confirmation'
    | 'Confirmed'
    | 'Artisan Preparing'
    | 'Shipped'
    | 'Delivered';
}

const orderSchema = new Schema<IOrder>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    orderItems: [
      {
        title: { type: String, required: true },
        quantity: { type: Number, required: true },
        image: { type: String, required: true },
        price: { type: Number, required: true },
        product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
      },
    ],
    shippingAddress: {
      fullName: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      pincode: { type: String, required: true },
      whatsappPhone: { type: String, required: true },
    },
    giftMessage: { type: String, default: '' },
    totalPrice: { type: Number, required: true },
    paymentMethod: { type: String, default: 'WhatsApp Payment / UPI' },
    isPaid: { type: Boolean, default: false },
    orderStatus: {
      type: String,
      default: 'Pending WhatsApp Confirmation',
      enum: [
        'Pending WhatsApp Confirmation',
        'Confirmed',
        'Artisan Preparing',
        'Shipped',
        'Delivered',
      ],
    },
  },
  { timestamps: true }
);

const Order = mongoose.model<IOrder>('Order', orderSchema);
export default Order;