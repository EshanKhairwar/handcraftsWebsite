import { useState, useEffect, useRef } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import CategoryGrid from "./components/CategoryGrid";
import ProductCard from "./components/ProductCard";
import AboutMaker from "./components/AboutMaker";
import CartDrawer from "./components/CartDrawer";
import WishlistDrawer from "./components/WishlistDrawer";
import MyOrdersModal from "./components/MyOrdersModal";
import ProductDetailModal from "./components/ProductDetailModal";
import CheckoutModal from "./components/CheckoutModal";
import AuthModal from "./components/AuthModal";
import ReturnModal from "./components/ReturnModal";
import AdminDashboard from "./components/AdminDashboard";
import Footer from "./components/Footer";
import { useCart } from "./context/CartContext";
import { useAuth } from "./context/AuthContext";
import type { Product, Review, SiteSettings, ReturnRequest } from "./types";
import { sampleProducts } from "./data/sampleProducts";
import API from "./api/axios";

const DEFAULT_SETTINGS: SiteSettings = {
  storeName: "Handcrafts by Rashmi",
  heroImage:
    "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1200&q=80",
  makerImage:
    "https://images.unsplash.com/photo-1590650153855-d9e808231d41?auto=format&fit=crop&w=800&q=80",
  whatsappNumber: "919876543210",
  categories: [],
  heroTitle: "Handcrafted with Love & Tradition",
  heroSubtitle:
    "Discover unique, small-batch handmade crafts, home decor, and creative DIY kits made right from our studio.",
  makerName: "Rashmi",
  makerTitle: "Founder & Lead Artisan",
  makerBio:
    "Every piece in this store is handcrafted in small batches with attention to detail, warmth, and traditional artistry. Thank you for supporting handmade.",
  storeTagline:
    "Thoughtfully handcrafted decor, gifts, and DIY kits made with care.",
};

interface ReviewApiResponse {
  message: string;
  reviews: Review[];
  rating?: number;
  numReviews?: number;
}

const updateProductQueryParam = (productId: string | null) => {
  const url = new URL(window.location.href);
  if (productId) {
    url.searchParams.set("product", productId);
  } else {
    url.searchParams.delete("product");
  }
  window.history.replaceState({}, "", url.pathname + url.search + url.hash);
};

const getApiErrorMessage = (err: unknown, fallback: string) =>
  (err as { response?: { data?: { message?: string } } })?.response?.data
    ?.message || fallback;

const buildUpdatedProduct = (
  prod: Product,
  updatedReviews: Review[],
  serverRating?: number,
  serverNumReviews?: number,
): Product => {
  const numReviews = serverNumReviews ?? updatedReviews.length;
  const rating =
    serverRating ??
    (updatedReviews.length > 0
      ? updatedReviews.reduce((sum, r) => sum + r.rating, 0) /
        updatedReviews.length
      : 0);

  return {
    ...prod,
    reviews: updatedReviews,
    numReviews,
    rating,
  };
};

