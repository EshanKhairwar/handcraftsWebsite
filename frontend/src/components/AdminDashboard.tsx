import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Image as ImageIcon,
  Package,
  Save,
  CheckCircle2,
  Upload,
  Tags,
  RotateCcw,
  Bell,
  Check,
  X,
  MessageCircle,
  ShoppingBag,
  Star,
} from 'lucide-react';
import API from '../api/axios';
import { uploadToCloudinary } from '../utils/uploadImage';
import type {
  Product,
  SiteSettings,
  CategoryItem,
  ReturnRequest,
  Order,
  OrderStatus,
} from '../types';

const MAX_PRODUCT_IMAGES = 5;

const ORDER_STATUSES: OrderStatus[] = [
  'Pending WhatsApp Confirmation',
  'Confirmed',
  'Artisan Preparing',
  'Shipped',
  'Delivered',
];

interface AdminDashboardProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  settings: SiteSettings;
  setSettings: React.Dispatch<React.SetStateAction<SiteSettings>>;
  returnRequests?: ReturnRequest[];
  setReturnRequests: React.Dispatch<React.SetStateAction<ReturnRequest[]>>;
  onBackToStore: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({
  products,
  setProducts,
  settings,
  setSettings,
  returnRequests = [],
  setReturnRequests,
  onBackToStore,
}) => {
  const [activeTab, setActiveTab] = useState<
    'crafts' | 'categories' | 'orders' | 'returns' | 'settings'
  >('crafts');
  const [statusMessage, setStatusMessage] = useState('');

  // --- Orders State ---
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const categories: CategoryItem[] = settings.categories || [];
  const pendingReturnsCount = returnRequests.filter(
    (r) => r.status === 'Pending'
  ).length;
  const pendingOrdersCount = orders.filter(
    (o) => o.orderStatus === 'Pending WhatsApp Confirmation'
  ).length;

  useEffect(() => {
    setLoadingOrders(true);
    API.get<Order[]>('/orders')
      .then((res) => setOrders(res.data))
      .catch(() => setOrders([]))
      .finally(() => setLoadingOrders(false));
  }, []);

  // --- Site Settings State ---
  const [storeName, setStoreName] = useState(settings.storeName);
  const [heroImage, setHeroImage] = useState(settings.heroImage);
  const [makerImage, setMakerImage] = useState(settings.makerImage);
  const [whatsappNumber, setWhatsappNumber] = useState(settings.whatsappNumber);
  const [instagramUrl, setInstagramUrl] = useState(
    settings.instagramUrl || 'https://instagram.com'
  );
  const [storeTagline, setStoreTagline] = useState(
    settings.storeTagline ||
      'Thoughtfully handcrafted decor, gifts, and DIY kits made with care.'
  );
  const [heroTitle, setHeroTitle] = useState(
    settings.heroTitle || 'Handcrafted with Love & Tradition'
  );
  const [heroSubtitle, setHeroSubtitle] = useState(
    settings.heroSubtitle ||
      'Discover unique, small-batch handmade crafts, home decor, and creative DIY kits made right from our studio.'
  );
  const [makerName, setMakerName] = useState(settings.makerName || 'Rashmi');
  const [makerTitle, setMakerTitle] = useState(
    settings.makerTitle || 'Founder & Lead Artisan'
  );
  const [makerBio, setMakerBio] = useState(
    settings.makerBio ||
      'Every piece in this store is handcrafted in small batches with attention to detail, warmth, and traditional artistry. Thank you for supporting handmade.'
  );
  const [savingSettings, setSavingSettings] = useState(false);

  // --- Category Management State ---
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryImage, setNewCategoryImage] = useState('');
  const [savingCategories, setSavingCategories] = useState(false);

  // --- Craft Form State (Add / Edit) ---
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<string>(categories[0]?.name || '');
  const [images, setImages] = useState<string[]>([]);
  const [manualImageUrl, setManualImageUrl] = useState('');
  const [origin, setOrigin] = useState('Handcrafted in India');
  const [artisanName, setArtisanName] = useState('');
  const [artisanLocation, setArtisanLocation] = useState('');
  const [description, setDescription] = useState('');
  const [savingCraft, setSavingCraft] = useState(false);

  // --- Cloudinary Upload State ---
  const [uploadingField, setUploadingField] = useState<
    'craft' | 'category' | 'hero' | 'maker' | null
  >(null);

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 3000);
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    fieldName: 'category' | 'hero' | 'maker',
    onSuccess: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingField(fieldName);
    try {
      const url = await uploadToCloudinary(file);
      onSuccess(url);
      showToast('Photo uploaded!');
    } catch {
      alert('Could not upload photo. Check your Cloudinary .env settings.');
    } finally {
      setUploadingField(null);
      e.target.value = '';
    }
  };

  // Multi-photo upload for crafts (up to MAX_PRODUCT_IMAGES)
  const handleCraftImagesUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const remainingSlots = MAX_PRODUCT_IMAGES - images.length;
    if (remainingSlots <= 0) {
      alert(`You can upload up to ${MAX_PRODUCT_IMAGES} photos per craft.`);
      e.target.value = '';
      return;
    }

    const filesToUpload = files.slice(0, remainingSlots);
    setUploadingField('craft');

    try {
      const uploadedUrls = await Promise.all(
        filesToUpload.map((file) => uploadToCloudinary(file))
      );
      setImages((prev) =>
        Array.from(new Set([...prev, ...uploadedUrls])).slice(
          0,
          MAX_PRODUCT_IMAGES
        )
      );
      showToast(
        `${uploadedUrls.length} photo${uploadedUrls.length > 1 ? 's' : ''} uploaded!`
      );
    } catch {
      alert('Could not upload photo(s). Check your Cloudinary .env settings.');
    } finally {
      setUploadingField(null);
      e.target.value = '';
    }
  };

  const handleAddManualImageUrl = () => {
    const trimmed = manualImageUrl.trim();
    if (!trimmed) return;
    if (images.length >= MAX_PRODUCT_IMAGES) {
      alert(`Maximum ${MAX_PRODUCT_IMAGES} photos allowed per craft.`);
      return;
    }
    if (images.includes(trimmed)) {
      setManualImageUrl('');
      return;
    }
    setImages((prev) => [...prev, trimmed]);
    setManualImageUrl('');
  };

  const handleRemoveCraftImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSetCoverImage = (index: number) => {
    if (index === 0) return;
    setImages((prev) => {
      const next = [...prev];
      const [selected] = next.splice(index, 1);
      next.unshift(selected);
      return next;
    });
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newCategoryName.trim();
    const trimmedImage = newCategoryImage.trim();
    if (!trimmedName || !trimmedImage) return;

    if (
      categories.some(
        (c) => c.name.toLowerCase() === trimmedName.toLowerCase()
      )
    ) {
      alert('This category already exists.');
      return;
    }

    const updated = [...categories, { name: trimmedName, image: trimmedImage }];
    setSavingCategories(true);
    try {
      const { data } = await API.put<SiteSettings>('/settings', {
        categories: updated,
      });
      setSettings(data);
      setNewCategoryName('');
      setNewCategoryImage('');
      if (!category) setCategory(trimmedName);
      showToast(`Category "${trimmedName}" added!`);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to add category.');
    } finally {
      setSavingCategories(false);
    }
  };

  const handleRemoveCategory = async (categoryName: string) => {
    if (!window.confirm(`Remove category "${categoryName}"?`)) return;

    const updated = categories.filter((c) => c.name !== categoryName);
    setSavingCategories(true);
    try {
      const { data } = await API.put<SiteSettings>('/settings', {
        categories: updated,
      });
      setSettings(data);
      if (category === categoryName) {
        setCategory(updated[0]?.name || '');
      }
      showToast('Category removed.');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to remove category.');
    } finally {
      setSavingCategories(false);
    }
  };

  const handleOrderUpdate = async (
    orderId: string,
    payload: { orderStatus?: OrderStatus; isPaid?: boolean }
  ) => {
    try {
      const { data } = await API.put<Order>(
        `/orders/${orderId}/status`,
        payload
      );
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data : o)));
      showToast('Order updated!');
    } catch {
      alert('Failed to update order.');
    }
  };

  const handleReturnStatus = async (
    id: string,
    status: 'Approved' | 'Rejected'
  ) => {
    try {
      const { data } = await API.put<ReturnRequest>(`/returns/${id}`, {
        status,
      });
      setReturnRequests((prev) =>
        prev.map((req) => (req._id === id ? data : req))
      );
      showToast(
        status === 'Approved'
          ? 'Return request accepted!'
          : 'Return request rejected.'
      );
    } catch {
      alert('Failed to update return request.');
    }
  };

  const resetCraftForm = () => {
    setEditingId(null);
    setTitle('');
    setPrice('');
    setCategory(categories[0]?.name || '');
    setImages([]);
    setManualImageUrl('');
    setOrigin('Handcrafted in India');
    setArtisanName('');
    setArtisanLocation('');
    setDescription('');
  };

  const handleEditClick = (product: Product) => {
    if (product._id.startsWith('prod-')) {
      alert('This is a sample item. Add a real craft to edit or delete it.');
      return;
    }
    setEditingId(product._id);
    setTitle(product.title);
    setPrice(String(product.price));
    setCategory(product.category);
    setImages(product.images?.length ? product.images : []);
    setManualImageUrl('');
    setOrigin(product.origin);
    setArtisanName(product.artisan.name);
    setArtisanLocation(product.artisan.location);
    setDescription(product.description);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveCraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category) {
      alert('Please add a category first in the Categories tab.');
      return;
    }

    // Include any unsaved URL still sitting in the text input
    const finalImages = manualImageUrl.trim()
      ? Array.from(new Set([...images, manualImageUrl.trim()])).slice(
          0,
          MAX_PRODUCT_IMAGES
        )
      : images;

    if (finalImages.length === 0) {
      alert('Please upload or add at least one product photo.');
      return;
    }

    setSavingCraft(true);

    const payload = {
      title,
      price: Number(price),
      category,
      images: finalImages,
      origin,
      artisan: {
        name: artisanName,
        location: artisanLocation,
      },
      description,
    };

    try {
      if (editingId) {
        const { data } = await API.put<Product>(
          `/products/${editingId}`,
          payload
        );
        setProducts((prev) =>
          prev.map((p) => (p._id === editingId ? data : p))
        );
        showToast('Craft updated successfully!');
      } else {
        const { data } = await API.post<Product>('/products', payload);
        setProducts((prev) => {
          const onlyDb = prev.filter((p) => !p._id.startsWith('prod-'));
          return [data, ...onlyDb];
        });
        showToast('New craft added to store!');
      }
      resetCraftForm();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save craft.');
    } finally {
      setSavingCraft(false);
    }
  };

  const handleDeleteCraft = async (productId: string) => {
    if (productId.startsWith('prod-')) {
      alert('Sample items are replaced automatically once you add real crafts.');
      return;
    }
    if (!window.confirm('Are you sure you want to delete this craft?')) return;

    try {
      await API.delete(`/products/${productId}`);
      setProducts((prev) => prev.filter((p) => p._id !== productId));
      if (editingId === productId) resetCraftForm();
      showToast('Craft deleted.');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete craft.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const { data } = await API.put<SiteSettings>('/settings', {
        storeName,
        heroImage,
        makerImage,
        whatsappNumber,
        instagramUrl,
        storeTagline,
        heroTitle,
        heroSubtitle,
        makerName,
        makerTitle,
        makerBio,
      });
      setSettings(data);
      showToast('Website content & settings updated!');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream text-charcoal pb-20">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-sand">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal/75 hover:text-terracotta transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Store
            </button>
            <span className="text-sand">|</span>
            <h1 className="font-serif text-xl font-bold text-charcoal">
              Admin Studio
            </h1>
          </div>

          {statusMessage && (
            <div className="inline-flex items-center gap-1.5 bg-green-50 border border-green-200 text-green-800 text-xs font-semibold px-3.5 py-1.5 rounded-full">
              <CheckCircle2 className="w-4 h-4" />
              {statusMessage}
            </div>
          )}
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Tabs */}
        <div className="flex flex-wrap gap-3 mb-8">
          <button
            onClick={() => setActiveTab('crafts')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${
              activeTab === 'crafts'
                ? 'bg-terracotta text-white shadow-sm'
                : 'bg-white border border-sand text-charcoal hover:border-terracotta'
            }`}
          >
            <Package className="w-4 h-4" />
            Manage Crafts ({products.length})
          </button>

          <button
            onClick={() => setActiveTab('categories')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${
              activeTab === 'categories'
                ? 'bg-terracotta text-white shadow-sm'
                : 'bg-white border border-sand text-charcoal hover:border-terracotta'
            }`}
          >
            <Tags className="w-4 h-4" />
            Categories ({categories.length})
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${
              activeTab === 'orders'
                ? 'bg-terracotta text-white shadow-sm'
                : 'bg-white border border-sand text-charcoal hover:border-terracotta'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            Orders ({orders.length})
            {pendingOrdersCount > 0 && (
              <span className="inline-flex items-center gap-1 bg-amber-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                {pendingOrdersCount} Pending
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('returns')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${
              activeTab === 'returns'
                ? 'bg-terracotta text-white shadow-sm'
                : 'bg-white border border-sand text-charcoal hover:border-terracotta'
            }`}
          >
            <RotateCcw className="w-4 h-4" />
            Returns ({returnRequests.length})
            {pendingReturnsCount > 0 && (
              <span className="inline-flex items-center gap-1 bg-red-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                <Bell className="w-3 h-3" />
                {pendingReturnsCount} New
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${
              activeTab === 'settings'
                ? 'bg-terracotta text-white shadow-sm'
                : 'bg-white border border-sand text-charcoal hover:border-terracotta'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            Website Content &amp; Settings
          </button>
        </div>

        {/* TAB 1: MANAGE CRAFTS */}
        {activeTab === 'crafts' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Add / Edit Form */}
            <div className="lg:col-span-5">
              <form
                onSubmit={handleSaveCraft}
                className="bg-white rounded-3xl border border-sand p-6 space-y-4 sticky top-24"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-bold text-charcoal">
                    {editingId ? 'Edit Craft Item' : 'Add New Craft'}
                  </h2>
                  {editingId && (
                    <button
                      type="button"
                      onClick={resetCraftForm}
                      className="text-xs font-semibold text-terracotta hover:underline"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  required
                  placeholder="Craft Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-cream/40 focus:outline-none focus:border-terracotta"
                />

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="Price (₹)"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-cream/40 focus:outline-none focus:border-terracotta"
                  />
                  <select
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-sand bg-cream/40 focus:outline-none focus:border-terracotta"
                  >
                    {categories.length === 0 ? (
                      <option value="">No categories yet</option>
                    ) : (
                      categories.map((cat) => (
                        <option key={cat.name} value={cat.name}>
                          {cat.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                {/* Multi-Photo Upload + URL Fallback */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-charcoal/70">
                    <span className="font-semibold">
                      Craft Photos ({images.length}/{MAX_PRODUCT_IMAGES})
                    </span>
                    <span>First photo is the cover</span>
                  </div>

                  {images.length < MAX_PRODUCT_IMAGES && (
                    <>
                      <label className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-semibold rounded-xl border-2 border-dashed border-sand hover:border-terracotta bg-cream/40 cursor-pointer transition-colors text-charcoal">
                        <Upload className="w-4 h-4 text-terracotta" />
                        {uploadingField === 'craft'
                          ? 'Uploading photo(s)...'
                          : 'Upload Photos (Select 1–5)'}
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          disabled={uploadingField !== null}
                          onChange={handleCraftImagesUpload}
                        />
                      </label>

                      <div className="flex gap-2">
                        <input
                          type="url"
                          placeholder="Or paste Image URL & click Add"
                          value={manualImageUrl}
                          onChange={(e) => setManualImageUrl(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddManualImageUrl();
                            }
                          }}
                          className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-sand bg-cream/40 focus:outline-none focus:border-terracotta"
                        />
                        <button
                          type="button"
                          onClick={handleAddManualImageUrl}
                          className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-sand hover:border-terracotta hover:text-terracotta transition-colors"
                        >
                          Add
                        </button>
                      </div>
                    </>
                  )}

                  {images.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 pt-1">
                      {images.map((url, idx) => (
                        <div
                          key={`${url}-${idx}`}
                          className={`relative group aspect-square rounded-xl overflow-hidden border-2 ${
                            idx === 0 ? 'border-terracotta' : 'border-sand'
                          } bg-cream`}
                        >
                          <img
                            src={url}
                            alt={`Craft ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />

                          {idx === 0 && (
                            <span className="absolute bottom-1 left-1 bg-terracotta text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-md">
                              Cover
                            </span>
                          )}

                          <div className="absolute inset-0 bg-charcoal/40 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex items-start justify-between p-1">
                            {idx !== 0 ? (
                              <button
                                type="button"
                                onClick={() => handleSetCoverImage(idx)}
                                title="Set as Cover Photo"
                                className="p-1 rounded-full bg-white/90 text-charcoal hover:text-terracotta"
                              >
                                <Star className="w-3 h-3" />
                              </button>
                            ) : (
                              <span />
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemoveCraftImage(idx)}
                              title="Remove Photo"
                              className="p-1 rounded-full bg-white/90 text-red-600 hover:bg-red-50"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Maker Name"
                    value={artisanName}
                    onChange={(e) => setArtisanName(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-cream/40 focus:outline-none focus:border-terracotta"
                  />
                  <input
                    type="text"
                    required
                    placeholder="City / Location"
                    value={artisanLocation}
                    onChange={(e) => setArtisanLocation(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-cream/40 focus:outline-none focus:border-terracotta"
                  />
                </div>

                <textarea
                  required
                  rows={3}
                  placeholder="Craft description, materials, dimensions..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-cream/40 focus:outline-none focus:border-terracotta resize-none"
                />

                <button
                  type="submit"
                  disabled={savingCraft || uploadingField !== null}
                  className="w-full inline-flex items-center justify-center gap-2 bg-terracotta hover:bg-terracotta-dark disabled:opacity-60 text-white font-semibold py-3 rounded-full transition-colors"
                >
                  {editingId ? (
                    <>
                      <Save className="w-4 h-4" />
                      {savingCraft ? 'Updating...' : 'Save Changes'}
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      {savingCraft ? 'Publishing...' : 'Add Craft to Store'}
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Right: Existing Crafts List */}
            <div className="lg:col-span-7 space-y-3">
              {products.map((product) => (
                <div
                  key={product._id}
                  className="bg-white rounded-2xl border border-sand p-4 flex items-center gap-4"
                >
                  <div className="relative shrink-0">
                    <img
                      src={product.images[0]}
                      alt={product.title}
                      className="w-20 h-20 rounded-xl object-cover bg-sand/30"
                    />
                    {product.images.length > 1 && (
                      <span className="absolute bottom-1 right-1 bg-charcoal/75 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-md">
                        {product.images.length} pics
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-medium text-terracotta uppercase tracking-wider">
                      {product.category}
                    </span>
                    <h3 className="font-serif font-bold text-charcoal truncate">
                      {product.title}
                    </h3>
                    <p className="text-sm font-semibold text-charcoal/80">
                      ₹{product.price}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleEditClick(product)}
                      className="p-2 rounded-xl border border-sand hover:border-terracotta hover:text-terracotta transition-colors"
                      title="Edit Craft"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteCraft(product._id)}
                      className="p-2 rounded-xl border border-sand hover:border-red-500 hover:text-red-600 transition-colors"
                      title="Delete Craft"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: MANAGE CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Add Category Form */}
            <div className="lg:col-span-5">
              <form
                onSubmit={handleAddCategory}
                className="bg-white rounded-3xl border border-sand p-6 space-y-4 sticky top-24"
              >
                <h2 className="font-serif text-xl font-bold text-charcoal">
                  Add New Category
                </h2>

                <input
                  type="text"
                  required
                  placeholder="Category Name (e.g. Clay Pottery)"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-cream/40 focus:outline-none focus:border-terracotta"
                />

                <div className="space-y-2">
                  <label className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-semibold rounded-xl border-2 border-dashed border-sand hover:border-terracotta bg-cream/40 cursor-pointer transition-colors text-charcoal">
                    <Upload className="w-4 h-4 text-terracotta" />
                    {uploadingField === 'category'
                      ? 'Uploading photo...'
                      : 'Upload Category Image (Phone / PC)'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploadingField !== null}
                      onChange={(e) =>
                        handleImageUpload(e, 'category', setNewCategoryImage)
                      }
                    />
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="Or paste Category Image URL"
                    value={newCategoryImage}
                    onChange={(e) => setNewCategoryImage(e.target.value)}
                    className="w-full px-4 py-2 text-xs rounded-xl border border-sand bg-cream/40 focus:outline-none focus:border-terracotta"
                  />
                </div>

                {newCategoryImage && (
                  <img
                    src={newCategoryImage}
                    alt="Category preview"
                    className="w-full h-36 object-cover rounded-xl border border-sand"
                  />
                )}

                <button
                  type="submit"
                  disabled={savingCategories || uploadingField !== null}
                  className="w-full inline-flex items-center justify-center gap-2 bg-terracotta hover:bg-terracotta-dark disabled:opacity-60 text-white font-semibold py-3 rounded-full transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  {savingCategories ? 'Saving...' : 'Add Category'}
                </button>
              </form>
            </div>

            {/* Right: Existing Categories List */}
            <div className="lg:col-span-7 space-y-3">
              {categories.length === 0 ? (
                <div className="bg-white rounded-3xl border border-sand p-10 text-center">
                  <p className="font-serif text-lg font-bold text-charcoal">
                    No categories yet
                  </p>
                  <p className="text-sm text-charcoal/60 mt-1">
                    Add your first category with a photo using the form on the
                    left.
                  </p>
                </div>
              ) : (
                categories.map((cat) => (
                  <div
                    key={cat.name}
                    className="bg-white rounded-2xl border border-sand p-4 flex items-center gap-4"
                  >
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-20 h-16 rounded-xl object-cover bg-sand/30 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-serif font-bold text-charcoal truncate">
                        {cat.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      disabled={savingCategories}
                      onClick={() => handleRemoveCategory(cat.name)}
                      className="p-2 rounded-xl border border-sand hover:border-red-500 hover:text-red-600 transition-colors shrink-0"
                      title="Remove Category"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: CUSTOMER ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-4 max-w-5xl">
            {loadingOrders ? (
              <p className="text-sm text-charcoal/60 py-10 text-center">
                Loading orders...
              </p>
            ) : orders.length === 0 ? (
              <div className="bg-white rounded-3xl border border-sand p-10 text-center">
                <ShoppingBag className="w-10 h-10 text-sand mx-auto mb-3" />
                <p className="font-serif text-lg font-bold text-charcoal">
                  No orders yet
                </p>
                <p className="text-sm text-charcoal/60 mt-1">
                  Customer orders placed through checkout will appear here.
                </p>
              </div>
            ) : (
              orders.map((order) => {
                const orderCode = order._id.slice(-6).toUpperCase();
                const cleanPhone = order.shippingAddress.whatsappPhone.replace(
                  /\D/g,
                  ''
                );
                const waMessage = encodeURIComponent(
                  `Hi ${order.shippingAddress.fullName}, your order #${orderCode} at ${settings.storeName} is now "${order.orderStatus}".`
                );

                return (
                  <div
                    key={order._id}
                    className="bg-white rounded-2xl border border-sand p-5 space-y-4"
                  >
                    {/* Header Row */}
                    <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-sand/70">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <h3 className="font-serif text-lg font-bold text-charcoal">
                            Order #{orderCode}
                          </h3>
                          <span
                            className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                              order.isPaid
                                ? 'bg-green-100 text-green-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {order.isPaid ? 'Paid' : 'Unpaid'}
                          </span>
                        </div>
                        <p className="text-xs text-charcoal/60 mt-0.5">
                          {new Date(order.createdAt).toLocaleDateString(
                            'en-IN',
                            {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            }
                          )}
                        </p>
                      </div>

                      <p className="text-lg font-bold text-charcoal">
                        ₹{order.totalPrice}
                      </p>
                    </div>

                    {/* Customer & Items Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="text-xs text-charcoal/75 space-y-1 bg-cream/50 rounded-xl p-3.5 border border-sand/60">
                        <p className="font-semibold text-charcoal text-sm">
                          {order.shippingAddress.fullName}
                        </p>
                        <p>{order.shippingAddress.whatsappPhone}</p>
                        <p>
                          {order.shippingAddress.address},{' '}
                          {order.shippingAddress.city} -{' '}
                          {order.shippingAddress.pincode}
                        </p>
                        {order.giftMessage && (
                          <p className="pt-1 italic text-terracotta">
                            Gift note: &ldquo;{order.giftMessage}&rdquo;
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        {order.orderItems.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-3">
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-11 h-11 rounded-lg object-cover bg-sand/30 shrink-0"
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
                    </div>

                    {/* Controls Row */}
                    <div className="pt-3 border-t border-sand/70 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <select
                          value={order.orderStatus}
                          onChange={(e) =>
                            handleOrderUpdate(order._id, {
                              orderStatus: e.target.value as OrderStatus,
                            })
                          }
                          className="px-3.5 py-2 text-xs font-semibold rounded-full border border-sand bg-cream/60 text-charcoal focus:outline-none focus:border-terracotta"
                        >
                          {ORDER_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() =>
                            handleOrderUpdate(order._id, {
                              isPaid: !order.isPaid,
                            })
                          }
                          className={`text-xs font-semibold px-4 py-2 rounded-full border transition-colors ${
                            order.isPaid
                              ? 'bg-white border-sand text-charcoal/75 hover:border-amber-400'
                              : 'bg-green-600 border-green-600 text-white hover:bg-green-700'
                          }`}
                        >
                          {order.isPaid ? 'Mark Unpaid' : 'Mark as Paid'}
                        </button>
                      </div>

                      <a
                        href={`https://wa.me/${cleanPhone}?text=${waMessage}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-semibold px-4 py-2 rounded-full transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Update on WhatsApp
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 4: RETURN REQUESTS */}
        {activeTab === 'returns' && (
          <div className="space-y-4 max-w-4xl">
            {returnRequests.length === 0 ? (
              <div className="bg-white rounded-3xl border border-sand p-10 text-center">
                <RotateCcw className="w-10 h-10 text-sand mx-auto mb-3" />
                <p className="font-serif text-lg font-bold text-charcoal">
                  No return requests yet
                </p>
                <p className="text-sm text-charcoal/60 mt-1">
                  When a customer submits a return request, it will appear here
                  for approval.
                </p>
              </div>
            ) : (
              returnRequests.map((req) => {
                const cleanPhone = req.customerPhone.replace(/\D/g, '');
                const waMessage = encodeURIComponent(
                  `Hi ${req.customerName}, regarding your return request for "${req.productTitle}" at ${settings.storeName}: your request has been ${req.status.toLowerCase()}.`
                );

                return (
                  <div
                    key={req._id}
                    className="bg-white rounded-2xl border border-sand p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-serif text-lg font-bold text-charcoal">
                          {req.productTitle}
                        </h3>
                        <span
                          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                            req.status === 'Pending'
                              ? 'bg-amber-100 text-amber-800'
                              : req.status === 'Approved'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {req.status}
                        </span>
                      </div>

                      <p className="text-xs text-charcoal/70">
                        <strong>{req.customerName}</strong> •{' '}
                        {req.customerPhone}
                        {req.customerEmail ? ` • ${req.customerEmail}` : ''} •
                        Order Date: {req.orderDate}
                      </p>

                      <p className="text-sm text-charcoal/85 bg-cream/60 rounded-xl px-3.5 py-2 border border-sand/60">
                        &ldquo;{req.reason}&rdquo;
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {req.status === 'Pending' && (
                        <>
                          <button
                            onClick={() =>
                              handleReturnStatus(req._id, 'Approved')
                            }
                            className="inline-flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold px-4 py-2 rounded-full transition-colors"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Accept
                          </button>
                          <button
                            onClick={() =>
                              handleReturnStatus(req._id, 'Rejected')
                            }
                            className="inline-flex items-center gap-1.5 bg-white border border-red-300 text-red-600 hover:bg-red-50 text-xs font-semibold px-4 py-2 rounded-full transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        </>
                      )}

                      <a
                        href={`https://wa.me/${cleanPhone}?text=${waMessage}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-semibold px-3.5 py-2 rounded-full transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 5: WEBSITE CONTENT & SETTINGS */}
        {activeTab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-white rounded-3xl border border-sand p-6 sm:p-8 max-w-3xl space-y-6"
          >
            <h2 className="font-serif text-2xl font-bold text-charcoal">
              Customize Website Content, Images &amp; Brand Info
            </h2>

            {/* Store Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-charcoal/70 mb-1.5">
                  Store Name
                </label>
                <input
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-cream/40 focus:outline-none focus:border-terracotta"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal/70 mb-1.5">
                  WhatsApp Number (with 91, no +)
                </label>
                <input
                  type="text"
                  required
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-cream/40 focus:outline-none focus:border-terracotta"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal/70 mb-1.5">
                Instagram Profile URL
              </label>
              <input
                type="url"
                placeholder="https://instagram.com/yourhandle"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-cream/40 focus:outline-none focus:border-terracotta"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal/70 mb-1.5">
                Store Tagline (Footer Info)
              </label>
              <input
                type="text"
                value={storeTagline}
                onChange={(e) => setStoreTagline(e.target.value)}
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-cream/40 focus:outline-none focus:border-terracotta"
              />
            </div>

            {/* Hero Section Content & Image */}
            <div className="space-y-3 pt-4 border-t border-sand/70">
              <h3 className="font-serif text-lg font-bold text-charcoal">
                Homepage Hero Section
              </h3>

              <div>
                <label className="block text-xs font-semibold text-charcoal/70 mb-1.5">
                  Hero Headline
                </label>
                <input
                  type="text"
                  value={heroTitle}
                  onChange={(e) => setHeroTitle(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-cream/40 focus:outline-none focus:border-terracotta"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal/70 mb-1.5">
                  Hero Subtitle
                </label>
                <textarea
                  rows={2}
                  value={heroSubtitle}
                  onChange={(e) => setHeroSubtitle(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-cream/40 focus:outline-none focus:border-terracotta resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-charcoal/70">
                  Homepage Hero Banner Image
                </label>
                <label className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-semibold rounded-xl border-2 border-dashed border-sand hover:border-terracotta bg-cream/40 cursor-pointer transition-colors text-charcoal">
                  <Upload className="w-4 h-4 text-terracotta" />
                  {uploadingField === 'hero'
                    ? 'Uploading banner...'
                    : 'Upload Hero Banner (Phone / PC)'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingField !== null}
                    onChange={(e) => handleImageUpload(e, 'hero', setHeroImage)}
                  />
                </label>
                <input
                  type="url"
                  required
                  placeholder="Or paste Hero Image URL"
                  value={heroImage}
                  onChange={(e) => setHeroImage(e.target.value)}
                  className="w-full px-4 py-2 text-xs rounded-xl border border-sand bg-cream/40 focus:outline-none focus:border-terracotta"
                />
                {heroImage && (
                  <img
                    src={heroImage}
                    alt="Hero preview"
                    className="w-full h-52 object-cover rounded-2xl border border-sand"
                  />
                )}
              </div>
            </div>

            {/* About the Maker Content & Image */}
            <div className="space-y-3 pt-4 border-t border-sand/70">
              <h3 className="font-serif text-lg font-bold text-charcoal">
                About the Maker Section
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-charcoal/70 mb-1.5">
                    Maker Name
                  </label>
                  <input
                    type="text"
                    value={makerName}
                    onChange={(e) => setMakerName(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-cream/40 focus:outline-none focus:border-terracotta"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal/70 mb-1.5">
                    Maker Role / Title
                  </label>
                  <input
                    type="text"
                    value={makerTitle}
                    onChange={(e) => setMakerTitle(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-cream/40 focus:outline-none focus:border-terracotta"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal/70 mb-1.5">
                  Maker Bio / Story
                </label>
                <textarea
                  rows={4}
                  value={makerBio}
                  onChange={(e) => setMakerBio(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-sand bg-cream/40 focus:outline-none focus:border-terracotta resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-charcoal/70">
                  &quot;About the Maker&quot; Photo
                </label>
                <label className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-semibold rounded-xl border-2 border-dashed border-sand hover:border-terracotta bg-cream/40 cursor-pointer transition-colors text-charcoal">
                  <Upload className="w-4 h-4 text-terracotta" />
                  {uploadingField === 'maker'
                    ? 'Uploading photo...'
                    : 'Upload Maker Photo (Phone / PC)'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingField !== null}
                    onChange={(e) =>
                      handleImageUpload(e, 'maker', setMakerImage)
                    }
                  />
                </label>
                <input
                  type="url"
                  required
                  placeholder="Or paste Maker Photo URL"
                  value={makerImage}
                  onChange={(e) => setMakerImage(e.target.value)}
                  className="w-full px-4 py-2 text-xs rounded-xl border border-sand bg-cream/40 focus:outline-none focus:border-terracotta"
                />
                {makerImage && (
                  <img
                    src={makerImage}
                    alt="Maker preview"
                    className="w-48 h-56 object-cover rounded-2xl border border-sand"
                  />
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={savingSettings || uploadingField !== null}
              className="inline-flex items-center gap-2 bg-terracotta hover:bg-terracotta-dark disabled:opacity-60 text-white font-semibold px-8 py-3 rounded-full transition-colors shadow-sm"
            >
              <Save className="w-4 h-4" />
              {savingSettings ? 'Saving...' : 'Save Website Settings'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;