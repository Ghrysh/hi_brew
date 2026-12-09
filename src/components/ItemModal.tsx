import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, X } from 'lucide-react';
import { MenuItem } from '../types';
import { formatIDR } from '../utils/format';
import { useHiBrew } from '../store/useHiBrewStore';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

interface ItemModalProps {
  item: MenuItem | null;
  onClose: () => void;
}

export const ItemModal: React.FC<ItemModalProps> = ({ item, onClose }) => {
  const { addToCart } = useHiBrew();
  useBodyScrollLock(Boolean(item));
  const [temp, setTemp] = useState<'Hot' | 'Iced' | undefined>(undefined);
  const [milk, setMilk] = useState<{ label: string; extraPrice: number } | undefined>(undefined);
  const [sweetness, setSweetness] = useState<string | undefined>(undefined);
  const [note, setNote] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!item) return;
    setTemp(item.customization?.temp?.[0]);
    setMilk(item.customization?.milk?.[0]);
    setSweetness(item.customization?.sweetness?.[0]);
    setNote('');
    setQuantity(1);
  }, [item]);

  const unitPrice = item ? item.price + (milk?.extraPrice ?? 0) : 0;
  const totalPrice = unitPrice * quantity;

  const handleConfirm = () => {
    if (!item) return;
    addToCart(item, { temp, milk, sweetness, note, quantity });
    onClose();
  };

  return (
    <AnimatePresence>
      {item && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 bg-[#1A1714]/55 backdrop-blur-xs"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 340, damping: 28 }}
            className="liquid-glass-modal relative w-full sm:max-w-lg max-h-[90vh] overflow-hidden rounded-t-[28px] sm:rounded-[28px] z-10 flex flex-col"
          >
            {/* Floating Close Button — stays pinned at top-right while scrolling */}
            <button
              type="button"
              onClick={onClose}
              className="absolute top-3.5 right-3.5 z-30 w-9 h-9 rounded-full bg-[#1A1714]/65 hover:bg-[#1A1714]/85 backdrop-blur-md border border-white/30 text-white flex items-center justify-center shadow-lg transition-all hover:scale-105 cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="overflow-y-auto no-scrollbar overscroll-contain max-h-[90vh]">
              {/* Image Header */}
              <div className="relative h-56 sm:h-64 bg-[#EFEAE0]">
                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                {item.badge && (
                  <span className="absolute bottom-3 left-4 px-3 py-1 rounded-full bg-[#6E7854] text-white text-[11px] font-semibold shadow-sm">
                    {item.badge}
                  </span>
                )}
              </div>

            {/* Body */}
            <div className="p-5 sm:p-6 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-heading font-extrabold text-2xl text-[#1A1714] leading-tight">
                    {item.name}
                  </h3>
                  <p className="text-sm text-[#6A635B] mt-1.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>
                <span className="font-mono font-semibold text-base text-[#3A291A] shrink-0 tabular-nums">
                  {formatIDR(item.price)}
                </span>
              </div>

              {item.customization?.temp && item.customization.temp.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#6A635B]">
                    Serving Temperature
                  </p>
                  <div className="flex gap-2">
                    {item.customization.temp.map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setTemp(option)}
                        className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                          temp === option
                            ? 'bg-[#3A291A] text-[#F7F4ED] border-[#3A291A]'
                            : 'bg-white text-[#3A291A] border-[#DDD5C7] hover:border-[#6E7854]'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {item.customization?.milk && item.customization.milk.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#6A635B]">
                    Milk / Brew Option
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {item.customization.milk.map((option) => {
                      const active = milk?.label === option.label;
                      return (
                        <button
                          key={option.label}
                          type="button"
                          onClick={() => setMilk(option)}
                          className={`px-3 py-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                            active
                              ? 'bg-[#E5E8DC] border-[#6E7854] text-[#1A1714]'
                              : 'bg-white border-[#DDD5C7] text-[#3A291A] hover:border-[#6E7854]'
                          }`}
                        >
                          <p className="text-xs font-semibold leading-snug">{option.label}</p>
                          <p className="text-[11px] font-mono text-[#6A635B] mt-0.5">
                            {option.extraPrice > 0 ? `+${formatIDR(option.extraPrice)}` : 'Included'}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {item.customization?.sweetness && item.customization.sweetness.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#6A635B]">
                    Sweetness Level
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {item.customization.sweetness.map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setSweetness(option)}
                        className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                          sweetness === option
                            ? 'bg-[#6E7854] text-white border-[#6E7854]'
                            : 'bg-white text-[#3A291A] border-[#DDD5C7] hover:border-[#6E7854]'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="item-note"
                  className="text-xs font-semibold uppercase tracking-wider text-[#6A635B]"
                >
                  Notes for Barista / Kitchen (Optional)
                </label>
                <input
                  id="item-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Less ice, sauce on the side, extra hot..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DDD5C7] text-base sm:text-sm text-[#1A1714] placeholder:text-[#9A9288] focus:outline-none focus:border-[#6E7854]"
                />
              </div>

              <div className="flex items-center gap-3 pt-2 border-t border-[#E2DBD0]">
                <div className="inline-flex items-center gap-3 px-2 py-1.5 rounded-full bg-white border border-[#DDD5C7]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 rounded-full hover:bg-[#EFEAE0] flex items-center justify-center text-[#3A291A] cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-mono font-bold text-sm w-5 text-center tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-8 h-8 rounded-full hover:bg-[#EFEAE0] flex items-center justify-center text-[#3A291A] cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={handleConfirm}
                  className="flex-1 py-3.5 px-5 rounded-full bg-[#6E7854] hover:bg-[#4F583A] text-white text-sm font-semibold flex items-center justify-between shadow-sm transition-colors cursor-pointer"
                >
                  <span>Add to Order</span>
                  <span className="font-mono tabular-nums">
                    {formatIDR(totalPrice)}
                  </span>
                </motion.button>
              </div>
            </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
