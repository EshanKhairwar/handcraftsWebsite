import mongoose, { Document, Schema } from 'mongoose';

export interface ICategoryItem {
  name: string;
  image: string;
}

export interface ISiteSettings extends Document {
  storeName: string;
  heroImage: string;
  makerImage: string;
  whatsappNumber: string;
  instagramUrl: string;
  categories: ICategoryItem[];
  heroTitle: string;
  heroSubtitle: string;
  makerName: string;
  makerTitle: string;
  makerBio: string;
  storeTagline: string;
}

const categoryItemSchema = new Schema<ICategoryItem>(
  {
    name: { type: String, required: true },
    image: { type: String, required: true },
  },
  { _id: false }
);

const siteSettingsSchema = new Schema<ISiteSettings>(
  {
    storeName: { type: String, default: 'Handcrafts by Rashmi' },
    heroImage: {
      type: String,
      default:
        'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1200&q=80',
    },
    makerImage: {
      type: String,
      default:
        'https://images.unsplash.com/photo-1590650153855-d9e808231d41?auto=format&fit=crop&w=800&q=80',
    },
    whatsappNumber: { type: String, default: '919876543210' },
    instagramUrl: { type: String, default: 'https://instagram.com' },
    categories: {
      type: [categoryItemSchema],
      default: [],
    },
    heroTitle: {
      type: String,
      default: 'Handcrafted with Love & Tradition',
    },
    heroSubtitle: {
      type: String,
      default:
        'Discover unique, small-batch handmade crafts, home decor, and creative DIY kits made right from our studio.',
    },
    makerName: {
      type: String,
      default: 'Rashmi',
    },
    makerTitle: {
      type: String,
      default: 'Founder & Lead Artisan',
    },
    makerBio: {
      type: String,
      default:
        'Every piece in this store is handcrafted in small batches with attention to detail, warmth, and traditional artistry. Thank you for supporting handmade.',
    },
    storeTagline: {
      type: String,
      default:
        'Thoughtfully handcrafted decor, gifts, and DIY kits made with care.',
    },
  },
  { timestamps: true }
);

const SiteSettings = mongoose.model<ISiteSettings>(
  'SiteSettings',
  siteSettingsSchema
);
export default SiteSettings;