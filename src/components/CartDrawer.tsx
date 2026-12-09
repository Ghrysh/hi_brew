import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  ChefHat,
  Clock,
  Coffee,
  MessageCircle,
  Minus,
  Plus,
  QrCode,
  Receipt,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useHiBrew } from '../store/useHiBrewStore';
import { formatIDR } from '../utils/format';
import { DigitalOrder, OrderStatus } from '../types';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { HiBrewWordmark, StretchingCatIcon } from './BrandMark';

const STATUS_STEPS: { id: OrderStatus; label: string; desc: string }[] = [
  { id: 'received', label: 'Order Received', desc: 'Terkirim ke kasir & bar Hi Brew' },
  { id: 'preparing', label: 'Being Crafted', desc: 'Barista & dapur sedang menyiapkan' },
  { id: 'ready', label: 'Ready to Serve', desc: 'Pesanan siap diantar ke mejamu' },
  { id: 'served', label: 'Served', desc: 'Selamat menikmati! Welcome home.' },
];

function formatWaPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  return `62${digits}`;
}

function buildWhatsAppReceiptUrl(order: DigitalOrder): string {
  const phone = formatWaPhone(order.customerPhone || '');
  const lines = [
    `*hibrew — COFFEE & CUISINE*`,
    `Jl. Boscha No. 43, Bandung`,
    `--------------------------------`,
    `Struk : *${order.id}*`,
    `Meja  : ${order.orderType === 'dine-in' ? `Table ${order.tableNumber}` : 'Takeaway'} (${order.sessionId})`,
    `Nama  : ${order.customerName}`,
    `Waktu : ${new Date(order.createdAt).toLocaleString('id-ID')}`,
    `--------------------------------`,
    ...order.items.map(
      (entry) =>
        `${entry.quantity}x ${entry.item.name}${entry.selectedTemp ? ` (${entry.selectedTemp})` : ''} — ${formatIDR(entry.unitPrice * entry.quantity)}`
    ),
    `--------------------------------`,
    `Subtotal : ${formatIDR(order.subtotal)}`,
    `Service  : ${formatIDR(order.serviceCharge)}`,
    `PB1 10%  : ${formatIDR(order.tax)}`,
    `*TOTAL   : ${formatIDR(order.total)}*`,
    `Metode   : ${order.paymentMethod} (LUNAS)`,
    `--------------------------------`,
    `Terima kasih, ${order.customerName}! _hello comfort, welcome home._`,
  ];
  const encoded = encodeURIComponent(lines.join('\n'));
  return phone ? `https://wa.me/${phone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    cartSubtotal,
    updateQuantity,
    removeFromCart,
    tableNumber,
    sessionId,
    placeOrder,
    orders,
    activeOrderId,
    setActiveOrderId,
    advanceOrderStatus,
  } = useHiBrew();
  useBodyScrollLock(isCartOpen);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [sendWhatsAppReceipt, setSendWhatsAppReceipt] = useState(true);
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
      customerPhone,
      sendWhatsAppReceipt,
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
            {/* Cute Minimal Header */}
            <div className="px-5 py-4 border-b border-white/35 flex items-center justify-between">
              <div>
                <h3 className="font-display font-black text-2xl text-[#1E1813]">
                  {activeOrder && cart.length === 0 ? 'Order & Struk' : 'Your Table Order'}
                </h3>
                <p className="text-[11px] font-mono text-[#545E3E] font-semibold mt-0.5 tracking-wider">
                  {orderType === 'dine-in'
                    ? `TABLE ${tableNumber} · ${sessionId}`
                    : `TAKEAWAY · ${sessionId}`}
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
            <div className="flex-1 overflow-y-auto no-scrollbar overscroll-contain p-5 space-y-4">
              {activeOrder && cart.length === 0 ? (
                <div className="space-y-4">
                  {/* Cute Order Confirmed Card */}
                  <div className="rounded-2xl bg-[#6E7854] text-[#F7F4ED] p-5 space-y-2 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase tracking-widest opacity-85">
                        Order Confirmed
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/20 font-mono text-xs font-bold">
                        {activeOrder.id}
                      </span>
                    </div>
                    <p className="font-heading font-bold text-lg inline-flex items-center gap-2">
                      <span>Terima kasih, {activeOrder.customerName}!</span>
                      <Coffee className="w-4 h-4 shrink-0" />
                    </p>
                    <p className="text-xs text-[#F7F4ED]/90 leading-relaxed">
                      Pesananmu untuk{' '}
                      <strong>
                        {activeOrder.orderType === 'dine-in'
                          ? `Table ${activeOrder.tableNumber}`
                          : 'Takeaway'}
                      </strong>{' '}
                      sedang disiapkan. Duduk santai saja — kami antar ke mejamu.
                    </p>
                  </div>

                  {/* Live Kitchen Progress */}
                  <div className="liquid-glass-card rounded-2xl p-4 sm:p-5 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#5E5247]">
                        Live Kitchen Progress
                      </p>
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#545E3E] font-semibold">
                        <Clock className="w-3.5 h-3.5" />
                        10–15 min
                      </span>
                    </div>

                    <div className="space-y-3">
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
                                  : 'bg-[#ECE7DC] text-[#8E857B]'
                              }`}
                            >
                              {isDone ? (
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              ) : (
                                <span className="text-[10px] font-mono">{idx + 1}</span>
                              )}
                            </div>
                            <div>
                              <p
                                className={`text-xs sm:text-sm font-semibold ${
                                  isCurrent
                                    ? 'text-[#1E1813]'
                                    : isDone
                                      ? 'text-[#545E3E]'
                                      : 'text-[#8E857B]'
                                }`}
                              >
                                {step.label}
                              </p>
                              <p className="text-[11px] text-[#6F675E]">{step.desc}</p>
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
                        className="w-full mt-1 py-2.5 px-4 rounded-xl bg-[#6E7854] hover:bg-[#545E3E] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer"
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
                      <div className="w-full mt-1 py-2 px-4 rounded-xl bg-[#E6EAE0] text-[#4F583A] text-xs font-semibold text-center inline-flex items-center justify-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Pesanan Selesai Disajikan</span>
                      </div>
                    )}
                  </div>

                  {/* Cute Digital Thermal Receipt (Struk) */}
                  <div className="rounded-2xl bg-[#FAF8F4] border border-[#DDD5C7] p-5 shadow-xs space-y-3.5 text-[#1E1813]">
                    <div className="flex items-start justify-between gap-2 pb-3 border-b border-dashed border-[#CFC6B8]">
                      <div>
                        <HiBrewWordmark tone="dark" className="text-lg" showSubtitle />
                        <p className="text-[10px] font-mono text-[#6F675E] mt-1">
                          Jl. Boscha No. 43, Bandung
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E6EAE0] text-[#4F583A] font-mono text-[10px] font-bold">
                        <Receipt className="w-3 h-3" />
                        PAID
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-y-1 text-[11px] font-mono text-[#5D554D]">
                      <span>No: {activeOrder.id}</span>
                      <span className="text-right">
                        {new Date(activeOrder.createdAt).toLocaleTimeString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        WIB
                      </span>
                      <span>
                        {activeOrder.orderType === 'dine-in'
                          ? `Table ${activeOrder.tableNumber}`
                          : 'Takeaway'}
                      </span>
                      <span className="text-right truncate">{activeOrder.sessionId}</span>
                      {activeOrder.customerPhone && (
                        <span className="col-span-2 text-[#545E3E]">
                          WA: {activeOrder.customerPhone}
                        </span>
                      )}
                    </div>

                    <div className="py-2.5 border-y border-dashed border-[#CFC6B8] space-y-2">
                      {activeOrder.items.map((entry) => (
                        <div key={entry.cartKey} className="flex justify-between text-xs gap-2">
                          <div>
                            <span className="font-medium">
                              {entry.quantity}× {entry.item.name}
                            </span>
                            {entry.selectedTemp && (
                              <span className="text-[#6F675E]"> ({entry.selectedTemp})</span>
                            )}
                          </div>
                          <span className="font-mono tabular-nums shrink-0">
                            {formatIDR(entry.unitPrice * entry.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-1 text-[11px] text-[#5D554D]">
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span className="font-mono tabular-nums">
                          {formatIDR(activeOrder.subtotal)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Service (5%)</span>
                        <span className="font-mono tabular-nums">
                          {formatIDR(activeOrder.serviceCharge)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>PB1 Tax (10%)</span>
                        <span className="font-mono tabular-nums">{formatIDR(activeOrder.tax)}</span>
                      </div>
                      <div className="flex justify-between text-sm font-bold text-[#1E1813] pt-1.5">
                        <span>Total ({activeOrder.paymentMethod})</span>
                        <span className="font-mono tabular-nums">
                          {formatIDR(activeOrder.total)}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-dashed border-[#CFC6B8] flex items-center justify-between">
                      <span className="font-serif italic text-sm text-[#6E7854]">
                        “hello comfort, welcome home.”
                      </span>
                      <StretchingCatIcon className="w-9 h-6 text-[#362619]" />
                    </div>
                  </div>

                  {/* Auto-WhatsApp Receipt Status & Direct Open Link */}
                  <div className="liquid-glass-card rounded-2xl p-4 space-y-2.5">
                    {activeOrder.sendWhatsAppReceipt && activeOrder.customerPhone ? (
                      <div className="flex items-start gap-2.5 text-xs text-[#362619]">
                        <CheckCircle2 className="w-4 h-4 text-[#6E7854] shrink-0 mt-0.5" />
                        <p className="leading-relaxed">
                          Struk otomatis disiapkan untuk WhatsApp{' '}
                          <strong className="font-mono">{activeOrder.customerPhone}</strong>. Klik
                          tombol di bawah untuk melihat struk langsung di WhatsApp:
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs text-[#5D554D]">
                        Simpan atau kirim salinan struk pesananmu langsung ke WhatsApp:
                      </p>
                    )}

                    <a
                      href={buildWhatsAppReceiptUrl(activeOrder)}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full py-2.5 px-4 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-xs transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Lihat Struk di WhatsApp</span>
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveOrderId(null);
                      setIsCartOpen(false);
                    }}
                    className="w-full py-3 rounded-full border border-[#362619]/40 text-[#362619] hover:bg-[#362619] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Pesan Menu Lainnya
                  </button>
                </div>
              ) : cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-[#E6EAE0] flex items-center justify-center text-[#545E3E]">
                    <ShoppingBag className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-heading font-bold text-lg text-[#1E1813]">
                      Keranjang masih kosong
                    </p>
                    <p className="text-xs sm:text-sm text-[#5E5247] max-w-xs leading-relaxed">
                      Pilih kopi, matcha, atau comfort food favoritmu untuk mulai pesan dari Table{' '}
                      {tableNumber}.
                    </p>
                  </div>
                  <StretchingCatIcon className="w-12 h-8 text-[#6E7854]/70" />
                  <button
                    type="button"
                    onClick={() => setIsCartOpen(false)}
                    className="px-6 py-2.5 rounded-full bg-[#6E7854] text-white text-xs font-semibold cursor-pointer"
                  >
                    Pilih Menu
                  </button>
                </div>
              ) : (
                <form id="checkout-form" onSubmit={handleCheckout} className="space-y-4">
                  {/* Dine-in vs Takeaway */}
                  <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-white/55 border border-white/70">
                    {(['dine-in', 'takeaway'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setOrderType(type)}
                        className={`py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                          orderType === type
                            ? 'bg-[#362619] text-[#F5F2EB] shadow-xs'
                            : 'text-[#5D554D]'
                        }`}
                      >
                        {type === 'dine-in' ? `Dine-in (Tbl ${tableNumber})` : 'Takeaway'}
                      </button>
                    ))}
                  </div>

                  {/* Cart Items */}
                  <div className="space-y-2.5">
                    {cart.map((entry) => (
                      <div
                        key={entry.cartKey}
                        className="liquid-glass-card rounded-2xl p-3 flex gap-3"
                      >
                        <img
                          src={entry.item.image}
                          alt={entry.item.name}
                          className="w-14 h-14 rounded-xl object-cover shrink-0 bg-[#ECE7DC]"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-semibold text-sm text-[#1E1813] leading-snug">
                              {entry.item.name}
                            </p>
                            <button
                              type="button"
                              onClick={() => removeFromCart(entry.cartKey)}
                              className="text-[#8E857B] hover:text-red-600 cursor-pointer"
                              aria-label="Remove item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-[11px] text-[#5E5247] mt-0.5">
                            {[
                              entry.selectedTemp,
                              entry.selectedMilk?.label,
                              entry.selectedSweetness,
                            ]
                              .filter(Boolean)
                              .join(' · ') || 'Standard'}
                          </p>
                          {entry.note && (
                            <p className="text-[11px] italic text-[#545E3E] mt-0.5">
                              “{entry.note}”
                            </p>
                          )}
                          <div className="flex items-center justify-between mt-2">
                            <span className="font-mono text-xs font-bold text-[#362619] tabular-nums">
                              {formatIDR(entry.unitPrice * entry.quantity)}
                            </span>
                            <div className="inline-flex items-center gap-2 bg-white/80 rounded-full px-1.5 py-0.5 border border-white">
                              <button
                                type="button"
                                onClick={() => updateQuantity(entry.cartKey, -1)}
                                className="w-6 h-6 rounded-full hover:bg-[#ECE7DC] flex items-center justify-center cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="font-mono text-xs font-bold w-4 text-center">
                                {entry.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(entry.cartKey, 1)}
                                className="w-6 h-6 rounded-full hover:bg-[#ECE7DC] flex items-center justify-center cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Customer Name & WhatsApp */}
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-mono uppercase tracking-wider text-[#5E5247]">
                        Nama
                      </label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g. Rina"
                        className="w-full px-3.5 py-2 rounded-xl bg-white/80 border border-white text-base sm:text-sm text-[#1E1813] focus:outline-none focus:border-[#6E7854]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-mono uppercase tracking-wider text-[#5E5247]">
                        No. WhatsApp
                      </label>
                      <input
                        type="tel"
                        required={sendWhatsAppReceipt}
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="08xx-xxxx-xxxx"
                        className="w-full px-3.5 py-2 rounded-xl bg-white/80 border border-white text-base sm:text-sm font-mono text-[#1E1813] focus:outline-none focus:border-[#6E7854]"
                      />
                    </div>
                  </div>

                  {/* Cute Auto-Send Struk to WhatsApp Toggle */}
                  <label className="liquid-glass-card rounded-2xl p-3.5 flex items-center justify-between gap-3 cursor-pointer">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-full bg-[#25D366]/15 text-[#1B9E4B] flex items-center justify-center shrink-0">
                        <MessageCircle className="w-4 h-4" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-[#1E1813]">
                          Kirim struk otomatis ke WhatsApp
                        </p>
                        <p className="text-[10px] text-[#5E5247]">
                          Struk digital langsung dikirim setelah pembayaran
                        </p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={sendWhatsAppReceipt}
                      onChange={(e) => setSendWhatsAppReceipt(e.target.checked)}
                      className="sr-only"
                    />
                    <span
                      className={`w-10 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                        sendWhatsAppReceipt ? 'bg-[#6E7854]' : 'bg-[#CFC6B8]'
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                          sendWhatsAppReceipt ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </label>

                  {/* Payment Method */}
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-[#5E5247]">
                      Metode Pembayaran
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {(['QRIS', 'GoPay / OVO', 'Pay at Cashier'] as const).map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentMethod(method)}
                          className={`py-2 px-2 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer ${
                            paymentMethod === method
                              ? 'bg-[#6E7854] border-[#6E7854] text-white'
                              : 'bg-white/75 border-white text-[#362619]'
                          }`}
                        >
                          {method}
                        </button>
                      ))}
                    </div>
                    {paymentMethod === 'QRIS' && (
                      <div className="rounded-xl bg-white/55 p-3 flex items-center gap-3 text-[11px] text-[#5D554D]">
                        <QrCode className="w-6 h-6 text-[#362619] shrink-0" />
                        <p>
                          Pembayaran QRIS instan — struk langsung terbit &amp; siap dikirim ke
                          WhatsApp.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Additional Notes */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase tracking-wider text-[#5E5247]">
                      Catatan Meja (Opsional)
                    </label>
                    <input
                      type="text"
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      placeholder="e.g. Minta tambahan sedotan / piring kecil"
                      className="w-full px-3.5 py-2 rounded-xl bg-white/80 border border-white text-base sm:text-sm text-[#1E1813] focus:outline-none focus:border-[#6E7854]"
                    />
                  </div>

                  {/* Totals */}
                  <div className="liquid-glass-card rounded-2xl p-4 space-y-1.5 text-xs">
                    <div className="flex justify-between text-[#5E5247]">
                      <span>Subtotal</span>
                      <span className="font-mono tabular-nums">{formatIDR(cartSubtotal)}</span>
                    </div>
                    <div className="flex justify-between text-[#5E5247]">
                      <span>Service Charge (5%)</span>
                      <span className="font-mono tabular-nums">{formatIDR(serviceCharge)}</span>
                    </div>
                    <div className="flex justify-between text-[#5E5247]">
                      <span>PB1 Tax (10%)</span>
                      <span className="font-mono tabular-nums">{formatIDR(tax)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-[#1E1813] pt-2 border-t border-white/60">
                      <span>Total Bayar</span>
                      <span className="font-mono tabular-nums">{formatIDR(grandTotal)}</span>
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
                  className="w-full py-3.5 px-5 rounded-full bg-[#362619] hover:bg-[#1E1813] text-[#F5F2EB] text-sm font-semibold flex items-center justify-between shadow-md transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <ChefHat className="w-4 h-4" />
                    <span>Bayar &amp; Kirim Pesanan</span>
                  </span>
                  <span className="font-mono font-bold tabular-nums">{formatIDR(grandTotal)}</span>
                </motion.button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
