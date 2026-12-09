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

const EASE_CALM = [0.22, 1, 0.36, 1] as const;

export const ReservationModal: React.FC = () => {
  const { isReserveOpen, setIsReserveOpen, createReservation } = useHiBrew();
  const [zone, setZone] = useState<SeatingZone>('Indoor Cozy (AC)');
  const [date, setDate] = useState<string>(getTodayISO());
  const [time, setTime] = useState<string>('12:30');
  const [guests, setGuests] = useState<number>(2);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [occasion, setOccasion] = useState('Casual Coffee / WFC');
  const [notes, setNotes] = useState('');
  const [confirmed, setConfirmed] = useState<Reservation | null>(null);
  const [copied, setCopied] = useState(false);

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
      occasion,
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
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-[#1E1813]/55 backdrop-blur-xs"
            onClick={() => setIsReserveOpen(false)}
          />

          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="liquid-glass-modal relative w-full sm:max-w-4xl max-h-[92vh] overflow-y-auto no-scrollbar rounded-t-[28px] sm:rounded-[28px] text-[#1E1813] z-10"
          >
            {/* Header */}
            <div className="sticky top-0 z-20 px-6 sm:px-8 py-5 bg-white/35 backdrop-blur-xl border-b border-white/55 flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#545E3E] font-semibold">
                  Online Reservation · Jl. Boscha No. 43
                </p>
                <h2 className="font-display font-black text-2xl sm:text-3xl text-[#1E1813] mt-0.5">
                  Reserve a Table
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsReserveOpen(false)}
                className="liquid-glass-pill w-9 h-9 rounded-full text-[#1E1813] flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                aria-label="Close reservation modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 sm:p-8 grid lg:grid-cols-12 gap-6 items-start">
              {/* Left: Zone Picker */}
              <div className="lg:col-span-5 space-y-2.5">
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#6F675E] mb-1">
                  1. Seating Area
                </p>
                {SEATING_ZONES.map((z) => {
                  const active = zone === z.id;
                  return (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => setZone(z.id)}
                      className={`w-full text-left p-4 rounded-2xl transition-all cursor-pointer ${
                        active
                          ? 'bg-[#6E7854] border border-[#6E7854] text-white shadow-md'
                          : 'liquid-glass-card text-[#1E1813] hover:border-[#6E7854]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-heading font-semibold text-sm">{z.id}</h3>
                        <span
                          className={`text-[10px] font-mono ${
                            active ? 'text-white/85' : 'text-[#6E7854]'
                          }`}
                        >
                          {z.slotsLeft} tables left
                        </span>
                      </div>
                      <p
                        className={`text-[11px] mt-1 leading-relaxed ${
                          active ? 'text-white/85' : 'text-[#6F675E]'
                        }`}
                      >
                        {z.vibe}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Right: Form / Confirmation */}
              <div className="lg:col-span-7 liquid-glass-card rounded-2xl p-5 sm:p-6">
                {confirmed ? (
                  <div className="space-y-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#E6EAE0] text-[#545E3E] flex items-center justify-center">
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
                      <span className="px-3 py-1 rounded-full bg-[#362619] text-[#F5F2EB] font-mono text-xs font-semibold">
                        {confirmed.bookingCode}
                      </span>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3 rounded-xl bg-[#F5F2EB] p-4 text-sm">
                      <div className="flex items-center gap-2.5">
                        <Calendar className="w-4 h-4 text-[#6E7854]" />
                        <span className="font-mono text-xs">{confirmed.date}</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Clock className="w-4 h-4 text-[#6E7854]" />
                        <span className="font-mono text-xs">{confirmed.time} WIB</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Users className="w-4 h-4 text-[#6E7854]" />
                        <span className="text-xs">{confirmed.guests} Guests</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <MapPin className="w-4 h-4 text-[#6E7854]" />
                        <span className="text-xs">{confirmed.zone}</span>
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
                        className="px-5 py-2.5 rounded-full border border-[#D8D0C3] hover:border-[#362619] text-xs font-medium transition-colors cursor-pointer"
                      >
                        Book Another
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="flex items-center justify-between border-b border-[#E6E0D6] pb-3">
                      <p className="text-xs font-medium text-[#1E1813]">{zone}</p>
                      <span className="text-[11px] font-mono text-[#6F675E]">Instant RSVP</span>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label
                          htmlFor="modal-rsv-date"
                          className="text-[11px] font-mono uppercase text-[#6F675E]"
                        >
                          Date
                        </label>
                        <input
                          id="modal-rsv-date"
                          type="date"
                          required
                          min={getTodayISO()}
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#DDD6C9] text-sm font-mono focus:outline-none focus:border-[#6E7854]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-mono uppercase text-[#6F675E]">
                          Guests
                        </label>
                        <div className="flex items-center justify-between px-2.5 py-1 rounded-xl bg-white border border-[#DDD6C9]">
                          <button
                            type="button"
                            onClick={() => setGuests((g) => Math.max(1, g - 1))}
                            className="w-7 h-7 rounded-lg hover:bg-[#ECE7DC] flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="font-mono text-sm font-medium">{guests}</span>
                          <button
                            type="button"
                            onClick={() => setGuests((g) => Math.min(12, g + 1))}
                            className="w-7 h-7 rounded-lg hover:bg-[#ECE7DC] flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-[11px] font-mono uppercase text-[#6F675E]">Time (WIB)</p>
                      <div className="grid grid-cols-4 gap-1.5">
                        {RESERVATION_TIME_SLOTS.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setTime(slot)}
                            className={`py-1.5 rounded-xl font-mono text-xs border transition-colors cursor-pointer ${
                              time === slot
                                ? 'bg-[#6E7854] text-white border-[#6E7854]'
                                : 'bg-white text-[#362619] border-[#DDD6C9] hover:border-[#6E7854]'
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label
                          htmlFor="modal-rsv-name"
                          className="text-[11px] font-mono uppercase text-[#6F675E]"
                        >
                          Name
                        </label>
                        <input
                          id="modal-rsv-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your name"
                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#DDD6C9] text-sm focus:outline-none focus:border-[#6E7854]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label
                          htmlFor="modal-rsv-phone"
                          className="text-[11px] font-mono uppercase text-[#6F675E]"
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
                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#DDD6C9] text-sm font-mono focus:outline-none focus:border-[#6E7854]"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label
                          htmlFor="modal-rsv-occasion"
                          className="text-[11px] font-mono uppercase text-[#6F675E]"
                        >
                          Purpose
                        </label>
                        <select
                          id="modal-rsv-occasion"
                          value={occasion}
                          onChange={(e) => setOccasion(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#DDD6C9] text-sm focus:outline-none focus:border-[#6E7854]"
                        >
                          <option>Casual Coffee / WFC</option>
                          <option>Brunch / Lunch</option>
                          <option>Gathering / Catch-up</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label
                          htmlFor="modal-rsv-notes"
                          className="text-[11px] font-mono uppercase text-[#6F675E]"
                        >
                          Notes (Optional)
                        </label>
                        <input
                          id="modal-rsv-notes"
                          type="text"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Power outlet, quiet corner..."
                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#DDD6C9] text-sm focus:outline-none focus:border-[#6E7854]"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 rounded-full bg-[#362619] hover:bg-[#211710] text-[#F5F2EB] text-sm font-medium transition-colors cursor-pointer"
                    >
                      Confirm Reservation · {date} ({time})
                    </button>
                  </form>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
