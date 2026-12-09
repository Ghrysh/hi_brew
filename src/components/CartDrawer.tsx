import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  ChefHat,
  Clock,
  Minus,
  Plus,
  QrCode,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useHiBrew } from '../store/useHiBrewStore';
import { formatIDR } from '../utils/format';
import { DigitalOrder, OrderStatus } from '../types';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

const STATUS_STEPS: { id: OrderStatus; label: string; desc: string }[] = [
  { id: 'received', label: 'Order Received', desc: 'Terkirim ke kasir & bar Hi Brew' },
  { id: 'preparing', label: 'Being Crafted', desc: 'Barista & dapur sedang menyiapkan' },
  { id: 'ready', label: 'Ready to Serve', desc: 'Pesanan siap diantar ke mejamu' },
  { id: 'served', label: 'Served', desc: 'Selamat menikmati! Welcome home.' },
];

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    cartSubtotal,
    updateQuantity,
    removeFromCart,
    tableNumber,
    placeOrder,
    orders,
    activeOrderId,
    setActiveOrderId,
    advanceOrderStatus,
  } = useHiBrew();
  useBodyScrollLock(isCartOpen);

  const [customerName, setCustomerName] = useState('');
  const [orderType, setOrderType] = useState<'dine-in' | 'takeaway'>('dine-in');
  const [paymentMethod, setPaymentMethod] = useState<DigitalOrder['paymentMethod']>('QRIS');
  const [orderNotes, setOrderNotes] = useState('');

  const activeOrder = orders.find((o) => o.id === activeOrderId) ?? null;
  const serviceCharge = Math.round(cartSubtotal * 0.05);
  const tax = Math.round((cartSubtotal + serviceCharge) * 0.1);
  const grandTotal = cartSubtotal + serviceCharge + tax;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    placeOrder({
      customerName,
      orderType,
      paymentMethod,
      notes: orderNotes,
    });
    setOrderNotes('');
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="fixed inset-0 bg-[#1A1714]/50 backdrop-blur-xs"
            onClick={() => setIsCartOpen(false)}
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="liquid-glass-modal relative w-full max-w-md h-full flex flex-col z-10 sm:rounded-l-[28px] overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-white/35 flex items-center justify-between">
              <div>
                <h3 className="font-display font-black text-2xl text-[#1E1813]">
                  {activeOrder && cart.length === 0 ? 'Live Order Tracker' : 'Your Table Order'}
                </h3>
                <p className="text-[11px] font-mono text-[#545E3E] font-semibold mt-0.5 tracking-wider">
                  {orderType === 'dine-in' ? `TABLE ${tableNumber} · DINE-IN` : 'TAKEAWAY PICKUP'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="liquid-glass-pill w-9 h-9 rounded-full flex items-center justify-center text-[#1E1813] cursor-pointer"
                aria-label="Close order drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto no-scrollbar overscroll-contain p-5 space-y-5">
              {activeOrder && cart.length === 0 ? (
                <div className="space-y-5">
                  <div className="rounded-2xl bg-[#6E7854] text-[#F7F4ED] p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono uppercase tracking-widest opacity-80">
                        Order Confirmed
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/20 font-mono text-xs font-bold">
                        {activeOrder.id}
                      </span>
                    </div>
                    <p className="font-heading font-bold text-xl">
                      Terima kasih, {activeOrder.customerName}!
                    </p>
                    <p className="text-xs text-[#F7F4ED]/85 leading-relaxed">
                      Pesananmu untuk{' '}
                      <strong>
                        {activeOrder.orderType === 'dine-in'
                          ? `Table ${activeOrder.tableNumber}`
                          : 'Takeaway'}
                      </strong>{' '}
                      sudah masuk ke sistem bar &amp; dapur. Duduk santai saja — kami antar ke
                      mejamu.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white border border-[#E2DBD0] p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#6A635B]">
                        Live Kitchen Progress
                      </p>
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#6E7854] font-semibold">
                        <Clock className="w-3.5 h-3.5" />
                        Est. 10–15 min
                      </span>
                    </div>

                    <div className="space-y-3.5">
                      {STATUS_STEPS.map((step, idx) => {
                        const currentIdx = STATUS_STEPS.findIndex(
                          (s) => s.id === activeOrder.status
                        );
                        const isDone = idx <= currentIdx;
                        const isCurrent = idx === currentIdx;
                        return (
                          <div key={step.id} className="flex items-start gap-3">
                            <div
                              className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                                isDone
                                  ? 'bg-[#6E7854] text-white'
                                  : 'bg-[#EFEAE0] text-[#9A9288]'
                              }`}
                            >
                              {isDone ? (
                                <CheckCircle2 className="w-4 h-4" />
                              ) : (
                                <span className="text-[10px] font-mono">
                                  {idx + 1}
                                </span>
                              )}
                            </div>
                            <div>
                              <p
                                className={`text-sm font-semibold ${
                                  isCurrent
                                    ? 'text-[#1A1714]'
                                    : isDone
                                      ? 'text-[#4F583A]'
                                      : 'text-[#9A9288]'
                                }`}
                              >
                                {step.label}
                              </p>
                              <p className="text-xs text-[#6A635B]">{step.desc}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {activeOrder.status !== 'served' ? (
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        type="button"
                        onClick={() => advanceOrderStatus(activeOrder.id)}
                        className="w-full mt-2 py-2.5 px-4 rounded-xl bg-[#6E7854] hover:bg-[#545E3E] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer"
                      >
                        <ChefHat className="w-3.5 h-3.5" />
                        <span>
                          Simulasi Progress:{' '}
                          {
                            STATUS_STEPS[
                              Math.min(
                                STATUS_STEPS.findIndex((s) => s.id === activeOrder.status) + 1,
                                STATUS_STEPS.length - 1
                              )
                            ].label
                          }
                        </span>
                      </motion.button>
                    ) : (
                      <div className="w-full mt-2 py-2.5 px-4 rounded-xl bg-[#E6EAE0] text-[#4F583A] text-xs font-semibold text-center">
                        Pesanan Selesai Disajikan ✓
                      </div>
                    )}
                  </div>

                  <div className="liquid-glass-card rounded-2xl p-5 space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#6A635B]">
                      Order Summary ({activeOrder.paymentMethod})
                    </p>
                    <div className="space-y-2">
                      {activeOrder.items.map((entry) => (
                        <div key={entry.cartKey} className="flex justify-between text-xs gap-2">
                          <span className="text-[#1A1714]">
                            {entry.quantity}× {entry.item.name}
                            {entry.selectedTemp ? ` (${entry.selectedTemp})` : ''}
                          </span>
                          <span className="font-mono text-[#3A291A] tabular-nums">
                            {formatIDR(entry.unitPrice * entry.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="pt-3 border-t border-[#EFEAE0] flex justify-between text-sm font-bold text-[#1A1714]">
                      <span>Total</span>
                      <span className="font-mono tabular-nums">
                        {formatIDR(activeOrder.total)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveOrderId(null);
                      setIsCartOpen(false);
                    }}
                    className="w-full py-3 rounded-full border border-[#3A291A] text-[#3A291A] hover:bg-[#3A291A] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Order More Items
                  </button>
                </div>
              ) : cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-[#EFEAE0] flex items-center justify-center text-[#6E7854]">
                    <ShoppingBag className="w-7 h-7" />
                  </div>
                  <div>
                    <p className="font-heading font-bold text-lg text-[#1A1714]">
                      Keranjang masih kosong
                    </p>
                    <p className="text-sm text-[#6A635B] mt-1 max-w-xs">
                      Pilih kopi, matcha, atau comfort food favoritmu dari Digital Menu untuk mulai
                      pesan dari Table {tableNumber}.
                    </p>
                  </div>
                  <a
                    href="#menu"
                    onClick={() => setIsCartOpen(false)}
                    className="px-6 py-2.5 rounded-full bg-[#6E7854] text-white text-xs font-semibold"
                  >
                    Browse Digital Menu
                  </a>
                </div>
              ) : (
                <form id="checkout-form" onSubmit={handleCheckout} className="space-y-5">
                  <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#EFEAE0]">
                    {(['dine-in', 'takeaway'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setOrderType(type)}
                        className={`py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          orderType === type
                            ? 'bg-[#3A291A] text-[#F7F4ED] shadow-xs'
                            : 'text-[#524B44]'
                        }`}
                      >
                        {type === 'dine-in' ? `Dine-in (Table ${tableNumber})` : 'Takeaway Pickup'}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-3">
                    {cart.map((entry) => (
                      <div
                        key={entry.cartKey}
                        className="liquid-glass-card rounded-2xl p-3.5 flex gap-3"
                      >
                        <img
                          src={entry.item.image}
                          alt={entry.item.name}
                          className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#EFEAE0]"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-semibold text-sm text-[#1A1714] leading-snug">
                              {entry.item.name}
                            </p>
                            <button
                              type="button"
                              onClick={() => removeFromCart(entry.cartKey)}
                              className="text-[#9A9288] hover:text-red-600 cursor-pointer"
                              aria-label="Remove item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-[11px] text-[#6A635B] mt-0.5">
                            {[
                              entry.selectedTemp,
                              entry.selectedMilk?.label,
                              entry.selectedSweetness,
                            ]
                              .filter(Boolean)
                              .join(' · ') || 'Standard preparation'}
                          </p>
                          {entry.note && (
                            <p className="text-[11px] italic text-[#6E7854] mt-0.5">
                              “{entry.note}”
                            </p>
                          )}
                          <div className="flex items-center justify-between mt-2.5">
                            <span className="font-mono text-xs font-bold text-[#3A291A] tabular-nums">
                              {formatIDR(entry.unitPrice * entry.quantity)}
                            </span>
                            <div className="inline-flex items-center gap-2 bg-[#F7F4ED] rounded-full px-1.5 py-0.5 border border-[#E2DBD0]">
                              <button
                                type="button"
                                onClick={() => updateQuantity(entry.cartKey, -1)}
                                className="w-6 h-6 rounded-full hover:bg-[#E2DBD0] flex items-center justify-center cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="font-mono text-xs font-bold w-4 text-center">
                                {entry.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(entry.cartKey, 1)}
                                className="w-6 h-6 rounded-full hover:bg-[#E2DBD0] flex items-center justify-center cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-[#6A635B]">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Nama pemesan (e.g. Rina)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DDD5C7] text-base sm:text-sm text-[#1A1714] focus:outline-none focus:border-[#6E7854]"
                    />
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#6A635B]">
                      Payment Method (Prototype)
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {(['QRIS', 'GoPay / OVO', 'Pay at Cashier'] as const).map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentMethod(method)}
                          className={`py-2.5 px-2 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer ${
                            paymentMethod === method
                              ? 'bg-[#E5E8DC] border-[#6E7854] text-[#1A1714]'
                              : 'bg-white border-[#DDD5C7] text-[#524B44]'
                          }`}
                        >
                          {method}
                        </button>
                      ))}
                    </div>
                    {paymentMethod === 'QRIS' && (
                      <div className="rounded-xl bg-[#EFEAE0] p-3 flex items-center gap-3 text-xs text-[#524B44]">
                        <QrCode className="w-8 h-8 text-[#3A291A] shrink-0" />
                        <p>
                          Simulasi pembayaran QRIS instan — begitu klik pesan, order langsung masuk
                          ke layar dapur &amp; kasir.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-[#6A635B]">
                      Table Notes (Optional)
                    </label>
                    <input
                      type="text"
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      placeholder="e.g. Minta tambahan piring kecil / sedotan"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DDD5C7] text-base sm:text-sm text-[#1A1714] focus:outline-none focus:border-[#6E7854]"
                    />
                  </div>

                  <div className="rounded-2xl bg-white border border-[#E2DBD0] p-4 space-y-2 text-xs">
                    <div className="flex justify-between text-[#6A635B]">
                      <span>Subtotal</span>
                      <span className="font-mono tabular-nums">
                        {formatIDR(cartSubtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#6A635B]">
                      <span>Service Charge (5%)</span>
                      <span className="font-mono tabular-nums">
                        {formatIDR(serviceCharge)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#6A635B]">
                      <span>PB1 Tax (10%)</span>
                      <span className="font-mono tabular-nums">{formatIDR(tax)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-[#1A1714] pt-2 border-t border-[#EFEAE0]">
                      <span>Total Payment</span>
                      <span className="font-mono tabular-nums">
                        {formatIDR(grandTotal)}
                      </span>
                    </div>
                  </div>
                </form>
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-4 border-t border-white/35">
                <motion.button
                  whileTap={{ scale: 0.985 }}
                  type="submit"
                  form="checkout-form"
                  className="w-full py-3.5 px-5 rounded-full bg-[#6E7854] hover:bg-[#4F583A] text-white text-sm font-semibold flex items-center justify-between shadow-md transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <ChefHat className="w-4 h-4" />
                    <span>Send Order to Kitchen</span>
                  </span>
                  <span className="font-mono font-bold tabular-nums">
                    {formatIDR(grandTotal)}
                  </span>
                </motion.button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
