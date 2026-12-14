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

const VODAFONE_NUMBER = '01000000000';
const INSTAPAY_NUMBER = '01000000000';
const INSTAPAY_IPA = 'inkdrop@instapay';

/* -------------------------------------------------------------------------- */
/*  Large Animated Visual Illustrations for the 4 Quick Presets               */
/* -------------------------------------------------------------------------- */

function LecturePresetArt({ active }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      <svg viewBox="0 0 220 116" fill="none" className="w-full h-full">
        <circle
          cx="44"
          cy="26"
          r="18"
          fill={active ? '#FFFFFF' : '#2D68FE'}
          fillOpacity={active ? '0.16' : '0.12'}
        />
        <circle
          cx="182"
          cy="92"
          r="22"
          fill="#FFB800"
          fillOpacity={active ? '0.32' : '0.24'}
        />

        {/* Back Flipped Sheet (Page 2) */}
        <g className="preset-anim-float-slow">
          <rect
            x="104"
            y="16"
            width="64"
            height="82"
            rx="8"
            transform="rotate(8 104 16)"
            fill="#F8FAFC"
            stroke="#181A20"
            strokeWidth="2.5"
          />
          <path
            d="M116 34H152M114 45H148M112 56H142"
            stroke="#94A3B8"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <rect
            x="114"
            y="67"
            width="36"
            height="14"
            rx="4"
            transform="rotate(8 114 67)"
            fill="#181A20"
          />
          <text
            x="132"
            y="77"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="7"
            fontWeight="800"
            transform="rotate(8 132 77)"
          >
            BACK P.2
          </text>
        </g>

        {/* Front Lecture Sheet (Page 1) */}
        <g className="preset-anim-bob">
          <rect
            x="52"
            y="14"
            width="68"
            height="86"
            rx="8"
            fill="#FFFFFF"
            stroke="#181A20"
            strokeWidth="2.8"
          />
          <rect x="62" y="23" width="26" height="6" rx="3" fill="#2D68FE" />
          <circle
            cx="106"
            cy="26"
            r="4"
            fill="#FFB800"
            stroke="#181A20"
            strokeWidth="1.8"
          />

          <rect x="62" y="36" width="46" height="8" rx="3" fill="#FEF08A" />
          <path
            d="M64 40H104"
            stroke="#181A20"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          <circle cx="64" cy="52" r="2" fill="#2D68FE" />
          <path
            d="M70 52H106"
            stroke="#181A20"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="64" cy="61" r="2" fill="#2D68FE" />
          <path
            d="M70 61H100"
            stroke="#181A20"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="64" cy="70" r="2" fill="#2D68FE" />
          <path
            d="M70 70H104"
            stroke="#181A20"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          <rect
            x="62"
            y="80"
            width="48"
            height="12"
            rx="4"
            fill="#EEF3FF"
            stroke="#181A20"
            strokeWidth="1.6"
          />
          <text
            x="86"
            y="88.5"
            textAnchor="middle"
            fill="#2D68FE"
            fontSize="7"
            fontWeight="900"
          >
            FRONT P.1
          </text>
        </g>

        {/* Duplex 2-Sides Pill */}
        <g className="preset-anim-pulse">
          <rect
            x="132"
            y="14"
            width="64"
            height="22"
            rx="11"
            fill="#FFB800"
            stroke="#181A20"
            strokeWidth="2.4"
          />
          <text
            x="164"
            y="28"
            textAnchor="middle"
            fill="#181A20"
            fontSize="8.5"
            fontWeight="900"
          >
            ⇄ 2 SIDES
          </text>
        </g>
      </svg>
    </div>
  );
}

function ThesisPresetArt({ active }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      <svg viewBox="0 0 220 116" fill="none" className="w-full h-full">
        <rect
          x="74"
          y="18"
          width="78"
          height="84"
          rx="8"
          fill="#E2E8F0"
          stroke="#181A20"
          strokeWidth="2.5"
        />
        <rect
          x="70"
          y="15"
          width="78"
          height="84"
          rx="8"
          fill="#FFFFFF"
          stroke="#181A20"
          strokeWidth="2.5"
        />

        <g className="preset-anim-bob">
          <rect
            x="66"
            y="12"
            width="78"
            height="84"
            rx="8"
            fill="#FFFFFF"
            stroke="#181A20"
            strokeWidth="2.8"
          />

          <rect
            x="82"
            y="24"
            width="48"
            height="30"
            rx="6"
            fill="#2D68FE"
            stroke="#181A20"
            strokeWidth="2.2"
          />
          <path
            d="M90 35H122M90 43H114"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
          />

          <circle
            cx="106"
            cy="70"
            r="8"
            fill="#FFB800"
            stroke="#181A20"
            strokeWidth="2"
          />
          <path
            d="M103 70L105.5 72.5L110 67.5"
            stroke="#181A20"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M86 85H126"
            stroke="#181A20"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>

        <g className="preset-anim-bob">
          {[22, 35, 48, 61, 74, 87].map((cy) => (
            <g key={cy}>
              <circle cx="72" cy={cy} r="2.8" fill="#181A20" />
              <path
                d={`M56 ${cy - 2}C53 ${cy - 2} 53 ${cy + 3} 57 ${cy + 3}H72`}
                stroke={active ? '#FFB800' : '#2D68FE'}
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d={`M57 ${cy - 2}H71`}
                stroke="#181A20"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </g>
          ))}
        </g>

        <g className="preset-anim-float-slow">
          <rect x="136" y="68" width="64" height="22" rx="11" fill="#181A20" />
          <text
            x="168"
            y="82"
            textAnchor="middle"
            fill="#FFB800"
            fontSize="8"
            fontWeight="900"
          >
            120+ PGS
          </text>
        </g>
      </svg>
    </div>
  );
}

function ColorDeckPresetArt() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      <svg viewBox="0 0 220 116" fill="none" className="w-full h-full">
        <g className="preset-anim-fan-left">
          <rect
            x="48"
            y="22"
            width="58"
            height="74"
            rx="8"
            transform="rotate(-14 48 22)"
            fill="#06B6D4"
            stroke="#181A20"
            strokeWidth="2.6"
          />
          <circle
            cx="62"
            cy="40"
            r="6"
            fill="#FFFFFF"
            stroke="#181A20"
            strokeWidth="2"
          />
        </g>

        <g className="preset-anim-fan-right">
          <rect
            x="114"
            y="14"
            width="58"
            height="74"
            rx="8"
            transform="rotate(14 114 14)"
            fill="#EC4899"
            stroke="#181A20"
            strokeWidth="2.6"
          />
          <rect
            x="126"
            y="34"
            width="28"
            height="8"
            rx="4"
            transform="rotate(14 126 34)"
            fill="#FFB800"
            stroke="#181A20"
            strokeWidth="1.8"
          />
        </g>

        <g className="preset-anim-bob">
          <rect
            x="76"
            y="14"
            width="68"
            height="86"
            rx="9"
            fill="#FFFFFF"
            stroke="#181A20"
            strokeWidth="2.8"
          />
          <circle
            cx="110"
            cy="45"
            r="16"
            fill="#FFB800"
            stroke="#181A20"
            strokeWidth="2.4"
          />
          <path
            d="M110 45V29A16 16 0 0 1 125 51Z"
            fill="#2D68FE"
            stroke="#181A20"
            strokeWidth="2.2"
          />
          <path
            d="M110 45L125 51A16 16 0 0 1 99 57Z"
            fill="#EC4899"
            stroke="#181A20"
            strokeWidth="2.2"
          />

          <rect
            x="86"
            y="69"
            width="10"
            height="18"
            rx="3"
            fill="#06B6D4"
            stroke="#181A20"
            strokeWidth="1.8"
          />
          <rect
            x="100"
            y="65"
            width="10"
            height="22"
            rx="3"
            fill="#EC4899"
            stroke="#181A20"
            strokeWidth="1.8"
          />
          <rect
            x="114"
            y="72"
            width="10"
            height="15"
            rx="3"
            fill="#FFB800"
            stroke="#181A20"
            strokeWidth="1.8"
          />
          <rect
            x="128"
            y="63"
            width="8"
            height="24"
            rx="3"
            fill="#2D68FE"
            stroke="#181A20"
            strokeWidth="1.8"
          />
        </g>

        <circle
          className="preset-anim-pulse"
          cx="38"
          cy="30"
          r="5"
          fill="#06B6D4"
          stroke="#181A20"
          strokeWidth="2"
        />
        <circle
          className="preset-anim-float-slow"
          cx="184"
          cy="28"
          r="6"
          fill="#FFB800"
          stroke="#181A20"
          strokeWidth="2"
        />
        <circle
          className="preset-anim-pulse"
          cx="182"
          cy="88"
          r="5"
          fill="#2D68FE"
          stroke="#181A20"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}

function CadBlueprintPresetArt() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      <svg viewBox="0 0 220 116" fill="none" className="w-full h-full">
        <g className="preset-anim-unroll">
          <rect
            x="56"
            y="16"
            width="132"
            height="82"
            rx="8"
            fill="#2D68FE"
            stroke="#181A20"
            strokeWidth="2.8"
          />
          <path
            d="M76 18V96M98 18V96M120 18V96M142 18V96M164 18V96M58 36H186M58 56H186M58 76H186"
            stroke="#FFFFFF"
            strokeOpacity="0.24"
            strokeWidth="1.4"
          />
          <polygon
            points="82,78 82,36 132,78"
            fill="#FFFFFF"
            fillOpacity="0.18"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <polygon
            points="92,69 92,51 114,69"
            stroke="#FFB800"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect
            x="138"
            y="32"
            width="38"
            height="28"
            rx="3"
            stroke="#FFFFFF"
            strokeWidth="2.2"
          />
          <path d="M138 46H158V60" stroke="#FFB800" strokeWidth="2" />
          <path
            d="M138 70H176M138 67V73M176 67V73"
            stroke="#FFB800"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <text
            x="157"
            y="82"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="7.5"
            fontWeight="900"
          >
            59.4 × 84.1
          </text>
        </g>

        <g className="preset-anim-bob">
          <rect
            x="32"
            y="14"
            width="28"
            height="88"
            rx="12"
            fill="#FFB800"
            stroke="#181A20"
            strokeWidth="2.8"
          />
          <ellipse cx="46" cy="22" rx="11" ry="5" fill="#181A20" />
          <rect x="32" y="48" width="28" height="18" fill="#181A20" />
          <text
            x="46"
            y="60"
            textAnchor="middle"
            fill="#FFB800"
            fontSize="8"
            fontWeight="900"
          >
            TUBE
          </text>
        </g>
      </svg>
    </div>
  );
}

