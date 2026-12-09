import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Plus,
  QrCode,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Check,
} from 'lucide-react';
import { MENU_CATEGORIES, MENU_ITEMS } from '../data/menuData';
import { MenuCategoryId, MenuItem } from '../types';
import { formatIDR, formatShortPrice } from '../utils/format';
import { useHiBrew } from '../store/useHiBrewStore';
import { ItemModal } from './ItemModal';
import { useAdaptiveContrast } from '../hooks/useAdaptiveContrast';

const EASE_CALM = [0.22, 1, 0.36, 1] as const;

const FEATURED_PREVIEW_IDS = [
  'tiramisu-coffee',
  'daily-bloom-matcha',
  'creamy-beef-mushroom',
  'rise-and-steak',
  'almond-croissant',
  'burnt-cheesecake',
];

interface MenuSectionProps {
  mode: 'preview' | 'qr-order';
}

export const MenuSection: React.FC<MenuSectionProps> = ({ mode }) => {
  const {
    setActivePage,
    setIsQRCodesOpen,
    tableNumber,
    addToCart,
    cartCount,
    cartSubtotal,
    setIsCartOpen,
    orders,
    activeOrderId,
  } = useHiBrew();

  const [selectedGroup, setSelectedGroup] = useState<'all' | 'drinks' | 'food' | 'bakery'>('all');
  const [selectedCategory, setSelectedCategory] = useState<MenuCategoryId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeItem, setActiveItem] = useState<MenuItem | null>(null);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const highlightsRef = useRef<HTMLDivElement>(null);
  const [highlightProgress, setHighlightProgress] = useState(0);
  const [activeHighlightIdx, setActiveHighlightIdx] = useState(0);

  const handleHighlightScroll = () => {
    const el = highlightsRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) return;
    const ratio = Math.min(Math.max(el.scrollLeft / maxScroll, 0), 1);
    setHighlightProgress(ratio);
    const idx = Math.round(ratio * (previewItems.length - 1));
    setActiveHighlightIdx(idx);
  };

  const scrollToHighlight = (idx: number) => {
    const el = highlightsRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const target = (idx / Math.max(previewItems.length - 1, 1)) * maxScroll;
    el.scrollTo({ left: target, behavior: 'smooth' });
  };

  const activeOrder = useMemo(
    () => orders.find((o) => o.id === activeOrderId) ?? null,
    [orders, activeOrderId]
  );

  const mobileBarRef = useRef<HTMLDivElement>(null);
  const desktopBarRef = useRef<HTMLButtonElement>(null);
  const mobileOverDark = useAdaptiveContrast(mobileBarRef, mode === 'qr-order', cartCount);
  const desktopOverDark = useAdaptiveContrast(
    desktopBarRef,
    mode === 'qr-order' && cartCount > 0,
    cartCount
  );

  const visibleCategories = useMemo(() => {
    if (selectedGroup === 'all') return MENU_CATEGORIES;
    return MENU_CATEGORIES.filter((c) => c.group === selectedGroup);
  }, [selectedGroup]);

  const previewItems = useMemo(
    () =>
      FEATURED_PREVIEW_IDS.map((id) => MENU_ITEMS.find((m) => m.id === id)).filter(
        (m): m is MenuItem => Boolean(m)
      ),
    []
  );

  const filteredItems = useMemo(() => {
    if (mode === 'preview') return previewItems;
    const q = searchQuery.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      if (selectedGroup !== 'all') {
        const cat = MENU_CATEGORIES.find((c) => c.id === item.category);
        if (cat?.group !== selectedGroup) return false;
      }
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tags?.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [mode, previewItems, selectedGroup, selectedCategory, searchQuery]);

  const handleQuickAdd = (item: MenuItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (mode !== 'qr-order') return;
    if (item.customization) {
      setActiveItem(item);
      return;
    }
    addToCart(item);
    setJustAddedId(item.id);
    setTimeout(() => setJustAddedId(null), 900);
  };

  /* ============================================================================
     LANDING PAGE MODE: Horizontal Scroll on Mobile, 3-Column Grid on Desktop
     ============================================================================ */
  if (mode === 'preview') {
    return (
      <section id="menu" className="w-full bg-[#F5F2EB] py-16 sm:py-24 overflow-hidden">
        <div className="w-full px-5 sm:px-8 lg:px-12 space-y-12">
          {/* Calm Header */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.85, ease: EASE_CALM }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E0D9CE]"
          >
            <div className="space-y-2.5 max-w-xl">
              <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#6E7854]">
                Selected Highlights
              </p>
              <h2 className="font-display font-black text-3xl sm:text-5xl text-[#1E1813] leading-tight">
                From the Bar &amp; Kitchen
              </h2>
            </div>

            {/* <button
              type="button"
              onClick={() => {
                setActivePage('qr-order');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#362619] hover:text-[#6E7854] transition-colors cursor-pointer group self-start md:self-auto"
            >
              <span className="border-b border-[#362619] group-hover:border-[#6E7854] pb-0.5">
                Order Menu ({MENU_ITEMS.length})
              </span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button> */}
          </motion.div>

          {/* Mobile: Horizontal Scroll with Left Spare Space | Desktop (md+): 3-Column Editorial Grid */}
          <div
            ref={highlightsRef}
            onScroll={handleHighlightScroll}
            className="flex md:grid md:grid-cols-3 gap-5 md:gap-x-8 md:gap-y-11 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar pb-2 md:pb-0 -mx-5 pl-10 pr-5 scroll-pl-10 md:mx-0 md:px-0"
          >
            {previewItems.map((item, idx) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.65, delay: (idx % 3) * 0.06, ease: EASE_CALM }}
                className="group w-[72vw] sm:w-[300px] md:w-auto shrink-0 snap-start space-y-4"
              >
                <div className="aspect-[4/3] rounded-[18px] overflow-hidden bg-[#ECE7DC]">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-heading font-semibold text-lg text-[#1E1813]">
                      {item.name}
                    </h3>
                    <span className="font-mono text-sm text-[#6E7854] tabular-nums shrink-0">
                      {formatShortPrice(item.price)}
                    </span>
                  </div>
                  <p className="text-xs sm:text-[13px] text-[#6F675E] leading-relaxed line-clamp-2">
                    {item.description}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>

          {/* Mobile Sleek Scroll Progress Indicator */}
          <div className="md:hidden flex items-center justify-between gap-4 pl-5 pr-1 -mt-4">
            <div className="flex items-center gap-1.5">
              {previewItems.map((item, idx) => {
                const isActive = idx === activeHighlightIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToHighlight(idx)}
                    aria-label={`Lihat ${item.name}`}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive ? 'w-6 bg-[#6E7854]' : 'w-1.5 bg-[#D5CDC0]'
                    }`}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-2.5 flex-1 max-w-[140px]">
              <div className="flex-1 h-[3px] rounded-full bg-[#DFD8CB] overflow-hidden">
                <div
                  className="h-full bg-[#362619] rounded-full transition-all duration-150"
                  style={{ width: `${Math.max(18, highlightProgress * 100)}%` }}
                />
              </div>
              <span className="font-mono text-[10px] tracking-wider text-[#6F675E] tabular-nums shrink-0">
                0{activeHighlightIdx + 1}/0{previewItems.length}
              </span>
            </div>
          </div>

          {/* Quiet Editorial Note on Dine-In Table QR Ordering */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.85, ease: EASE_CALM }}
            className="rounded-[24px] bg-[#E8ECE0] border border-[#D4DCC6] text-[#1E1813] p-8 sm:p-11 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
          >
            <div className="space-y-2 max-w-2xl">
              <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#545E3E]">
                Dine-In Experience
              </p>
              <h3 className="font-display font-black text-2xl sm:text-3xl leading-snug text-[#1E1813]">
                Order effortlessly from your table.
              </h3>
              <p className="text-sm text-[#4F5643] leading-relaxed">
                When visiting Hi Brew, simply scan the QR code on your table to customize drinks,
                order directly to the bar &amp; kitchen, and stay comfortably in your seat.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsQRCodesOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#6E7854] hover:bg-[#545E3E] text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer"
              >
                <QrCode className="w-4 h-4" />
                <span>Scan / Download QR Meja</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActivePage('qr-order');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-6 py-3 rounded-full border border-[#6E7854]/40 hover:border-[#6E7854] text-[#362619] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
              >
                Buka Halaman Order
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    );
  }

  /* ============================================================================
     QR TABLE SELF-ORDER PAGE (2 Columns on Mobile, 3-4 Columns on Tablet/Desktop)
     ============================================================================ */
  return (
    <section id="menu" className="w-full bg-[#F5F2EB] pt-8 pb-28 md:py-14 min-h-[75vh]">
      <div className="w-full px-4 sm:px-8 lg:px-12 space-y-7">
        {/* Clean Minimal Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-[#E0D9CE]">
          <div className="space-y-2 max-w-2xl">
            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#6E7854]">
              QR Table Self-Order · Table {tableNumber}
            </p>
            <h1 className="font-display font-black text-3xl sm:text-5xl text-[#1E1813]">
              Table {tableNumber} Order
            </h1>
            <p className="text-xs sm:text-sm text-[#6F675E] leading-relaxed">
              Pilih menu, atur tingkat manis atau oat milk, lalu kirim pesanan langsung ke bar &amp;
              dapur Hi Brew.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-[#6F675E] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search coffee, matcha, salmon..."
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#FAF8F4] border border-[#DDD6C9] text-base sm:text-sm text-[#1E1813] placeholder:text-[#989086] focus:outline-none focus:border-[#6E7854] transition-colors"
            />
          </div>
        </div>

        {/* Minimal Category Filters */}
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'All' },
              { id: 'drinks', label: 'Coffee, Matcha & Drinks' },
              { id: 'food', label: 'Main Cuisine & Brunch' },
              { id: 'bakery', label: 'Bakery & Sweets' },
            ].map((group) => {
              const active = selectedGroup === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => {
                    setSelectedGroup(group.id as typeof selectedGroup);
                    setSelectedCategory('all');
                  }}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#362619] text-[#F5F2EB]'
                      : 'bg-[#ECE7DC] text-[#5D554D] hover:bg-[#E0D9CE]'
                  }`}
                >
                  {group.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs border transition-colors cursor-pointer ${
                selectedCategory === 'all'
                  ? 'border-[#6E7854] bg-[#6E7854] text-white'
                  : 'border-[#DDD6C9] text-[#6F675E] hover:border-[#6E7854]'
              }`}
            >
              All ({filteredItems.length})
            </button>
            {visibleCategories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs border transition-colors cursor-pointer ${
                    active
                      ? 'border-[#6E7854] bg-[#6E7854] text-white'
                      : 'border-[#DDD6C9] text-[#6F675E] hover:border-[#6E7854]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2-Column Mobile / 3-4 Column Desktop Order Grid */}
        {filteredItems.length === 0 ? (
          <div className="py-16 text-center space-y-3 border border-[#E0D9CE] rounded-[20px]">
            <p className="font-heading font-semibold text-base text-[#1E1813]">No items found</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedGroup('all');
              }}
              className="px-5 py-2 rounded-full bg-[#362619] text-[#F5F2EB] text-xs font-medium cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-6 gap-y-7 sm:gap-y-10">
            {filteredItems.map((item) => {
              const isAdded = justAddedId === item.id;
              return (
                <article
                  key={item.id}
                  onClick={() => setActiveItem(item)}
                  className="group flex flex-col justify-between space-y-2.5 sm:space-y-3 cursor-pointer"
                >
                  <div className="space-y-2.5">
                    <div className="aspect-[4/3] rounded-[14px] sm:rounded-[16px] overflow-hidden bg-[#ECE7DC]">
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
                      />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-heading font-semibold text-sm sm:text-base text-[#1E1813] leading-snug line-clamp-1">
                        {item.name}
                      </h3>
                      <p className="text-[11px] sm:text-xs text-[#6F675E] leading-relaxed line-clamp-2">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#E6E0D6] flex items-center justify-between gap-1.5">
                    <span className="font-mono text-[11px] sm:text-xs font-medium text-[#362619] tabular-nums">
                      {formatShortPrice(item.price)}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => handleQuickAdd(item, e)}
                      className={`inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-medium transition-colors cursor-pointer shrink-0 ${
                        isAdded
                          ? 'bg-[#362619] text-white'
                          : 'bg-[#6E7854] hover:bg-[#545E3E] text-white'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>Added</span>
                        </>
                      ) : item.customization ? (
                        <>
                          <SlidersHorizontal className="w-3 h-3" />
                          <span>Option</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3 h-3" />
                          <span>Add</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Mobile Persistent Liquid Glass Floating Order Info Bar */}
      <div className="md:hidden fixed bottom-4 inset-x-4 z-30">
        <div
          ref={mobileBarRef}
          className={`liquid-glass w-full rounded-full px-3.5 py-2.5 flex items-center justify-between gap-2 transition-colors duration-300 ${
            mobileOverDark ? 'text-[#FAF8F4]' : 'text-[#1E1813]'
          }`}
        >
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="flex-1 flex items-center gap-2.5 text-left min-w-0 cursor-pointer relative z-10"
          >
            <span className="w-8 h-8 rounded-full bg-[#6E7854] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 shadow-xs">
              {cartCount > 0 ? cartCount : tableNumber}
            </span>
            <div className="min-w-0">
              {cartCount > 0 ? (
                <>
                  <p className="text-xs font-bold truncate">
                    Table {tableNumber} · {cartCount} item
                  </p>
                  <p
                    className={`font-mono text-[11px] font-semibold tabular-nums ${
                      mobileOverDark ? 'text-[#DCE5C8]' : 'text-[#545E3E]'
                    }`}
                  >
                    {formatIDR(cartSubtotal)}
                  </p>
                </>
              ) : activeOrder ? (
                <>
                  <p className="text-xs font-bold truncate">
                    Order {activeOrder.id} · {activeOrder.status}
                  </p>
                  <p
                    className={`text-[11px] truncate ${
                      mobileOverDark ? 'text-[#FAF8F4]/75' : 'text-[#5D554D]'
                    }`}
                  >
                    Tap untuk lacak pesanan
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xs font-bold truncate">Table {tableNumber} · Dine-in</p>
                  <p
                    className={`text-[11px] truncate ${
                      mobileOverDark ? 'text-[#FAF8F4]/75' : 'text-[#5D554D]'
                    }`}
                  >
                    Pilih menu untuk mulai pesan
                  </p>
                </>
              )}
            </div>
          </button>

          <motion.button
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={() => setIsCartOpen(true)}
            className={`relative z-10 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold shadow-sm cursor-pointer shrink-0 transition-colors ${
              mobileOverDark
                ? 'bg-[#FAF8F4] text-[#1E1813]'
                : 'bg-[#362619] text-[#F5F2EB]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{cartCount > 0 ? 'Pesan' : 'Order'}</span>
          </motion.button>
        </div>
      </div>

      {/* Desktop Liquid Glass Floating Bottom Order Bar (when cart has items) */}
      <AnimatePresence>
        {cartCount > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="hidden md:block fixed bottom-5 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-2.5rem)] max-w-lg"
          >
            <motion.button
              ref={desktopBarRef}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => setIsCartOpen(true)}
              className={`liquid-glass w-full px-5 py-3.5 rounded-full flex items-center justify-between cursor-pointer transition-colors duration-300 ${
                desktopOverDark ? 'text-[#FAF8F4]' : 'text-[#1E1813]'
              }`}
            >
              <div className="relative z-10 flex items-center gap-3">
                <span className="w-7 h-7 rounded-full bg-[#6E7854] text-white font-mono text-xs font-semibold flex items-center justify-center">
                  {cartCount}
                </span>
                <span className="text-xs font-semibold">Review Table {tableNumber} Order</span>
              </div>
              <div
                className={`relative z-10 flex items-center gap-2 font-mono text-xs font-bold tabular-nums ${
                  desktopOverDark ? 'text-[#DCE5C8]' : 'text-[#362619]'
                }`}
              >
                <span>{formatIDR(cartSubtotal)}</span>
                <ShoppingBag
                  className={`w-4 h-4 ${
                    desktopOverDark ? 'text-[#DCE5C8]' : 'text-[#6E7854]'
                  }`}
                />
              </div>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      <ItemModal item={activeItem} onClose={() => setActiveItem(null)} />
    </section>
  );
};
