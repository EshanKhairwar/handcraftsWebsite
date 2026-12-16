import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IReview {
  user: Types.ObjectId;
  name: string;
  rating: number;
  comment: string;
  image?: string;
  createdAt?: Date;
}

export interface IArtisan {
  name: string;
  location: string;
  story?: string;
  avatar?: string;
}

export interface IProduct extends Document {
  title: string;
  description: string;
  price: number;
  category: string;
  images: string[];
  origin: string;
  artisan: IArtisan;
  countInStock: number;
  reviews: IReview[];
  rating: number;
  numReviews: number;
}

const reviewSchema = new Schema<IReview>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
    image: { type: String },
  },
  { timestamps: true }
);

const productSchema = new Schema<IProduct>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    category: {
      type: String,
      required: true,
    },
    images: [{ type: String, required: true }],
    origin: { type: String, default: 'Handcrafted in India' },
    artisan: {
      name: { type: String, required: true },
      location: { type: String, required: true },
      story: { type: String },
      avatar: { type: String },
    },
    countInStock: { type: Number, required: true, default: 10 },
    reviews: [reviewSchema],
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Product = mongoose.model<IProduct>('Product', productSchema);
export default Product;