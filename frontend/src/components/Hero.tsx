import React from 'react';
import { Play } from 'lucide-react';

interface HeroProps {
  heroImage: string;
  heroTitle?: string;
  heroSubtitle?: string;
  onExploreClick: () => void;
  onDIYClick: () => void;
}

const Hero: React.FC<HeroProps> = ({
  heroImage,
  heroTitle = 'Handcrafted with Love & Tradition',
  heroSubtitle = 'Discover unique, small-batch handmade crafts, home decor, and creative DIY kits made right from our studio.',
  onExploreClick,
  onDIYClick,
}) => {
  return (
    <section className="relative overflow-hidden rainbow-aura">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-5 space-y-6">
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-bold leading-[1.12] text-charcoal">
              {heroTitle}
            </h1>

            <p className="text-base sm:text-lg text-charcoal/75 leading-relaxed">
              {heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={onExploreClick}
                className="bg-terracotta hover:bg-terracotta-dark text-white font-semibold px-6 py-3 rounded-full transition-all shadow-sm rainbow-hover"
              >
                Shop Crafty Toys
              </button>

              <button
                onClick={onDIYClick}
                className="border border-charcoal/25 hover:border-terracotta text-charcoal font-medium px-6 py-3 rounded-full transition-colors bg-white/75 backdrop-blur-xs"
              >
                Explore DIY Kits
              </button>

              <a
                href="#artisans"
                className="inline-flex items-center gap-2 text-sm font-medium text-charcoal/80 hover:text-terracotta px-2 py-2 transition-colors"
              >
                <span className="w-8 h-8 rounded-full bg-terracotta/15 text-terracotta flex items-center justify-center">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </span>
                Meet the maker
              </a>
            </div>
          </div>

          {/* Right Lifestyle Image with Moving Rainbow Frame */}
          <div className="lg:col-span-7">
            <div className="p-[3px] rounded-[30px] rainbow-bar shadow-md">
              <div className="relative rounded-[27px] overflow-hidden aspect-[16/10] bg-sand/40">
                <img
                  src={heroImage}
                  alt="Handcrafted wooden and knitted toys"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;