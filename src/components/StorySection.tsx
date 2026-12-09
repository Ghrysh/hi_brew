import React from 'react';
import { motion } from 'framer-motion';
import { BRAND_INFO } from '../data/menuData';
import { HiBrewWordmark, StretchingCatIcon } from './BrandMark';

const EASE_CALM = [0.22, 1, 0.36, 1] as const;

export const StorySection: React.FC = () => {
  return (
    <section id="story" className="w-full bg-[#ECE7DC]/70 border-b border-[#E0D9CE]">
      <div className="w-full px-5 sm:px-8 lg:px-12 py-16 sm:py-24">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left: Faithful Hi Brew Olive Cover Block (Calm, Clean, Iconic) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.9, ease: EASE_CALM }}
            className="lg:col-span-5 rounded-[24px] bg-[#6E7854] text-[#F5F2EB] p-8 sm:p-12 flex flex-col justify-between min-h-[420px]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#F5F2EB]/75">
                Our Story · Est. 2018
              </span>
              <HiBrewWordmark tone="light" className="text-xl" />
            </div>

            <div className="space-y-5 my-8">
              <h2 className="font-display font-black text-3xl sm:text-4xl leading-[1.08]">
                A second home for{' '}
                <span className="font-serif italic font-normal text-[1.12em]">Anak Rumahan</span>.
              </h2>
              <p className="text-sm sm:text-[15px] text-[#F5F2EB]/88 leading-[1.8]">
                {BRAND_INFO.story}
              </p>
            </div>

            <div className="pt-6 border-t border-white/20 flex items-end justify-between">
              <p className="font-serif italic text-2xl text-[#F5F2EB]">
                “{BRAND_INFO.tagline}”
              </p>
              <StretchingCatIcon className="w-14 h-10 text-[#1E1813] shrink-0" />
            </div>
          </motion.div>

          {/* Right: Quiet Space & Atmosphere Editorial Layout */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.9, delay: 0.12, ease: EASE_CALM }}
            className="lg:col-span-7 flex flex-col justify-between gap-8"
          >
            {/* Clean 2-Photo Pair — Zero text clutter on photos */}
            <div className="grid grid-cols-2 gap-4 sm:gap-6 h-[250px] sm:h-[310px]">
              <div className="rounded-[20px] overflow-hidden bg-[#362619]">
                <img
                  src="/images/menu/pastry-display.webp"
                  alt="Hi Brew Freshly Baked Pastry"
                  className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-700"
                />
              </div>
              <div className="rounded-[20px] overflow-hidden bg-[#362619]">
                <img
                  src="/images/menu/creamy-beef-mushroom.webp"
                  alt="Hi Brew Comfort Cuisine"
                  className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-700"
                />
              </div>
            </div>

            {/* 3 Quiet Minimalist Notes (Hairline dividers, no boxes) */}
            <div className="grid sm:grid-cols-3 gap-6 pt-4 border-t border-[#D8D0C3]">
              <div className="space-y-1.5">
                <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#6E7854]">
                  01 · Slow Bar
                </p>
                <h3 className="font-heading font-semibold text-base text-[#1E1813]">
                  Coffee &amp; Matcha
                </h3>
                <p className="text-xs text-[#6F675E] leading-relaxed">
                  Single-origin V60, house signature espresso, and ceremonial matcha whisked at 80°C.
                </p>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#6E7854]">
                  02 · Comfort Kitchen
                </p>
                <h3 className="font-heading font-semibold text-base text-[#1E1813]">
                  All-Day Dining
                </h3>
                <p className="text-xs text-[#6F675E] leading-relaxed">
                  Hearty sourdough brunch, Indonesian Delicantara classics, and freshly baked pastries.
                </p>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#6E7854]">
                  03 · Space for WFC
                </p>
                <h3 className="font-heading font-semibold text-base text-[#1E1813]">
                  Unhurried Calm
                </h3>
                <p className="text-xs text-[#6F675E] leading-relaxed">
                  Warm wood, daylight, reliable Wi-Fi, and effortless QR table ordering when you dine in.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
