import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  BookOpen,
  CloudUpload,
  FileUp,
  Trash2,
  Layers,
  Book,
  BookMarked,
  Minus,
  Plus,
  ReceiptText,
  Loader2,
  AlertCircle,
  Check,
  ArrowRight,
  SlidersHorizontal,
  RefreshCw,
  Copy,
  ImagePlus,
  X,
  Lock,
  Sparkles,
} from 'lucide-react';
import api from '../api/axios';

const DELIVERY_FEE = 20;
const LARGE_FORMAT_SIZES = new Set(['A0', 'A1', 'A2']);

const BASE_RULER_MAX_WIDTH = 90; // cm
const RULER_MAX_HEIGHT = 120; // cm
const HEIGHT_TICKS = Array.from({ length: 25 }, (_, i) => i * 5); // 0..120 every 5cm

const VODAFONE_NUMBER = '01000000000';
const INSTAPAY_NUMBER = '01000000000';
const INSTAPAY_IPA = 'inkdrop@instapay';

/* -------------------------------------------------------------------------- */
/*  Animated Visual Illustrations for the 4 Quick Presets                     */
/* -------------------------------------------------------------------------- */

function LecturePresetArt({ active }) {
  return (
    <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
      <div
        className={`absolute w-8 h-10 rounded-md border transition-all duration-500 ${
          active
            ? 'bg-blue-400/25 border-white/60 translate-x-2 -translate-y-1.5 rotate-12'
            : 'bg-slate-200 border-[#181A20]/30 translate-x-1.5 -translate-y-1 rotate-6 group-hover:translate-x-2.5 group-hover:-translate-y-2 group-hover:rotate-12'
        }`}
      />
      <div
        className={`relative w-8 h-10 rounded-md p-1.5 flex flex-col justify-between shadow-sm transition-all duration-500 ${
          active
            ? 'bg-white text-[#181A20] border border-[#181A20] -translate-x-1 translate-y-0.5'
            : 'bg-white border border-[#181A20] -translate-x-0.5 group-hover:-translate-x-1.5 group-hover:translate-y-1'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="w-2 h-2 rounded-full bg-[#181A20]" />
          <span className="text-[6px] font-black text-[#2D68FE]">2X</span>
        </div>
        <div className="space-y-1">
          <div className="h-1 w-full rounded-full bg-[#181A20]" />
          <div className="h-1 w-4/5 rounded-full bg-slate-300" />
          <div className="h-1 w-3/5 rounded-full bg-slate-300" />
        </div>
      </div>
    </div>
  );
}

function ThesisPresetArt({ active }) {
  return (
    <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
      <div
        className={`absolute w-9 h-11 rounded-r-md rounded-l-xs translate-x-1 transition-all duration-500 ${
          active ? 'bg-blue-950/70' : 'bg-[#181A20]'
        }`}
      />
      <div
        className={`relative w-9 h-11 rounded-r-md rounded-l-xs p-1.5 flex flex-col justify-between shadow-sm transition-all duration-500 origin-left ${
          active
            ? 'bg-white text-[#181A20] border border-[#181A20] -skew-y-6 scale-x-95'
            : 'bg-[#EEF3FF] border border-[#181A20] group-hover:-skew-y-6 group-hover:scale-x-95'
        }`}
      >
        <div className="absolute -left-1.5 top-1.5 bottom-1.5 flex flex-col justify-between">
          {[0, 1, 2, 3].map((ring) => (
            <span
              key={ring}
              className={`w-2.5 h-1 rounded-full block transition-colors ${
                active ? 'bg-[#FFB800]' : 'bg-[#2D68FE]'
              }`}
            />
          ))}
        </div>
        <div className="pl-1.5 space-y-1 pt-0.5">
          <div className="h-1.5 w-4/5 rounded-full bg-[#2D68FE]" />
          <div className="h-1 w-3/5 rounded-full bg-slate-400" />
        </div>
        <div className="pl-1.5">
          <span className="inline-block px-1 py-0.2 rounded bg-[#FFB800]/30 text-[6px] font-black text-[#181A20]">
            A4
          </span>
        </div>
      </div>
    </div>
  );
}

function ColorDeckPresetArt({ active }) {
  return (
    <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
      <div
        className={`absolute w-7 h-9 rounded-md bg-emerald-400 border border-[#181A20] shadow-2xs transition-all duration-500 origin-bottom ${
          active
            ? '-rotate-18 -translate-x-2.5'
            : '-rotate-6 -translate-x-1 group-hover:-rotate-18 group-hover:-translate-x-2.5'
        }`}
      />
      <div
        className={`absolute w-7 h-9 rounded-md bg-[#FFB800] border border-[#181A20] shadow-2xs transition-all duration-500 origin-bottom ${
          active
            ? 'rotate-18 translate-x-2.5'
            : 'rotate-6 translate-x-1 group-hover:rotate-18 group-hover:translate-x-2.5'
        }`}
      />
      <div
        className={`relative w-7 h-9 rounded-md bg-white p-1.5 flex flex-col justify-between shadow-sm border border-[#181A20] transition-transform duration-500 ${
          active ? '-translate-y-1 scale-105' : 'group-hover:-translate-y-1'
        }`}
      >
        <span
          style={{
            background:
              'conic-gradient(from 0deg, #2D68FE, #FFB800, #10B981, #EC4899, #2D68FE)',
          }}
          className="w-3.5 h-3.5 rounded-full mx-auto border border-[#181A20]/30"
        />
        <div className="space-y-0.5">
          <div className="h-1 w-full rounded-full bg-[#2D68FE]" />
          <div className="h-1 w-2/3 rounded-full bg-[#FFB800]" />
        </div>
      </div>
    </div>
  );
}

function CadBlueprintPresetArt({ active }) {
  return (
    <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
      <div
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.28) 1px, transparent 1px)',
          backgroundSize: '6px 6px',
        }}
        className={`h-9 rounded-r-md bg-[#1D4ED8] border border-[#181A20] flex items-center justify-end pr-1.5 transition-all duration-500 ${
          active ? 'w-12' : 'w-9 group-hover:w-12'
        }`}
      >
        <svg viewBox="0 0 20 20" className="w-4 h-4 text-white/95" fill="none">
          <polygon
            points="3,17 17,17 3,4"
            stroke="currentColor"
            strokeWidth="1.8"
          />
        </svg>
      </div>
      <div
        className={`absolute left-1.5 w-3 h-10 rounded-full border border-[#181A20] shadow-sm transition-colors ${
          active ? 'bg-[#FFB800]' : 'bg-white'
        }`}
      />
    </div>
  );
}

const PRESETS = [
  {
    id: 'lecture',
    title: 'Lecture Notes',
    tag: 'A4 • B&W • Both Sides',
    Art: LecturePresetArt,
    specs: {
      paper_size: 'A4',
      orientation: 'Portrait',
      color_mode: 'Black_White',
      layout: 'Double_Sided',
      binding_type: 'None',
      custom_width: 21,
      custom_height: 29.7,
    },
  },
  {
    id: 'thesis',
    title: 'Thesis & Book',
    tag: 'A4 • Spiral Bound',
    Art: ThesisPresetArt,
    specs: {
      paper_size: 'A4',
      orientation: 'Portrait',
      color_mode: 'Black_White',
      layout: 'Double_Sided',
      binding_type: 'Spiral',
      custom_width: 21,
      custom_height: 29.7,
    },
  },
  {
    id: 'color',
    title: 'Color Deck',
    tag: 'A4 • Full Color',
    Art: ColorDeckPresetArt,
    specs: {
      paper_size: 'A4',
      orientation: 'Portrait',
      color_mode: 'Color',
      layout: 'Single_Sided',
      binding_type: 'None',
      custom_width: 21,
      custom_height: 29.7,
    },
  },
  {
    id: 'cad',
    title: 'CAD Blueprint',
    tag: 'A1 • Rolled Tube',
    Art: CadBlueprintPresetArt,
    specs: {
      paper_size: 'A1',
      orientation: 'Portrait',
      color_mode: 'Black_White',
      layout: 'Single_Sided',
      binding_type: 'None',
      custom_width: 59.4,
      custom_height: 84.1,
    },
  },
];

const PAPER_SIZES = [
  { value: 'A0', label: 'A0', dimensions: '84.1 × 118.9 cm', w: 84.1, h: 118.9 },
  { value: 'A1', label: 'A1', dimensions: '59.4 × 84.1 cm', w: 59.4, h: 84.1 },
  { value: 'A2', label: 'A2', dimensions: '42.0 × 59.4 cm', w: 42.0, h: 59.4 },
  { value: 'A3', label: 'A3', dimensions: '29.7 × 42.0 cm', w: 29.7, h: 42.0 },
  { value: 'A4', label: 'A4', dimensions: '21.0 × 29.7 cm', w: 21.0, h: 29.7 },
  { value: 'A5', label: 'A5', dimensions: '14.8 × 21.0 cm', w: 14.8, h: 21.0 },
];

const PAPER_CM_MAP = Object.fromEntries(
  PAPER_SIZES.map((s) => [s.value, { w: s.w, h: s.h }])
);

function StapleIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M5 15V9a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6" />
      <path d="M5 15h3" />
      <path d="M16 15h3" />
    </svg>
  );
}

const BINDING_OPTIONS = [
  { value: 'None', label: 'Loose', icon: Layers },
  { value: 'Stapled', label: 'Stapled', icon: StapleIcon },
  { value: 'Spiral', label: 'Spiral', icon: BookOpen },
  { value: 'Thermal', label: 'Thermal', icon: Book },
  { value: 'Hardcover', label: 'Hardcover', icon: BookMarked },
];

/* -------------------------------------------------------------------------- */
/*  Large Brand Logos for Stacked Payment Rectangles                          */
/* -------------------------------------------------------------------------- */

function CashLargeLogo() {
  return (
    <div className="w-12 h-12 rounded-2xl bg-[#DCFCE7] border-2 border-[#181A20] flex items-center justify-center shrink-0">
      <svg viewBox="0 0 40 28" className="w-8 h-6" fill="none">
        <rect x="1" y="2" width="38" height="24" rx="5" fill="#16A34A" />
        <rect
          x="4.5"
          y="5.5"
          width="31"
          height="17"
          rx="2.5"
          stroke="#BBF7D0"
          strokeWidth="1.5"
        />
        <circle cx="20" cy="14" r="4.2" fill="#DCFCE7" />
        <circle cx="8.5" cy="14" r="1.5" fill="#BBF7D0" />
        <circle cx="31.5" cy="14" r="1.5" fill="#BBF7D0" />
      </svg>
    </div>
  );
}

function VodafoneLargeLogo() {
  return (
    <div className="w-12 h-12 rounded-2xl bg-[#FFE4E4] border-2 border-[#181A20] flex items-center justify-center shrink-0">
      <svg viewBox="0 0 32 32" className="w-8 h-8" fill="none">
        <circle cx="16" cy="16" r="15" fill="#E60000" />
        <path
          d="M17.8 7.1C12.8 7.6 9.1 11.6 9.1 16.6C9.1 21.5 12.8 24.9 17.2 24.9C21.1 24.9 24.1 22.2 24.1 18.6C24.1 15.4 21.8 13.3 18.9 13.3C17.7 13.3 16.7 13.6 16 14.2C16.3 11.2 18.1 9.0 20.8 8.1C19.9 7.4 18.9 7.1 17.8 7.1Z"
          fill="#FFFFFF"
        />
      </svg>
    </div>
  );
}

function InstaPayLargeLogo() {
  return (
    <div className="w-12 h-12 rounded-2xl bg-[#F3E8FF] border-2 border-[#181A20] flex items-center justify-center shrink-0">
      <svg viewBox="0 0 32 32" className="w-8 h-8" fill="none">
        <rect width="32" height="32" rx="9" fill="#5F259F" />
        <path
          d="M10.5 10.5L16.8 16L10.5 21.5"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M16.5 10.5L22.8 16L16.5 21.5"
          stroke="#FF6B00"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function CardLargeLogo() {
  return (
    <div className="w-12 h-12 rounded-2xl bg-[#E0E7FF] border-2 border-[#181A20] flex flex-col items-center justify-center shrink-0">
      <span className="font-display font-black italic text-[13px] tracking-tighter text-[#1A1F71] leading-none">
        VISA
      </span>
      <span className="inline-flex items-center mt-1">
        <span className="w-3 h-3 rounded-full bg-[#EB001B]" />
        <span className="w-3 h-3 rounded-full bg-[#F79E1B] -ml-1 opacity-90" />
      </span>
    </div>
  );
}

const PAYMENT_OPTIONS = [
  {
    value: 'Cash_on_Delivery',
    title: 'Cash on Delivery',
    subtitle: 'Pay in cash when your prints arrive',
    Logo: CashLargeLogo,
    activeBorder:
      'border-[#181A20] bg-[#F0FDF4] shadow-[4px_4px_0px_#16A34A]',
    badgeBg: 'bg-[#16A34A]',
  },
  {
    value: 'Vodafone_Cash',
    title: 'Vodafone Cash',
    subtitle: 'Transfer & upload payment screenshot',
    Logo: VodafoneLargeLogo,
    activeBorder:
      'border-[#181A20] bg-[#FFF5F5] shadow-[4px_4px_0px_#E60000]',
    badgeBg: 'bg-[#E60000]',
  },
  {
    value: 'InstaPay',
    title: 'InstaPay',
    subtitle: 'Instant bank transfer + receipt screenshot',
    Logo: InstaPayLargeLogo,
    activeBorder:
      'border-[#181A20] bg-[#F8F3FF] shadow-[4px_4px_0px_#5F259F]',
    badgeBg: 'bg-[#5F259F]',
  },
  {
    value: 'Credit_Card',
    title: 'Visa / Mastercard',
    subtitle: 'Pay securely online with card',
    Logo: CardLargeLogo,
    activeBorder:
      'border-[#181A20] bg-[#EEF2FF] shadow-[4px_4px_0px_#1A1F71]',
    badgeBg: 'bg-[#1A1F71]',
  },
];

/* -------------------------------------------------------------------------- */
/*  Interactive 3D Flipping Credit Card (Front <-> Back on CVV Focus)         */
/* -------------------------------------------------------------------------- */

function Interactive3DCreditCard({
  cardNumber,
  cardHolder,
  cardExpiry,
  cardCvv,
  isFlipped,
  focusedField,
}) {
  const cleanDigits = cardNumber.replace(/\D/g, '');
  const isMastercard = cleanDigits.startsWith('5');
  const displayNumber = cardNumber.trim()
    ? cardNumber
    : '••••  ••••  ••••  ••••';
  const displayHolder = cardHolder.trim()
    ? cardHolder.toUpperCase()
    : 'YOUR NAME';
  const displayExpiry = cardExpiry.trim() ? cardExpiry : 'MM/YY';
  const displayCvv = cardCvv.trim() ? cardCvv : '•••';

  return (
    <div
      style={{ perspective: '1100px' }}
      className="w-full max-w-[330px] h-[196px] mx-auto select-none"
    >
      <div
        style={{
          transformStyle: 'preserve-3d',
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="relative w-full h-full"
      >
        {/* FRONT OF CARD */}
        <div
          style={{ backfaceVisibility: 'hidden' }}
          className="absolute inset-0 rounded-2xl p-5 text-white border-2 border-[#181A20] flex flex-col justify-between overflow-hidden shadow-[5px_5px_0px_#181A20] bg-gradient-to-br from-[#1A1F71] via-[#2D68FE] to-[#0F172A]"
        >
          <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-white/10 pointer-events-none" />
          <div className="absolute -left-10 -bottom-12 w-40 h-40 rounded-full bg-[#FFB800]/15 pointer-events-none" />

          <div className="flex items-center justify-between relative z-10">
            <div className="w-10 h-7 rounded-md bg-gradient-to-tr from-[#EAB308] to-[#FDE047] border border-amber-200/70 flex items-center justify-center">
              <div className="w-6 h-4 border border-amber-700/40 rounded-xs" />
            </div>

            {isMastercard ? (
              <div className="inline-flex items-center">
                <span className="w-6 h-6 rounded-full bg-[#EB001B]" />
                <span className="w-6 h-6 rounded-full bg-[#F79E1B] -ml-2.5 opacity-90" />
              </div>
            ) : (
              <span className="font-display font-black italic text-[22px] tracking-tighter text-white drop-shadow-2xs">
                VISA
              </span>
            )}
          </div>

          <div
            className={`relative z-10 px-2.5 py-1.5 rounded-lg transition-all ${
              focusedField === 'number'
                ? 'bg-white/18 ring-1 ring-white/60'
                : 'bg-transparent'
            }`}
          >
            <p className="font-display font-extrabold text-[18px] tracking-[0.14em] tabular-nums">
              {displayNumber}
            </p>
          </div>

          <div className="flex items-end justify-between gap-3 relative z-10">
            <div
              className={`px-2 py-1 rounded-lg transition-all min-w-0 flex-1 ${
                focusedField === 'holder'
                  ? 'bg-white/18 ring-1 ring-white/60'
                  : ''
              }`}
            >
              <span className="block text-[9px] uppercase tracking-widest text-blue-200 font-bold">
                Card Holder
              </span>
              <span className="block text-[13px] font-extrabold tracking-wide truncate">
                {displayHolder}
              </span>
            </div>

            <div
              className={`px-2 py-1 rounded-lg transition-all shrink-0 text-right ${
                focusedField === 'expiry'
                  ? 'bg-white/18 ring-1 ring-white/60'
                  : ''
              }`}
            >
              <span className="block text-[9px] uppercase tracking-widest text-blue-200 font-bold">
                Expires
              </span>
              <span className="block text-[13px] font-extrabold tabular-nums">
                {displayExpiry}
              </span>
            </div>
          </div>
        </div>

        {/* BACK OF CARD */}
        <div
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
          className="absolute inset-0 rounded-2xl py-5 text-white border-2 border-[#181A20] flex flex-col justify-between overflow-hidden shadow-[5px_5px_0px_#181A20] bg-gradient-to-br from-[#181A20] via-[#262A36] to-[#1A1F71]"
        >
          <div className="w-full h-10 bg-[#090A0D]" />

          <div className="px-5 space-y-2">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-gray-300">
              <span>Authorized Signature</span>
              <span className="text-[#FFB800]">Security Code (CVV)</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex-1 h-9 rounded-md bg-gray-200/90 flex items-center px-3">
                <div className="w-full h-2 bg-[repeating-linear-gradient(45deg,#94a3b8,#94a3b8_4px,#cbd5e1_4px,#cbd5e1_8px)] rounded-xs" />
              </div>

              <div
                className={`w-16 h-9 rounded-md bg-white text-[#181A20] flex items-center justify-center font-display font-extrabold text-[16px] tracking-widest tabular-nums transition-all ${
                  focusedField === 'cvv'
                    ? 'ring-2 ring-[#FFB800] scale-105'
                    : ''
                }`}
              >
                {displayCvv}
              </div>
            </div>
          </div>

          <div className="px-5 flex items-center justify-between text-[10px] text-gray-300 font-semibold">
            <span className="inline-flex items-center gap-1">
              <Lock className="w-3 h-3 text-[#FFB800]" />
              256-Bit Encrypted
            </span>
            <span className="font-display font-black italic text-[14px] text-white">
              {isMastercard ? 'Mastercard' : 'VISA'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

function norm(val) {
  const s = String(val || '')
    .toLowerCase()
    .replace(/[\s_&-]+/g, '');
  if (s === 'blackwhite' || s === 'blackandwhite') return 'bw';
  if (s === 'loose') return 'none';
  return s;
}

function findExactConfig(configs, specs) {
  if (!configs || configs.length === 0) return null;
  return (
    configs.find(
      (cfg) =>
        norm(cfg.paper_size) === norm(specs.paper_size) &&
        norm(cfg.color_mode) === norm(specs.color_mode) &&
        norm(cfg.layout) === norm(specs.layout) &&
        norm(cfg.binding_type) === norm(specs.binding_type)
    ) || null
  );
}

function computeUnitRate(configs, specs) {
  const isCustom = norm(specs.paper_size) === 'custom';
  if (!isCustom) {
    const exact = findExactConfig(configs, specs);
    if (exact) return parseFloat(exact.price_per_page);
  }

  const isColor = norm(specs.color_mode) === 'color';
  const size = String(specs.paper_size || 'A4').toUpperCase();
  const baseTable = {
    A5: isColor ? 3.5 : 0.75,
    A4: isColor ? 4.5 : 1.0,
    A3: isColor ? 10.0 : 2.5,
    A2: isColor ? 15.0 : 6.0,
    A1: isColor ? 25.0 : 10.0,
    A0: isColor ? 40.0 : 18.0,
  };

  let price;
  if (isCustom) {
    const w = Math.max(1, Math.min(120, Number(specs.custom_width) || 21));
    const h = Math.max(1, Math.min(120, Number(specs.custom_height) || 29.7));
    const areaRatio = (w * h) / (21 * 29.7);
    const a4Base = isColor ? 4.5 : 1.0;
    price = Math.max(0.75, a4Base * areaRatio);
  } else {
    price = baseTable[size] ?? (isColor ? 4.5 : 1.0);
  }

  if (norm(specs.layout) === 'doublesided') price *= 1.4;

  const b = norm(specs.binding_type);
  if (b === 'stapled') price += 0.25;
  if (b === 'spiral' || b === 'thermal') price += 0.5;
  if (b === 'hardcover') price += 1.5;

  return Math.round(price * 100) / 100;
}

function getPaperCmDimensions(
  selectedSize,
  orientation,
  customWidth,
  customHeight
) {
  const isLandscape = norm(orientation) === 'landscape';

  if (norm(selectedSize) === 'custom') {
    const w = Math.max(2, Math.min(120, Number(customWidth) || 21));
    const h = Math.max(2, Math.min(120, Number(customHeight) || 29.7));
    return { w, h };
  }

  const base =
    PAPER_CM_MAP[String(selectedSize).toUpperCase()] || { w: 21.0, h: 29.7 };
  return isLandscape ? { w: base.h, h: base.w } : { w: base.w, h: base.h };
}

function formatApiError(err, fallback) {
  const data = err.response?.data;
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (data.error) return data.error;
  if (data.detail) return data.detail;
  return JSON.stringify(data);
}

/* -------------------------------------------------------------------------- */
/*  Main CreateOrder Component                                                */
/* -------------------------------------------------------------------------- */

export default function CreateOrder() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const receiptInputRef = useRef(null);

  const [configs, setConfigs] = useState([]);
  const [activePreset, setActivePreset] = useState('lecture');
  const [defaultSpecs, setDefaultSpecs] = useState(PRESETS[0].specs);
  const [items, setItems] = useState([]);
  const [, setExpandedDocId] = useState(null);

  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash_on_Delivery');

  // Wallet Screenshot Proof (Vodafone Cash / InstaPay)
  const [copiedTarget, setCopiedTarget] = useState('');
  const [paymentProofFile, setPaymentProofFile] = useState(null);
  const [paymentProofPreview, setPaymentProofPreview] = useState('');

  // Visa / Mastercard Interactive 3D State
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [focusedCardField, setFocusedCardField] = useState('');

  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/orders/configurations/')
      .then((res) => setConfigs(res.data || []))
      .catch(() => setError('Failed to load print configurations.'));
  }, []);

  useEffect(() => {
    return () => {
      if (paymentProofPreview) URL.revokeObjectURL(paymentProofPreview);
    };
  }, [paymentProofPreview]);

  const handleCopyText = (key, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedTarget(key);
    setTimeout(() => setCopiedTarget(''), 2000);
  };

  const handleSelectProofImage = (file) => {
    if (!file) return;
    if (paymentProofPreview) URL.revokeObjectURL(paymentProofPreview);
    setPaymentProofFile(file);
    setPaymentProofPreview(URL.createObjectURL(file));
    setError('');
  };

  const clearProofImage = () => {
    if (paymentProofPreview) URL.revokeObjectURL(paymentProofPreview);
    setPaymentProofFile(null);
    setPaymentProofPreview('');
    if (receiptInputRef.current) receiptInputRef.current.value = '';
  };

  const handleCardNumberChange = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    const grouped = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(grouped);
  };

  const handleCardExpiryChange = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      setCardExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setCardExpiry(digits);
    }
  };

  const handleCardCvvChange = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 3);
    setCardCvv(digits);
  };

  const sanitizeSpecs = (specs) => {
    const isLarge = LARGE_FORMAT_SIZES.has(specs.paper_size);
    if (!isLarge) return specs;
    return { ...specs, layout: 'Single_Sided', binding_type: 'None' };
  };

  const handleSelectPreset = (preset) => {
    setActivePreset(preset.id);
    const cleanSpecs = sanitizeSpecs(preset.specs);
    setDefaultSpecs(cleanSpecs);

    setItems((prev) =>
      prev.map((it) => {
        const matched = findExactConfig(configs, cleanSpecs);
        return {
          ...it,
          config_id: matched ? matched.config_id : it.config_id,
          paper_size: cleanSpecs.paper_size,
          orientation: cleanSpecs.orientation || 'Portrait',
          color_mode: cleanSpecs.color_mode,
          layout: cleanSpecs.layout,
          binding_type: cleanSpecs.binding_type,
          custom_width: cleanSpecs.custom_width ?? 21,
          custom_height: cleanSpecs.custom_height ?? 29.7,
        };
      })
    );
  };

  const uploadFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    setUploading(true);
    setError('');

    try {
      const uploadedItems = [];
      for (const file of files) {
        const formData = new FormData();
        formData.append('file', file);
        const res = await api.post('/orders/documents/upload/', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        const doc = res.data;
        const cleanSpecs = sanitizeSpecs(defaultSpecs);
        const matched = findExactConfig(configs, cleanSpecs);

        uploadedItems.push({
          document: doc,
          config_id: matched ? matched.config_id : configs[0]?.config_id || 1,
          paper_size: cleanSpecs.paper_size,
          orientation: cleanSpecs.orientation || 'Portrait',
          color_mode: cleanSpecs.color_mode,
          layout: cleanSpecs.layout,
          binding_type: cleanSpecs.binding_type,
          custom_width: cleanSpecs.custom_width ?? 21,
          custom_height: cleanSpecs.custom_height ?? 29.7,
          copies: 1,
        });
      }

      setItems((prev) => [...prev, ...uploadedItems]);
      if (uploadedItems.length > 0) {
        setExpandedDocId(
          uploadedItems[uploadedItems.length - 1].document.document_id
        );
      }
    } catch (err) {
      setError(formatApiError(err, 'Failed to upload PDF file.'));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    uploadFiles(e.dataTransfer.files);
  };

  const updateItemSpec = (docId, key, val) => {
    setActivePreset('');
    setItems((prev) =>
      prev.map((item) => {
        if (item.document.document_id !== docId) return item;

        let nextCustomW = item.custom_width ?? 21;
        let nextCustomH = item.custom_height ?? 29.7;
        let nextOrientation = item.orientation || 'Portrait';
        let cleanVal = val;

        if (key === 'orientation') {
          nextOrientation = val;
          if (norm(item.paper_size) === 'custom') {
            const small = Math.min(nextCustomW, nextCustomH);
            const large = Math.max(nextCustomW, nextCustomH);
            if (val === 'Landscape') {
              nextCustomW = large;
              nextCustomH = small;
            } else {
              nextCustomW = small;
              nextCustomH = large;
            }
          }
        } else if (key === 'custom_width') {
          cleanVal = Math.max(1, Math.min(120, Number(val) || 1));
          nextCustomW = cleanVal;
          nextOrientation = nextCustomW > nextCustomH ? 'Landscape' : 'Portrait';
        } else if (key === 'custom_height') {
          cleanVal = Math.max(1, Math.min(120, Number(val) || 1));
          nextCustomH = cleanVal;
          nextOrientation = nextCustomW > nextCustomH ? 'Landscape' : 'Portrait';
        }

        const nextSpecs = sanitizeSpecs({
          paper_size: item.paper_size,
          orientation: nextOrientation,
          color_mode: item.color_mode,
          layout: item.layout,
          binding_type: item.binding_type,
          custom_width: nextCustomW,
          custom_height: nextCustomH,
          ...(key !== 'orientation' &&
          key !== 'custom_width' &&
          key !== 'custom_height'
            ? { [key]: cleanVal }
            : {}),
        });

        const matched = findExactConfig(configs, nextSpecs);
        return {
          ...item,
          ...nextSpecs,
          config_id: matched ? matched.config_id : item.config_id,
        };
      })
    );
  };

  const updateItemCopies = (docId, newCopies) => {
    const safeCopies = Math.max(1, Math.min(500, Number(newCopies) || 1));
    setItems((prev) =>
      prev.map((item) =>
        item.document.document_id === docId
          ? { ...item, copies: safeCopies }
          : item
      )
    );
  };

  const removeItem = (docId) => {
    setItems((prev) => prev.filter((item) => item.document.document_id !== docId));
  };

  const getItemRate = (item) =>
    computeUnitRate(configs, {
      paper_size: item.paper_size,
      color_mode: item.color_mode,
      layout: item.layout,
      binding_type: item.binding_type,
      custom_width: item.custom_width,
      custom_height: item.custom_height,
    });

  const getItemSubtotal = (item) => {
    const pages = Number(item.document?.page_count || 0);
    const copies = Number(item.copies || 1);
    return pages * getItemRate(item) * copies;
  };

  const totalPages = items.reduce(
    (sum, it) =>
      sum + Number(it.document?.page_count || 0) * Number(it.copies || 1),
    0
  );
  const printingSubtotal = items.reduce(
    (sum, it) => sum + getItemSubtotal(it),
    0
  );
  const totalDue = items.length > 0 ? printingSubtotal + DELIVERY_FEE : 0;

  const handlePlaceOrder = async () => {
    if (items.length === 0) {
      setError('Please upload at least one PDF document.');
      return;
    }
    if (!deliveryAddress.trim()) {
      setError('Please enter your delivery address.');
      return;
    }
    if (
      (paymentMethod === 'Vodafone_Cash' || paymentMethod === 'InstaPay') &&
      !paymentProofFile
    ) {
      setError(
        `Please upload your ${
          paymentMethod === 'Vodafone_Cash' ? 'Vodafone Cash' : 'InstaPay'
        } transfer screenshot to confirm payment.`
      );
      return;
    }
    if (paymentMethod === 'Credit_Card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (
        digits.length < 16 ||
        !cardHolder.trim() ||
        cardExpiry.length < 5 ||
        cardCvv.length < 3
      ) {
        setError(
          'Please complete your 16-digit card number, name, expiry date, and 3-digit CVV.'
        );
        return;
      }
    }

    setError('');
    setSubmitting(true);

    try {
      await api.post('/orders/', {
        delivery_address: deliveryAddress.trim(),
        payment_method: paymentMethod,
        delivery_fee: DELIVERY_FEE,
        items: items.map((item) => ({
          document_id: item.document.document_id,
          config_id: Number(item.config_id),
          paper_size: item.paper_size,
          orientation: item.orientation || 'Portrait',
          color_mode: item.color_mode,
          layout: item.layout,
          binding_type: item.binding_type,
          ...(norm(item.paper_size) === 'custom'
            ? {
                custom_width: Number(item.custom_width) || 21,
                custom_height: Number(item.custom_height) || 29.7,
              }
            : {}),
          copies: Number(item.copies),
        })),
      });
      navigate('/customer/orders');
    } catch (err) {
      setError(formatApiError(err, 'Could not submit order.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-92px)] w-full bg-[#F3F4F6] text-[#181A20]">
      <main className="w-full max-w-[1520px] mx-auto px-4 sm:px-8 lg:px-10 py-8 space-y-7">
        {/* Header & 4 Animated Quick Preset Cards */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2D68FE]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#EC4899]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#FFB800]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#06B6D4]" />
              </div>
              <h1 className="font-display text-[34px] sm:text-[40px] font-extrabold tracking-tight text-[#181A20]">
                New Print Order
              </h1>
            </div>

            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border-2 border-[#181A20] shadow-[3px_3px_0px_#181A20] text-[13px] font-extrabold text-[#181A20]">
              <Sparkles className="w-4 h-4 text-[#2D68FE]" />
              <span>1-Click Print Presets</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {PRESETS.map((preset) => {
              const Art = preset.Art;
              const active = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`group p-4 rounded-3xl border-[2.5px] border-[#181A20] text-left flex items-center gap-4 transition-all duration-200 cursor-pointer ${
                    active
                      ? 'bg-[#2D68FE] text-white shadow-[5px_5px_0px_#181A20] -translate-y-0.5'
                      : 'bg-white text-[#181A20] shadow-[4px_4px_0px_#181A20] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_#181A20]'
                  }`}
                >
                  <div
                    className={`w-16 h-16 rounded-2xl border-2 border-[#181A20] flex items-center justify-center shrink-0 transition-colors ${
                      active
                        ? 'bg-white/15'
                        : 'bg-[#F3F4F6] group-hover:bg-[#EEF3FF]'
                    }`}
                  >
                    <Art active={active} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-display font-extrabold text-[17px] leading-tight truncate">
                        {preset.title}
                      </span>
                      {active && (
                        <span className="w-6 h-6 rounded-full bg-[#FFB800] border border-[#181A20] text-[#181A20] flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-[13px] font-bold mt-1 truncate ${
                        active ? 'text-blue-100' : 'text-[#525866]'
                      }`}
                    >
                      {preset.tag}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {error && (
          <div className="p-4 rounded-2xl bg-red-50 border-2 border-[#181A20] shadow-[4px_4px_0px_#EF4444] text-red-700 text-[15px] font-extrabold flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 2-Column Full-Width Studio */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* LEFT COLUMN: Upload + Document Specs + Calibrated Ruler */}
          <div className="lg:col-span-7 space-y-6">
            {/* Upload Dropzone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => !uploading && fileInputRef.current?.click()}
              className={`rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-[2.5px] transition-all cursor-pointer ${
                isDragging
                  ? 'border-solid border-[#2D68FE] bg-[#EEF3FF] shadow-[6px_6px_0px_#2D68FE]'
                  : 'border-dashed border-[#181A20] bg-white shadow-[6px_6px_0px_#181A20] hover:bg-[#F8FAFC]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                multiple
                className="hidden"
                onChange={(e) => uploadFiles(e.target.files)}
              />

              <div className="flex items-center gap-4">
                <div className="w-13 h-13 rounded-2xl bg-[#FFB800] text-[#181A20] border-2 border-[#181A20] flex items-center justify-center shrink-0">
                  {uploading ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <CloudUpload className="w-6 h-6" />
                  )}
                </div>
                <div>
                  <p className="text-[18px] font-extrabold text-[#181A20]">
                    {uploading ? 'Counting pages...' : 'Drop PDF files here'}
                  </p>
                  <p className="text-[14px] text-[#525866] font-semibold">
                    Auto-detects page count instantly
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={uploading}
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="ink-btn-primary inline-flex items-center justify-center gap-2 px-6 py-3 text-[15px] shrink-0 cursor-pointer"
              >
                <FileUp className="w-4 h-4" />
                <span>{uploading ? 'Uploading...' : 'Upload PDF'}</span>
              </button>
            </div>

            {items.length === 0 ? (
              <div className="ink-card p-14 text-center">
                <div className="w-16 h-16 rounded-2xl bg-[#EEF3FF] border-2 border-[#181A20] text-[#2D68FE] flex items-center justify-center mx-auto mb-4 shadow-[3px_3px_0px_#181A20]">
                  <FileText className="w-8 h-8" />
                </div>
                <h2 className="font-display font-extrabold text-[24px] text-[#181A20]">
                  No PDFs uploaded yet
                </h2>
                <p className="text-[16px] text-[#525866] font-semibold mt-1">
                  Upload a PDF above to configure paper &amp; binding.
                </p>
              </div>
            ) : (
              items.map((item) => {
                const doc = item.document;
                const displaySize = item.paper_size || 'A4';
                const orientation = item.orientation || 'Portrait';
                const isLandscape = norm(orientation) === 'landscape';
                const isCustomSize = norm(displaySize) === 'custom';
                const isLargeFormat = LARGE_FORMAT_SIZES.has(displaySize);
                const isColor = norm(item.color_mode) === 'color';
                const isDouble =
                  !isLargeFormat && norm(item.layout) === 'doublesided';
                const bindingType = isLargeFormat
                  ? 'None'
                  : item.binding_type || 'None';
                const bindingLabel =
                  bindingType === 'None' ? 'Loose' : bindingType;

                const rate = getItemRate(item);
                const subtotal = getItemSubtotal(item);
                const paperCm = getPaperCmDimensions(
                  displaySize,
                  orientation,
                  item.custom_width,
                  item.custom_height
                );
                const effectiveRulerMaxW =
                  paperCm.w > BASE_RULER_MAX_WIDTH ? 120 : BASE_RULER_MAX_WIDTH;
                const widthTicks = Array.from(
                  { length: effectiveRulerMaxW / 5 + 1 },
                  (_, i) => i * 5
                );
                const widthPct = Math.min(
                  100,
                  (paperCm.w / effectiveRulerMaxW) * 100
                );
                const heightPct = Math.min(
                  100,
                  (paperCm.h / RULER_MAX_HEIGHT) * 100
                );

                return (
                  <article
                    key={doc.document_id}
                    className="relative bg-white rounded-3xl border-[2.5px] border-[#181A20] shadow-[6px_6px_0px_#181A20] overflow-hidden"
                  >
                    {/* Card Header */}
                    <div className="px-6 py-4 bg-[#F8FAFC] border-b-2 border-[#181A20] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-[#2D68FE] text-white border-2 border-[#181A20] flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h2 className="font-display font-extrabold text-[18px] text-[#181A20] truncate">
                            {doc.file_name}
                          </h2>
                          <p className="text-[14px] text-[#525866] font-bold tabular-nums">
                            {doc.page_count}{' '}
                            {doc.page_count === 1 ? 'page' : 'pages'} •{' '}
                            {displaySize} • {isColor ? 'Color' : 'B&W'} •{' '}
                            {bindingLabel}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(doc.document_id)}
                        className="ink-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-[14px] hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Remove</span>
                      </button>
                    </div>

                    <div className="p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
                      <div className="xl:col-span-7 space-y-5">
                        {/* 1. Paper Size (A0 – A5 + Custom) */}
                        <div>
                          <label className="block text-[13px] font-extrabold text-[#181A20] uppercase tracking-wider mb-2">
                            Paper Size
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 p-1.5 rounded-2xl bg-[#F3F4F6] border-2 border-[#181A20] gap-1.5">
                            {PAPER_SIZES.map((sz) => {
                              const selected =
                                norm(displaySize) === norm(sz.value);
                              const dimLabel = isLandscape
                                ? `${sz.h.toFixed(1)} × ${sz.w.toFixed(1)} cm`
                                : sz.dimensions;
                              return (
                                <button
                                  key={sz.value}
                                  type="button"
                                  onClick={() =>
                                    updateItemSpec(
                                      doc.document_id,
                                      'paper_size',
                                      sz.value
                                    )
                                  }
                                  className={`py-2.5 px-2 rounded-xl text-center transition-all cursor-pointer ${
                                    selected
                                      ? 'bg-[#2D68FE] text-white border-2 border-[#181A20] shadow-[2px_2px_0px_#181A20]'
                                      : 'text-[#181A20] hover:bg-white border-2 border-transparent'
                                  }`}
                                >
                                  <div className="text-[16px] font-extrabold leading-tight">
                                    {sz.label}
                                  </div>
                                  <div
                                    className={`text-[11px] font-bold mt-0.5 tabular-nums ${
                                      selected
                                        ? 'text-blue-100'
                                        : 'text-[#525866]'
                                    }`}
                                  >
                                    {dimLabel}
                                  </div>
                                </button>
                              );
                            })}

                            {/* Custom Size Option */}
                            <button
                              type="button"
                              onClick={() =>
                                updateItemSpec(
                                  doc.document_id,
                                  'paper_size',
                                  'Custom'
                                )
                              }
                              className={`col-span-2 sm:col-span-3 py-2.5 px-3 rounded-xl flex items-center justify-center gap-3 transition-all cursor-pointer ${
                                isCustomSize
                                  ? 'bg-[#2D68FE] text-white border-2 border-[#181A20] shadow-[2px_2px_0px_#181A20]'
                                  : 'text-[#181A20] hover:bg-white border-2 border-dashed border-[#181A20]/35'
                              }`}
                            >
                              <SlidersHorizontal className="w-4 h-4 shrink-0" />
                              <div className="text-left">
                                <div className="text-[15px] font-extrabold leading-tight">
                                  Custom Size
                                </div>
                                <div
                                  className={`text-[11px] font-bold tabular-nums ${
                                    isCustomSize
                                      ? 'text-blue-100'
                                      : 'text-[#525866]'
                                  }`}
                                >
                                  {paperCm.w} × {paperCm.h} cm
                                </div>
                              </div>
                            </button>
                          </div>

                          {isCustomSize && (
                            <div className="mt-3 p-3.5 rounded-2xl bg-[#EEF3FF] border-2 border-[#181A20] shadow-[3px_3px_0px_#2D68FE] grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#2D68FE] mb-1">
                                  Width (cm)
                                </label>
                                <input
                                  type="number"
                                  min="1"
                                  max="120"
                                  step="0.5"
                                  value={item.custom_width ?? 21}
                                  onChange={(e) =>
                                    updateItemSpec(
                                      doc.document_id,
                                      'custom_width',
                                      e.target.value
                                    )
                                  }
                                  className="ink-input w-full h-10 px-3 text-[15px] font-extrabold text-[#181A20] tabular-nums"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#2D68FE] mb-1">
                                  Height (cm)
                                </label>
                                <input
                                  type="number"
                                  min="1"
                                  max="120"
                                  step="0.5"
                                  value={item.custom_height ?? 29.7}
                                  onChange={(e) =>
                                    updateItemSpec(
                                      doc.document_id,
                                      'custom_height',
                                      e.target.value
                                    )
                                  }
                                  className="ink-input w-full h-10 px-3 text-[15px] font-extrabold text-[#181A20] tabular-nums"
                                />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* 2. Orientation (Portrait / Landscape) */}
                        <div>
                          <label className="block text-[13px] font-extrabold text-[#181A20] uppercase tracking-wider mb-2">
                            Orientation
                          </label>
                          <div className="grid grid-cols-2 p-1.5 rounded-2xl bg-[#F3F4F6] border-2 border-[#181A20] gap-1.5">
                            {[
                              {
                                value: 'Portrait',
                                label: 'Portrait',
                                hint: 'Vertical',
                              },
                              {
                                value: 'Landscape',
                                label: 'Landscape',
                                hint: 'Horizontal',
                              },
                            ].map((opt) => {
                              const selected =
                                norm(orientation) === norm(opt.value);
                              const isPort = opt.value === 'Portrait';
                              return (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() =>
                                    updateItemSpec(
                                      doc.document_id,
                                      'orientation',
                                      opt.value
                                    )
                                  }
                                  className={`py-2.5 px-3 rounded-xl flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
                                    selected
                                      ? 'bg-[#2D68FE] text-white border-2 border-[#181A20] shadow-[2px_2px_0px_#181A20]'
                                      : 'text-[#181A20] hover:bg-white border-2 border-transparent'
                                  }`}
                                >
                                  <span
                                    className={`inline-block rounded-xs border-2 transition-colors shrink-0 ${
                                      isPort ? 'w-3.5 h-5' : 'w-5 h-3.5'
                                    } ${
                                      selected
                                        ? 'border-white bg-white/25'
                                        : 'border-[#181A20]'
                                    }`}
                                  />
                                  <div className="text-left leading-tight">
                                    <span className="block text-[14px] font-extrabold">
                                      {opt.label}
                                    </span>
                                    <span
                                      className={`block text-[10px] font-bold ${
                                        selected
                                          ? 'text-blue-100'
                                          : 'text-[#525866]'
                                      }`}
                                    >
                                      {opt.hint}
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* 3. Ink Mode & 4. Print Sides */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[13px] font-extrabold text-[#181A20] uppercase tracking-wider mb-2">
                              Ink Mode
                            </label>
                            <div className="grid grid-cols-2 p-1.5 rounded-2xl bg-[#F3F4F6] border-2 border-[#181A20] gap-1">
                              {[
                                { value: 'Black_White', label: 'B&W' },
                                { value: 'Color', label: 'Full Color' },
                              ].map((mode) => {
                                const selected =
                                  (mode.value === 'Color') === isColor;
                                return (
                                  <button
                                    key={mode.value}
                                    type="button"
                                    onClick={() =>
                                      updateItemSpec(
                                        doc.document_id,
                                        'color_mode',
                                        mode.value
                                      )
                                    }
                                    className={`py-2.5 px-2.5 rounded-xl text-[14px] font-extrabold transition-all cursor-pointer ${
                                      selected
                                        ? 'bg-[#2D68FE] text-white border-2 border-[#181A20] shadow-[2px_2px_0px_#181A20]'
                                        : 'text-[#181A20] hover:bg-white border-2 border-transparent'
                                    }`}
                                  >
                                    {mode.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div>
                            <label className="block text-[13px] font-extrabold text-[#181A20] uppercase tracking-wider mb-2">
                              Print Sides
                            </label>
                            <div className="grid grid-cols-2 p-1.5 rounded-2xl bg-[#F3F4F6] border-2 border-[#181A20] gap-1">
                              {[
                                { value: 'Single_Sided', label: 'Single' },
                                { value: 'Double_Sided', label: 'Both Sides' },
                              ].map((side) => {
                                const isDisabled =
                                  isLargeFormat &&
                                  side.value === 'Double_Sided';
                                const selected =
                                  (side.value === 'Double_Sided') === isDouble;
                                return (
                                  <button
                                    key={side.value}
                                    type="button"
                                    disabled={isDisabled}
                                    onClick={() =>
                                      updateItemSpec(
                                        doc.document_id,
                                        'layout',
                                        side.value
                                      )
                                    }
                                    className={`py-2.5 px-2.5 rounded-xl text-[14px] font-extrabold transition-all ${
                                      isDisabled
                                        ? 'opacity-40 cursor-not-allowed text-gray-400 border-2 border-transparent'
                                        : selected
                                        ? 'bg-[#181A20] text-white border-2 border-[#181A20] shadow-[2px_2px_0px_#2D68FE] cursor-pointer'
                                        : 'text-[#181A20] hover:bg-white border-2 border-transparent cursor-pointer'
                                    }`}
                                  >
                                    {side.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        {/* 5. Binding & Finishing */}
                        <div>
                          <label className="block text-[13px] font-extrabold text-[#181A20] uppercase tracking-wider mb-2">
                            Binding &amp; Finishing
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                            {BINDING_OPTIONS.map((bind) => {
                              const BindIcon = bind.icon;
                              const isDisabled =
                                isLargeFormat && bind.value !== 'None';
                              const selected =
                                norm(bindingType) === norm(bind.value);
                              return (
                                <button
                                  key={bind.value}
                                  type="button"
                                  disabled={isDisabled}
                                  onClick={() =>
                                    updateItemSpec(
                                      doc.document_id,
                                      'binding_type',
                                      bind.value
                                    )
                                  }
                                  className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl border-2 text-[13px] font-extrabold transition-all ${
                                    isDisabled
                                      ? 'opacity-40 cursor-not-allowed border-gray-200 text-gray-400'
                                      : selected
                                      ? 'border-[#181A20] bg-[#EEF3FF] text-[#2D68FE] shadow-[3px_3px_0px_#2D68FE] cursor-pointer'
                                      : 'border-[#181A20]/25 bg-white text-[#181A20] hover:border-[#181A20] cursor-pointer'
                                  }`}
                                >
                                  <BindIcon className="w-4 h-4" />
                                  <span>{bind.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Right Side: Calibrated Ruler Live Preview */}
                      <div className="xl:col-span-5 bg-[#F8FAFC] rounded-2xl border-2 border-[#181A20] p-4 sm:p-5 flex flex-col justify-between">
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#181A20]">
                            Scale Preview
                          </span>
                          <span className="text-[12px] font-extrabold text-[#2D68FE] bg-white border border-[#181A20] px-2.5 py-1 rounded-lg tabular-nums">
                            {paperCm.w} × {paperCm.h} cm • {orientation}
                          </span>
                        </div>

                        {/* Calibrated Ruler Stage */}
                        <div className="flex flex-col items-center justify-center py-1 select-none">
                          <div className="inline-grid grid-cols-[34px_216px] grid-rows-[28px_288px] bg-white rounded-xl border-2 border-[#181A20] shadow-[4px_4px_0px_#181A20] overflow-hidden">
                            {/* Top-Left Origin Box */}
                            <div className="bg-[#EEF3FF] border-r-2 border-b-2 border-[#181A20] flex items-center justify-center text-[9px] font-extrabold text-[#2D68FE]">
                              cm
                            </div>

                            {/* Top Horizontal Ruler */}
                            <div className="relative bg-[#F8FAFC] border-b-2 border-[#181A20]">
                              {widthTicks.map((cm) => {
                                const leftPct = (cm / effectiveRulerMaxW) * 100;
                                const isMajor =
                                  effectiveRulerMaxW > 90
                                    ? cm % 20 === 0
                                    : cm % 10 === 0;
                                return (
                                  <div
                                    key={cm}
                                    style={{ left: `${leftPct}%` }}
                                    className="absolute bottom-0 top-0"
                                  >
                                    <span
                                      className={`absolute bottom-0 left-0 w-px bg-slate-400 ${
                                        isMajor ? 'h-2.5 bg-[#181A20]' : 'h-1.5'
                                      }`}
                                    />
                                    {isMajor && (
                                      <span
                                        className={`absolute top-1 text-[8px] font-extrabold text-[#181A20] tabular-nums leading-none ${
                                          cm === 0
                                            ? 'translate-x-0.5'
                                            : cm === effectiveRulerMaxW
                                            ? '-translate-x-full pr-0.5'
                                            : '-translate-x-1/2'
                                        }`}
                                      >
                                        {cm}
                                      </span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>

                            {/* Left Vertical Ruler: 0 to 120 cm */}
                            <div className="relative bg-[#F8FAFC] border-r-2 border-[#181A20]">
                              {HEIGHT_TICKS.map((cm) => {
                                const topPct = (cm / RULER_MAX_HEIGHT) * 100;
                                const isMajor = cm % 10 === 0;
                                return (
                                  <div
                                    key={cm}
                                    style={{ top: `${topPct}%` }}
                                    className="absolute left-0 right-0"
                                  >
                                    <span
                                      className={`absolute right-0 top-0 h-px bg-slate-400 ${
                                        isMajor ? 'w-2.5 bg-[#181A20]' : 'w-1.5'
                                      }`}
                                    />
                                    {isMajor && (
                                      <span
                                        className={`absolute right-3 text-[8px] font-extrabold text-[#181A20] tabular-nums leading-none ${
                                          cm === 0
                                            ? 'translate-y-0.5'
                                            : cm === RULER_MAX_HEIGHT
                                            ? '-translate-y-full pb-0.5'
                                            : '-translate-y-1/2'
                                        }`}
                                      >
                                        {cm}
                                      </span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>

                            {/* Calibrated Cutting Mat Area */}
                            <div
                              style={{
                                backgroundImage:
                                  'linear-gradient(to right, rgba(24,26,32,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(24,26,32,0.06) 1px, transparent 1px)',
                                backgroundSize: '11.111% 8.333%',
                              }}
                              className="relative bg-[#FAFBFC] overflow-hidden"
                            >
                              <div
                                style={{
                                  left: `${widthPct}%`,
                                  height: `${heightPct}%`,
                                }}
                                className="absolute top-0 border-r border-dashed border-[#2D68FE]/65 pointer-events-none transition-all duration-300"
                              />
                              <div
                                style={{
                                  top: `${heightPct}%`,
                                  width: `${widthPct}%`,
                                }}
                                className="absolute left-0 border-b border-dashed border-[#2D68FE]/65 pointer-events-none transition-all duration-300"
                              />

                              {isDouble && (
                                <div
                                  style={{
                                    width: `${widthPct}%`,
                                    height: `${heightPct}%`,
                                  }}
                                  className="absolute top-0 left-0 translate-x-1.5 translate-y-1.5 rounded-xs border border-[#181A20]/50 bg-[#EEF3FF] transition-all duration-300"
                                />
                              )}

                              <div
                                style={{
                                  width: `${widthPct}%`,
                                  height: `${heightPct}%`,
                                }}
                                className="absolute top-0 left-0 bg-white border-2 border-[#181A20] shadow-xs overflow-hidden p-1.5 flex flex-col justify-between transition-all duration-300"
                              >
                                {norm(bindingType) === 'stapled' && (
                                  <div className="absolute left-0.5 top-1 bottom-1 flex flex-col justify-between pointer-events-none">
                                    <span className="w-0.5 h-2 rounded-full bg-slate-600" />
                                    <span className="w-0.5 h-2 rounded-full bg-slate-600" />
                                  </div>
                                )}

                                {norm(bindingType) === 'spiral' && (
                                  <div className="absolute left-0 top-1 bottom-1 flex flex-col justify-between pointer-events-none">
                                    {[0, 1, 2, 3].map((dot) => (
                                      <span
                                        key={dot}
                                        className="w-1.5 h-0.5 rounded-r-full bg-[#181A20] block"
                                      />
                                    ))}
                                  </div>
                                )}

                                {norm(bindingType) === 'thermal' && (
                                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#2D68FE]" />
                                )}

                                {norm(bindingType) === 'hardcover' && (
                                  <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#181A20]" />
                                )}

                                <div className="flex items-center justify-between gap-1 pl-0.5">
                                  <span
                                    style={{
                                      background: isColor
                                        ? 'conic-gradient(from 0deg, #2D68FE, #FFB800, #10B981, #2D68FE)'
                                        : 'conic-gradient(from 0deg, #181A20 0deg 180deg, #9CA3AF 180deg 360deg)',
                                    }}
                                    className="w-2.5 h-2.5 rounded-full shrink-0"
                                  />
                                  {paperCm.w >= 28 && (
                                    <span className="text-[8px] font-extrabold text-[#181A20] tabular-nums truncate">
                                      {isCustomSize ? 'CUSTOM' : displaySize}
                                    </span>
                                  )}
                                </div>

                                <div className="space-y-1 pl-0.5">
                                  <div
                                    className={`h-1 w-3/4 rounded-full ${
                                      isColor ? 'bg-[#2D68FE]' : 'bg-[#181A20]'
                                    }`}
                                  />
                                  {paperCm.h >= 24 && (
                                    <div
                                      className={`h-2 w-full rounded-xs ${
                                        isColor ? 'bg-[#EEF3FF]' : 'bg-gray-100'
                                      }`}
                                    />
                                  )}
                                </div>
                              </div>

                              <div className="absolute bottom-2 right-2 px-2 py-1 rounded-md bg-white border border-[#181A20] text-[10px] font-extrabold text-[#181A20] tabular-nums shadow-2xs">
                                W: {paperCm.w} × H: {paperCm.h} cm
                              </div>
                            </div>
                          </div>

                          {isDouble && (
                            <span className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#181A20] text-[11px] font-extrabold text-[#2D68FE]">
                              <RefreshCw className="w-3 h-3" />
                              <span>Front ⇄ Back Duplex</span>
                            </span>
                          )}
                        </div>

                        {/* Copies & Rate */}
                        <div className="pt-3 mt-3 border-t-2 border-[#181A20] flex items-center justify-between gap-3">
                          <div className="inline-flex items-center rounded-xl bg-white border-2 border-[#181A20] shadow-[3px_3px_0px_#181A20]">
                            <button
                              type="button"
                              onClick={() =>
                                updateItemCopies(
                                  doc.document_id,
                                  item.copies - 1
                                )
                              }
                              className="w-9 h-9 flex items-center justify-center text-[#181A20] hover:bg-[#FFB800]/20 rounded-l-lg cursor-pointer"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="w-9 text-center text-[15px] font-extrabold tabular-nums">
                              {item.copies}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateItemCopies(
                                  doc.document_id,
                                  item.copies + 1
                                )
                              }
                              className="w-9 h-9 flex items-center justify-center text-[#181A20] hover:bg-[#FFB800]/20 rounded-r-lg cursor-pointer"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="text-right tabular-nums">
                            <span className="block text-[12px] font-bold text-[#525866]">
                              {rate.toFixed(2)} EGP/pg
                            </span>
                            <span className="font-display font-extrabold text-[20px] text-[#181A20]">
                              {subtotal.toFixed(2)} EGP
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          {/* RIGHT COLUMN: Order Summary & Interactive Stacked Payment Methods */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="relative bg-white rounded-3xl border-[2.5px] border-[#181A20] shadow-[8px_8px_0px_#181A20] p-6 sm:p-7 space-y-6">
              {/* CMYK Ink Splatter Corner Dots */}
              <span
                aria-hidden="true"
                className="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-[#FFB800] border-2 border-[#181A20]"
              />
              <span
                aria-hidden="true"
                className="absolute -top-5 right-5 w-3 h-3 rounded-full bg-[#EC4899]"
              />

              <div className="flex items-center justify-between pb-4 border-b-2 border-[#181A20]">
                <h2 className="font-display font-extrabold text-[23px] text-[#181A20]">
                  Order Summary
                </h2>
                <div className="w-9 h-9 rounded-xl bg-[#EEF3FF] border-2 border-[#181A20] text-[#2D68FE] flex items-center justify-center">
                  <ReceiptText className="w-5 h-5" />
                </div>
              </div>

              {/* Delivery Address */}
              <div>
                <label
                  htmlFor="delivery-address"
                  className="block text-[13px] font-extrabold uppercase tracking-wider text-[#181A20] mb-2"
                >
                  Delivery Address
                </label>
                <textarea
                  id="delivery-address"
                  rows={2}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="District 3, Building 14, Apt 6, El Sheikh Zayed"
                  className="ink-input w-full px-4 py-3 text-[15px] font-bold text-[#181A20] resize-none"
                />
              </div>

              {/* Payment Method: 4 Full-Width Stacked Rectangles with Expandable Steps */}
              <div className="space-y-3">
                <label className="block text-[13px] font-extrabold uppercase tracking-wider text-[#181A20]">
                  Payment Method
                </label>

                <input
                  ref={receiptInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleSelectProofImage(e.target.files?.[0])}
                />

                <div className="flex flex-col gap-3">
                  {PAYMENT_OPTIONS.map((opt) => {
                    const Logo = opt.Logo;
                    const selected = paymentMethod === opt.value;

                    return (
                      <div
                        key={opt.value}
                        className={`rounded-2xl border-2 transition-all overflow-hidden ${
                          selected
                            ? opt.activeBorder
                            : 'border-[#181A20]/25 bg-white hover:border-[#181A20]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setPaymentMethod(opt.value);
                            setError('');
                          }}
                          className="w-full p-4 flex items-center justify-between gap-3.5 text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <Logo />
                            <div className="min-w-0">
                              <div className="font-display font-extrabold text-[16px] text-[#181A20] leading-tight">
                                {opt.title}
                              </div>
                              <div className="text-[13px] font-semibold text-[#525866] mt-0.5 truncate">
                                {opt.subtitle}
                              </div>
                            </div>
                          </div>

                          <div
                            className={`w-6 h-6 rounded-full border-2 border-[#181A20] flex items-center justify-center shrink-0 transition-all ${
                              selected
                                ? `${opt.badgeBg} text-white`
                                : 'bg-white'
                            }`}
                          >
                            {selected && (
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            )}
                          </div>
                        </button>

                        {/* Vodafone Cash */}
                        {selected && opt.value === 'Vodafone_Cash' && (
                          <div className="px-4 pb-4 pt-3 border-t-2 border-[#181A20] bg-white/90 space-y-3">
                            <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#FFF1F1] border-2 border-[#181A20]">
                              <div>
                                <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[#E60000]">
                                  Send {totalDue.toFixed(2)} EGP to Vodafone Cash
                                </span>
                                <span className="font-display font-extrabold text-[19px] tracking-wider text-[#181A20] tabular-nums">
                                  {VODAFONE_NUMBER}
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyText('vf', VODAFONE_NUMBER)
                                }
                                className="px-3 py-2 rounded-xl bg-[#E60000] hover:bg-[#C80000] text-white border-2 border-[#181A20] text-[12px] font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                              >
                                {copiedTarget === 'vf' ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            </div>

                            {!paymentProofPreview ? (
                              <button
                                type="button"
                                onClick={() => receiptInputRef.current?.click()}
                                className="w-full py-3.5 px-4 rounded-xl border-2 border-dashed border-[#181A20] bg-white hover:bg-[#FFF5F5] text-[#181A20] flex items-center justify-center gap-2.5 text-[14px] font-extrabold transition-colors cursor-pointer"
                              >
                                <ImagePlus className="w-5 h-5 text-[#E60000]" />
                                <span>Upload Transfer Screenshot</span>
                              </button>
                            ) : (
                              <div className="p-2.5 rounded-xl bg-white border-2 border-[#181A20] flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                  <img
                                    src={paymentProofPreview}
                                    alt="Vodafone Cash Receipt"
                                    className="w-12 h-12 rounded-lg object-cover border border-[#181A20] shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <p className="text-[13px] font-extrabold text-[#181A20] truncate">
                                      {paymentProofFile?.name}
                                    </p>
                                    <p className="text-[11px] font-extrabold text-emerald-700">
                                      Screenshot attached ✓
                                    </p>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={clearProofImage}
                                  className="p-2 rounded-lg text-[#525866] hover:text-red-600 hover:bg-red-50 cursor-pointer"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                        {/* InstaPay */}
                        {selected && opt.value === 'InstaPay' && (
                          <div className="px-4 pb-4 pt-3 border-t-2 border-[#181A20] bg-white/90 space-y-3">
                            <div className="p-3 rounded-xl bg-[#F6F0FF] border-2 border-[#181A20] space-y-2">
                              <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[#5F259F]">
                                Send {totalDue.toFixed(2)} EGP via InstaPay
                              </span>

                              <div className="flex items-center justify-between gap-2">
                                <div>
                                  <span className="block font-display font-extrabold text-[16px] text-[#181A20]">
                                    {INSTAPAY_IPA}
                                  </span>
                                  <span className="block text-[13px] font-bold text-[#525866] tabular-nums">
                                    {INSTAPAY_NUMBER}
                                  </span>
                                </div>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopyText('ip', INSTAPAY_IPA)
                                  }
                                  className="px-3 py-2 rounded-xl bg-[#5F259F] hover:bg-[#4B1D80] text-white border-2 border-[#181A20] text-[12px] font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                                >
                                  {copiedTarget === 'ip' ? (
                                    <>
                                      <Check className="w-3.5 h-3.5" />
                                      <span>Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3.5 h-3.5" />
                                      <span>Copy IPA</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>

                            {!paymentProofPreview ? (
                              <button
                                type="button"
                                onClick={() => receiptInputRef.current?.click()}
                                className="w-full py-3.5 px-4 rounded-xl border-2 border-dashed border-[#181A20] bg-white hover:bg-[#F8F3FF] text-[#181A20] flex items-center justify-center gap-2.5 text-[14px] font-extrabold transition-colors cursor-pointer"
                              >
                                <ImagePlus className="w-5 h-5 text-[#5F259F]" />
                                <span>Upload InstaPay Screenshot</span>
                              </button>
                            ) : (
                              <div className="p-2.5 rounded-xl bg-white border-2 border-[#181A20] flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                  <img
                                    src={paymentProofPreview}
                                    alt="InstaPay Receipt"
                                    className="w-12 h-12 rounded-lg object-cover border border-[#181A20] shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <p className="text-[13px] font-extrabold text-[#181A20] truncate">
                                      {paymentProofFile?.name}
                                    </p>
                                    <p className="text-[11px] font-extrabold text-emerald-700">
                                      Screenshot attached ✓
                                    </p>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={clearProofImage}
                                  className="p-2 rounded-lg text-[#525866] hover:text-red-600 hover:bg-red-50 cursor-pointer"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Visa / Mastercard */}
                        {selected && opt.value === 'Credit_Card' && (
                          <div className="px-4 pb-4 pt-4 border-t-2 border-[#181A20] bg-white/95 space-y-4">
                            <Interactive3DCreditCard
                              cardNumber={cardNumber}
                              cardHolder={cardHolder}
                              cardExpiry={cardExpiry}
                              cardCvv={cardCvv}
                              isFlipped={isCardFlipped}
                              focusedField={focusedCardField}
                            />

                            <div className="space-y-3">
                              <div>
                                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#181A20] mb-1">
                                  Card Number
                                </label>
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  placeholder="4532 8910 2345 6789"
                                  value={cardNumber}
                                  onFocus={() => {
                                    setIsCardFlipped(false);
                                    setFocusedCardField('number');
                                  }}
                                  onChange={(e) =>
                                    handleCardNumberChange(e.target.value)
                                  }
                                  className="ink-input w-full h-11 px-3.5 text-[15px] font-extrabold text-[#181A20] tabular-nums"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#181A20] mb-1">
                                  Cardholder Name
                                </label>
                                <input
                                  type="text"
                                  placeholder="KAREEM TAREK"
                                  value={cardHolder}
                                  onFocus={() => {
                                    setIsCardFlipped(false);
                                    setFocusedCardField('holder');
                                  }}
                                  onChange={(e) => setCardHolder(e.target.value)}
                                  className="ink-input w-full h-11 px-3.5 text-[14px] font-extrabold text-[#181A20] uppercase"
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#181A20] mb-1">
                                    Expiry Date
                                  </label>
                                  <input
                                    type="text"
                                    inputMode="numeric"
                                    placeholder="09/28"
                                    value={cardExpiry}
                                    onFocus={() => {
                                      setIsCardFlipped(false);
                                      setFocusedCardField('expiry');
                                    }}
                                    onChange={(e) =>
                                      handleCardExpiryChange(e.target.value)
                                    }
                                    className="ink-input w-full h-11 px-3.5 text-[15px] font-extrabold text-[#181A20] tabular-nums"
                                  />
                                </div>

                                <div>
                                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#1A1F71] mb-1">
                                    CVV (3 Digits)
                                  </label>
                                  <input
                                    type="password"
                                    inputMode="numeric"
                                    maxLength={3}
                                    placeholder="123"
                                    value={cardCvv}
                                    onFocus={() => {
                                      setIsCardFlipped(true);
                                      setFocusedCardField('cvv');
                                    }}
                                    onChange={(e) =>
                                      handleCardCvvChange(e.target.value)
                                    }
                                    className="ink-input w-full h-11 px-3.5 text-[15px] font-extrabold text-[#181A20] tabular-nums"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Totals Breakdown */}
              <div className="pt-4 border-t-2 border-[#181A20] space-y-2.5 tabular-nums text-[15px]">
                <div className="flex justify-between">
                  <span className="text-[#525866] font-bold">Pages</span>
                  <span className="font-extrabold">{totalPages} pages</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#525866] font-bold">Printing</span>
                  <span className="font-extrabold">
                    {printingSubtotal.toFixed(2)} EGP
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#525866] font-bold">Delivery</span>
                  <span className="font-extrabold">
                    {items.length > 0
                      ? `${DELIVERY_FEE.toFixed(2)} EGP`
                      : '0.00 EGP'}
                  </span>
                </div>

                <div className="pt-3 border-t-2 border-[#181A20] flex items-baseline justify-between">
                  <span className="font-display font-extrabold text-[19px]">
                    Total Due
                  </span>
                  <span className="font-display font-extrabold text-[30px] text-[#2D68FE]">
                    {totalDue.toFixed(2)} EGP
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={submitting || uploading || items.length === 0}
                onClick={handlePlaceOrder}
                className="ink-btn-primary w-full py-4 px-5 text-[17px] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <span>{submitting ? 'Placing Order...' : 'Place Order'}</span>
                {!submitting && <ArrowRight className="w-5 h-5" />}
              </button>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}