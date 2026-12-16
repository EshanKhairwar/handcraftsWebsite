import type { Product } from '../types';

export const sampleProducts: Product[] = [
  {
    _id: 'prod-1',
    title: 'Rainbow Wood Stacking Tower',
    description:
      'Hand-turned ivory wood rings painted with non-toxic natural vegetable dyes. Safe for toddlers and great for motor skills.',
    price: 890,
    category: 'Natural Wooden Toys',
    images: [
      'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80',
    ],
    origin: 'Channapatna, Karnataka',
    artisan: {
      name: 'Asha & Team',
      location: 'Channapatna',
      story: 'Crafting heirloom wooden toys with natural lacquer for 25 years.',
    },
    countInStock: 12,
    reviews: [],
    rating: 4.9,
    numReviews: 18,
  },
  {
    _id: 'prod-2',
    title: 'Hand-Knitted Safari Lion Plush',
    description:
      'Soft organic cotton crochet lion stuffed with natural hypoallergenic filling. Machine washable and gentle on little hands.',
    price: 1150,
    category: 'Stitched & Plush Play',
    images: [
      'https://images.unsplash.com/photo-1615486511484-92e172cc4fe0?auto=format&fit=crop&w=800&q=80',
    ],
    origin: 'Jaipur, Rajasthan',
    artisan: {
      name: 'Meera Bai & Collective',
      location: 'Jaipur',
      story: 'Bringing 30 years of weaving and soft-toy craft to life.',
    },
    countInStock: 8,
    reviews: [],
    rating: 4.8,
    numReviews: 24,
  },
  {
    _id: 'prod-3',
    title: 'Mini Terracotta Painting DIY Kit',
    description:
      'Includes 4 hand-thrown clay figurines, 6 earthy non-toxic paints, wooden brushes, and an illustrated storybook guide.',
    price: 650,
    category: 'Creative DIY Kits',
    images: [
      'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80',
    ],
    origin: 'Khurja, Uttar Pradesh',
    artisan: {
      name: 'Ramesh Kumhar',
      location: 'Khurja',
      story: 'Third-generation potter sharing clay art with young creators.',
    },
    countInStock: 20,
    reviews: [],
    rating: 4.7,
    numReviews: 11,
  },
  {
    _id: 'prod-4',
    title: 'Woven Cotton Cloud Wall Bunting',
    description:
      'Hand-loomed pastel cotton pennants and felt stars to bring warmth and whimsy to any nursery or kids bedroom.',
    price: 740,
    category: 'Decor & Wonders',
    images: [
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80',
    ],
    origin: 'Bhuj, Gujarat',
    artisan: {
      name: 'Kutch Women Weavers',
      location: 'Bhuj',
      story: 'Preserving handloom cotton traditions in playful modern colors.',
    },
    countInStock: 15,
    reviews: [],
    rating: 5.0,
    numReviews: 9,
  },
];