function App() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [products, setProducts] = useState<Product[]>(sampleProducts);
  const [hasLoadedProducts, setHasLoadedProducts] = useState(false);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [isAdminView, setIsAdminView] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [returnRequests, setReturnRequests] = useState<ReturnRequest[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("wishlist_ids");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const deepLinkHandledRef = useRef(false);
  const { cartCount, setIsCartOpen } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    localStorage.setItem("wishlist_ids", JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  useEffect(() => {
    const fetchInitialData = async () => {
      const [productsRes, settingsRes] = await Promise.allSettled([
        API.get<Product[]>("/products"),
        API.get<SiteSettings>("/settings"),
      ]);

      if (
        productsRes.status === "fulfilled" &&
        productsRes.value.data?.length > 0
      ) {
        setProducts(productsRes.value.data);
      } else if (productsRes.status === "rejected") {
        console.error("Failed to fetch products:", productsRes.reason);
      }
      setHasLoadedProducts(true);

      if (settingsRes.status === "fulfilled" && settingsRes.value.data) {
        console.log("Loaded settings from API:", settingsRes.value.data);
        setSettings((prev) => ({ ...prev, ...settingsRes.value.data }));
      } else if (settingsRes.status === "rejected") {
        console.error("Failed to fetch settings:", settingsRes.reason);
      }
    };
    fetchInitialData();
  }, []);

  // Auto-open a shared ?product=<id> link after real products have finished loading
  useEffect(() => {
    if (!hasLoadedProducts || deepLinkHandledRef.current) return;
    deepLinkHandledRef.current = true;

    const params = new URLSearchParams(window.location.search);
    const sharedProductId = params.get("product");
    if (!sharedProductId) return;

    const match = products.find((p) => p._id === sharedProductId);
    if (match) {
      setActiveProduct(match);
    } else {
      updateProductQueryParam(null);
    }
  }, [hasLoadedProducts, products]);

  useEffect(() => {
    if (!user?.isAdmin) {
      setReturnRequests([]);
      return;
    }
    API.get<ReturnRequest[]>("/returns")
      .then((res) => setReturnRequests(res.data))
      .catch(() => {});
  }, [user]);

  const handleSelectProduct = (product: Product) => {
    setActiveProduct(product);
    updateProductQueryParam(product._id);
  };

  const handleCloseProductModal = () => {
    setActiveProduct(null);
    updateProductQueryParam(null);
  };

  const toggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [productId, ...prev],
    );
  };

  const syncProductReviews = (
    productId: string,
    updater: (prod: Product) => Product,
  ) => {
    setProducts((prev) =>
      prev.map((prod) => (prod._id === productId ? updater(prod) : prod)),
    );
    setActiveProduct((curr) =>
      curr && curr._id === productId ? updater(curr) : curr,
    );
  };

  const handleAddReview = async (productId: string, newReview: Review) => {
    if (!user && !productId.startsWith("prod-")) {
      alert("Please sign in to submit a review.");
      setIsAuthOpen(true);
      return;
    }

    let serverData: ReviewApiResponse | null = null;

    if (user && !productId.startsWith("prod-")) {
      try {
        const { data } = await API.post<ReviewApiResponse>(
          `/products/${productId}/reviews`,
          {
            rating: newReview.rating,
            comment: newReview.comment,
          },
        );
        if (Array.isArray(data?.reviews)) {
          serverData = data;
        }
      } catch (err) {
        alert(getApiErrorMessage(err, "Could not save review to database."));
        return;
      }
    }

    syncProductReviews(productId, (prod) => {
      const updatedReviews = serverData
        ? [...serverData.reviews].reverse()
        : [
            user ? { ...newReview, name: user.name } : newReview,
            ...prod.reviews,
          ];
      return buildUpdatedProduct(
        prod,
        updatedReviews,
        serverData?.rating,
        serverData?.numReviews,
      );
    });
  };

  const handleEditReview = async (
    productId: string,
    reviewId: string,
    updated: { rating: number; comment: string },
  ): Promise<boolean> => {
    if (!productId.startsWith("prod-")) {
      if (!user) {
        alert("Please sign in to edit your review.");
        setIsAuthOpen(true);
        return false;
      }

      try {
        const { data } = await API.put<ReviewApiResponse>(
          `/products/${productId}/reviews/${reviewId}`,
          updated,
        );
        if (Array.isArray(data?.reviews)) {
          const reversed = [...data.reviews].reverse();
          syncProductReviews(productId, (prod) =>
            buildUpdatedProduct(prod, reversed, data.rating, data.numReviews),
          );
        }
        return true;
      } catch (err) {
        alert(getApiErrorMessage(err, "Could not update review."));
        return false;
      }
    }

    syncProductReviews(productId, (prod) =>
      buildUpdatedProduct(
        prod,
        prod.reviews.map((rev) =>
          rev._id === reviewId
            ? { ...rev, rating: updated.rating, comment: updated.comment }
            : rev,
        ),
      ),
    );
    return true;
  };

  const handleDeleteReview = async (
    productId: string,
    reviewId: string,
  ): Promise<boolean> => {
    if (!productId.startsWith("prod-")) {
      if (!user) {
        alert("Please sign in to delete a review.");
        setIsAuthOpen(true);
        return false;
      }

      try {
        const { data } = await API.delete<ReviewApiResponse>(
          `/products/${productId}/reviews/${reviewId}`,
        );
        if (Array.isArray(data?.reviews)) {
          const reversed = [...data.reviews].reverse();
          syncProductReviews(productId, (prod) =>
            buildUpdatedProduct(prod, reversed, data.rating, data.numReviews),
          );
        }
        return true;
      } catch (err) {
        alert(getApiErrorMessage(err, "Could not delete review."));
        return false;
      }
    }

    syncProductReviews(productId, (prod) =>
      buildUpdatedProduct(
        prod,
        prod.reviews.filter((rev) => rev._id !== reviewId),
      ),
    );
    return true;
  };

  // Render Admin Studio when Admin clicks Admin Studio in the profile menu
  if (isAdminView && user?.isAdmin) {
    return (
      <AdminDashboard
        products={products}
        setProducts={setProducts}
        settings={settings}
        setSettings={setSettings}
        returnRequests={returnRequests}
        setReturnRequests={setReturnRequests}
        onBackToStore={() => setIsAdminView(false)}
      />
    );
  }

  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory
      ? p.category === selectedCategory
      : true;
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch = query
      ? p.title.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
      : true;
    return matchesCategory && matchesSearch;
  });

  const wishlistProducts = products.filter((p) =>
    wishlistIds.includes(p._id),
  );

  const pendingReturnsCount = returnRequests.filter(
    (r) => r.status === "Pending",
  ).length;

  return (
    <div className="min-h-screen flex flex-col bg-cream text-charcoal">
      <Navbar
        storeName={settings.storeName}
        cartCount={cartCount}
        wishlistCount={wishlistProducts.length}
        pendingReturnsCount={pendingReturnsCount}
        searchQuery={searchQuery}
        categories={settings.categories || []}
        onSearchChange={setSearchQuery}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenOrders={() => setIsOrdersOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenAdmin={() => setIsAdminView(true)}
        onSelectCategory={setSelectedCategory}
      />

      <main className="flex-1 pb-20">
        <Hero
          heroImage={settings.heroImage}
          heroTitle={settings.heroTitle}
          heroSubtitle={settings.heroSubtitle}
          onExploreClick={() => {
            setSelectedCategory(null);
            setSearchQuery("");
          }}
          onDIYClick={() => setSelectedCategory("Creative DIY Kits")}
        />

        <CategoryGrid
          categories={settings.categories || []}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        {/* Product Grid Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="mb-6">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
              {searchQuery.trim()
                ? `Results for "${searchQuery.trim()}"`
                : selectedCategory
                  ? selectedCategory
                  : "Handcrafted Favorites"}
            </h2>
            <span className="text-sm text-charcoal/60">
              {filteredProducts.length} items
            </span>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onSelectProduct={handleSelectProduct}
                  isWishlisted={wishlistIds.includes(product._id)}
                  onToggleWishlist={toggleWishlist}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-3xl border border-sand">
              <p className="font-serif text-xl font-bold text-charcoal mb-2">
                No crafts found
              </p>
              <p className="text-sm text-charcoal/60 mb-4">
                Try a different keyword or clear your filters.
              </p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory(null);
                }}
                className="bg-terracotta hover:bg-terracotta-dark text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
              >
                Show All Crafts
              </button>
            </div>
          )}
        </section>

        <AboutMaker
          makerImage={settings.makerImage}
          makerName={settings.makerName}
          makerTitle={settings.makerTitle}
          makerBio={settings.makerBio}
          whatsappNumber={settings.whatsappNumber}
        />
      </main>

      <Footer
        storeName={settings.storeName}
        storeTagline={settings.storeTagline}
        whatsappNumber={settings.whatsappNumber}
        instagramUrl={settings.instagramUrl}
        categories={settings.categories || []}
        onSelectCategory={setSelectedCategory}
        onOpenReturns={() => setIsReturnModalOpen(true)}
      />

      <CartDrawer onProceedToCheckout={() => setIsCheckoutOpen(true)} />

      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        items={wishlistProducts}
        onRemove={toggleWishlist}
        onSelectProduct={handleSelectProduct}
      />

      <MyOrdersModal
        isOpen={isOrdersOpen}
        onClose={() => setIsOrdersOpen(false)}
      />

      <ProductDetailModal
        product={activeProduct}
        onClose={handleCloseProductModal}
        onAddReview={handleAddReview}
        onEditReview={handleEditReview}
        onDeleteReview={handleDeleteReview}
        currentUserId={user?._id}
        isAdmin={Boolean(user?.isAdmin)}
        storeName={settings.storeName}
        isWishlisted={
          activeProduct ? wishlistIds.includes(activeProduct._id) : false
        }
        onToggleWishlist={toggleWishlist}
        allProducts={products}
        onSelectProduct={handleSelectProduct}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
      />

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />

      <ReturnModal
        isOpen={isReturnModalOpen}
        onClose={() => setIsReturnModalOpen(false)}
        storeName={settings.storeName}
        products={products}
      />
    </div>
  );
}

export default App;