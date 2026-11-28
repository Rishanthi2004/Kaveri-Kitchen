import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';

interface IngredientProps {
  className?: string;
}

/** Realistic SVG botanical South Indian Curry Leaf Sprig */
export function CurryLeafSprig({ className = '' }: IngredientProps) {
  return (
    <svg viewBox="0 0 140 160" fill="none" className={className} aria-hidden="true">
      <path
        d="M28 144 C48 102, 74 62, 108 18"
        stroke="#2F4F2B"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {[
        { cx: 44, cy: 112, rot: -48, scale: 0.9 },
        { cx: 58, cy: 122, rot: 22, scale: 0.85 },
        { cx: 56, cy: 84, rot: -45, scale: 1.0 },
        { cx: 76, cy: 92, rot: 20, scale: 0.98 },
        { cx: 74, cy: 58, rot: -42, scale: 0.92 },
        { cx: 92, cy: 64, rot: 18, scale: 0.88 },
        { cx: 92, cy: 36, rot: -34, scale: 0.78 },
        { cx: 108, cy: 36, rot: 14, scale: 0.72 },
      ].map((leaf, idx) => (
        <g key={idx} transform={`translate(${leaf.cx}, ${leaf.cy}) rotate(${leaf.rot}) scale(${leaf.scale})`}>
          <path
            d="M0 0 C8 -16, 26 -22, 34 -4 C24 12, 8 10, 0 0 Z"
            fill={idx % 2 === 0 ? '#1E4D33' : '#2A6344'}
          />
          <path
            d="M2 -1 C12 -5, 22 -6, 31 -4"
            stroke="#5F9A73"
            strokeWidth="0.9"
            strokeOpacity="0.65"
            strokeLinecap="round"
          />
        </g>
      ))}
    </svg>
  );
}

/** Realistic Dried Crimson Guntur Chilli */
export function DriedRedChilli({ className = '' }: IngredientProps) {
  return (
    <svg viewBox="0 0 110 70" fill="none" className={className} aria-hidden="true">
      <path
        d="M14 26 C18 22, 24 22, 27 25"
        stroke="#5C6B3C"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M25 26 C42 18, 66 24, 92 44 C78 52, 46 46, 24 34 C21 31, 22 27, 25 26 Z"
        fill="url(#chilliGrad)"
      />
      <path
        d="M32 28 C50 25, 68 31, 84 42"
        stroke="#F28F6B"
        strokeWidth="1.2"
        strokeOpacity="0.5"
        strokeLinecap="round"
      />
      <defs>
        <linearGradient id="chilliGrad" x1="24" y1="22" x2="92" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A62317" />
          <stop offset="0.55" stopColor="#C9341D" />
          <stop offset="1" stopColor="#7C160C" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Realistic Green Cardamom Pod */
export function CardamomPod({ className = '' }: IngredientProps) {
  return (
    <svg viewBox="0 0 64 44" fill="none" className={className} aria-hidden="true">
      <path
        d="M10 24 C16 11, 42 8, 54 20 C48 34, 20 37, 10 24 Z"
        fill="url(#cardamomGrad)"
      />
      <path d="M14 23 C24 18, 38 17, 50 21" stroke="#3F6642" strokeWidth="1" strokeOpacity="0.65" />
      <path d="M16 27 C27 28, 39 27, 48 22" stroke="#DCE5C6" strokeWidth="0.9" strokeOpacity="0.55" />
      <defs>
        <linearGradient id="cardamomGrad" x1="10" y1="14" x2="54" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8AA86B" />
          <stop offset="0.6" stopColor="#6D8F52" />
          <stop offset="1" stopColor="#4F6D3A" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Realistic Whole Star Anise */
export function StarAnise({ className = '' }: IngredientProps) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <g transform="translate(40,40)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <g key={angle} transform={`rotate(${angle})`}>
            <path
              d="M0 -4 C5 -14, 7 -24, 1 -32 C-4 -24, -4 -14, 0 -4 Z"
              fill="#6E3B23"
            />
            <ellipse cx="0.5" cy="-18" rx="1.7" ry="4" fill="#A65E38" opacity="0.7" />
          </g>
        ))}
        <circle cx="0" cy="0" r="6" fill="#522917" />
      </g>
    </svg>
  );
}

