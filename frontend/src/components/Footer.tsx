import React from "react";
import { MessageCircle, Heart, ArrowUp } from "lucide-react";
import type { CategoryItem } from "../types";

interface FooterProps {
  storeName: string;
  storeTagline?: string;
  whatsappNumber: string;
  instagramUrl?: string;
  categories: CategoryItem[];
  onSelectCategory: (category: string | null) => void;
  onOpenReturns: () => void;
}

const Footer: React.FC<FooterProps> = ({
  storeName,
  storeTagline = "Thoughtfully handcrafted in small batches. Custom colors, personalized gifts, and handmade decor crafted with care.",
  whatsappNumber,
  instagramUrl = "https://instagram.com",
  categories,
  onSelectCategory,
  onOpenReturns,
}) => {
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Hi! I'm visiting ${storeName} and have a question about your handmade crafts.`,
  )}`;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-white text-charcoal">
      {/* Moving Rainbow Top Ribbon */}
      <div className="h-1 w-full rainbow-bar" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <button
              onClick={() => {
                onSelectCategory(null);
                scrollToTop();
              }}
              className="font-serif text-2xl font-bold rainbow-text hover:opacity-85 transition-opacity"
            >
              {storeName}
            </button>
            <p className="text-sm text-charcoal/70 leading-relaxed max-w-sm">
              {storeTagline}
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-semibold px-4 py-2 rounded-full transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>
              {instagramUrl && (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="p-2 rounded-full border border-sand hover:border-terracotta hover:text-terracotta transition-colors"
                >
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </a>
              )}
            </div>
          </div>

          {/* Categories Column */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="font-serif text-base font-bold text-charcoal">
              Shop Categories
            </h3>
            <ul className="space-y-2 text-sm text-charcoal/70">
              <li>
                <button
                  onClick={() => {
                    onSelectCategory(null);
                    scrollToTop();
                  }}
                  className="hover:text-terracotta transition-colors"
                >
                  All Handcrafted Items
                </button>
              </li>
              {categories.map((cat) => (
                <li key={cat.name}>
                  <button
                    onClick={() => {
                      onSelectCategory(cat.name);
                      scrollToTop();
                    }}
                    className="hover:text-terracotta transition-colors"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links Column */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-serif text-base font-bold text-charcoal">
              Explore
            </h3>
            <ul className="space-y-2 text-sm text-charcoal/70">
              <li>
                <a
                  href="#artisans"
                  className="hover:text-terracotta transition-colors"
                >
                  Meet the Maker
                </a>
              </li>
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-terracotta transition-colors"
                >
                  Custom &amp; Bulk Orders
                </a>
              </li>
              <li>
                <button
                  onClick={onOpenReturns}
                  className="hover:text-terracotta transition-colors"
                >
                  Return Policy &amp; Requests
                </button>
              </li>
              <li>
                <button
                  onClick={scrollToTop}
                  className="inline-flex items-center gap-1 hover:text-terracotta transition-colors"
                >
                  Back to top
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-10 pt-6 border-t border-sand/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-charcoal/60">
          <p>
            © {new Date().getFullYear()} {storeName}. All rights reserved.
          </p>
          <p className="inline-flex items-center gap-1">
            Handmade with{" "}
            <Heart className="w-3.5 h-3.5 text-terracotta fill-terracotta" /> in
            India
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;