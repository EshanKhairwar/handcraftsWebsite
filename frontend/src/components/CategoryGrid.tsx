import React from 'react';
import type { CategoryItem } from '../types';

interface CategoryGridProps {
  categories: CategoryItem[];
  selectedCategory: string | null;
  onSelectCategory: (category: string | null) => void;
}

const CategoryGrid: React.FC<CategoryGridProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
}) => {
  if (categories.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
          Shop by Category
        </h2>

        {selectedCategory && (
          <button
            onClick={() => onSelectCategory(null)}
            className="text-sm font-medium text-terracotta hover:underline"
          >
            View All
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.name;
          return (
            <button
              key={cat.name}
              onClick={() => onSelectCategory(isSelected ? null : cat.name)}
              className={`group text-left rounded-2xl overflow-hidden border transition-all bg-white ${
                isSelected
                  ? 'border-terracotta ring-2 ring-terracotta/30 shadow-md'
                  : 'border-sand hover:border-terracotta/60 hover:shadow-sm'
              }`}
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-sand/30">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div
                className={`p-4 transition-colors ${
                  isSelected ? 'bg-terracotta text-white' : 'text-charcoal'
                }`}
              >
                <span className="font-serif font-bold text-base sm:text-lg leading-snug block truncate">
                  {cat.name}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default CategoryGrid;