/** Rolled Cinnamon Quill */
export function CinnamonStick({ className = '' }: IngredientProps) {
  return (
    <svg viewBox="0 0 110 48" fill="none" className={className} aria-hidden="true">
      <rect x="10" y="14" width="88" height="18" rx="9" fill="url(#cinnGrad)" />
      <path d="M14 21 H92" stroke="#5E3019" strokeWidth="1.4" strokeOpacity="0.6" />
      <circle cx="15" cy="23" r="6" fill="#4B2310" />
      <circle cx="15" cy="23" r="3" fill="#8E5030" />
      <defs>
        <linearGradient id="cinnGrad" x1="10" y1="14" x2="98" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#9A5B37" />
          <stop offset="0.5" stopColor="#7C4324" />
          <stop offset="1" stopColor="#5D2F16" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Crushed Black Peppercorns & Mustard Seed Scatter */
export function SpiceScatter({ className = '' }: IngredientProps) {
  return (
    <svg viewBox="0 0 90 60" fill="none" className={className} aria-hidden="true">
      <circle cx="20" cy="22" r="4.5" fill="#292524" />
      <circle cx="18.5" cy="20.5" r="1.2" fill="#78716C" />
      <circle cx="42" cy="14" r="3.8" fill="#1C1917" />
      <circle cx="56" cy="34" r="4.2" fill="#292524" />
      <circle cx="54.5" cy="32.5" r="1.1" fill="#78716C" />
      <circle cx="32" cy="42" r="2.2" fill="#451A03" />
      <circle cx="68" cy="18" r="2.0" fill="#451A03" />
      <circle cx="74" cy="40" r="2.4" fill="#292524" />
    </svg>
  );
}

/** Scroll-linked floating spice & curry leaf frame around the plate stage */
export function FloatingPlateIngredients() {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();

  const ySlow = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const yFast = useTransform(scrollYProgress, [0, 1], [0, 85]);
  const rotGentle = useTransform(scrollYProgress, [0, 1], [0, 35]);
  const rotReverse = useTransform(scrollYProgress, [0, 1], [0, -40]);

  return (
    <div ref={containerRef} className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden="true">
      {/* Top-left curry leaf sprig */}
      <motion.div
        style={prefersReduced ? undefined : { y: ySlow, rotate: rotGentle }}
        className="absolute -left-6 -top-4 w-24 sm:w-28 drop-shadow-[0_10px_14px_rgba(28,25,23,0.16)]"
      >
        <CurryLeafSprig />
      </motion.div>

      {/* Top-right dried red chilli */}
      <motion.div
        style={prefersReduced ? undefined : { y: yFast, rotate: rotReverse }}
        className="absolute -right-4 top-6 w-20 sm:w-24 drop-shadow-[0_8px_12px_rgba(28,25,23,0.16)]"
      >
        <DriedRedChilli className="rotate-12" />
      </motion.div>

      {/* Mid-left cardamom + peppercorns */}
      <motion.div
        style={prefersReduced ? undefined : { y: yFast }}
        className="absolute -left-8 bottom-24 w-14 sm:w-16 drop-shadow-[0_6px_10px_rgba(28,25,23,0.14)]"
      >
        <CardamomPod className="-rotate-12" />
      </motion.div>

      {/* Bottom-right star anise & spice scatter */}
      <motion.div
        style={prefersReduced ? undefined : { y: ySlow, rotate: rotGentle }}
        className="absolute -right-2 bottom-8 w-16 sm:w-20 drop-shadow-[0_8px_12px_rgba(28,25,23,0.16)]"
      >
        <StarAnise />
      </motion.div>

      <motion.div
        style={prefersReduced ? undefined : { y: ySlow }}
        className="absolute left-8 -bottom-4 w-20 opacity-85 drop-shadow-[0_4px_8px_rgba(28,25,23,0.12)]"
      >
        <SpiceScatter />
      </motion.div>
    </div>
  );
}
