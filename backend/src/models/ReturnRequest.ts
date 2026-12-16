import mongoose, { Document, Schema } from 'mongoose';

export interface IReturnRequest extends Document {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  productTitle: string;
  orderDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: Date;
}

const returnRequestSchema = new Schema<IReturnRequest>(
  {
    customerName: { type: String, required: true, trim: true },
    customerPhone: { type: String, required: true, trim: true },
    customerEmail: { type: String, trim: true },
    productTitle: { type: String, required: true, trim: true },
    orderDate: { type: String, required: true, trim: true },
    reason: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

const ReturnRequest = mongoose.model<IReturnRequest>(
  'ReturnRequest',
  returnRequestSchema
);
export default ReturnRequest;