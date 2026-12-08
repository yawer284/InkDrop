import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  ArrowRight,
  Clock,
  GraduationCap,
  Building2,
  Truck,
  FileUp,
  SlidersHorizontal,
  Printer,
  KeyRound,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import InkDropLogo from '../components/InkDropLogo';

/* -------------------------------------------------------------------------- */
/*  3 Logical Studio Offers (Students, Companies, Free Delivery > 500 EGP)    */
/* -------------------------------------------------------------------------- */

const STUDIO_OFFERS = [
  {
    id: 'students',
    badge: 'STUDENT PERK',
    title: 'Students & Thesis Pack',
    highlight: '25% OFF',
    unit: 'on Lecture Notes & Spiral Books',
    description:
      'Built for university handouts, summaries, and graduation projects with crisp laser B&W or color.',
    accentColor: '#2D68FE',
    badgeBg: 'bg-[#EEF3FF] text-[#2D68FE]',
    Icon: GraduationCap,
    features: [
      'A4 & A5 double-sided lecture packs',
      'Heavy-duty spiral & thermal binding',
      'Instant PDF page counter before checkout',
    ],
    cta: 'Print Study Pack',
  },
  {
    id: 'corporate',
    badge: 'B2B & TEAMS',
    title: 'Corporate & Offices',
    highlight: 'Priority',
    unit: 'Same-Day Bulk Printing',
    description:
      'High-volume proposals, branded folders, contracts, and engineering CAD blueprints on demand.',
    accentColor: '#FFB800',
    badgeBg: 'bg-[#FFF6DB] text-[#92400E]',
    Icon: Building2,
    featured: true,
    features: [
      'A0, A1 & A2 architectural CAD plotters',
      'High-saturation CMYK presentation decks',
      'Vodafone Cash, InstaPay & Card invoicing',
    ],
    cta: 'Order for Business',
  },
  {
    id: 'free-delivery',
    badge: 'AUTO REWARD',
    title: 'Free Delivery Above 500 EGP',
    highlight: '0 EGP',
    unit: 'Courier Fee on Orders 500+ EGP',
    description:
      'Combine your team files or semester books in one order above 500 EGP and skip the 20 EGP delivery fee.',
    accentColor: '#EC4899',
    badgeBg: 'bg-[#FCE7F3] text-[#BE185D]',
    Icon: Truck,
    features: [
      'Saves 20 EGP courier fee automatically',
      'Sealed protective packaging & tubes',
      '4-digit PIN verification at your door',
    ],
    cta: 'Start Big Order',
  },
];

/* -------------------------------------------------------------------------- */
/*  Hero Brush-Script & CMYK Ink Splatter Illustration                        */
/* -------------------------------------------------------------------------- */

export function HeroInkBrushStudio({ compact = false }) {
  return (
    <div
      className={`relative w-full ${
        compact ? 'max-w-[380px]' : 'max-w-[560px]'
      } mx-auto select-none group`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-8 rounded-full bg-gradient-to-tr from-[#2D68FE]/12 via-[#EC4899]/10 to-[#FFB800]/14 blur-3xl pointer-events-none"
      />

      <svg
        viewBox="0 0 500 440"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto relative z-10 overflow-visible"
        role="img"
        aria-label="InkDrop Brush & CMYK Print Studio Illustration"
      >
        {/* Scattered CMYK Ink Splatters */}
        <g>
          <circle
            cx="54"
            cy="78"
            r="9"
            fill="#2D68FE"
            style={{
              transformOrigin: '54px 78px',
              animation: 'heroSplatterFloat 3.4s ease-in-out infinite',
            }}
          />
          <circle cx="38" cy="64" r="4" fill="#06B6D4" />
          <circle cx="71" cy="62" r="3.2" fill="#FFB800" />

          <circle
            cx="438"
            cy="72"
            r="10.5"
            fill="#EC4899"
            style={{
              transformOrigin: '438px 72px',
              animation: 'heroSplatterFloat 3.9s ease-in-out 0.4s infinite',
            }}
          />
          <circle cx="458" cy="90" r="5" fill="#FFB800" />
          <circle cx="420" cy="54" r="3.6" fill="#2D68FE" />
          <circle cx="465" cy="66" r="2.8" fill="#06B6D4" />

          <circle
            cx="34"
            cy="226"
            r="7.5"
            fill="#06B6D4"
            style={{
              transformOrigin: '34px 226px',
              animation: 'heroSplatterFloat 3.1s ease-in-out 0.7s infinite',
            }}
          />
          <circle cx="48" cy="244" r="3.5" fill="#EC4899" />

          <circle
            cx="68"
            cy="366"
            r="9.5"
            fill="#FFB800"
            style={{
              transformOrigin: '68px 366px',
              animation: 'heroSplatterFloat 3.6s ease-in-out 0.2s infinite',
            }}
          />
          <circle cx="50" cy="380" r="4.2" fill="#2D68FE" />
          <circle cx="88" cy="378" r="3" fill="#EC4899" />

          <circle
            cx="442"
            cy="346"
            r="9"
            fill="#2D68FE"
            style={{
              transformOrigin: '442px 346px',
              animation: 'heroSplatterFloat 3.3s ease-in-out 0.5s infinite',
            }}
          />
          <circle cx="460" cy="330" r="4.5" fill="#EC4899" />
          <circle cx="424" cy="364" r="4.8" fill="#06B6D4" />
          <circle cx="456" cy="364" r="3" fill="#FFB800" />
        </g>

        {/* Expressive Black Brush Swoosh Orbit */}
        <path
          d="M 56 292 C 18 228, 72 110, 212 88 C 350 66, 464 134, 446 238 C 430 326, 316 382, 168 368"
          stroke="#181A20"
          strokeWidth="8.5"
          strokeLinecap="round"
          style={{
            strokeDasharray: 1050,
            animation:
              'heroBrushDraw 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards',
          }}
        />

        <path
          d="M 110 384 Q 252 406 392 374"
          stroke="#181A20"
          strokeWidth="5"
          strokeLinecap="round"
          style={{
            strokeDasharray: 320,
            animation: 'heroBrushDraw 1s ease-out 0.35s both',
          }}
        />

        {/* Back Tilted Proof Sheet */}
        <g
          transform="rotate(-9 245 230)"
          style={{
            transformOrigin: '245px 230px',
            animation: 'heroSheetFloat 4.6s ease-in-out infinite',
          }}
        >
          <rect
            x="118"
            y="104"
            width="236"
            height="268"
            rx="24"
            fill="#FFFFFF"
            stroke="#181A20"
            strokeWidth="6.5"
          />
          <path
            d="M 134 124 H 148 M 134 124 V 138"
            stroke="#2D68FE"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </g>

        {/* Front Main Crisp Printed Sheet */}
        <g
          transform="rotate(4.5 262 232)"
          style={{
            transformOrigin: '262px 232px',
            animation: 'heroSheetFloat 4.6s ease-in-out 0.25s infinite',
          }}
        >
          <rect
            x="148"
            y="108"
            width="244"
            height="274"
            rx="26"
            fill="#181A20"
          />
          <rect
            x="140"
            y="100"
            width="244"
            height="274"
            rx="26"
            fill="#FFFFFF"
            stroke="#181A20"
            strokeWidth="6.5"
          />

          <circle cx="172" cy="130" r="6" fill="#06B6D4" />
          <circle cx="191" cy="130" r="6" fill="#EC4899" />
          <circle cx="210" cy="130" r="6" fill="#FFB800" />
          <circle cx="229" cy="130" r="6" fill="#181A20" />

          <path
            d="M 168 166 Q 230 161 302 165"
            stroke="#181A20"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <path
            d="M 168 190 Q 252 186 346 190"
            stroke="#181A20"
            strokeWidth="6"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d="M 168 212 Q 220 209 278 212"
            stroke="#2D68FE"
            strokeWidth="6"
            strokeLinecap="round"
          />

          <ellipse
            cx="264"
            cy="296"
            rx="46"
            ry="14"
            fill="#2D68FE"
            fillOpacity="0.16"
            style={{
              transformOrigin: '264px 296px',
              animation: 'heroInkPoolPulse 2.6s ease-in-out infinite',
            }}
          />
          <ellipse
            cx="264"
            cy="296"
            rx="24"
            ry="7.5"
            fill="#2D68FE"
            fillOpacity="0.32"
          />

          <g
            style={{
              transformOrigin: '264px 262px',
              animation: 'heroMainDropBob 2.6s ease-in-out infinite',
            }}
          >
            <path
              d="M 264 226 C 264 226, 243 251, 243 265 A 21 21 0 1 0 285 265 C 285 251, 264 226, 264 226 Z"
              fill="#2D68FE"
              stroke="#181A20"
              strokeWidth="5.5"
              strokeLinejoin="round"
            />
            <path
              d="M 255 258 C 253 263, 253 268, 256 272"
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>

          <g transform="translate(168, 326)">
            <rect
              x="0"
              y="0"
              width="124"
              height="28"
              rx="14"
              fill="#181A20"
            />
            <circle cx="16" cy="14" r="4.5" fill="#FFB800" />
            <text
              x="28"
              y="18.5"
              fill="#FFFFFF"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontWeight="800"
              fontSize="12"
              letterSpacing="0.02em"
            >
              CMYK READY
            </text>
          </g>
        </g>

        {/* Floating "PDF" Tag */}
        <g
          transform="rotate(-11 112 136)"
          style={{
            transformOrigin: '112px 136px',
            animation: 'heroTagWiggle 3.8s ease-in-out infinite',
          }}
        >
          <rect
            x="68"
            y="112"
            width="88"
            height="46"
            rx="16"
            fill="#FFB800"
            stroke="#181A20"
            strokeWidth="5.5"
          />
          <text
            x="112"
            y="141"
            textAnchor="middle"
            fill="#181A20"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="800"
            fontSize="18"
            letterSpacing="-0.02em"
          >
            PDF
          </text>
        </g>

        {/* Floating "PIN ✓" Tag */}
        <g
          transform="rotate(8 386 312)"
          style={{
            transformOrigin: '386px 312px',
            animation: 'heroTagWiggle 4.1s ease-in-out 0.6s infinite',
          }}
        >
          <rect
            x="332"
            y="288"
            width="108"
            height="46"
            rx="16"
            fill="#EC4899"
            stroke="#181A20"
            strokeWidth="5.5"
          />
          <text
            x="386"
            y="317"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="800"
            fontSize="16"
            letterSpacing="0.02em"
          >
            PIN ✓
          </text>
        </g>
      </svg>
    </div>
  );
}

export const HeroClaySculpture = HeroInkBrushStudio;

/* -------------------------------------------------------------------------- */
/*  4-Stage Auto-Rotating Process Showcase (Cycles every 5 seconds)           */
/* -------------------------------------------------------------------------- */

const PROCESS_STAGES = [
  {
    num: '01',
    title: 'Upload Your PDF',
    subtitle: 'Drag & drop any file for instant page detection & live EGP quote.',
    accent: '#2D68FE',
    badgeText: 'AUTO PAGE COUNTER',
    Icon: FileUp,
  },
  {
    num: '02',
    title: 'Customize Paper & Binding',
    subtitle: 'Choose A0–A5 sizes, Portrait/Landscape, Color mode & Spiral binding.',
    accent: '#EC4899',
    badgeText: 'A0 TO A5 + SPIRAL',
    Icon: SlidersHorizontal,
  },
  {
    num: '03',
    title: 'CMYK Studio Printing',
    subtitle: 'Operators print & bind your order fresh on calibrated studio presses.',
    accent: '#FFB800',
    badgeText: 'LIVE QUEUE TRACKING',
    Icon: Printer,
  },
  {
    num: '04',
    title: '4-Digit PIN Delivery',
    subtitle: 'Local courier arrives at your door and verifies your unique 4-digit PIN.',
    accent: '#06B6D4',
    badgeText: 'PIN-VERIFIED HANDOVER',
    Icon: KeyRound,
  },
];

function StageVisualScene({ activeIndex }) {
  if (activeIndex === 0) {
    return (
      <div
        key="stage-0"
        style={{ animation: 'stageFadeSlide 0.45s ease-out forwards' }}
        className="w-full h-full flex flex-col items-center justify-center p-6 sm:p-8"
      >
        <svg
          viewBox="0 0 420 290"
          fill="none"
          className="w-full max-w-[400px] h-auto overflow-visible"
        >
          {/* Dropzone Tray */}
          <rect
            x="40"
            y="180"
            width="340"
            height="86"
            rx="22"
            fill="#FFFFFF"
            stroke="#181A20"
            strokeWidth="5"
          />
          <rect
            x="56"
            y="196"
            width="308"
            height="54"
            rx="14"
            fill="#EEF3FF"
            stroke="#2D68FE"
            strokeWidth="3"
            strokeDasharray="8 6"
          />

          {/* Floating PDF File Dropping into Scanner */}
          <g
            style={{
              transformOrigin: '210px 115px',
              animation: 'heroMainDropBob 2.4s ease-in-out infinite',
            }}
          >
            <rect
              x="148"
              y="32"
              width="132"
              height="162"
              rx="20"
              fill="#181A20"
            />
            <rect
              x="140"
              y="24"
              width="132"
              height="162"
              rx="20"
              fill="#FFFFFF"
              stroke="#181A20"
              strokeWidth="5"
            />
            <rect
              x="158"
              y="42"
              width="54"
              height="24"
              rx="8"
              fill="#FFB800"
              stroke="#181A20"
              strokeWidth="3"
            />
            <text
              x="185"
              y="58"
              textAnchor="middle"
              fill="#181A20"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontWeight="800"
              fontSize="12"
            >
              PDF
            </text>
            <path
              d="M160 86H250M160 106H236M160 126H218"
              stroke="#181A20"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>

          {/* Animated Laser Scan Beam */}
          <line
            x1="115"
            y1="115"
            x2="305"
            y2="115"
            stroke="#2D68FE"
            strokeWidth="5"
            strokeLinecap="round"
            style={{ animation: 'scannerSweep 2.2s ease-in-out infinite' }}
          />

          {/* Detected Badge */}
          <g transform="translate(230, 142)">
            <rect
              x="0"
              y="0"
              width="154"
              height="36"
              rx="18"
              fill="#2D68FE"
              stroke="#181A20"
              strokeWidth="4"
            />
            <text
              x="77"
              y="23"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontWeight="800"
              fontSize="13"
            >
              24 PAGES • 24 EGP
            </text>
          </g>
        </svg>
      </div>
    );
  }

  if (activeIndex === 1) {
    return (
      <div
        key="stage-1"
        style={{ animation: 'stageFadeSlide 0.45s ease-out forwards' }}
        className="w-full h-full flex flex-col items-center justify-center p-6 sm:p-8"
      >
        <svg
          viewBox="0 0 420 290"
          fill="none"
          className="w-full max-w-[400px] h-auto overflow-visible"
        >
          {/* Spiral Bound Notebook Preview */}
          <rect
            x="128"
            y="34"
            width="174"
            height="222"
            rx="22"
            fill="#181A20"
          />
          <rect
            x="120"
            y="26"
            width="174"
            height="222"
            rx="22"
            fill="#FFFFFF"
            stroke="#181A20"
            strokeWidth="5"
          />

          {/* Spiral Rings */}
          {[56, 88, 120, 152, 184, 216].map((cy) => (
            <g key={cy}>
              <rect
                x="104"
                y={cy - 5}
                width="30"
                height="10"
                rx="5"
                fill="#EC4899"
                stroke="#181A20"
                strokeWidth="3.5"
              />
            </g>
          ))}

          {/* CMYK Color Swatch Circles */}
          <circle cx="164" cy="64" r="9" fill="#06B6D4" />
          <circle cx="188" cy="64" r="9" fill="#EC4899" />
          <circle cx="212" cy="64" r="9" fill="#FFB800" />
          <circle cx="236" cy="64" r="9" fill="#181A20" />

          {/* Dimension Callout */}
          <rect
            x="154"
            y="94"
            width="116"
            height="74"
            rx="14"
            fill="#F8FAFC"
            stroke="#181A20"
            strokeWidth="3.5"
          />
          <text
            x="212"
            y="128"
            textAnchor="middle"
            fill="#181A20"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="800"
            fontSize="20"
          >
            A4 • 21×29.7
          </text>
          <text
            x="212"
            y="150"
            textAnchor="middle"
            fill="#2D68FE"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="800"
            fontSize="12"
          >
            DUPLEX • SPIRAL
          </text>

          {/* Floating Spec Pills */}
          <g
            transform="translate(254, 192)"
            style={{ animation: 'heroTagWiggle 3s ease-in-out infinite' }}
          >
            <rect
              x="0"
              y="0"
              width="132"
              height="38"
              rx="19"
              fill="#FFB800"
              stroke="#181A20"
              strokeWidth="4"
            />
            <text
              x="66"
              y="24"
              textAnchor="middle"
              fill="#181A20"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontWeight="800"
              fontSize="13"
            >
              SPIRAL BOUND
            </text>
          </g>
        </svg>
      </div>
    );
  }

  if (activeIndex === 2) {
    return (
      <div
        key="stage-2"
        style={{ animation: 'stageFadeSlide 0.45s ease-out forwards' }}
        className="w-full h-full flex flex-col items-center justify-center p-6 sm:p-8"
      >
        <svg
          viewBox="0 0 420 290"
          fill="none"
          className="w-full max-w-[400px] h-auto overflow-visible"
        >
          {/* Top Paper Feed */}
          <rect
            x="130"
            y="24"
            width="160"
            height="58"
            rx="12"
            fill="#FFFFFF"
            stroke="#181A20"
            strokeWidth="5"
          />

          {/* Studio Printer Body */}
          <rect
            x="64"
            y="72"
            width="292"
            height="112"
            rx="26"
            fill="#181A20"
          />
          <rect
            x="56"
            y="64"
            width="292"
            height="112"
            rx="26"
            fill="#2D68FE"
            stroke="#181A20"
            strokeWidth="5"
          />

          {/* CMYK Ink Rollers */}
          <rect
            x="86"
            y="88"
            width="150"
            height="34"
            rx="12"
            fill="#FFFFFF"
            stroke="#181A20"
            strokeWidth="3.5"
          />
          <circle cx="112" cy="105" r="8" fill="#06B6D4" />
          <circle cx="144" cy="105" r="8" fill="#EC4899" />
          <circle cx="176" cy="105" r="8" fill="#FFB800" />
          <circle cx="208" cy="105" r="8" fill="#181A20" />

          {/* Status Indicator */}
          <rect
            x="258"
            y="90"
            width="66"
            height="30"
            rx="15"
            fill="#FFB800"
            stroke="#181A20"
            strokeWidth="3.5"
          />
          <text
            x="291"
            y="109"
            textAnchor="middle"
            fill="#181A20"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="800"
            fontSize="12"
          >
            LIVE
          </text>

          {/* Printed Sheet Sliding Out */}
          <g
            style={{
              transformOrigin: '202px 210px',
              animation: 'heroMainDropBob 2.2s ease-in-out infinite',
            }}
          >
            <rect
              x="116"
              y="148"
              width="172"
              height="114"
              rx="16"
              fill="#FFFFFF"
              stroke="#181A20"
              strokeWidth="5"
            />
            <path
              d="M142 178H262M142 198H240M142 218H210"
              stroke="#181A20"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx="252" cy="222" r="12" fill="#10B981" />
            <path
              d="M247 222L251 226L258 218"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      </div>
    );
  }

  return (
    <div
      key="stage-3"
      style={{ animation: 'stageFadeSlide 0.45s ease-out forwards' }}
      className="w-full h-full flex flex-col items-center justify-center p-6 sm:p-8"
    >
      <svg
        viewBox="0 0 420 290"
        fill="none"
        className="w-full max-w-[400px] h-auto overflow-visible"
      >
        {/* Route Dashed Line */}
        <path
          d="M52 232C120 190 290 190 368 232"
          stroke="#181A20"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray="10 10"
        />

        {/* PIN Verification Card */}
        <rect
          x="74"
          y="36"
          width="280"
          height="168"
          rx="26"
          fill="#181A20"
        />
        <rect
          x="66"
          y="28"
          width="280"
          height="168"
          rx="26"
          fill="#FFFFFF"
          stroke="#181A20"
          strokeWidth="5"
        />

        <text
          x="206"
          y="64"
          textAnchor="middle"
          fill="#525866"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="800"
          fontSize="13"
        >
          CUSTOMER DELIVERY PIN
        </text>

        {/* 4 PIN Boxes */}
        {[
          { x: 96, digit: '4' },
          { x: 154, digit: '8' },
          { x: 212, digit: '2' },
          { x: 270, digit: '9' },
        ].map((box) => (
          <g key={box.x}>
            <rect
              x={box.x}
              y="82"
              width="46"
              height="54"
              rx="14"
              fill="#EEF3FF"
              stroke="#181A20"
              strokeWidth="4"
            />
            <text
              x={box.x + 23}
              y="118"
              textAnchor="middle"
              fill="#2D68FE"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontWeight="800"
              fontSize="24"
            >
              {box.digit}
            </text>
          </g>
        ))}

        {/* Delivered Pill */}
        <g
          transform="translate(122, 152)"
          style={{ animation: 'heroTagWiggle 3s ease-in-out infinite' }}
        >
          <rect
            x="0"
            y="0"
            width="168"
            height="34"
            rx="17"
            fill="#10B981"
            stroke="#181A20"
            strokeWidth="3.5"
          />
          <text
            x="84"
            y="22"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="800"
            fontSize="13"
          >
            VERIFIED &amp; DELIVERED ✓
          </text>
        </g>
      </svg>
    </div>
  );
}

function AutoRotatingProcessShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PROCESS_STAGES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused, activeIndex]);

  const currentStage = PROCESS_STAGES[activeIndex];

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch"
    >
      {/* Left: 4 Interactive Rotating Tabs with 5s Progress Bar */}
      <div className="lg:col-span-6 flex flex-col justify-between gap-3.5">
        {PROCESS_STAGES.map((stage, idx) => {
          const active = idx === activeIndex;
          const StageIcon = stage.Icon;

          return (
            <button
              key={stage.num}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative overflow-hidden rounded-3xl border-[2.5px] border-[#181A20] p-5 text-left transition-all cursor-pointer ${
                active
                  ? 'bg-white shadow-[6px_6px_0px_#181A20] -translate-y-0.5'
                  : 'bg-white/75 hover:bg-white shadow-[3px_3px_0px_#181A20]'
              }`}
            >
              <div className="flex items-start gap-4">
                <div
                  style={{
                    backgroundColor: active ? stage.accent : '#F3F4F6',
                    color:
                      active && stage.accent !== '#FFB800'
                        ? '#FFFFFF'
                        : '#181A20',
                  }}
                  className="w-12 h-12 rounded-2xl border-2 border-[#181A20] flex items-center justify-center shrink-0 transition-colors"
                >
                  <StageIcon className="w-6 h-6" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-extrabold text-[19px] text-[#181A20]">
                      <span className="text-[#2D68FE] mr-2">{stage.num}.</span>
                      {stage.title}
                    </span>

                    <span
                      style={{ backgroundColor: stage.accent }}
                      className="w-3 h-3 rounded-full border border-[#181A20] shrink-0"
                    />
                  </div>
                  <p className="text-[15px] font-semibold text-[#525866] mt-1 leading-snug">
                    {stage.subtitle}
                  </p>
                </div>
              </div>

              {/* Animated 5-Second Progress Bar on Active Item */}
              {active && (
                <div className="mt-4 h-1.5 w-full rounded-full bg-[#F3F4F6] overflow-hidden">
                  <div
                    key={`progress-${activeIndex}-${isPaused}`}
                    style={{
                      backgroundColor: stage.accent,
                      animation: isPaused
                        ? 'none'
                        : 'stageProgressFill 5s linear forwards',
                      width: isPaused ? '65%' : '0%',
                    }}
                    className="h-full rounded-full"
                  />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Right: Live Animated Stage Preview */}
      <div className="lg:col-span-6 relative rounded-3xl bg-white border-[2.5px] border-[#181A20] shadow-[8px_8px_0px_#181A20] flex flex-col justify-between overflow-hidden min-h-[390px]">
        {/* Top Studio Window Bar */}
        <div className="px-6 py-4 bg-[#F8FAFC] border-b-2 border-[#181A20] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#EC4899] border border-[#181A20]" />
            <span className="w-3 h-3 rounded-full bg-[#FFB800] border border-[#181A20]" />
            <span className="w-3 h-3 rounded-full bg-[#06B6D4] border border-[#181A20]" />
          </div>

          <span className="px-3 py-1 rounded-full bg-[#181A20] text-white text-[12px] font-extrabold tracking-wider">
            STEP {currentStage.num} • {currentStage.badgeText}
          </span>
        </div>

        {/* Center Visual Stage */}
        <div
          style={{
            backgroundImage:
              'radial-gradient(rgba(24,26,32,0.08) 1.2px, transparent 1.2px)',
            backgroundSize: '18px 18px',
          }}
          className="flex-1 flex items-center justify-center bg-[#FAFBFC]"
        >
          <StageVisualScene activeIndex={activeIndex} />
        </div>

        {/* Bottom Stage Dots Switcher */}
        <div className="px-6 py-3.5 bg-white border-t-2 border-[#181A20] flex items-center justify-between">
          <span className="text-[13px] font-extrabold text-[#525866]">
            {isPaused ? 'Paused on hover' : 'Auto-playing every 5s'}
          </span>

          <div className="flex items-center gap-2">
            {PROCESS_STAGES.map((st, idx) => (
              <button
                key={st.num}
                type="button"
                aria-label={`Go to step ${st.num}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-3 rounded-full border border-[#181A20] transition-all cursor-pointer ${
                  idx === activeIndex
                    ? 'w-8 bg-[#2D68FE]'
                    : 'w-3 bg-[#F3F4F6] hover:bg-[#FFB800]'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Main Landing Page                                                         */
/* -------------------------------------------------------------------------- */

export default function LandingPage() {
  const { user } = useAuth() || {};

  const primaryCtaPath = !user
    ? '/register'
    : user.role === 'Operator'
    ? '/operator'
    : user.role === 'Delivery_Agent'
    ? '/delivery'
    : '/customer/new-order';

  return (
    <>
      <style>{`
        @keyframes heroBrushDraw {
          0% {
            stroke-dashoffset: 1050;
            opacity: 0.25;
          }
          100% {
            stroke-dashoffset: 0;
            opacity: 1;
          }
        }
        @keyframes heroSheetFloat {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-8px);
          }
        }
        @keyframes heroMainDropBob {
          0%, 100% {
            transform: translateY(0px) scale(1);
          }
          50% {
            transform: translateY(-7px) scale(1.04);
          }
        }
        @keyframes heroInkPoolPulse {
          0%, 100% {
            transform: scale(0.92);
            opacity: 0.5;
          }
          50% {
            transform: scale(1.16);
            opacity: 0.95;
          }
        }
        @keyframes heroSplatterFloat {
          0%, 100% {
            transform: translateY(0px) scale(1);
          }
          50% {
            transform: translateY(-6px) scale(1.15);
          }
        }
        @keyframes heroTagWiggle {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-5px) rotate(3deg);
          }
        }
        @keyframes stageProgressFill {
          0% {
            width: 0%;
          }
          100% {
            width: 100%;
          }
        }
        @keyframes stageFadeSlide {
          0% {
            opacity: 0;
            transform: translateY(10px) scale(0.97);
          }
          100% {
            opacity: 1;
            transform: translateY(0px) scale(1);
          }
        }
        @keyframes scannerSweep {
          0%, 100% {
            transform: translateY(-55px);
          }
          50% {
            transform: translateY(55px);
          }
        }
      `}</style>

      <div className="relative w-full bg-[#F3F4F6] text-[#181A20] overflow-x-clip">
        {/* 1. HERO SECTION — Full-Width Balanced Studio Layout */}
        <section
          style={{
            backgroundImage:
              'radial-gradient(rgba(24,26,32,0.06) 1.25px, transparent 1.25px)',
            backgroundSize: '26px 26px',
          }}
          className="w-full border-b-2 border-[#181A20]/10"
        >
          <div className="w-full max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-16 pt-10 sm:pt-16 pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white border-2 border-[#181A20] shadow-[3px_3px_0px_#181A20]">
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#2D68FE]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#EC4899]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FFB800]" />
                  </span>
                  <span className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-[#181A20]">
                    INSTANT PRINT &amp; DELIVERY
                  </span>
                </div>

                <h1 className="font-display font-extrabold text-[46px] sm:text-[62px] xl:text-[70px] leading-[1.04] tracking-[-0.035em] text-[#181A20]">
                  The best way to print your{' '}
                  <span className="relative inline-block">
                    documents.
                    <svg
                      viewBox="0 0 280 22"
                      fill="none"
                      className="w-full h-4 -mt-1 text-[#2D68FE] overflow-visible"
                    >
                      <path
                        d="M 4 14 Q 135 4 274 13"
                        stroke="currentColor"
                        strokeWidth="7"
                        strokeLinecap="round"
                        style={{
                          strokeDasharray: 300,
                          animation: 'heroBrushDraw 0.9s ease-out forwards',
                        }}
                      />
                      <circle cx="266" cy="5" r="4" fill="#FFB800" />
                      <circle cx="277" cy="9" r="2.8" fill="#EC4899" />
                    </svg>
                  </span>
                </h1>

                <p className="text-[18px] sm:text-[20px] font-semibold text-[#525866] max-w-[520px] leading-relaxed">
                  Upload PDFs, pick A0–A5 sizes &amp; spiral binding, and get
                  fast courier delivery verified by a 4-digit PIN.
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <Link
                    to={primaryCtaPath}
                    className="ink-btn-primary px-8 py-4 text-[16px] inline-flex items-center gap-2.5"
                  >
                    <span>{user ? 'Open Workspace' : 'Start for free'}</span>
                    <ArrowRight className="w-5 h-5" />
                  </Link>

                  <a
                    href="#showcase"
                    className="ink-btn-secondary px-8 py-4 text-[16px]"
                  >
                    See how it works
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6 flex items-center justify-center">
                <HeroInkBrushStudio />
              </div>
            </div>
          </div>
        </section>

        {/* 2. INTERACTIVE 4-STAGE AUTO-ROTATING SHOWCASE */}
        <section
          id="showcase"
          className="w-full max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-16 py-16 space-y-10"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#2D68FE]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#EC4899]" />
                <span className="w-3 h-3 rounded-full bg-[#FFB800]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#06B6D4]" />
              </div>
              <h2 className="font-display font-extrabold text-[36px] sm:text-[46px] tracking-[-0.03em] text-[#181A20]">
                From PDF to your doorstep
              </h2>
              <p className="text-[17px] font-semibold text-[#525866]">
                Watch how your print order moves through our studio in four steps.
              </p>
            </div>

            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border-2 border-[#181A20] shadow-[3px_3px_0px_#181A20] text-[13px] font-extrabold text-[#181A20] self-start md:self-auto">
              <Sparkles className="w-4 h-4 text-[#2D68FE]" />
              <span>Interactive Walkthrough</span>
            </span>
          </div>

          <AutoRotatingProcessShowcase />
        </section>

        {/* 3. STUDIO OFFERS (Students, Corporate, Free Delivery > 500 EGP) */}
        <section
          id="offers"
          className="w-full max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-16 py-16 space-y-12"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2.5">
              <h2 className="font-display font-extrabold text-[36px] sm:text-[46px] tracking-[-0.03em] text-[#181A20]">
                Studio Offers &amp; Perks
              </h2>
              <p className="text-[17px] font-semibold text-[#525866]">
                Built for university students, corporate teams, and bulk print orders.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7 items-stretch">
            {STUDIO_OFFERS.map((offer) => {
              const OfferIcon = offer.Icon;
              return (
                <div
                  key={offer.id}
                  className={`relative rounded-3xl p-8 flex flex-col justify-between bg-white border-[2.5px] border-[#181A20] transition-all hover:-translate-y-1 ${
                    offer.featured
                      ? 'shadow-[8px_8px_0px_#2D68FE]'
                      : 'shadow-[6px_6px_0px_#181A20]'
                  }`}
                >
                  {/* CMYK Corner Ink Dot */}
                  <span
                    style={{ backgroundColor: offer.accentColor }}
                    className="absolute -top-3 -right-3 w-6 h-6 rounded-full border-2 border-[#181A20]"
                  />

                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`px-3.5 py-1 rounded-full border border-[#181A20] text-[12px] font-extrabold tracking-wider ${offer.badgeBg}`}
                      >
                        {offer.badge}
                      </span>

                      <div
                        style={{ backgroundColor: offer.accentColor }}
                        className="w-12 h-12 rounded-2xl border-2 border-[#181A20] flex items-center justify-center text-white shrink-0"
                      >
                        <OfferIcon
                          className={`w-6 h-6 ${
                            offer.accentColor === '#FFB800'
                              ? 'text-[#181A20]'
                              : 'text-white'
                          }`}
                        />
                      </div>
                    </div>

                    <div>
                      <h3 className="font-display font-extrabold text-[23px] text-[#181A20]">
                        {offer.title}
                      </h3>

                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="font-display font-extrabold text-[40px] tracking-tight text-[#2D68FE]">
                          {offer.highlight}
                        </span>
                        <span className="text-[14px] font-extrabold text-[#181A20]">
                          {offer.unit}
                        </span>
                      </div>
                    </div>

                    <p className="text-[15px] font-semibold text-[#525866] leading-relaxed">
                      {offer.description}
                    </p>

                    <ul className="space-y-3 pt-2 border-t-2 border-[#181A20]/10">
                      {offer.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-center gap-3 text-[15px] font-bold text-[#181A20]"
                        >
                          <span className="w-6 h-6 rounded-full bg-[#EEF3FF] border border-[#181A20] text-[#2D68FE] flex items-center justify-center shrink-0">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    to={primaryCtaPath}
                    className={`mt-8 w-full py-3.5 text-center text-[16px] inline-flex items-center justify-center gap-2 ${
                      offer.featured ? 'ink-btn-primary' : 'ink-btn-secondary'
                    }`}
                  >
                    <span>{offer.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. FOOTER (Address removed as requested) */}
        <footer className="w-full border-t-2 border-[#181A20] bg-white">
          <div className="w-full max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-16 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[15px] font-bold text-[#525866]">
            <div className="flex items-center gap-3">
              <InkDropLogo size="sm" />
              <span className="font-display font-extrabold text-[17px] text-[#181A20]">
                Print Studio
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <a
                href="#showcase"
                className="text-[#181A20] hover:text-[#2D68FE] transition-colors"
              >
                How it Works
              </a>
              <a
                href="#offers"
                className="text-[#181A20] hover:text-[#2D68FE] transition-colors"
              >
                Offers
              </a>
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F3F4F6] border border-[#181A20] text-[#181A20] text-[13px] font-extrabold">
                <Clock className="w-4 h-4 text-[#2D68FE]" />
                Daily 9:00 AM – 11:00 PM
              </span>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}