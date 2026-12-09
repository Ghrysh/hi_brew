import React from 'react';
import { motion } from 'framer-motion';
import { Coffee, UtensilsCrossed, Wifi } from 'lucide-react';
import { BRAND_INFO } from '../data/menuData';
import { HiBrewWordmark, StretchingCatIcon } from './BrandMark';

const EASE_CALM = [0.22, 1, 0.36, 1] as const;

const STORY_PILLARS = [
  {
    num: '01 · Slow Bar',
    title: 'Coffee & Matcha',
    desc: 'Single-origin V60, house signature espresso, and ceremonial matcha whisked at 80°C.',
    icon: Coffee,
  },
  {
    num: '02 · Comfort Kitchen',
    title: 'All-Day Dining',
    desc: 'Hearty sourdough brunch, Indonesian Delicantara classics, and freshly baked pastries.',
    icon: UtensilsCrossed,
  },
  {
    num: '03 · Space for WFC',
    title: 'Unhurried Calm',
    desc: 'Warm wood, daylight, reliable Wi-Fi, and effortless QR table ordering when you dine in.',
    icon: Wifi,
  },
];

export const StorySection: React.FC = () => {
  return (
    <section id="story" className="w-full bg-[#ECE7DC]/70 border-b border-[#E0D9CE] overflow-hidden">
      <div className="w-full px-5 sm:px-8 lg:px-12 py-12 sm:py-24">
        <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-stretch">
          {/* Left: Faithful Hi Brew Olive Cover Block */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.9, ease: EASE_CALM }}
            className="lg:col-span-5 min-w-0 rounded-[24px] bg-[#6E7854] text-[#F5F2EB] p-7 sm:p-12 flex flex-col justify-between min-h-[360px] sm:min-h-[420px]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#F5F2EB]/75">
                Our Story · Est. 2018
              </span>
              <HiBrewWordmark tone="light" className="text-xl" />
            </div>

            <div className="space-y-4 sm:space-y-5 my-6 sm:my-8">
              <h2 className="font-display font-black text-3xl sm:text-4xl leading-[1.08]">
                A second home for{' '}
                <span className="font-serif italic font-normal text-[1.12em]">Anak Rumahan</span>.
              </h2>
              <p className="text-sm sm:text-[15px] text-[#F5F2EB]/88 leading-[1.75] sm:leading-[1.8]">
                {BRAND_INFO.story}
              </p>
            </div>

            <div className="pt-5 sm:pt-6 border-t border-white/20 flex items-end justify-between">
              <p className="font-serif italic text-xl sm:text-2xl text-[#F5F2EB]">
                “{BRAND_INFO.tagline}”
              </p>
              <StretchingCatIcon className="w-12 h-9 sm:w-14 sm:h-10 text-[#1E1813] shrink-0" />
            </div>
          </motion.div>

          {/* Right: Quiet Space & Atmosphere Editorial Layout */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.9, delay: 0.12, ease: EASE_CALM }}
            className="lg:col-span-7 min-w-0 flex flex-col justify-between gap-6 sm:gap-8"
          >
            {/* Clean 2-Photo Pair */}
            <div className="grid grid-cols-2 gap-3 sm:gap-6 h-[190px] sm:h-[310px]">
              <div className="rounded-[18px] sm:rounded-[20px] overflow-hidden bg-[#362619]">
                <img
                  src="/images/menu/pastry-display.webp"
                  alt="Hi Brew Freshly Baked Pastry"
                  className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-700"
                />
              </div>
              <div className="rounded-[18px] sm:rounded-[20px] overflow-hidden bg-[#362619]">
                <img
                  src="/images/menu/creamy-beef-mushroom.webp"
                  alt="Hi Brew Comfort Cuisine"
                  className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-700"
                />
              </div>
            </div>

            {/* Mobile: Horizontal Swipeable Editorial Cards | Desktop (sm+): Clean 3-Column Hairline Notes */}
            <div className="flex sm:grid sm:grid-cols-3 gap-3.5 sm:gap-6 overflow-x-auto sm:overflow-visible snap-x snap-mandatory no-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0 sm:pt-5 sm:border-t sm:border-[#D8D0C3]">
              {STORY_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.num}
                    className="w-[76vw] sm:w-auto shrink-0 snap-start rounded-2xl bg-[#F5F2EB] border border-[#DDD5C7] p-5 sm:p-0 sm:bg-transparent sm:border-0 sm:rounded-none space-y-2 sm:space-y-1.5"
                  >
                    <div className="flex items-center justify-between sm:block">
                      <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#6E7854] font-medium">
                        {pillar.num}
                      </p>
                      <span className="sm:hidden w-8 h-8 rounded-full bg-[#E6EAE0] text-[#545E3E] flex items-center justify-center">
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <h3 className="font-heading font-semibold text-base text-[#1E1813]">
                      {pillar.title}
                    </h3>
                    <p className="text-xs text-[#6F675E] leading-relaxed">{pillar.desc}</p>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
