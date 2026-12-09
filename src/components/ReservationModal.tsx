import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  MapPin,
  Minus,
  Plus,
  Users,
  X,
} from 'lucide-react';
import { RESERVATION_TIME_SLOTS, SEATING_ZONES } from '../data/menuData';
import { Reservation, SeatingZone } from '../types';
import { useHiBrew } from '../store/useHiBrewStore';
import { getTodayISO } from '../utils/format';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { PeekingCatEyes } from './BrandMark';

export const ReservationModal: React.FC = () => {
  const { isReserveOpen, setIsReserveOpen, createReservation } = useHiBrew();
  useBodyScrollLock(isReserveOpen);

  const [zone, setZone] = useState<SeatingZone>('Indoor Cozy (AC)');
  const [date, setDate] = useState<string>(getTodayISO());
  const [time, setTime] = useState<string>('12:30');
  const [guests, setGuests] = useState<number>(2);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [confirmed, setConfirmed] = useState<Reservation | null>(null);
  const [copied, setCopied] = useState(false);

  const activeZone = SEATING_ZONES.find((z) => z.id === zone) ?? SEATING_ZONES[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    const res = createReservation({
      name: name.trim(),
      phone: phone.trim(),
      date,
      time,
      guests,
      zone,
      notes: notes.trim() || undefined,
    });
    setConfirmed(res);
  };

  const handleCopySummary = () => {
    if (!confirmed) return;
    const text = `Hi Brew Reservation [${confirmed.bookingCode}]\nNama: ${confirmed.name}\nTanggal: ${confirmed.date} · ${confirmed.time} WIB\nJumlah: ${confirmed.guests} orang\nArea: ${confirmed.zone}\nCatatan: ${confirmed.notes || '-'}`;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <AnimatePresence>
      {isReserveOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="fixed inset-0 bg-[#1E1813]/55 backdrop-blur-xs"
            onClick={() => setIsReserveOpen(false)}
          />

          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="liquid-glass-modal relative w-full sm:max-w-xl max-h-[90svh] overflow-hidden flex flex-col rounded-t-[28px] sm:rounded-[28px] text-[#1E1813] z-10"
          >
            {/* Header */}
            <div className="px-5 sm:px-7 py-4 border-b border-white/45 flex items-center justify-between gap-4 shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.2em] text-[#545E3E] font-semibold">
                    Jl. Boscha No. 43 · Instant RSVP
                  </p>
                  <PeekingCatEyes className="w-6 h-3.5 text-[#30241A]/75" />
                </div>
                <h2 className="font-display font-black text-2xl sm:text-3xl text-[#1E1813] mt-0.5">
                  Reserve a Table
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsReserveOpen(false)}
                className="liquid-glass-pill w-9 h-9 rounded-full text-[#1E1813] flex items-center justify-center transition-transform hover:scale-105 cursor-pointer shrink-0"
                aria-label="Close reservation modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto no-scrollbar overscroll-contain p-5 sm:p-7 pb-8">
              {confirmed ? (
                <div className="liquid-glass-card rounded-2xl p-5 sm:p-6 space-y-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#E6EAE0] text-[#545E3E] flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-[11px] font-mono uppercase tracking-wider text-[#6E7854]">
                          Confirmed
                        </p>
                        <h3 className="font-heading font-bold text-lg">
                          See you soon, {confirmed.name}
                        </h3>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#362619] text-[#F5F2EB] font-mono text-xs font-semibold shrink-0">
                      {confirmed.bookingCode}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 rounded-xl bg-white/60 p-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#6E7854] shrink-0" />
                      <span className="font-mono text-xs">{confirmed.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#6E7854] shrink-0" />
                      <span className="font-mono text-xs">{confirmed.time} WIB</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#6E7854] shrink-0" />
                      <span className="text-xs">{confirmed.guests} Guests</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#6E7854] shrink-0" />
                      <span className="text-xs truncate">{confirmed.zone}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#6E7854] hover:bg-[#545E3E] text-white text-xs font-medium transition-colors cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copied ? 'Copied' : 'Copy Details'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmed(null);
                        setName('');
                        setPhone('');
                        setNotes('');
                      }}
                      className="px-5 py-2.5 rounded-full border border-[#362619]/30 hover:border-[#362619] text-xs font-medium transition-colors cursor-pointer"
                    >
                      Book Another
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Compact 2x2 Seating Zone Selector */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-mono uppercase tracking-wider text-[#5E5247]">
                        Area Duduk
                      </p>
                      <span className="text-[11px] font-mono text-[#545E3E]">
                        {activeZone.slotsLeft} tables left
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {SEATING_ZONES.map((z) => {
                        const active = zone === z.id;
                        return (
                          <button
                            key={z.id}
                            type="button"
                            onClick={() => setZone(z.id)}
                            className={`px-3.5 py-2.5 rounded-2xl text-left text-xs font-semibold transition-all cursor-pointer ${
                              active
                                ? 'bg-[#6E7854] text-white shadow-sm'
                                : 'liquid-glass-card text-[#1E1813] hover:border-[#6E7854]/60'
                            }`}
                          >
                            <span className="block truncate">{z.id}</span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[11px] text-[#5E5247] leading-snug px-0.5">
                      {activeZone.vibe}
                    </p>
                  </div>

                  {/* Date & Guests */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1 min-w-0">
                      <label
                        htmlFor="modal-rsv-date"
                        className="text-[11px] font-mono uppercase text-[#5E5247]"
                      >
                        Tanggal
                      </label>
                      <input
                        id="modal-rsv-date"
                        type="date"
                        required
                        min={getTodayISO()}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full min-w-0 px-3 py-2 rounded-xl bg-white/80 border border-white/80 text-base sm:text-sm font-mono focus:outline-none focus:border-[#6E7854]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-mono uppercase text-[#5E5247]">
                        Jumlah Tamu
                      </label>
                      <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-white/80 border border-white/80">
                        <button
                          type="button"
                          onClick={() => setGuests((g) => Math.max(1, g - 1))}
                          className="w-7 h-7 rounded-lg hover:bg-[#ECE7DC] flex items-center justify-center cursor-pointer"
                          aria-label="Kurangi tamu"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono text-sm font-semibold">{guests}</span>
                        <button
                          type="button"
                          onClick={() => setGuests((g) => Math.min(12, g + 1))}
                          className="w-7 h-7 rounded-lg hover:bg-[#ECE7DC] flex items-center justify-center cursor-pointer"
                          aria-label="Tambah tamu"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Time Slots */}
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-mono uppercase text-[#5E5247]">Jam (WIB)</p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {RESERVATION_TIME_SLOTS.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setTime(slot)}
                          className={`py-2 rounded-xl font-mono text-xs font-medium border transition-colors cursor-pointer ${
                            time === slot
                              ? 'bg-[#362619] text-white border-[#362619]'
                              : 'bg-white/75 text-[#362619] border-white/80 hover:border-[#6E7854]'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Name & WhatsApp */}
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label
                        htmlFor="modal-rsv-name"
                        className="text-[11px] font-mono uppercase text-[#5E5247]"
                      >
                        Nama
                      </label>
                      <input
                        id="modal-rsv-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nama pemesan"
                        className="w-full px-3.5 py-2 rounded-xl bg-white/80 border border-white/80 text-base sm:text-sm focus:outline-none focus:border-[#6E7854]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label
                        htmlFor="modal-rsv-phone"
                        className="text-[11px] font-mono uppercase text-[#5E5247]"
                      >
                        WhatsApp
                      </label>
                      <input
                        id="modal-rsv-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="08xx-xxxx-xxxx"
                        className="w-full px-3.5 py-2 rounded-xl bg-white/80 border border-white/80 text-base sm:text-sm font-mono focus:outline-none focus:border-[#6E7854]"
                      />
                    </div>
                  </div>

                  {/* Optional Note */}
                  <div className="space-y-1">
                    <label
                      htmlFor="modal-rsv-notes"
                      className="text-[11px] font-mono uppercase text-[#5E5247]"
                    >
                      Catatan (Opsional)
                    </label>
                    <input
                      id="modal-rsv-notes"
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. Dekat colokan, WFC, baby chair..."
                      className="w-full px-3.5 py-2 rounded-xl bg-white/80 border border-white/80 text-base sm:text-sm focus:outline-none focus:border-[#6E7854]"
                    />
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.985 }}
                    type="submit"
                    className="w-full py-3.5 rounded-full bg-[#362619] hover:bg-[#1E1813] text-[#F5F2EB] text-sm font-semibold shadow-md transition-colors cursor-pointer"
                  >
                    Konfirmasi Reservasi · {date} ({time})
                  </motion.button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
