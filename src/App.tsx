import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { CalendarCheck } from 'lucide-react';
import { HiBrewProvider, useHiBrew } from './store/useHiBrewStore';
import { useAdaptiveContrast } from './hooks/useAdaptiveContrast';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { StorySection } from './components/StorySection';
import { MenuSection } from './components/MenuSection';
import { ReservationModal } from './components/ReservationModal';
import { TableQRModal } from './components/TableQRModal';
import { LocationFooter } from './components/LocationFooter';
import { CartDrawer } from './components/CartDrawer';

function HiBrewAppShell() {
  const { activePage, setIsReserveOpen } = useHiBrew();
  const reserveBtnRef = useRef<HTMLButtonElement>(null);
  const reserveOverDark = useAdaptiveContrast(reserveBtnRef, activePage !== 'qr-order');

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F2EB] text-[#1E1813]">
      <Navbar />
      <main className={`flex-1 ${activePage !== 'landing' ? 'pt-16 sm:pt-[74px]' : ''}`}>
        {activePage === 'landing' && (
          <>
            <HeroSection />
            <StorySection />
            <MenuSection mode="preview" />
          </>
        )}

        {activePage === 'qr-order' && <MenuSection mode="qr-order" />}
      </main>
      <LocationFooter />

      {/* Elastic Liquid Glass Floating Reservation Pill with Adaptive Contrast */}
      {activePage !== 'qr-order' && (
        <motion.button
          ref={reserveBtnRef}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 360, damping: 22 }}
          type="button"
          onClick={() => setIsReserveOpen(true)}
          className={`liquid-glass-pill fixed bottom-6 right-6 z-30 inline-flex items-center gap-2.5 px-5 py-3 rounded-full transition-colors duration-300 cursor-pointer ${
            reserveOverDark ? 'text-[#FAF8F4]' : 'text-[#1E1813]'
          }`}
        >
          <CalendarCheck
            className={`w-4 h-4 transition-colors duration-300 ${
              reserveOverDark ? 'text-[#DCE5C8]' : 'text-[#545E3E]'
            }`}
          />
          <span className="text-xs font-semibold tracking-wide">Reserve a Table</span>
        </motion.button>
      )}

      <ReservationModal />
      <TableQRModal />
      <CartDrawer />
    </div>
  );
}

export default function App() {
  return (
    <HiBrewProvider>
      <HiBrewAppShell />
    </HiBrewProvider>
  );
}
