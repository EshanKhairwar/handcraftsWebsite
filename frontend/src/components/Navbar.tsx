import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  LogOut,
  X,
  ChevronDown,
  LayoutDashboard,
  Menu,
  Package,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { CategoryItem } from '../types';

interface NavbarProps {
  storeName: string;
  cartCount: number;
  wishlistCount: number;
  pendingReturnsCount?: number;
  searchQuery: string;
  categories: CategoryItem[];
  onSearchChange: (query: string) => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenOrders: () => void;
  onOpenAuth: () => void;
  onOpenAdmin: () => void;
  onSelectCategory: (category: string | null) => void;
}

const Navbar: React.FC<NavbarProps> = ({
  storeName,
  cartCount,
  wishlistCount,
  pendingReturnsCount = 0,
  searchQuery,
  categories = [],
  onSearchChange,
  onOpenCart,
  onOpenWishlist,
  onOpenOrders,
  onOpenAuth,
  onOpenAdmin,
  onSelectCategory,
}) => {
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close user dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const firstName = user?.name?.split(' ')[0] || 'User';
  const initial = firstName.charAt(0).toUpperCase();

  const handleMobileCategoryClick = (category: string | null) => {
    onSelectCategory(category);
    setIsMobileNavOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur-md border-b border-sand">
      {/* Moving Rainbow Top Ribbon */}
      <div className="h-1 w-full rainbow-bar" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3">
        {/* Left: Mobile Menu Button + Brand Logo */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setIsMobileNavOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 -ml-2 rounded-full hover:bg-sand/60 transition-colors shrink-0"
          >
            {isMobileNavOpen ? (
              <X className="w-5 h-5 text-charcoal" />
            ) : (
              <Menu className="w-5 h-5 text-charcoal" />
            )}
          </button>

          <button
            onClick={() => {
              onSelectCategory(null);
              onSearchChange('');
              setIsMobileNavOpen(false);
            }}
            className="font-serif text-lg sm:text-xl xl:text-2xl font-bold rainbow-text tracking-tight hover:opacity-85 transition-opacity whitespace-nowrap truncate"
          >
            {storeName}
          </button>
        </div>

        {/* Center Navigation Links (Desktop) */}
        <nav className="hidden lg:flex items-center gap-6 xl:gap-8 text-sm font-medium text-charcoal/80">
          {categories.slice(0, 3).map((cat) => (
            <button
              key={cat.name}
              onClick={() => onSelectCategory(cat.name)}
              className="whitespace-nowrap hover:text-terracotta transition-colors"
            >
              {cat.name}
            </button>
          ))}
          <a
            href="#artisans"
            className="whitespace-nowrap hover:text-terracotta transition-colors"
          >
            Meet the Maker
          </a>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Desktop Search Input */}
          <div className="hidden md:flex items-center bg-white border border-sand rounded-full px-3.5 py-2 w-44 xl:w-56 focus-within:border-terracotta focus-within:ring-2 focus-within:ring-terracotta/15 transition-all">
            <Search className="w-4 h-4 text-charcoal/45 mr-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search crafts..."
              className="bg-transparent text-sm outline-none w-full placeholder:text-charcoal/40"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="text-charcoal/40 hover:text-terracotta ml-1 shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Wishlist Icon */}
          <button
            onClick={onOpenWishlist}
            aria-label="Wishlist"
            className="relative p-2 rounded-full hover:bg-sand/60 transition-colors shrink-0"
          >
            <Heart
              className={`w-5 h-5 transition-colors ${
                wishlistCount > 0
                  ? 'text-terracotta fill-terracotta'
                  : 'text-charcoal'
              }`}
            />
            {wishlistCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-terracotta text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-xs">
                {wishlistCount}
              </span>
            )}
          </button>

          {/* User Account / Profile Dropdown */}
          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setIsMenuOpen((prev) => !prev)}
                className="flex items-center gap-1.5 sm:gap-2 bg-white border border-sand hover:border-terracotta/60 rounded-full pl-1.5 pr-2.5 sm:pr-3 py-1 transition-all shadow-xs whitespace-nowrap"
              >
                <span className="w-7 h-7 rounded-full bg-terracotta text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {initial}
                </span>
                <span className="hidden sm:inline text-sm font-medium text-charcoal max-w-[90px] truncate">
                  {firstName}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-charcoal/60 transition-transform ${
                    isMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isMenuOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl border border-sand shadow-lg py-2 z-50">
                  <div className="px-4 py-2 border-b border-sand/70">
                    <p className="text-sm font-semibold text-charcoal truncate">
                      {user.name}
                    </p>
                    <p className="text-xs text-charcoal/55 truncate">
                      {user.email}
                    </p>
                  </div>

                  {user.isAdmin && (
                    <button
                      onClick={() => {
                        setIsMenuOpen(false);
                        onOpenAdmin();
                      }}
                      className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium text-charcoal hover:bg-cream hover:text-terracotta transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <LayoutDashboard className="w-4 h-4" />
                        Admin Studio
                      </span>
                      {pendingReturnsCount > 0 && (
                        <span className="bg-red-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                          {pendingReturnsCount}
                        </span>
                      )}
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      onOpenOrders();
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-charcoal hover:bg-cream hover:text-terracotta transition-colors"
                  >
                    <Package className="w-4 h-4" />
                    My Orders
                  </button>

                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              aria-label="Sign In"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal bg-white border border-sand hover:border-terracotta px-3 sm:px-3.5 py-1.5 rounded-full transition-colors whitespace-nowrap"
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Sign In</span>
            </button>
          )}

          {/* Cart Icon */}
          <button
            onClick={onOpenCart}
            aria-label="Open Cart"
            className="relative p-2 rounded-full hover:bg-sand/60 transition-colors shrink-0"
          >
            <ShoppingBag className="w-5 h-5 text-charcoal" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-terracotta text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-xs">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu & Search */}
      {isMobileNavOpen && (
        <div className="lg:hidden bg-white border-t border-sand px-4 py-4 space-y-4 shadow-md">
          {/* Mobile Search Bar */}
          <div className="md:hidden flex items-center bg-cream/60 border border-sand rounded-full px-3.5 py-2.5 focus-within:border-terracotta">
            <Search className="w-4 h-4 text-charcoal/45 mr-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search handmade crafts..."
              className="bg-transparent text-sm outline-none w-full placeholder:text-charcoal/40"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="text-charcoal/40 hover:text-terracotta ml-1 shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Mobile Category Links */}
          <nav className="flex flex-col space-y-1">
            <button
              onClick={() => handleMobileCategoryClick(null)}
              className="text-left px-3 py-2.5 rounded-xl text-sm font-medium text-charcoal hover:bg-cream hover:text-terracotta transition-colors"
            >
              All Crafts
            </button>

            {categories.map((cat) => (
              <button
                key={cat.name}
                onClick={() => handleMobileCategoryClick(cat.name)}
                className="text-left px-3 py-2.5 rounded-xl text-sm font-medium text-charcoal hover:bg-cream hover:text-terracotta transition-colors"
              >
                {cat.name}
              </button>
            ))}

            <a
              href="#artisans"
              onClick={() => setIsMobileNavOpen(false)}
              className="px-3 py-2.5 rounded-xl text-sm font-medium text-charcoal hover:bg-cream hover:text-terracotta transition-colors"
            >
              Meet the Maker
            </a>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;