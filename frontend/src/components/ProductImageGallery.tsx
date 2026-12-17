import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ProductImageGalleryProps {
  images: string[];
  productName: string;
}

const ProductImageGallery: React.FC<ProductImageGalleryProps> = ({
  images,
  productName,
}) => {
  const validImages = images?.length
    ? images
    : ["https://placehold.co/600x600?text=No+Image"];

  const [activeIndex, setActiveIndex] = useState(0);

  // Reset to first photo when switching to a different product
  useEffect(() => {
    setActiveIndex(0);
  }, [images]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? validImages.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === validImages.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="space-y-3">
      {/* Main Active Photo */}
      <div className="relative aspect-square rounded-2xl overflow-hidden bg-cream border border-sand group">
        <img
          src={validImages[activeIndex]}
          alt={`${productName} — view ${activeIndex + 1}`}
          className="w-full h-full object-cover transition-all duration-300"
        />

        {validImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/85 hover:bg-white text-charcoal shadow-sm opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/85 hover:bg-white text-charcoal shadow-sm opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <span className="absolute bottom-3 right-3 bg-charcoal/70 text-white text-xs font-medium px-2.5 py-1 rounded-full backdrop-blur-xs">
              {activeIndex + 1} / {validImages.length}
            </span>
          </>
        )}
      </div>

      {/* Thumbnail Strip */}
      {validImages.length > 1 && (
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          {validImages.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                idx === activeIndex
                  ? "border-terracotta ring-2 ring-terracotta/20"
                  : "border-sand opacity-70 hover:opacity-100"
              }`}
            >
              <img
                src={img}
                alt={`${productName} thumbnail ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductImageGallery;