import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { useHiBrew } from '../store/useHiBrewStore';
import { BRAND_INFO } from '../data/menuData';
import { useAdaptiveContrast } from '../hooks/useAdaptiveContrast';

const EASE_CALM = [0.22, 1, 0.36, 1] as const;

export const HeroSection: React.FC = () => {
  const { setActivePage, setIsReserveOpen } = useHiBrew();
  const heroRef = useRef<HTMLElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);
  const heroTitleRef = useRef<HTMLHeadingElement>(null);
  const heroSubRef = useRef<HTMLParagraphElement>(null);
  const bottomBarRef = useRef<HTMLDivElement>(null);

  const [heroImgReady, setHeroImgReady] = useState(false);
  const topOverDark = useAdaptiveContrast(topBarRef, true, heroImgReady);
  const titleOverDark = useAdaptiveContrast(heroTitleRef, true, heroImgReady);
  const subOverDark = useAdaptiveContrast(heroSubRef, true, heroImgReady);
  const bottomOverDark = useAdaptiveContrast(bottomBarRef, true, heroImgReady);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0]);
  const scrollGradientOpacity = useTransform(scrollYProgress, [0.05, 0.85], [0, 1]);

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative w-full min-h-[100svh] flex flex-col justify-between overflow-hidden bg-[#F5F2EB]"
    >
      {/* Full-Screen Edge-to-Edge Photograph with Bright Warm Plaster Veil (#F5F2EB) */}
      <motion.div
        style={{ y: bgY }}
        className="absolute inset-0 top-0 -bottom-16 pointer-events-none"
      >
        <img
          src="/images/menu/hibrew1.jpg"
          alt="Hi Brew Coffee & Cuisine — Jl. Boscha No. 43, Bandung"
          onLoad={() => setHeroImgReady(true)}
          className="w-full h-full object-cover object-[center_70%]"
        />
        {/* Ultra-sheer warm plaster veil (#F5F2EB -> #ECE7DC) */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#F5F2EB]/30 via-[#F5F2EB]/60 to-[#ECE7DC]/80" />
      </motion.div>

      {/* Scroll-driven soft gradient that seamlessly dissolves into the Story section */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: scrollGradientOpacity }}
        className="pointer-events-none absolute inset-0 z-[5] bg-gradient-to-b from-[#F5F2EB]/40 via-[#E6EAE0]/55 to-[#ECE7DC]"
      />

      {/* Top quiet breathing spacer beneath transparent navbar (adaptive contrast) */}
      <div
        ref={topBarRef}
        className={`relative z-10 w-full px-6 sm:px-10 lg:px-14 pt-24 sm:pt-28 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.22em] font-medium transition-colors duration-300 ${
          topOverDark
            ? 'text-[#FAF7F0] drop-shadow-[0_1px_8px_rgba(20,14,9,0.55)]'
            : 'text-[#545E3E]'
        }`}
      >
        <span>Est. {BRAND_INFO.established} · Bandung</span>
        <span className="hidden sm:inline">07.00 – 22.00 WIB</span>
      </div>

      {/* Main Centered Serene Editorial Typography (adaptive contrast to photo luminance) */}
      <motion.div
        style={{ opacity: contentOpacity }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.0, ease: EASE_CALM }}
        className="relative z-10 w-full px-6 sm:px-10 lg:px-14 my-auto py-16 flex flex-col items-center text-center"
      >
        <h1
          ref={heroTitleRef}
          className={`font-display font-black text-[48px] sm:text-[72px] lg:text-[88px] leading-[0.95] tracking-[-0.015em] transition-colors duration-300 ${
            titleOverDark
              ? 'text-[#FAF7F0] drop-shadow-[0_4px_24px_rgba(20,14,9,0.65)]'
              : 'text-[#1E1813]'
          }`}
        >
          hello comfort,
          <span
            className={`block font-serif font-normal italic tracking-normal text-[58px] sm:text-[86px] lg:text-[104px] leading-[1.0] mt-1 transition-colors duration-300 ${
              titleOverDark
                ? 'text-[#E7EFD7] drop-shadow-[0_4px_20px_rgba(20,14,9,0.65)]'
                : 'text-[#545E3E]'
            }`}
          >
            welcome home.
          </span>
        </h1>

        <p
          ref={heroSubRef}
          className={`mt-6 text-sm sm:text-base leading-[1.8] max-w-lg font-medium transition-colors duration-300 ${
            subOverDark
              ? 'text-[#FAF7F0]/95 drop-shadow-[0_2px_12px_rgba(20,14,9,0.75)]'
              : 'text-[#362619]'
          }`}
        >
          Specialty coffee, ceremonial matcha, and all-day comfort cuisine in a calm sunlit space
          at the foot of Boscha.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={() => {
              setActivePage('qr-order');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#362619] hover:bg-[#1E1813] text-[#F5F2EB] text-xs sm:text-sm font-medium tracking-wide shadow-md transition-colors cursor-pointer group"
          >
            <span>Explore Menu</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>

          <button
            type="button"
            onClick={() => setIsReserveOpen(true)}
            className="liquid-glass-pill inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-[#1E1813] text-xs sm:text-sm font-semibold tracking-wide transition-colors cursor-pointer"
          >
            <span>Reserve a Table</span>
          </button>
        </div>
      </motion.div>

      {/* Bottom Minimal Hairline Strip (adaptive contrast) */}
      <div
        ref={bottomBarRef}
        className={`relative z-10 w-full px-6 sm:px-10 lg:px-14 pb-7 pt-5 border-t grid grid-cols-2 sm:grid-cols-3 items-center text-[11px] font-mono tracking-[0.16em] transition-colors duration-300 ${
          bottomOverDark
            ? 'border-white/20 text-[#FAF7F0] drop-shadow-[0_1px_10px_rgba(20,14,9,0.75)]'
            : 'border-[#362619]/15 text-[#362619]'
        }`}
      >
        <span className="uppercase">Jl. Boscha No. 43, Sukajadi</span>
        <a
          href="#story"
          className="inline-flex items-center justify-end sm:justify-center gap-1.5 uppercase hover:text-[#6E7854] transition-colors"
        >
          <span>Scroll</span>
          <ArrowDown className="w-3.5 h-3.5" />
        </a>
        <span className="hidden sm:block" />
      </div>
    </section>
  );
};
