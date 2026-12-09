import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Menu as MenuIcon, QrCode, ShoppingBag, X } from 'lucide-react';
import { HiBrewWordmark } from './BrandMark';
import { useHiBrew } from '../store/useHiBrewStore';
import { TABLE_NUMBERS } from '../data/menuData';
import { useAdaptiveContrast } from '../hooks/useAdaptiveContrast';

export const Navbar: React.FC = () => {
  const {
    activePage,
    setActivePage,
    tableNumber,
    setTableNumber,
    cartCount,
    setIsCartOpen,
    setIsReserveOpen,
    setIsQRCodesOpen,
  } = useHiBrew();
  const [tablePickerOpen, setTablePickerOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isOrderMode = activePage === 'qr-order';

  // Transparent over Hero when on landing page at top (and mobile menu closed)
  const isTransparent = activePage === 'landing' && !isScrolled && !mobileMenuOpen;
  const navPillRef = useRef<HTMLDivElement>(null);
  const navOverDark = useAdaptiveContrast(navPillRef, !isTransparent, activePage);
  const useLightText = !isTransparent && navOverDark;

  const goToSection = (hash: string) => {
    setMobileMenuOpen(false);
    if (activePage !== 'landing') {
      setActivePage('landing');
      setTimeout(() => {
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 w-full transition-all duration-500 ${
        isTransparent ? 'px-0 pt-0' : 'px-4 sm:px-8 lg:px-12 pt-3'
      }`}
    >
      <div
        ref={navPillRef}
        className={`w-full flex items-center justify-between gap-4 transition-all duration-500 ${
          isTransparent
            ? 'px-5 sm:px-8 lg:px-12 h-16 sm:h-[74px] bg-transparent rounded-none border border-transparent'
            : 'liquid-glass px-5 sm:px-7 h-14 sm:h-[62px] rounded-full'
        }`}
      >
        {/* Left: Calm Brand Wordmark */}
        <div className="flex items-center gap-4">
          {isOrderMode && (
            <button
              type="button"
              onClick={() => {
                setActivePage('landing');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-[#6F675E] hover:text-[#1E1813] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Profile</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setActivePage('landing');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center cursor-pointer text-left"
          >
            <HiBrewWordmark
              tone={useLightText ? 'light' : 'dark'}
              className="text-[26px] sm:text-[28px] transition-colors duration-300"
              showSubtitle
            />
          </button>
        </div>

        {/* Center: Gliding Liquid Pill Nav Links */}
        {!isOrderMode ? (
          <nav
            onMouseLeave={() => setHoveredNav(null)}
            className={`hidden md:flex items-center gap-1 text-[13px] tracking-wide font-semibold transition-colors duration-300 ${
              useLightText ? 'text-[#FAF8F4]' : 'text-[#14110F]'
            }`}
          >
            {[
              { id: 'story', label: 'Story', action: () => goToSection('#story') },
              {
                id: 'menu',
                label: 'Order Menu',
                isQr: true,
                action: () => {
                  setActivePage('qr-order');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                },
              },
              { id: 'visit', label: 'Location', action: () => goToSection('#visit') },
              {
                id: 'qr-codes',
                label: 'Scan QR Meja',
                action: () => setIsQRCodesOpen(true),
              },
            ].map((item) => {
              const isHovered = hoveredNav === item.id;
              const isActive = false;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setHoveredNav(item.id)}
                  onClick={item.action}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                  className="relative px-4 py-2 rounded-full transition-colors cursor-pointer"
                >
                  {(isHovered || (isActive && !hoveredNav)) && (
                    <motion.span
                      layoutId="nav-liquid-pill"
                      initial={{ opacity: 0.6, scale: 0.86 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{
                        type: 'spring',
                        stiffness: 320,
                        damping: 20,
                        mass: 0.75,
                      }}
                      className="liquid-glass-pill absolute inset-0 rounded-full pointer-events-none"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    {item.isQr && <QrCode className="w-3.5 h-3.5" />}
                    <span>{item.label}</span>
                  </span>
                </motion.button>
              );
            })}
          </nav>
        ) : (
          <div
            className={`hidden md:flex items-center gap-2 text-xs font-mono tracking-wider transition-colors duration-300 ${
              useLightText ? 'text-[#DCE5C8]' : 'text-[#545E3E]'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>TABLE {tableNumber} · SELF-ORDER</span>
          </div>
        )}

        {/* Right: Minimal Actions */}
        <div className="flex items-center gap-2.5">
          {!isOrderMode ? (
            <motion.button
              type="button"
              onClick={() => setIsReserveOpen(true)}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 360, damping: 18 }}
              className={`liquid-glass-pill px-5 py-2 rounded-full text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                useLightText
                  ? 'text-[#FAF8F4] hover:text-white'
                  : 'text-[#14110F] hover:text-[#362619]'
              }`}
            >
              Reserve
            </motion.button>
          ) : (
            <>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setTablePickerOpen((v) => !v)}
                  className={`liquid-glass-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold transition-colors cursor-pointer ${
                    useLightText ? 'text-[#FAF8F4]' : 'text-[#1E1813]'
                  }`}
                >
                  <span>Tbl {tableNumber}</span>
                </button>

                {tablePickerOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setTablePickerOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-[#FAF8F4] border border-[#E0D9CE] shadow-xl p-4 z-50">
                      <p className="text-[11px] font-mono uppercase tracking-wider text-[#6E7854] mb-2.5">
                        Switch QR Table
                      </p>
                      <div className="grid grid-cols-4 gap-1.5">
                        {TABLE_NUMBERS.map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => {
                              setTableNumber(num);
                              setTablePickerOpen(false);
                            }}
                            className={`py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer ${
                              tableNumber === num
                                ? 'bg-[#6E7854] text-white'
                                : 'bg-[#ECE7DC] text-[#362619] hover:bg-[#E0D9CE]'
                            }`}
                          >
                            {num}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setTablePickerOpen(false);
                          setIsQRCodesOpen(true);
                        }}
                        className="mt-3 w-full py-2 rounded-xl bg-[#362619] hover:bg-[#1E1813] text-[#F5F2EB] text-[11px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>Tampilkan QR Meja</span>
                      </button>
                    </div>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#6E7854] hover:bg-[#545E3E] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Order</span>
                {cartCount > 0 && (
                  <span className="font-mono text-[11px] font-bold">· {cartCount}</span>
                )}
              </button>
            </>
          )}

          {/* Mobile Hamburger (Landing page only, removed in QR Order mode) */}
          {!isOrderMode && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className={`md:hidden p-2 rounded-full transition-colors cursor-pointer ${
                useLightText
                  ? 'text-[#FAF8F4] hover:bg-white/15'
                  : 'text-[#14110F] hover:bg-white/40'
              }`}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E0D9CE] bg-[#F5F2EB]/95 backdrop-blur-xl px-5 py-5 space-y-3 text-sm text-[#362619]">
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => goToSection('#story')}
              className="text-left py-1 hover:text-[#6E7854]"
            >
              Our Story
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setActivePage('qr-order');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-left py-1 text-[#6E7854] font-medium flex items-center gap-2"
            >
              <QrCode className="w-4 h-4" />
              <span>Order Menu (QR Table)</span>
            </button>
            <button
              type="button"
              onClick={() => goToSection('#visit')}
              className="text-left py-1 hover:text-[#6E7854]"
            >
              Location
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setIsQRCodesOpen(true);
              }}
              className="text-left py-1 hover:text-[#6E7854]"
            >
              Scan / Download QR Meja
            </button>
          </div>
          <div className="pt-3 border-t border-[#E0D9CE]">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setIsReserveOpen(true);
              }}
              className="w-full py-2.5 rounded-full bg-[#362619] text-[#F5F2EB] text-xs font-semibold"
            >
              Reserve a Table
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
