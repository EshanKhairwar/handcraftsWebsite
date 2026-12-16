import React from 'react';
import { MessageCircle, Heart } from 'lucide-react';

interface AboutMakerProps {
  makerImage: string;
  makerName?: string;
  makerTitle?: string;
  makerBio?: string;
  whatsappNumber: string;
}

const AboutMaker: React.FC<AboutMakerProps> = ({
  makerImage,
  makerName = 'Rashmi',
  makerTitle = 'Founder & Lead Artisan',
  makerBio = 'Every piece in this store is handcrafted in small batches with attention to detail, warmth, and traditional artistry. Thank you for supporting handmade.',
  whatsappNumber,
}) => {
  const customOrderUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    "Hi! I saw your handmade crafts website and would love to ask about a custom order."
  )}`;

  return (
    <section
      id="artisans"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14"
    >
      <div className="bg-white rounded-[32px] border border-sand p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center shadow-sm">
        {/* Left: Maker Photo */}
        <div className="lg:col-span-5">
          <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-sand/40 border border-sand">
            <img
              src={makerImage}
              alt={`${makerName} crafting by hand`}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Right: Personal Story & Custom Order CTA */}
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-terracotta bg-cream px-3.5 py-1.5 rounded-full border border-sand">
            <Heart className="w-3.5 h-3.5 fill-terracotta" />
            Meet the Maker
          </div>

          <div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal leading-tight">
              {makerName}
            </h2>
            {makerTitle && (
              <p className="text-sm font-medium text-terracotta mt-1">
                {makerTitle}
              </p>
            )}
          </div>

          <p className="text-charcoal/75 leading-relaxed whitespace-pre-line">
            {makerBio}
          </p>

          <p className="text-charcoal/75 leading-relaxed">
            Looking for custom colors, personalized name tags, or bulk birthday
            return gifts? Send a quick message on WhatsApp and we&apos;ll craft
            something special together.
          </p>

          <div className="pt-2">
            <a
              href={customOrderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-semibold px-6 py-3.5 rounded-full transition-colors shadow-sm"
            >
              <MessageCircle className="w-5 h-5" />
              Request a Custom Order on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutMaker;