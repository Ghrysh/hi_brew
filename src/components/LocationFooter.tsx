import React from 'react';
import { Clock, Instagram, MapPin, MessageCircle } from 'lucide-react';
import { BRAND_INFO } from '../data/menuData';
import { HiBrewWordmark, StretchingCatIcon } from './BrandMark';
import { useHiBrew } from '../store/useHiBrewStore';

export const LocationFooter: React.FC = () => {
  const { setActivePage, setIsReserveOpen } = useHiBrew();

  return (
    <footer id="visit" className="w-full bg-[#362619] text-[#F5F2EB] border-t border-white/10">
      <div className="w-full px-5 sm:px-8 lg:px-12 py-14 sm:py-16">
        <div className="grid md:grid-cols-12 gap-10 pb-12 border-b border-white/12">
          {/* Brand */}
          <div className="md:col-span-5 space-y-4">
            <HiBrewWordmark tone="light" showSubtitle className="text-3xl" />
            <p className="font-serif italic text-2xl text-[#D7DFC6]">
              “{BRAND_INFO.tagline}”
            </p>
            <p className="text-xs sm:text-sm text-[#F5F2EB]/65 leading-relaxed max-w-sm">
              Since 2018, at the foot of Boscha. A quiet neighborhood coffee shop, bakery, and
              comfort kitchen in Bandung.
            </p>
          </div>

          {/* Visit */}
          <div className="md:col-span-4 space-y-3 text-sm">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#C6D0B1]">
              Visit Us
            </p>
            <div className="flex items-start gap-2.5 text-[#F5F2EB]/85">
              <MapPin className="w-4 h-4 text-[#9AA879] shrink-0 mt-0.5" />
              <span>{BRAND_INFO.address}</span>
            </div>
            <div className="flex items-center gap-2.5 text-[#F5F2EB]/85">
              <Clock className="w-4 h-4 text-[#9AA879] shrink-0" />
              <span>{BRAND_INFO.hours}</span>
            </div>
            <a
              href={BRAND_INFO.whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 text-[#F5F2EB]/85 hover:text-white transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#9AA879] shrink-0" />
              <span className="font-mono">RSVP {BRAND_INFO.whatsapp}</span>
            </a>
            <a
              href={BRAND_INFO.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 text-[#F5F2EB]/85 hover:text-white transition-colors"
            >
              <Instagram className="w-4 h-4 text-[#9AA879] shrink-0" />
              <span>{BRAND_INFO.instagram}</span>
            </a>
          </div>

          {/* Links & Cat */}
          <div className="md:col-span-3 flex flex-col justify-between items-start md:items-end gap-6">
            <div className="space-y-2 md:text-right">
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#C6D0B1]">
                Navigate
              </p>
              <div className="flex flex-col items-start md:items-end gap-1.5 text-sm text-[#F5F2EB]/75">
                <a href="#story" className="hover:text-white">
                  Our Story
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setActivePage('qr-order');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-white cursor-pointer"
                >
                  Order Menu
                </button>
                <button
                  type="button"
                  onClick={() => setIsReserveOpen(true)}
                  className="hover:text-white cursor-pointer"
                >
                  Reserve a Table
                </button>
              </div>
            </div>
            <StretchingCatIcon className="w-14 h-10 text-[#9AA879]" />
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#F5F2EB]/45">
          <p>© {new Date().getFullYear()} Hi Brew Coffee &amp; Cuisine</p>
          <p className="font-mono">Jl. Boscha No. 43 · Bandung</p>
        </div>
      </div>
    </footer>
  );
};
