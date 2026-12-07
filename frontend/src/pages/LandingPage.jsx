import { Link } from 'react-router-dom';
import { Check, ArrowRight, MapPin, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import InkDropLogo from '../components/InkDropLogo';

const PRICING_TIERS = [
  {
    name: 'Standard B&W',
    price: '1',
    unit: 'EGP / page',
    subtitle: 'Crisp laser notes & handouts',
    dotColor: '#181A20',
    features: ['A4 & A5 formats', 'Single or Both sides', 'Loose or Spiral binding'],
    popular: false,
  },
  {
    name: 'Full Color Studio',
    badge: 'Most Popular',
    price: '4.5',
    unit: 'EGP / page',
    subtitle: 'Presentations, books & graduation decks',
    dotColor: '#2D68FE',
    features: ['High-saturation color', 'Thermal & Hardcover', 'Live PDF page counter'],
    popular: true,
  },
  {
    name: 'CAD Blueprints',
    price: '10',
    unit: 'EGP / sheet',
    subtitle: 'Engineering & wide-format plots',
    dotColor: '#EC4899',
    features: ['A0, A1 & A2 plotters', 'Rolled protective tubes', 'PIN-verified delivery'],
    popular: false,
  },
];

/* -------------------------------------------------------------------------- */
/*  Hero Brush-Script & CMYK Ink Splatter Illustration                        */
/* -------------------------------------------------------------------------- */

export function HeroInkBrushStudio({ compact = false }) {
  return (
    <div
      className={`relative w-full ${
        compact ? 'max-w-[380px]' : 'max-w-[520px]'
      } mx-auto select-none group`}
    >
      {/* Ambient Soft Ink Wash Glow */}
      <div
        aria-hidden="true"
        className="absolute inset-8 rounded-full bg-gradient-to-tr from-[#2D68FE]/10 via-[#EC4899]/8 to-[#FFB800]/12 blur-3xl pointer-events-none"
      />

      <svg
        viewBox="0 0 500 440"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto relative z-10 overflow-visible"
        role="img"
        aria-label="InkDrop Brush & CMYK Print Studio Illustration"
      >
        {/* Scattered Random CMYK Ink Splatters (Background Layer) */}
        <g>
          {/* Top-Left Cobalt Cluster */}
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

          {/* Top-Right Magenta & Yellow Burst */}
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

          {/* Mid-Left Cyan & Magenta Dots */}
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

          {/* Bottom-Left Amber Splatter */}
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

          {/* Bottom-Right Tri-Color Ink Spray */}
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

        {/* Expressive Black Brush Swoosh Orbit behind Sheet */}
        <path
          d="M 56 292 C 18 228, 72 110, 212 88 C 350 66, 464 134, 446 238 C 430 326, 316 382, 168 368"
          stroke="#181A20"
          strokeWidth="8.5"
          strokeLinecap="round"
          style={{
            strokeDasharray: 1050,
            animation: 'heroBrushDraw 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards',
          }}
        />

        {/* Secondary Thin Brush Accent Stroke */}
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

        {/* Back Tilted Blueprint / Proof Sheet */}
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
          {/* Corner Crop Marks */}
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
          {/* Hard Offset Ink Shadow */}
          <rect
            x="148"
            y="108"
            width="244"
            height="274"
            rx="26"
            fill="#181A20"
          />
          {/* White Paper Body */}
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

          {/* Top CMYK Color Calibration Dots on Paper */}
          <circle cx="172" cy="130" r="6" fill="#06B6D4" />
          <circle cx="191" cy="130" r="6" fill="#EC4899" />
          <circle cx="210" cy="130" r="6" fill="#FFB800" />
          <circle cx="229" cy="130" r="6" fill="#181A20" />

          {/* Bold Brush-Style Printed Lines on Page */}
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

          {/* Central Ink Ripple Pool on Paper */}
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

          {/* Signature Cobalt Ink Droplet Landing on Paper */}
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
            {/* Gloss Highlight inside Drop */}
            <path
              d="M 255 258 C 253 263, 253 268, 256 272"
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>

          {/* Bottom Brush Stamp Badge */}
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

        {/* Floating Brush-Drawn "PDF" Stamp Tag (Top-Left Overlap) */}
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

        {/* Floating Brush-Drawn "PIN" Verified Tag (Bottom-Right Overlap) */}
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

/* Keep export alias for backward compatibility */
export const HeroClaySculpture = HeroInkBrushStudio;

/* -------------------------------------------------------------------------- */
/*  4-Step Workflow in Brush-Ink & CMYK Splatter Style                        */
/* -------------------------------------------------------------------------- */

function InkBrushWorkflowSteps() {
  const steps = [
    {
      num: '01',
      title: 'Upload PDF',
      desc: 'Drop any document with instant page counting.',
      splatterColor: '#2D68FE',
      secondaryDot: '#06B6D4',
      tilt: '-rotate-2',
      delay: '0s',
      iconPath: (
        <>
          <path
            d="M 22 44 V 20 C 22 17.8 23.8 16 26 16 H 38 L 46 24 V 44 C 46 46.2 44.2 48 42 48 H 26 C 23.8 48 22 46.2 22 44 Z"
            stroke="#181A20"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 34 38 V 26 M 29 31 L 34 26 L 39 31"
            stroke="#2D68FE"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ),
    },
    {
      num: '02',
      title: 'Pick Specs',
      desc: 'A0–A5 sizes, orientation, color & spiral binding.',
      splatterColor: '#EC4899',
      secondaryDot: '#FFB800',
      tilt: 'rotate-2',
      delay: '0.25s',
      iconPath: (
        <>
          <rect
            x="18"
            y="18"
            width="32"
            height="32"
            rx="7"
            stroke="#181A20"
            strokeWidth="4.2"
          />
          <path
            d="M 25 28 H 43 M 25 35 H 38 M 25 42 H 33"
            stroke="#EC4899"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </>
      ),
    },
    {
      num: '03',
      title: 'Studio Print',
      desc: 'Printed fresh on calibrated CMYK & laser presses.',
      splatterColor: '#FFB800',
      secondaryDot: '#2D68FE',
      tilt: '-rotate-1',
      delay: '0.5s',
      iconPath: (
        <>
          <path
            d="M 24 22 V 15 H 44 V 22"
            stroke="#181A20"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="16"
            y="22"
            width="36"
            height="18"
            rx="5"
            stroke="#181A20"
            strokeWidth="4.2"
          />
          <rect
            x="23"
            y="34"
            width="22"
            height="16"
            rx="3"
            fill="#FFFFFF"
            stroke="#FFB800"
            strokeWidth="4"
          />
        </>
      ),
    },
    {
      num: '04',
      title: 'PIN Delivery',
      desc: 'Courier delivers to your door with a 4-digit PIN.',
      splatterColor: '#06B6D4',
      secondaryDot: '#EC4899',
      tilt: 'rotate-2',
      delay: '0.75s',
      iconPath: (
        <>
          <path
            d="M 34 15 C 34 15, 22 28, 22 36 A 12 12 0 1 0 46 36 C 46 28, 34 15, 34 15 Z"
            fill="#06B6D4"
            fillOpacity="0.22"
            stroke="#181A20"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          <path
            d="M 29 36 L 33 40 L 40 32"
            stroke="#181A20"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ),
    },
  ];

  return (
    <div className="relative max-w-[1140px] mx-auto pt-4">
      {/* Flowing Hand-Drawn Brush Connector Wave (Desktop) */}
      <svg
        viewBox="0 0 1000 90"
        fill="none"
        className="hidden lg:block absolute top-16 left-1/2 -translate-x-1/2 w-[82%] h-20 pointer-events-none z-0"
      >
        <path
          d="M 20 52 Q 180 12, 340 48 T 660 44 T 980 48"
          stroke="#181A20"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="14 14"
          opacity="0.22"
        />
      </svg>

      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {steps.map((step) => (
          <div
            key={step.num}
            style={{
              animation: `heroSheetFloat 4.2s ease-in-out ${step.delay} infinite`,
            }}
            className="group relative rounded-3xl bg-white border-[2.5px] border-[#181A20] p-6 text-left shadow-[6px_6px_0px_#181A20] hover:-translate-y-1.5 transition-transform duration-300"
          >
            {/* Random CMYK Ink Splatter Dots on Card Corner */}
            <span
              style={{ backgroundColor: step.splatterColor }}
              className="absolute -top-3 -right-2.5 w-6 h-6 rounded-full border-2 border-[#181A20] transition-transform duration-300 group-hover:scale-125"
            />
            <span
              style={{ backgroundColor: step.secondaryDot }}
              className="absolute -top-5 right-5 w-3 h-3 rounded-full"
            />

            {/* Top Row: Step Number + Brush Icon */}
            <div className="flex items-center justify-between mb-4">
              <span className="px-3 py-1 rounded-xl bg-[#181A20] text-white font-display font-extrabold text-[14px] tracking-wider">
                STEP {step.num}
              </span>

              <div
                className={`w-14 h-14 rounded-2xl bg-[#F3F4F6] border-2 border-[#181A20] flex items-center justify-center transform ${step.tilt} group-hover:rotate-0 transition-transform`}
              >
                <svg viewBox="0 0 68 64" fill="none" className="w-11 h-11">
                  {step.iconPath}
                </svg>
              </div>
            </div>

            <h3 className="font-display font-extrabold text-[22px] text-[#181A20]">
              {step.title}
            </h3>
            <p className="text-[15px] font-medium text-[#525866] mt-1.5 leading-relaxed">
              {step.desc}
            </p>
          </div>
        ))}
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
      `}</style>

      <div className="relative bg-[#F3F4F6] text-[#181A20] overflow-hidden">
        {/* Ambient Random CMYK Ink Dots Scattered Across Page Margins */}
        <div aria-hidden="true" className="pointer-events-none select-none">
          <span className="hidden xl:block fixed top-36 left-10 w-3.5 h-3.5 rounded-full bg-[#2D68FE]/75" />
          <span className="hidden xl:block fixed top-44 left-16 w-2 h-2 rounded-full bg-[#EC4899]/80" />
          <span className="hidden xl:block fixed top-72 right-12 w-4 h-4 rounded-full bg-[#FFB800]/80" />
          <span className="hidden xl:block fixed top-80 right-20 w-2.5 h-2.5 rounded-full bg-[#06B6D4]/80" />
        </div>

        {/* 1. HERO SECTION — Big Typography + Brush-Script & CMYK Ink Studio */}
        <section className="max-w-[1240px] mx-auto px-5 sm:px-10 pt-8 sm:pt-14 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white border-2 border-[#181A20] shadow-[3px_3px_0px_#181A20]">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#2D68FE]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#EC4899]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FFB800]" />
                </span>
                <span className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-[#181A20]">
                  INSTANT PRINT &amp; DELIVERY
                </span>
              </div>

              <h1 className="font-display font-extrabold text-[48px] sm:text-[62px] lg:text-[68px] leading-[1.04] tracking-[-0.035em] text-[#181A20]">
                The best way to print your{' '}
                <span className="relative inline-block">
                  documents.
                  {/* Expressive Brush-Stroke Underline matching InkDrop Logo */}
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

              <p className="text-[18px] sm:text-[20px] font-medium text-[#525866] max-w-[460px]">
                Upload PDFs, pick your binding, and get PIN-verified delivery.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to={primaryCtaPath}
                  className="px-8 py-4 rounded-2xl bg-[#2D68FE] hover:bg-[#1E56E8] text-white text-[16px] font-extrabold border-2 border-[#181A20] shadow-[5px_5px_0px_#181A20] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0px_#181A20] transition-all inline-flex items-center gap-2.5"
                >
                  <span>{user ? 'Open Workspace' : 'Start for free'}</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>

                <a
                  href="#showcase"
                  className="px-8 py-4 rounded-2xl border-2 border-[#181A20] bg-white hover:bg-[#FFB800]/20 text-[#181A20] text-[16px] font-extrabold shadow-[5px_5px_0px_#181A20] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0px_#181A20] transition-all"
                >
                  See how it works
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 flex items-center justify-center">
              <HeroInkBrushStudio />
            </div>
          </div>
        </section>

        {/* 2. BRUSH-INK WORKFLOW SHOWCASE */}
        <section
          id="showcase"
          className="max-w-[1240px] mx-auto px-5 sm:px-10 py-16 text-center space-y-10"
        >
          <div className="max-w-xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-1.5 justify-center">
              <span className="w-3 h-3 rounded-full bg-[#2D68FE]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#EC4899]" />
              <span className="w-3 h-3 rounded-full bg-[#FFB800]" />
              <span className="w-2 h-2 rounded-full bg-[#06B6D4]" />
            </div>
            <h2 className="font-display font-extrabold text-[36px] sm:text-[46px] tracking-[-0.03em] text-[#181A20]">
              Four simple steps
            </h2>
            <p className="text-[17px] font-medium text-[#525866]">
              Fast digital print studio connected directly to local couriers.
            </p>
          </div>

          <InkBrushWorkflowSteps />
        </section>

        {/* 3. PRICING SECTION */}
        <section
          id="pricing"
          className="max-w-[1140px] mx-auto px-5 sm:px-10 py-16 space-y-12"
        >
          <div className="text-center space-y-3">
            <h2 className="font-display font-extrabold text-[36px] sm:text-[46px] tracking-[-0.03em] text-[#181A20]">
              Pricing
            </h2>
            <p className="text-[17px] font-medium text-[#525866]">
              Clear per-page rates • Flat 20 EGP courier delivery
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 items-stretch">
            {PRICING_TIERS.map((tier) => (
              <div
                key={tier.name}
                className={`relative rounded-3xl p-8 flex flex-col justify-between transition-all ${
                  tier.popular
                    ? 'bg-white border-[2.5px] border-[#181A20] shadow-[7px_7px_0px_#2D68FE]'
                    : 'bg-white border-2 border-[#181A20]/15 shadow-[0_6px_24px_rgba(24,26,32,0.04)] hover:border-[#181A20]'
                }`}
              >
                {/* Ink Splatter Dot Accent */}
                <span
                  style={{ backgroundColor: tier.dotColor }}
                  className="absolute top-5 right-5 w-3.5 h-3.5 rounded-full"
                />

                <div className="space-y-5">
                  <div className="flex items-center justify-between pr-6">
                    <span className="font-display font-extrabold text-[21px] text-[#181A20]">
                      {tier.name}
                    </span>
                    {tier.badge && (
                      <span className="px-3 py-1 rounded-full bg-[#2D68FE] text-white text-[12px] font-extrabold">
                        {tier.badge}
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-1.5 tabular-nums">
                    <span className="font-display font-extrabold text-[48px] tracking-tight text-[#181A20]">
                      {tier.price}
                    </span>
                    <span className="text-[15px] font-semibold text-[#525866]">
                      {tier.unit}
                    </span>
                  </div>

                  <p className="text-[15px] font-medium text-[#525866]">
                    {tier.subtitle}
                  </p>

                  <ul className="space-y-3 pt-2">
                    {tier.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-center gap-3 text-[15px] font-semibold text-[#181A20]"
                      >
                        <span className="w-5 h-5 rounded-full bg-[#2D68FE]/12 text-[#2D68FE] flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={primaryCtaPath}
                  className={`mt-8 w-full py-3.5 rounded-xl text-center text-[15px] font-extrabold transition-all ${
                    tier.popular
                      ? 'bg-[#2D68FE] hover:bg-[#1E56E8] text-white border-2 border-[#181A20] shadow-[4px_4px_0px_#181A20]'
                      : 'bg-[#181A20] hover:bg-[#2D68FE] text-white'
                  }`}
                >
                  Order now
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* 4. FOOTER */}
        <footer className="max-w-[1240px] mx-auto px-5 sm:px-10 py-10 border-t border-black/8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[14px] font-semibold text-[#525866]">
          <div className="flex items-center gap-3">
            <InkDropLogo size="sm" />
            <span className="font-display font-extrabold text-[16px] text-[#181A20]">
              Print Studio
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#2D68FE]" />
              District 3, El Sheikh Zayed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#FFB800]" />
              Daily 9:00 AM – 11:00 PM
            </span>
          </div>
        </footer>
      </div>
    </>
  );
}