export interface Review {
  _id?: string;
  user: string;
  name: string;
  rating: number;
  comment: string;
  image?: string;
  createdAt?: string;
}

export interface Artisan {
  name: string;
  location: string;
  story?: string;
  avatar?: string;
}

export interface Product {
  _id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  images: string[];
  origin: string;
  artisan: Artisan;
  countInStock: number;
  reviews: Review[];
  rating: number;
  numReviews: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface UserInfo {
  _id: string;
  name: string;
  email: string;
  isAdmin?: boolean;
  token: string;
  cart?: CartItem[];
}

export interface CategoryItem {
  name: string;
  image: string;
}

export interface SiteSettings {
  _id?: string;
  storeName: string;
  heroImage: string;
  makerImage: string;
  whatsappNumber: string;
  categories?: CategoryItem[];
  heroTitle?: string;
  heroSubtitle?: string;
  makerName?: string;
  makerTitle?: string;
  makerBio?: string;
  storeTagline?: string;
  instagramUrl?: string;
}

export interface ReturnRequest {
  _id: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  productTitle: string;
  orderDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
}

export interface OrderItem {
  title: string;
  quantity: number;
  image: string;
  price: number;
  product: string;
}

export interface ShippingAddress {
  fullName: string;
  address: string;
  city: string;
  pincode: string;
  whatsappPhone: string;
}

export type OrderStatus =
  | 'Pending WhatsApp Confirmation'
  | 'Confirmed'
  | 'Artisan Preparing'
  | 'Shipped'
  | 'Delivered';

export interface Order {
  _id: string;
  orderItems: OrderItem[];
  shippingAddress: ShippingAddress;
  giftMessage?: string;
  totalPrice: number;
  paymentMethod: string;
  isPaid: boolean;
  orderStatus: OrderStatus;
  createdAt: string;
}