const PRESETS = [
  {
    id: 'lecture',
    title: 'Lecture Notes',
    tag: 'A4 • B&W • Both Sides',
    badge: 'STUDY SAVER',
    stageBg: '#DCE7FF',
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
    badge: 'SPIRAL BIND',
    stageBg: '#FEF08A',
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
    badge: 'CMYK VIVID',
    stageBg: '#FBCFE8',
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
    badge: 'ENGINEERING',
    stageBg: '#A5F3FC',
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
/*  Standing Upright 3D Flippable Paper Preview (No Rulers, Clear Scale Diff) */
/* -------------------------------------------------------------------------- */

function getSteppedPaperPixels(paperCm) {
  const wCm = Math.max(1, Number(paperCm.w) || 21);
  const hCm = Math.max(1, Number(paperCm.h) || 29.7);
  const maxCm = Math.max(wCm, hCm);
  const minCm = Math.min(wCm, hCm);
  const isLand = wCm > hCm;

  // Calibrated perceptual curve: creates unmistakable visual steps across A5 -> A4 -> A3 -> A2 -> A1 -> A0
  // while keeping exact aspect ratio (wCm : hCm)
  const ratio = Math.pow(Math.min(120, maxCm) / 118.9, 0.72);
  const longPx = Math.round(Math.min(242, Math.max(68, 36 + 202 * ratio)));
  const shortPx = Math.max(46, Math.round(longPx * (minCm / maxCm)));

  return isLand
    ? { width: longPx, height: shortPx }
    : { width: shortPx, height: longPx };
}

function Upright3DPaperPreview({
  displaySize,
  isCustomSize,
  isColor,
  isDouble,
  bindingType,
  paperCm,
  copies,
}) {
  const cardRef = useRef(null);
  const [isBackFlipped, setIsBackFlipped] = useState(false);
  const [hoverTilt, setHoverTilt] = useState({ rx: 0, ry: 0, gx: 30, gy: 25 });
  const [isHovered, setIsHovered] = useState(false);

  // Auto-reset to Front when switching back to Single-Sided
  useEffect(() => {
    if (!isDouble) setIsBackFlipped(false);
  }, [isDouble]);

  const { width: sheetW, height: sheetH } = getSteppedPaperPixels(paperCm);
  const sizeBadgeText = isCustomSize ? 'CUSTOM' : displaySize;
  const stackLayers = copies >= 8 ? 3 : copies >= 2 ? 2 : 1;

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setHoverTilt({
      rx: Math.round((0.5 - py) * 16),
      ry: Math.round((px - 0.5) * 20),
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setHoverTilt({ rx: 0, ry: 0, gx: 30, gy: 25 });
  };

  return (
    <div className="flex flex-col items-center justify-between w-full flex-1 select-none">
      {/* Top Flip Trigger */}
      <div className="w-full flex items-center justify-end mb-2">
        <button
          type="button"
          onClick={() => setIsBackFlipped((f) => !f)}
          title="Flip sheet to inspect Front & Back"
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-[#181A20] text-[11px] font-extrabold transition-all cursor-pointer ${
            isBackFlipped
              ? 'bg-[#2D68FE] text-white shadow-[2px_2px_0px_#181A20]'
              : 'bg-white text-[#181A20] hover:bg-[#EEF3FF]'
          }`}
        >
          <RefreshCw
            className={`w-3 h-3 transition-transform duration-500 ${
              isBackFlipped ? 'rotate-180' : ''
            }`}
          />
          <span>{isBackFlipped ? 'Back (P.2)' : 'Front (P.1)'}</span>
        </button>
      </div>

      {/* Centered Upright 3D Stage */}
      <div
        style={{ perspective: '1100px' }}
        className="w-full h-[264px] rounded-2xl bg-white border-2 border-[#181A20]/15 flex items-center justify-center relative overflow-hidden"
      >
        {/* Subtle Soft Floor Shadow under Standing Sheet */}
        <div
          aria-hidden="true"
          style={{
            width: `${Math.round(sheetW * 0.85)}px`,
          }}
          className="absolute bottom-3 h-2.5 rounded-full bg-[#181A20]/12 blur-[3px] transition-all duration-300 pointer-events-none"
        />

        {/* Standing Upright Flippable Sheet */}
        <div
          ref={cardRef}
          onClick={() => setIsBackFlipped((f) => !f)}
          onMouseEnter={() => setIsHovered(true)}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          title="Click to flip Front / Back"
          style={{
            width: `${sheetW}px`,
            height: `${sheetH}px`,
            transformStyle: 'preserve-3d',
            transform: `rotateX(${hoverTilt.rx}deg) rotateY(${
              (isBackFlipped ? 180 : 0) + hoverTilt.ry
            }deg)`,
            transition: isHovered
              ? 'width 0.35s cubic-bezier(0.22, 1, 0.36, 1), height 0.35s cubic-bezier(0.22, 1, 0.36, 1), transform 0.14s ease-out'
              : 'width 0.35s cubic-bezier(0.22, 1, 0.36, 1), height 0.35s cubic-bezier(0.22, 1, 0.36, 1), transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="relative cursor-pointer"
        >
          {/* Multi-copy Stacked Sheets Behind (when copies > 1) */}
          {stackLayers >= 2 && (
            <div
              aria-hidden="true"
              style={{ transform: 'translateZ(-4px) translate(5px, 5px)' }}
              className="absolute inset-0 rounded-xl bg-[#F8FAFC] border-2 border-[#181A20] pointer-events-none"
            />
          )}
          {stackLayers >= 3 && (
            <div
              aria-hidden="true"
              style={{ transform: 'translateZ(-8px) translate(10px, 10px)' }}
              className="absolute inset-0 rounded-xl bg-[#EEF2F6] border-2 border-[#181A20] pointer-events-none"
            />
          )}

          {/* ======================= FRONT FACE (PAGE 1) ======================= */}
          <div
            style={{ backfaceVisibility: 'hidden' }}
            className="absolute inset-0 rounded-xl bg-white border-2 border-[#181A20] shadow-[5px_5px_0px_#181A20] overflow-hidden p-2.5 flex flex-col justify-between"
          >
            {/* Subtle Specular Sheen on Hover */}
            <div
              aria-hidden="true"
              style={{
                background: isHovered
                  ? `radial-gradient(circle at ${hoverTilt.gx}% ${hoverTilt.gy}%, rgba(45,104,254,0.10), transparent 65%)`
                  : 'none',
              }}
              className="absolute inset-0 pointer-events-none"
            />

            {/* Left Spine Bindings */}
            {norm(bindingType) === 'stapled' && (
              <div className="absolute left-1 top-2.5 bottom-2.5 flex flex-col justify-between pointer-events-none z-10">
                <span className="w-1 h-3 rounded-full bg-slate-700" />
                <span className="w-1 h-3 rounded-full bg-slate-700" />
              </div>
            )}

            {norm(bindingType) === 'spiral' && (
              <div className="absolute -left-0.5 top-2 bottom-2 flex flex-col justify-between pointer-events-none z-10">
                {[0, 1, 2, 3, 4].map((ring) => (
                  <span
                    key={ring}
                    className="w-2.5 h-1 rounded-r-full bg-[#181A20] block"
                  />
                ))}
              </div>
            )}

            {norm(bindingType) === 'thermal' && (
              <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#2D68FE] border-r border-[#181A20] z-10" />
            )}

            {norm(bindingType) === 'hardcover' && (
              <div className="absolute left-0 top-0 bottom-0 w-2 bg-[#181A20] border-r border-[#FFB800] z-10" />
            )}

            {/* Header: Ink Mode Indicator + Paper Size Pill */}
            <div className="flex items-center justify-between gap-1 pl-1.5 relative z-10">
              <span
                style={{
                  background: isColor
                    ? 'conic-gradient(from 0deg, #2D68FE, #EC4899, #FFB800, #06B6D4, #2D68FE)'
                    : 'conic-gradient(from 0deg, #181A20 0deg 180deg, #9CA3AF 180deg 360deg)',
                }}
                className="w-3 h-3 rounded-full border border-[#181A20]/30 shrink-0"
              />
              <span className="px-1.5 py-0.5 rounded bg-[#EEF3FF] border border-[#181A20]/25 text-[9px] font-black text-[#181A20] leading-none">
                {sizeBadgeText}
              </span>
            </div>

            {/* Middle Content Preview (adapts cleanly to sheet height) */}
            {sheetH >= 125 && (
              <div className="my-auto px-1.5 space-y-1.5 relative z-10">
                <div
                  className={`h-2 w-2/3 rounded-full ${
                    isColor ? 'bg-[#2D68FE]' : 'bg-[#181A20]'
                  }`}
                />
                <div className="grid grid-cols-3 gap-1">
                  <div
                    className={`h-5 rounded-xs ${
                      isColor ? 'bg-[#EC4899]/25' : 'bg-slate-200'
                    }`}
                  />
                  <div
                    className={`h-5 rounded-xs ${
                      isColor ? 'bg-[#FFB800]/35' : 'bg-slate-300'
                    }`}
                  />
                  <div
                    className={`h-5 rounded-xs ${
                      isColor ? 'bg-[#06B6D4]/25' : 'bg-slate-200'
                    }`}
                  />
                </div>
              </div>
            )}

            {/* Footer Lines */}
            <div className="space-y-1 pl-1.5 relative z-10">
              <div
                className={`h-1.5 w-3/4 rounded-full ${
                  isColor ? 'bg-[#2D68FE]' : 'bg-[#181A20]'
                }`}
              />
              <div
                className={`h-2 w-full rounded-xs ${
                  isColor ? 'bg-[#EEF3FF]' : 'bg-gray-100'
                }`}
              />
            </div>
          </div>

          {/* ======================= BACK FACE (PAGE 2) ======================== */}
          <div
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
            className={`absolute inset-0 rounded-xl border-2 border-[#181A20] shadow-[5px_5px_0px_#181A20] overflow-hidden p-2.5 flex flex-col justify-between ${
              isDouble ? 'bg-[#F8FAFC]' : 'bg-[#F1F5F9]'
            }`}
          >
            {/* Spine flips to Right edge on Back Face */}
            {norm(bindingType) === 'spiral' && (
              <div className="absolute -right-0.5 top-2 bottom-2 flex flex-col justify-between pointer-events-none z-10">
                {[0, 1, 2, 3, 4].map((ring) => (
                  <span
                    key={ring}
                    className="w-2.5 h-1 rounded-l-full bg-[#181A20] block"
                  />
                ))}
              </div>
            )}
            {norm(bindingType) === 'thermal' && (
              <div className="absolute right-0 top-0 bottom-0 w-1.5 bg-[#2D68FE] border-l border-[#181A20] z-10" />
            )}
            {norm(bindingType) === 'hardcover' && (
              <div className="absolute right-0 top-0 bottom-0 w-2 bg-[#181A20] border-l border-[#FFB800] z-10" />
            )}

            {isDouble ? (
              <>
                <div className="flex items-center justify-between gap-1 pr-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-[#181A20] text-[#FFB800] text-[8px] font-black leading-none">
                    P.2
                  </span>
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      isColor ? 'bg-[#EC4899]' : 'bg-[#525866]'
                    }`}
                  />
                </div>
                <div className="space-y-1.5 pr-1.5 my-auto">
                  <div
                    className={`h-1.5 w-4/5 rounded-full ${
                      isColor ? 'bg-[#EC4899]' : 'bg-[#525866]'
                    }`}
                  />
                  <div className="h-1.5 w-3/5 rounded-full bg-slate-300" />
                  {sheetH >= 115 && (
                    <div
                      className={`h-4 w-full rounded-xs mt-1 ${
                        isColor ? 'bg-[#FEF08A]' : 'bg-slate-200'
                      }`}
                    />
                  )}
                </div>
                <div className="h-1.5 w-1/2 rounded-full bg-slate-400 pr-1.5" />
              </>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-center p-1">
                <span className="text-[9px] font-black uppercase tracking-wider text-slate-400">
                  Blank Back
                </span>
                <span className="text-[7.5px] font-bold text-slate-400 mt-0.5">
                  Single-Sided
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Clean Dimensions Badge Only (Replacing Rulers) */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white border-2 border-[#181A20] shadow-[2px_2px_0px_#181A20] text-[12px] font-extrabold text-[#181A20] tabular-nums">
          <span className="text-[#2D68FE]">{sizeBadgeText}</span>
          <span>•</span>
          <span>
            {paperCm.w} × {paperCm.h} cm
          </span>
        </span>

        {isDouble && (
          <button
            type="button"
            onClick={() => setIsBackFlipped((f) => !f)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#EEF3FF] border border-[#181A20] text-[11px] font-extrabold text-[#2D68FE] hover:bg-[#DCE7FF] transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            <span>2-Sided</span>
          </button>
        )}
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
      <style>{`
        @keyframes presetBob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        @keyframes presetFloatSlow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-5px) rotate(2deg); }
        }
        @keyframes presetPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.06); }
        }
        @keyframes presetFanLeft {
          0%, 100% { transform: rotate(0deg) translateX(0px); }
          50% { transform: rotate(-4deg) translateX(-3px); }
        }
        @keyframes presetFanRight {
          0%, 100% { transform: rotate(0deg) translateX(0px); }
          50% { transform: rotate(4deg) translateX(3px); }
        }
        @keyframes presetUnroll {
          0%, 100% { transform: translateX(0px); }
          50% { transform: translateX(4px); }
        }
        .preset-anim-bob {
          transform-box: fill-box;
          transform-origin: center;
          animation: presetBob 3.2s ease-in-out infinite;
        }
        .preset-anim-float-slow {
          transform-box: fill-box;
          transform-origin: center;
          animation: presetFloatSlow 3.8s ease-in-out infinite;
        }
        .preset-anim-pulse {
          transform-box: fill-box;
          transform-origin: center;
          animation: presetPulse 2.4s ease-in-out infinite;
        }
        .preset-anim-fan-left {
          transform-box: fill-box;
          transform-origin: bottom right;
          animation: presetFanLeft 3.4s ease-in-out infinite;
        }
        .preset-anim-fan-right {
          transform-box: fill-box;
          transform-origin: bottom left;
          animation: presetFanRight 3.4s ease-in-out infinite;
        }
        .preset-anim-unroll {
          transform-box: fill-box;
          transform-origin: left center;
          animation: presetUnroll 3s ease-in-out infinite;
        }
        .preset-card:hover .preset-anim-bob {
          animation-duration: 1.5s;
        }
        .preset-card:hover .preset-anim-fan-left {
          transform: rotate(-7deg) translateX(-5px);
        }
        .preset-card:hover .preset-anim-fan-right {
          transform: rotate(7deg) translateX(5px);
        }
      `}</style>

      <main className="w-full max-w-[1520px] mx-auto px-4 sm:px-8 lg:px-10 py-8 space-y-7">
        {/* Header & 4 Large Expressive Animated Quick Preset Cards */}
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
                  className={`preset-card group rounded-[26px] border-[2.5px] border-[#181A20] text-left overflow-hidden flex flex-col transition-all duration-200 cursor-pointer ${
                    active
                      ? 'bg-[#2D68FE] text-white shadow-[6px_6px_0px_#181A20] -translate-y-1'
                      : 'bg-white text-[#181A20] shadow-[4px_4px_0px_#181A20] hover:-translate-y-1 hover:shadow-[6px_6px_0px_#181A20]'
                  }`}
                >
                  {/* Top Illustrated Studio Stage */}
                  <div
                    style={{
                      backgroundColor: active ? '#1E4FD8' : preset.stageBg,
                    }}
                    className="relative w-full h-[128px] border-b-[2.5px] border-[#181A20] p-2 flex items-center justify-center overflow-hidden transition-colors"
                  >
                    <span
                      className={`absolute top-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full border border-[#181A20] text-[10px] font-black tracking-wide ${
                        active
                          ? 'bg-[#FFB800] text-[#181A20]'
                          : 'bg-white text-[#181A20]'
                      }`}
                    >
                      {preset.badge}
                    </span>

                    {active && (
                      <span className="absolute top-2.5 right-2.5 z-10 w-6 h-6 rounded-full bg-[#FFB800] border-2 border-[#181A20] text-[#181A20] flex items-center justify-center shadow-[1.5px_1.5px_0px_#181A20]">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    )}

                    <div className="w-full h-full transition-transform duration-300 group-hover:scale-105">
                      <Art active={active} />
                    </div>
                  </div>

                  {/* Bottom Title & Specs */}
                  <div className="p-4 flex items-center justify-between gap-2.5">
                    <div className="min-w-0 flex-1">
                      <span className="block font-display font-extrabold text-[18px] leading-tight truncate">
                        {preset.title}
                      </span>
                      <p
                        className={`text-[13px] font-bold mt-1 truncate ${
                          active ? 'text-blue-100' : 'text-[#525866]'
                        }`}
                      >
                        {preset.tag}
                      </p>
                    </div>

                    <span
                      className={`w-8 h-8 rounded-xl border-2 border-[#181A20] flex items-center justify-center shrink-0 transition-transform group-hover:translate-x-0.5 ${
                        active
                          ? 'bg-white text-[#2D68FE]'
                          : 'bg-[#F8FAFC] text-[#181A20]'
                      }`}
                    >
                      <ArrowRight className="w-4 h-4" />
                    </span>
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
          {/* LEFT COLUMN: Upload + Document Specs + Upright 3D Preview */}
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
                          <h2
                            dir="auto"
                            className="font-display font-extrabold text-[18px] text-[#181A20] truncate"
                          >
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

                      {/* Right Side: Upright 3D Flippable Paper Preview */}
                      <div className="xl:col-span-5 bg-[#F8FAFC] rounded-2xl border-2 border-[#181A20] p-4 sm:p-5 flex flex-col justify-between">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#181A20]">
                            Preview
                          </span>
                          <span className="text-[12px] font-extrabold text-[#2D68FE] bg-white border border-[#181A20] px-2.5 py-1 rounded-lg">
                            {orientation}
                          </span>
                        </div>

                        <Upright3DPaperPreview
                          displaySize={displaySize}
                          isCustomSize={isCustomSize}
                          isColor={isColor}
                          isDouble={isDouble}
                          bindingType={bindingType}
                          paperCm={paperCm}
                          copies={item.copies}
                        />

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