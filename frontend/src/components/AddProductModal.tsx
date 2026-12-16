import React, { useState } from 'react';
import { X } from 'lucide-react';
import API from '../api/axios';
import type { Product } from '../types';

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProductAdded: (product: Product) => void;
}

const CATEGORIES: Product['category'][] = [
  'Stitched & Plush Play',
  'Natural Wooden Toys',
  'Creative DIY Kits',
  'Decor & Wonders',
];

const AddProductModal: React.FC<AddProductModalProps> = ({
  isOpen,
  onClose,
  onProductAdded,
}) => {
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<Product['category']>('Natural Wooden Toys');
  const [imageUrl, setImageUrl] = useState('');
  const [origin, setOrigin] = useState('');
  const [artisanName, setArtisanName] = useState('');
  const [artisanLocation, setArtisanLocation] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { data } = await API.post<Product>('/products', {
        title,
        price: Number(price),
        category,
        images: [imageUrl],
        origin: origin || 'Handcrafted in India',
        artisan: {
          name: artisanName,
          location: artisanLocation,
        },
        description,
      });

      onProductAdded(data);
      onClose();
      // Reset form
      setTitle('');
      setPrice('');
      setImageUrl('');
      setOrigin('');
      setArtisanName('');
      setArtisanLocation('');
      setDescription('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to add product.');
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
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif text-2xl font-bold text-charcoal">
            Add New Handicraft
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-sand transition-colors"
          >
            <X className="w-5 h-5 text-charcoal" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <input
            type="text"
            required
            placeholder="Product Title (e.g. Wooden Push Duck)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-white focus:outline-none focus:border-terracotta"
          />

          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              required
              min="1"
              placeholder="Price (₹)"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-white focus:outline-none focus:border-terracotta"
            />
            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as Product['category'])
              }
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-sand bg-white focus:outline-none focus:border-terracotta"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <input
            type="url"
            required
            placeholder="Image URL (e.g. https://images.unsplash.com/...)"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-white focus:outline-none focus:border-terracotta"
          />

          <input
            type="text"
            placeholder="Origin (e.g. Channapatna, Karnataka)"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-white focus:outline-none focus:border-terracotta"
          />

          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Artisan Name"
              value={artisanName}
              onChange={(e) => setArtisanName(e.target.value)}
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-white focus:outline-none focus:border-terracotta"
            />
            <input
              type="text"
              required
              placeholder="Artisan City"
              value={artisanLocation}
              onChange={(e) => setArtisanLocation(e.target.value)}
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-white focus:outline-none focus:border-terracotta"
            />
          </div>

          <textarea
            required
            rows={3}
            placeholder="Describe the materials, size, and craft process..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-white focus:outline-none focus:border-terracotta resize-none"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-terracotta hover:bg-terracotta-dark disabled:opacity-60 text-white font-semibold py-3 rounded-full transition-colors shadow-sm"
          >
            {loading ? 'Saving to Store...' : 'Publish Craft'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddProductModal;