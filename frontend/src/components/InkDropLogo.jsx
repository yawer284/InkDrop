export default function InkDropLogo({ size = 'md' }) {
  const sizeClasses =
    size === 'lg'
      ? 'h-16 sm:h-20 w-auto'
      : size === 'sm'
      ? 'h-11 w-auto'
      : 'h-13 sm:h-15 w-auto';

  return (
    <>
      <style>{`
        @keyframes inkStrokeDraw {
          0% {
            stroke-dashoffset: 320;
            opacity: 0.25;
          }
          100% {
            stroke-dashoffset: 0;
            opacity: 1;
          }
        }
        @keyframes inkSplatterPop {
          0% {
            transform: scale(0);
            opacity: 0;
          }
          70% {
            transform: scale(1.18);
            opacity: 1;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        @keyframes inkDropletFloat {
          0%, 100% {
            transform: translateY(0px) scale(1);
          }
          50% {
            transform: translateY(-2.5px) scale(1.07);
          }
        }
        @keyframes inkUnderlineSweep {
          0% {
            stroke-dashoffset: 170;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }
      `}</style>

      <span className="inline-flex items-center select-none group">
        <svg
          viewBox="4 8 204 68"
          fill="none"
          aria-label="InkDrop"
          className={`${sizeClasses} text-[#181A20] overflow-visible transition-transform duration-300 ease-out group-hover:-rotate-2 group-hover:scale-[1.03]`}
        >
          <g transform="rotate(-4.5 104 42)">
            {/* Black Brush-Script Wordmark */}
            <g
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* I */}
              <path
                d="M 13 21 Q 24 18 35 20 M 24 20 L 18 55 M 12 56 Q 19 54 26 55"
                strokeWidth="7.4"
                style={{
                  strokeDasharray: 320,
                  animation:
                    'inkStrokeDraw 0.75s cubic-bezier(0.22, 1, 0.36, 1) forwards',
                }}
              />

              {/* n */}
              <path
                d="M 34 37 L 31 55 M 33 43 C 37 35, 47 35, 49 43 L 47 55"
                strokeWidth="7.2"
                style={{
                  strokeDasharray: 320,
                  animation:
                    'inkStrokeDraw 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards',
                }}
              />

              {/* k */}
              <path
                d="M 61 17 L 55 55 M 72 35 L 58 45 L 71 55"
                strokeWidth="7.4"
                style={{
                  strokeDasharray: 320,
                  animation:
                    'inkStrokeDraw 0.95s cubic-bezier(0.22, 1, 0.36, 1) forwards',
                }}
              />

              {/* D */}
              <path
                d="M 96 19 L 91 55 M 94 20 C 116 18, 123 30, 120 43 C 117 53, 104 56, 90 55"
                strokeWidth="7.5"
                style={{
                  strokeDasharray: 320,
                  animation:
                    'inkStrokeDraw 1.05s cubic-bezier(0.22, 1, 0.36, 1) forwards',
                }}
              />

              {/* r */}
              <path
                d="M 130 37 L 127 55 M 129 43 C 133 36, 141 35, 145 38"
                strokeWidth="7.2"
                style={{
                  strokeDasharray: 320,
                  animation:
                    'inkStrokeDraw 1.1s cubic-bezier(0.22, 1, 0.36, 1) forwards',
                }}
              />

              {/* o */}
              <path
                d="M 157 36 C 149 36, 146 45, 149 52 C 152 57, 162 57, 166 50 C 170 43, 165 36, 157 36 Z"
                strokeWidth="7.2"
                style={{
                  strokeDasharray: 320,
                  animation:
                    'inkStrokeDraw 1.15s cubic-bezier(0.22, 1, 0.36, 1) forwards',
                }}
              />

              {/* p */}
              <path
                d="M 176 36 L 171 67 M 175 40 C 181 35, 192 36, 193 45 C 194 53, 184 57, 174 54"
                strokeWidth="7.2"
                style={{
                  strokeDasharray: 320,
                  animation:
                    'inkStrokeDraw 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards',
                }}
              />

              {/* Expressive Brush Swoosh Underline */}
              <path
                d="M 16 63 Q 95 58 164 60"
                strokeWidth="3.6"
                style={{
                  strokeDasharray: 170,
                  animation: 'inkUnderlineSweep 0.9s ease-out forwards',
                }}
              />
            </g>

            {/* Colorful CMYK Ink Splatters & Droplets */}
            <g className="transition-transform duration-300 group-hover:scale-105 origin-center">
              {/* Signature Cobalt Ink Droplet between Ink & Drop */}
              <path
                d="M 80 44.5 C 80 44.5, 75.2 50.6, 75.2 53.9 A 4.8 4.8 0 1 0 84.8 53.9 C 84.8 50.6, 80 44.5, 80 44.5 Z"
                fill="#2D68FE"
                style={{
                  transformOrigin: '80px 52px',
                  animation: 'inkDropletFloat 2.6s ease-in-out infinite',
                }}
              />
              <circle cx="78.5" cy="53.5" r="1.1" fill="#FFFFFF" opacity="0.85" />

              {/* Top-Left Cobalt Blue Ink Dots over 'I' */}
              <circle
                cx="10"
                cy="14"
                r="3.1"
                fill="#2D68FE"
                style={{
                  transformOrigin: '10px 14px',
                  animation: 'inkSplatterPop 0.5s ease-out 0.15s both',
                }}
              />
              <circle
                cx="16.5"
                cy="11.5"
                r="1.5"
                fill="#06B6D4"
                style={{
                  transformOrigin: '16.5px 11.5px',
                  animation: 'inkSplatterPop 0.5s ease-out 0.25s both',
                }}
              />

              {/* Magenta Ink Splatter between 'n' and 'k' */}
              <circle
                cx="47"
                cy="25"
                r="3.2"
                fill="#EC4899"
                style={{
                  transformOrigin: '47px 25px',
                  animation: 'inkSplatterPop 0.5s ease-out 0.3s both',
                }}
              />
              <circle
                cx="42.5"
                cy="21"
                r="1.4"
                fill="#EC4899"
                style={{
                  transformOrigin: '42.5px 21px',
                  animation: 'inkSplatterPop 0.5s ease-out 0.35s both',
                }}
              />
              <circle
                cx="51.5"
                cy="29.5"
                r="1.2"
                fill="#FFB800"
                style={{
                  transformOrigin: '51.5px 29.5px',
                  animation: 'inkSplatterPop 0.5s ease-out 0.4s both',
                }}
              />

              {/* Warm Yellow/Gold Ink Droplets over 'D' */}
              <circle
                cx="118"
                cy="15"
                r="3.4"
                fill="#FFB800"
                style={{
                  transformOrigin: '118px 15px',
                  animation: 'inkSplatterPop 0.5s ease-out 0.35s both',
                }}
              />
              <circle
                cx="125"
                cy="19.5"
                r="1.7"
                fill="#2D68FE"
                style={{
                  transformOrigin: '125px 19.5px',
                  animation: 'inkSplatterPop 0.5s ease-out 0.45s both',
                }}
              />
              <circle
                cx="112"
                cy="11.5"
                r="1.3"
                fill="#FFB800"
                style={{
                  transformOrigin: '112px 11.5px',
                  animation: 'inkSplatterPop 0.5s ease-out 0.48s both',
                }}
              />

              {/* Cyan Ink Dots over 'r' / 'o' */}
              <circle
                cx="151"
                cy="25"
                r="2.9"
                fill="#06B6D4"
                style={{
                  transformOrigin: '151px 25px',
                  animation: 'inkSplatterPop 0.5s ease-out 0.45s both',
                }}
              />
              <circle
                cx="157"
                cy="22"
                r="1.4"
                fill="#EC4899"
                style={{
                  transformOrigin: '157px 22px',
                  animation: 'inkSplatterPop 0.5s ease-out 0.5s both',
                }}
              />

              {/* Right-Side Tri-Color Ink Spray near 'p' */}
              <circle
                cx="198"
                cy="33"
                r="2.8"
                fill="#EC4899"
                style={{
                  transformOrigin: '198px 33px',
                  animation: 'inkSplatterPop 0.5s ease-out 0.55s both',
                }}
              />
              <circle
                cx="201"
                cy="41"
                r="2.1"
                fill="#2D68FE"
                style={{
                  transformOrigin: '201px 41px',
                  animation: 'inkSplatterPop 0.5s ease-out 0.6s both',
                }}
              />
              <circle
                cx="196"
                cy="57"
                r="2.3"
                fill="#FFB800"
                style={{
                  transformOrigin: '196px 57px',
                  animation: 'inkSplatterPop 0.5s ease-out 0.65s both',
                }}
              />

              {/* Bottom-Left Cyan & Magenta Accents under Swoosh */}
              <circle
                cx="34"
                cy="68"
                r="2.2"
                fill="#06B6D4"
                style={{
                  transformOrigin: '34px 68px',
                  animation: 'inkSplatterPop 0.5s ease-out 0.5s both',
                }}
              />
              <circle
                cx="138"
                cy="66"
                r="2.0"
                fill="#EC4899"
                style={{
                  transformOrigin: '138px 66px',
                  animation: 'inkSplatterPop 0.5s ease-out 0.6s both',
                }}
              />
            </g>
          </g>
        </svg>
      </span>
    </>
  );
}