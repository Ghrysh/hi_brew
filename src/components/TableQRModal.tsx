import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  QrCode,
  Smartphone,
  Wifi,
  X,
} from 'lucide-react';
import { useHiBrew } from '../store/useHiBrewStore';
import { TABLE_NUMBERS } from '../data/menuData';
import { HiBrewWordmark, StretchingCatIcon } from './BrandMark';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

const EASE_CALM = [0.22, 1, 0.36, 1] as const;

export const TableQRModal: React.FC = () => {
  const { isQRCodesOpen, setIsQRCodesOpen, tableNumber, setTableNumber, sessionId, setActivePage } =
    useHiBrew();
  useBodyScrollLock(isQRCodesOpen);

  const defaultOrigin = useMemo(() => {
    if (typeof window === 'undefined') return 'http://localhost:5174';
    return window.location.origin;
  }, []);

  const currentPort = useMemo(() => {
    if (typeof window === 'undefined') return '5174';
    return window.location.port || '5174';
  }, []);

  const [selectedTable, setSelectedTable] = useState<string>(tableNumber || '07');
  const [baseUrl, setBaseUrl] = useState<string>(defaultOrigin);
  const [copied, setCopied] = useState(false);
  const canvasWrapRef = useRef<HTMLDivElement>(null);

  const cleanBase = baseUrl.trim().replace(/\/+$/, '');
  const qrUrl = `${cleanBase}/order/${selectedTable}/${sessionId}`;
  const isLocalhost = cleanBase.includes('localhost') || cleanBase.includes('127.0.0.1');
  const lanSuggestion = `http://172.30.165.96:${currentPort}`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(qrUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadPNG = () => {
    const canvas = canvasWrapRef.current?.querySelector('canvas');
    if (!canvas) return;
    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = `hibrew-qr-table-${selectedTable}.png`;
    a.click();
  };

  const handleOpenTableOrder = () => {
    setTableNumber(selectedTable);
    setIsQRCodesOpen(false);
    setActivePage('qr-order');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {isQRCodesOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="fixed inset-0 bg-[#1E1813]/55 backdrop-blur-xs"
            onClick={() => setIsQRCodesOpen(false)}
          />

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.35, ease: EASE_CALM }}
            className="relative w-full sm:max-w-4xl max-h-[92vh] overflow-y-auto no-scrollbar overscroll-contain rounded-t-[24px] sm:rounded-[24px] bg-[#F5F2EB] text-[#1E1813] border border-[#E0D9CE] shadow-2xl z-10"
          >
            {/* Header */}
            <div className="sticky top-0 z-20 px-6 sm:px-8 py-5 bg-[#F5F2EB]/95 backdrop-blur-md border-b border-[#E0D9CE] flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#6E7854] flex items-center gap-1.5">
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Table Tent QR Generator · Siap Scan</span>
                </p>
                <h2 className="font-display font-black text-2xl sm:text-3xl text-[#1E1813] mt-0.5">
                  Scan QR untuk Order di Meja
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsQRCodesOpen(false)}
                className="w-9 h-9 rounded-full hover:bg-[#ECE7DC] text-[#362619] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close QR modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 sm:p-8 grid lg:grid-cols-12 gap-8 items-start">
              {/* Left: Table Tent Card Preview (Scannable directly from screen!) */}
              <div className="lg:col-span-5 flex flex-col items-center">
                <div className="w-full max-w-[320px] rounded-[24px] bg-[#6E7854] text-[#F5F2EB] p-6 shadow-xl flex flex-col items-center text-center space-y-5">
                  <div className="w-full flex items-center justify-between">
                    <HiBrewWordmark tone="light" showSubtitle className="text-xl" />
                    <span className="px-3 py-1 rounded-full bg-[#362619] text-[#F5F2EB] font-mono text-xs font-semibold">
                      TABLE {selectedTable}
                    </span>
                  </div>

                  {/* Crisp High-Contrast QR Box */}
                  <div className="p-4 rounded-2xl bg-white shadow-inner">
                    <QRCodeSVG
                      value={qrUrl}
                      size={200}
                      level="M"
                      bgColor="#FFFFFF"
                      fgColor="#1E1813"
                    />
                  </div>

                  {/* Hidden high-res canvas for PNG download */}
                  <div ref={canvasWrapRef} className="hidden" aria-hidden="true">
                    <QRCodeCanvas
                      value={qrUrl}
                      size={512}
                      level="H"
                      includeMargin
                      bgColor="#FFFFFF"
                      fgColor="#1E1813"
                    />
                  </div>

                  <div className="space-y-1">
                    <p className="font-heading font-semibold text-sm tracking-wide">
                      Scan untuk melihat menu &amp; pesan
                    </p>
                    <p className="text-[11px] text-[#F5F2EB]/80">
                      Pesan langsung dari meja tanpa antre ke kasir.
                    </p>
                  </div>

                  <div className="w-full pt-3 border-t border-white/20 flex items-center justify-between">
                    <span className="font-serif italic text-base text-[#F5F2EB]/90">
                      “welcome home.”
                    </span>
                    <StretchingCatIcon className="w-10 h-7 text-[#1E1813]" />
                  </div>
                </div>
              </div>

              {/* Right: Table Picker, Network Tip & Actions */}
              <div className="lg:col-span-7 space-y-6">
                {/* 1. Pick Table */}
                <div className="space-y-2.5">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[#6F675E]">
                    1. Pilih Nomor Meja
                  </p>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                    {TABLE_NUMBERS.map((num) => {
                      const active = selectedTable === num;
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setSelectedTable(num)}
                          className={`py-2 rounded-xl font-mono text-xs font-semibold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#362619] text-[#F5F2EB] border-[#362619]'
                              : 'bg-[#FAF8F4] text-[#362619] border-[#E0D9CE] hover:border-[#6E7854]'
                          }`}
                        >
                          {num}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Base URL for Phone Scanning */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="qr-base-url"
                      className="text-[11px] font-mono uppercase tracking-wider text-[#6F675E]"
                    >
                      2. Alamat URL Tujuan QR
                    </label>
                    {isLocalhost && (
                      <button
                        type="button"
                        onClick={() => setBaseUrl(lanSuggestion)}
                        className="inline-flex items-center gap-1 text-[11px] font-mono text-[#6E7854] hover:text-[#362619] underline underline-offset-4 cursor-pointer"
                      >
                        <Wifi className="w-3 h-3" />
                        <span>Pakai IP Wi-Fi ({lanSuggestion})</span>
                      </button>
                    )}
                  </div>

                  <input
                    id="qr-base-url"
                    type="url"
                    value={baseUrl}
                    onChange={(e) => setBaseUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DDD6C9] text-xs font-mono text-[#1E1813] focus:outline-none focus:border-[#6E7854]"
                  />

                  <div className="rounded-xl bg-[#ECE7DC]/80 border border-[#E0D9CE] p-3 flex items-start gap-2.5 text-xs text-[#5D554D]">
                    <Smartphone className="w-4 h-4 text-[#6E7854] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p>
                        Link aktif:{' '}
                        <strong className="font-mono text-[#1E1813] break-all">{qrUrl}</strong>
                      </p>
                      {isLocalhost ? (
                        <p className="text-[11px] text-[#6F675E]">
                          Tips: Jika ingin scan lewat kamera HP di Wi-Fi yang sama, klik{' '}
                          <strong>Pakai IP Wi-Fi</strong> di atas (atau masukkan URL tunnel/hosting)
                          karena HP tidak bisa membuka <code className="font-mono">localhost</code>.
                        </p>
                      ) : (
                        <p className="text-[11px] text-[#545E3E]">
                          Siap discan langsung dari kamera HP di jaringan yang sama!
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* 3. Actions */}
                <div className="flex flex-wrap gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={handleDownloadPNG}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#362619] hover:bg-[#1E1813] text-[#F5F2EB] text-xs font-medium transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download QR PNG</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#D8D0C3] hover:border-[#362619] bg-[#FAF8F4] text-[#1E1813] text-xs font-medium transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-[#6E7854]" />
                        <span>Link Disalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenTableOrder}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#6E7854] hover:bg-[#545E3E] text-white text-xs font-medium transition-colors cursor-pointer"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Test Buka Meja {selectedTable}</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
