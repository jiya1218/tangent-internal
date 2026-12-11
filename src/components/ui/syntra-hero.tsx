'use client';

import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import type {
  CSSProperties,
  MouseEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement,
  ReactNode,
  SVGProps,
} from 'react';
import {
  AnimatePresence,
  LazyMotion,
  animate,
  domAnimation,
  m,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import type { MotionValue } from 'framer-motion';
import {
  ArrowRight,
  Cable,
  Calendar,
  ChartNoAxesColumnIncreasing,
  FilePen,
  Globe,
  MousePointer2,
  ShieldCheck,
  Star,
  Users,
  Workflow,
} from 'lucide-react';
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { soundEngine } from '@/lib/sound-engine';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const BLOCK_CSS = `
.n3-root {
  --tc-n3-page: #FBF8F2;
  --tc-n3-ink: #17181C;
  --tc-n3-grey: #5C554C;
  --tc-n3-line: #DDD5C7;
  --tc-n3-accent: #B9732F;
  --tc-n3-glow: #E5A956;
  --tc-n3-surface: rgba(255, 255, 255, 0.86);
  --tc-n3-surface-border: rgba(23, 24, 28, 0.08);
  --n3-gutter: 20px;
}

.n3-root[data-mode="dark"] {
  --tc-n3-page: #090A0D;
  --tc-n3-ink: #F5F2EB;
  --tc-n3-grey: #A7A298;
  --tc-n3-line: rgba(229, 169, 86, 0.22);
  --tc-n3-accent: #E5A956;
  --tc-n3-glow: #E5A956;
  --tc-n3-surface: rgba(20, 22, 29, 0.88);
  --tc-n3-surface-border: rgba(229, 169, 86, 0.24);
}

@media (min-width: 640px) {
  .n3-root {
    --n3-gutter: 32px;
  }
}

@media (min-width: 1024px) {
  .n3-root {
    --n3-gutter: 56px;
  }
}

.n3-frame {
  padding-left: var(--n3-gutter);
  padding-right: var(--n3-gutter);
}

.n3-hero {
  min-height: calc(100dvh - 5rem);
}

@media (max-width: 1023px) {
  .n3-hero {
    min-height: 0;
  }
}

.n3-h1 {
  font-family: var(--font-display), 'Outfit', ui-sans-serif, system-ui, sans-serif;
  font-size: clamp(2.4rem, 1.05rem + 3.4vw, 4.15rem);
  line-height: 1.04;
  letter-spacing: -0.035em;
}

/* Warm studio ivory light background / Obsidian carbon dark background */
.n3-bg {
  background:
    radial-gradient(ellipse 60% 70% at 74% 52%, rgba(255, 255, 255, 0.92) 0%, rgba(255, 255, 255, 0) 70%),
    radial-gradient(ellipse 42% 46% at 78% 58%, rgba(229, 169, 86, 0.14) 0%, rgba(229, 169, 86, 0) 70%),
    radial-gradient(ellipse 50% 40% at 100% 0%, rgba(235, 226, 208, 0.65) 0%, rgba(235, 226, 208, 0) 70%),
    var(--tc-n3-page);
}

.n3-root[data-mode="dark"].n3-bg {
  background:
    radial-gradient(ellipse 58% 66% at 74% 52%, rgba(229, 169, 86, 0.11) 0%, rgba(229, 169, 86, 0) 70%),
    radial-gradient(ellipse 42% 46% at 78% 58%, rgba(185, 115, 47, 0.12) 0%, rgba(185, 115, 47, 0) 70%),
    radial-gradient(ellipse 55% 45% at 10% 10%, rgba(32, 36, 48, 0.55) 0%, rgba(9, 10, 13, 0) 70%),
    var(--tc-n3-page);
}

.n3-halo {
  border-radius: 9999px;
  background: radial-gradient(closest-side, rgba(255, 255, 255, 0.85), rgba(255, 255, 255, 0));
}

.n3-root[data-mode="dark"] .n3-halo {
  background: radial-gradient(closest-side, rgba(229, 169, 86, 0.12), rgba(229, 169, 86, 0));
}

/* Isometric perspective floor grid with edge masks & cursor gold spotlight */
.n3-floor,
.n3-floor-lit {
  --n3-floor-area: radial-gradient(ellipse 75% 80% at 72% 70%, #000 20%, transparent 100%);
  --n3-floor-edges: linear-gradient(to left, transparent 0%, #000 22%), linear-gradient(to top, transparent 0%, #000 28%);
  -webkit-mask-image: var(--n3-floor-area), var(--n3-floor-edges);
  mask-image: var(--n3-floor-area), var(--n3-floor-edges);
  -webkit-mask-composite: source-in;
  mask-composite: intersect;
}

.n3-floor {
  opacity: 0.42;
}

.n3-root[data-mode="dark"] .n3-floor {
  opacity: 0.25;
}

.n3-floor-spot {
  position: absolute;
  top: 0;
  left: 0;
  opacity: 0;
  transition: opacity 400ms ease;
  will-change: transform, opacity;
  -webkit-mask-image: radial-gradient(closest-side, #000 0%, transparent 100%);
  mask-image: radial-gradient(closest-side, #000 0%, transparent 100%);
}

.n3-floor-lit {
  position: absolute;
  top: 0;
  left: 0;
  will-change: transform;
}

[data-spot="on"] > .n3-floor-spot {
  opacity: 0.82;
}

@media (max-width: 1023px) {
  .n3-floor,
  .n3-floor-lit {
    --n3-floor-area: radial-gradient(ellipse 90% 60% at 50% 75%, #000 20%, transparent 100%);
  }
}

.n3-fade-edge {
  -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 14%);
  mask-image: linear-gradient(to right, transparent 0%, #000 14%);
}

@media (max-width: 1023px) {
  .n3-fade-edge {
    -webkit-mask-image: none;
    mask-image: none;
  }
}

/* Label 3D cube flip on hover */
.n3-flip {
  perspective: 600px;
}

.n3-flip-box {
  --d: 0.75em;
  display: inline-grid;
  transform-style: preserve-3d;
  transform: translateZ(calc(var(--d) * -1)) rotateX(0deg);
  transition: transform 550ms cubic-bezier(0.22, 1, 0.36, 1);
}

.n3-flip-face {
  grid-area: 1 / 1;
  display: inline-flex;
  height: 1.5em;
  align-items: center;
  justify-content: center;
  line-height: 1.5em;
  backface-visibility: hidden;
  transform: translateZ(var(--d));
}

.n3-flip-back {
  transform: rotateX(-90deg) translateZ(var(--d));
}

.n3-flip:hover .n3-flip-box,
.n3-flip:focus-visible .n3-flip-box {
  transform: translateZ(calc(var(--d) * -1)) rotateX(90deg);
}

@media (prefers-reduced-motion: reduce) {
  .n3-flip-box {
    transition: none;
  }
  .n3-flip:hover .n3-flip-box,
  .n3-flip:focus-visible .n3-flip-box {
    transform: translateZ(calc(var(--d) * -1));
  }
}

.n3-dot {
  box-shadow: 0 0 0 4px rgba(229, 169, 86, 0.2);
}

.n3-rise {
  animation: n3-rise 700ms cubic-bezier(0.22, 1, 0.36, 1) backwards;
}

.n3-enter {
  animation: n3-enter 1100ms cubic-bezier(0.22, 1, 0.36, 1) 200ms backwards;
}

@keyframes n3-rise {
  from {
    opacity: 0;
    translate: 0 18px;
  }
}

@keyframes n3-enter {
  from {
    opacity: 0;
    scale: 0.97;
  }
}

@media (prefers-reduced-motion: reduce) {
  .n3-rise,
  .n3-enter {
    animation: none;
  }
}

@keyframes n3-float {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(calc(var(--n3-float, 10) * -1px));
  }
}

.n3-float {
  animation: n3-float var(--n3-float-seconds, 6.5s) ease-in-out infinite alternate;
}

@keyframes n3-seam {
  from {
    opacity: 0.78;
  }
  to {
    opacity: 1;
  }
}

.n3-seam-pulse {
  animation: n3-seam 4.8s ease-in-out infinite alternate;
}

@media (prefers-reduced-motion: reduce) {
  .n3-float,
  .n3-seam-pulse {
    animation: none;
  }
}

/* Container queries for stage cards (Tailwind v3 compatible) */
.n3-visual-box {
  container-type: inline-size;
}

.n3-stage-cards-list {
  font-size: clamp(10px, 1.7cqw, 15px);
}

.n3-stage-card {
  border: 1px solid var(--tc-n3-surface-border);
  border-radius: 1.3em;
  background: var(--tc-n3-surface);
  box-shadow:
    0 1px 2px rgba(23, 24, 28, 0.05),
    0 14px 34px -18px rgba(23, 24, 28, 0.25),
    inset 0 1px 0 rgba(255, 255, 255, 0.7);
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  transition: border-color 300ms ease, box-shadow 300ms ease;
}

.n3-root[data-mode="dark"] .n3-stage-card {
  box-shadow:
    0 4px 20px rgba(0, 0, 0, 0.45),
    0 14px 34px -18px rgba(229, 169, 86, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

.n3-stage-card-lit {
  border-color: rgba(229, 169, 86, 0.55);
  box-shadow:
    0 1px 2px rgba(23, 24, 28, 0.06),
    0 18px 38px -18px rgba(229, 169, 86, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.75);
}

.n3-root[data-mode="dark"] .n3-stage-card-lit {
  border-color: #E5A956;
  box-shadow:
    0 12px 32px -12px rgba(229, 169, 86, 0.35),
    inset 0 1px 0 rgba(229, 169, 86, 0.22);
}

@container (max-width: 640px) {
  .n3-stage-apps {
    display: none;
  }
}
`;

// ───── Isometric Geometry Constants ─────
const ISO_X = 0.866;
const ISO_Y = 0.5;
const CX = 500;
const CY = 500;
const RING_FLATTEN = 0.57;
const RING_RX = [400, 530] as const;

type SlabType = {
  half: number;
  radius: number;
  top: number;
  depth: number;
};

const BASE: SlabType = { half: 168, radius: 40, top: 475, depth: 34 };
const SEAM_GAP = 9;
const MID: SlabType = { half: 151, radius: 36, top: BASE.top - SEAM_GAP - 28, depth: 28 };
const CAP: SlabType = { half: 101, radius: 28, top: MID.top - 14, depth: 14 };

type Point = [number, number];
const round = (n: number) => Math.round(n * 100) / 100;

const project = (x: number, y: number, cx = CX, cy = CY): Point => [
  cx + (x - y) * ISO_X,
  cy + (x + y) * ISO_Y,
];

const footprint = (half: number, radius: number, steps = 14): Point[] => {
  const r = Math.min(radius, half);
  const c = half - r;
  const corners: [number, number, number][] = [
    [c, c, 0],
    [-c, c, 90],
    [-c, -c, 180],
    [c, -c, 270],
  ];
  const pts: Point[] = [];
  for (const [ox, oy, start] of corners) {
    for (let i = 0; i <= steps; i++) {
      const a = ((start + (90 * i) / steps) * Math.PI) / 180;
      pts.push([ox + r * Math.cos(a), oy + r * Math.sin(a)]);
    }
  }
  return pts;
};

const toPath = (pts: Point[]) => `M${pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}Z`;

const topPath = (slab: SlabType, inset = 0, cx = CX, dy = 0) => {
  const half = slab.half - inset;
  const radius = Math.max(slab.radius - inset, 1);
  return toPath(footprint(half, radius).map(([x, y]) => project(x, y, cx, slab.top + dy)));
};

const hull = (points: Point[]): Point[] => {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: Point, a: Point, b: Point) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const build = (list: Point[]) => {
    const out: Point[] = [];
    for (const p of list) {
      while (out.length >= 2 && cross(out[out.length - 2], out[out.length - 1], p) <= 0) out.pop();
      out.push(p);
    }
    out.pop();
    return out;
  };
  return [...build(pts), ...build([...pts].reverse())];
};

const bodyPath = (slab: SlabType, inset = 0) => {
  const half = slab.half - inset;
  const radius = Math.max(slab.radius - inset, 1);
  const outline = footprint(half, radius);
  const upper = outline.map(([x, y]) => project(x, y, CX, slab.top));
  const lower = outline.map(([x, y]) => project(x, y, CX, slab.top + slab.depth));
  return toPath(hull([...upper, ...lower]));
};

const facePoint = (slab: SlabType, side: 'left' | 'right', u: number, v: number): Point => {
  const { half, top, depth } = slab;
  if (side === 'left') {
    const [x, y] = project(-half + 2 * half * u, half, CX, top);
    return [x, y + depth * v];
  }
  const [x, y] = project(half, half - 2 * half * u, CX, top);
  return [x, y + depth * v];
};

const FACE_MATRIX = {
  left: `${ISO_X} ${ISO_Y} 0 1`,
  right: `${ISO_X} ${-ISO_Y} 0 1`,
  top: `${ISO_X} ${ISO_Y} ${-ISO_X} ${ISO_Y}`,
};

const ringPoint = (rx: number, angleDeg: number): Point => {
  const a = (angleDeg * Math.PI) / 180;
  return [round(CX + rx * Math.cos(a)), round(CY + rx * RING_FLATTEN * Math.sin(a))];
};

const ringPath = (rx: number) => {
  const ry = rx * RING_FLATTEN;
  return `M${CX + rx} ${CY}A${rx} ${ry} 0 1 1 ${CX - rx} ${CY}A${rx} ${ry} 0 1 1 ${CX + rx} ${CY}Z`;
};

// ───── TangentCore Geometric Metallic "T" Mark for Top Cap ─────
const TANGENT_T_OUTLINE = 'M-22 -18H22L18 -8H6V20L0 24L-6 20V-8H-18Z';

const TangentEmblem = ({ fill, stroke }: { fill: string; stroke?: string }) => (
  <path
    d={TANGENT_T_OUTLINE}
    fill={fill}
    stroke={stroke}
    strokeWidth={stroke ? 0.75 : undefined}
    strokeLinejoin="round"
  />
);

// ───── Shared Isometric Ceramic Core Parts (Light Ivory & Dark Carbon Obsidian) ─────
const GOLD_ACCENT = '#E5A956';
const LOGO_SIDE = ['#7A4614', '#92571C', '#A66524', '#BA732C', '#CE8639', '#DF9B47'];
const LOGO_SCALE = 1.48;

type FaceProps = { slab: SlabType; side: 'left' | 'right'; u: number; v: number };

const FaceMark = ({
  slab,
  side,
  u,
  v,
  w,
  h,
  fill,
  glow,
  blurId,
}: FaceProps & { w: number; h: number; fill: string; glow?: boolean; blurId: string }) => {
  const [x, y] = facePoint(slab, side, u, v);
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) matrix(${FACE_MATRIX[side]} 0 0)`}>
      {glow && (
        <rect
          x={-w / 2 - 2}
          y={-h / 2 - 3}
          width={w + 4}
          height={h + 6}
          rx={h}
          fill={fill}
          filter={`url(#${blurId})`}
          opacity="0.78"
        />
      )}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={fill} />
    </g>
  );
};

const PanelLine = ({
  slab,
  side,
  v,
  isDark,
  from = 0.14,
  to = 0.86,
}: {
  slab: SlabType;
  side: 'left' | 'right';
  v: number;
  isDark: boolean;
  from?: number;
  to?: number;
}) => {
  const [x1, y1] = facePoint(slab, side, from, v);
  const [x2, y2] = facePoint(slab, side, to, v);
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={isDark ? '#E5A956' : '#A7A298'}
      strokeWidth="0.9"
      opacity={isDark ? '0.28' : '0.55'}
    />
  );
};

const Fastener = ({ slab, x, y, prefix, isDark }: { slab: SlabType; x: number; y: number; prefix: string; isDark: boolean }) => {
  const [px, py] = project(x, y, CX, slab.top);
  return (
    <g transform={`translate(${px.toFixed(2)} ${py.toFixed(2)}) matrix(${FACE_MATRIX.top} 0 0)`}>
      <circle
        r="6.5"
        fill={`url(#${prefix}-hole)`}
        stroke={isDark ? '#454A59' : '#C9C5BB'}
        strokeWidth="1"
      />
    </g>
  );
};

const SlabBody = ({ slab, prefix, isDark }: { slab: SlabType; prefix: string; isDark: boolean }) => (
  <g>
    <path d={bodyPath(slab)} fill={`url(#${prefix}-side)`} />
    <path d={bodyPath(slab)} fill={`url(#${prefix}-side-shade)`} />
    <path
      d={bodyPath(slab)}
      fill="none"
      stroke={isDark ? '#3B3F4D' : '#CFCBC1'}
      strokeWidth="1"
      opacity={isDark ? '0.9' : '0.85'}
    />
  </g>
);

const SlabTop = ({
  slab,
  groove,
  prefix,
  isDark,
}: {
  slab: SlabType;
  groove?: number;
  prefix: string;
  isDark: boolean;
}) => (
  <g>
    <path
      d={topPath(slab)}
      fill={`url(#${prefix}-bevel)`}
      stroke={isDark ? '#454958' : '#D9D6D0'}
      strokeWidth="1"
    />
    <path
      d={topPath(slab, 4.5)}
      fill={`url(#${prefix}-top)`}
      stroke={isDark ? '#545869' : '#FFFFFF'}
      strokeWidth="1"
      opacity="1"
    />
    {groove !== undefined && (
      <path
        d={topPath(slab, groove)}
        fill="none"
        stroke={isDark ? 'rgba(229,169,86,0.28)' : '#DAD6CE'}
        strokeWidth="1.2"
      />
    )}
  </g>
);

const CoreLogo = ({ x, y, prefix }: { x: number; y: number; prefix: string }) => {
  const plane = (lift: number) =>
    `translate(${x} ${y - lift}) matrix(${FACE_MATRIX.top} 0 0) scale(${LOGO_SCALE})`;
  const top = LOGO_SIDE.length;

  return (
    <g>
      <g transform={`${plane(0)} translate(2.4 2.4)`} opacity="0.28" filter={`url(#${prefix}-blur-sm)`}>
        <TangentEmblem fill="#090A0D" />
      </g>
      {LOGO_SIDE.map((fill, k) => (
        <g key={fill} transform={plane(k)}>
          <TangentEmblem fill={fill} />
        </g>
      ))}
      <g transform={plane(top)}>
        <rect
          x="-27"
          y="-27"
          width="54"
          height="54"
          fill={`url(#${prefix}-logo-top)`}
          clipPath={`url(#${prefix}-mark-clip)`}
        />
        <TangentEmblem fill="none" stroke="#FFF1D0" />
      </g>
    </g>
  );
};

const CoreDefs = ({ prefix, isDark }: { prefix: string; isDark: boolean }) => (
  <defs>
    <linearGradient id={`${prefix}-side`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor={isDark ? '#252834' : '#F3F1EB'} />
      <stop offset="0.46" stopColor={isDark ? '#1D2029' : '#E9E6DF'} />
      <stop offset="0.5" stopColor={isDark ? '#14161D' : '#DAD6CD'} />
      <stop offset="1" stopColor={isDark ? '#1A1C25' : '#E3DFD7'} />
    </linearGradient>
    <linearGradient id={`${prefix}-side-shade`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.45" stopColor="#090A0D" stopOpacity="0" />
      <stop offset="1" stopColor={isDark ? '#000000' : '#7C7566'} stopOpacity={isDark ? '0.45' : '0.16'} />
    </linearGradient>
    <linearGradient id={`${prefix}-bevel`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor={isDark ? '#323645' : '#FFFFFF'} />
      <stop offset="1" stopColor={isDark ? '#1B1E27' : '#E6E2DA'} />
    </linearGradient>
    <linearGradient id={`${prefix}-top`} x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0" stopColor={isDark ? '#2B2E3B' : '#FFFFFF'} />
      <stop offset="1" stopColor={isDark ? '#1C1E28' : '#F2EFE9'} />
    </linearGradient>
    <linearGradient id={`${prefix}-inlay`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor={isDark ? '#171921' : '#EFEBE4'} />
      <stop offset="1" stopColor={isDark ? '#232732' : '#FFFFFF'} />
    </linearGradient>
    <linearGradient id={`${prefix}-seam`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#F5D399" />
      <stop offset="0.5" stopColor={GOLD_ACCENT} />
      <stop offset="1" stopColor="#B9732F" />
    </linearGradient>
    <linearGradient id={`${prefix}-slot`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={isDark ? '#0B0C10' : '#5F5A52'} />
      <stop offset="1" stopColor={isDark ? '#2A2E3A' : '#8E897F'} />
    </linearGradient>
    <linearGradient id={`${prefix}-logo-top`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FFF0CA" />
      <stop offset="0.5" stopColor="#E5A956" />
      <stop offset="1" stopColor="#B9732F" />
    </linearGradient>
    <clipPath id={`${prefix}-mark-clip`}>
      <TangentEmblem fill="#000" />
    </clipPath>
    <radialGradient id={`${prefix}-hole`} cx="0.5" cy="0.4" r="0.7">
      <stop offset="0" stopColor={isDark ? '#0D0E13' : '#D9D5CC'} />
      <stop offset="1" stopColor={isDark ? '#282C38' : '#F3F1EB'} />
    </radialGradient>
    <filter id={`${prefix}-blur-sm`} x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="3.5" />
    </filter>
    <filter id={`${prefix}-blur-glow`} x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="9" />
    </filter>
    <filter id={`${prefix}-blur-spill`} x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="18" />
    </filter>
  </defs>
);

const SyntraCoreObject = ({ isDark, ...props }: SVGProps<SVGSVGElement> & { isDark: boolean }) => {
  const prefix = 'tc-rest';
  const seam: SlabType = {
    half: MID.half - 2,
    radius: MID.radius - 2,
    top: MID.top + MID.depth - 1,
    depth: SEAM_GAP + 1,
  };
  const spillDy = BASE.top - MID.top;
  const [logoX, logoY] = [CX, CAP.top];

  return (
    <svg viewBox="0 0 1000 1000" role="img" aria-label="TangentCore isometric growth core" {...props}>
      <CoreDefs prefix={prefix} isDark={isDark} />

      <SlabBody slab={BASE} prefix={prefix} isDark={isDark} />
      <SlabTop slab={BASE} groove={10} prefix={prefix} isDark={isDark} />
      <PanelLine slab={BASE} side="left" v={0.3} isDark={isDark} />
      <PanelLine slab={BASE} side="right" v={0.3} isDark={isDark} />
      <FaceMark slab={BASE} side="right" u={0.5} v={0.62} w={4.5} h={4.5} fill={`url(#${prefix}-slot)`} blurId={`${prefix}-blur-sm`} />
      <FaceMark slab={BASE} side="right" u={0.58} v={0.62} w={4.5} h={4.5} fill={`url(#${prefix}-slot)`} blurId={`${prefix}-blur-sm`} />
      <FaceMark slab={BASE} side="right" u={0.66} v={0.62} w={4.5} h={4.5} fill={`url(#${prefix}-slot)`} blurId={`${prefix}-blur-sm`} />
      <FaceMark slab={BASE} side="left" u={0.32} v={0.62} w={4.5} h={4.5} fill={`url(#${prefix}-slot)`} blurId={`${prefix}-blur-sm`} />
      <FaceMark slab={BASE} side="left" u={0.4} v={0.62} w={4.5} h={4.5} fill={`url(#${prefix}-slot)`} blurId={`${prefix}-blur-sm`} />

      {/* Warm burnished gold light radiating from the core seam */}
      <g className="n3-seam-pulse">
        <path d={topPath(MID, 4, CX, spillDy)} fill={GOLD_ACCENT} opacity={isDark ? '0.32' : '0.26'} filter={`url(#${prefix}-blur-spill)`} />
        <path d={bodyPath(seam)} fill={GOLD_ACCENT} opacity="0.65" filter={`url(#${prefix}-blur-glow)`} />
      </g>
      <path d={bodyPath(seam)} fill={`url(#${prefix}-seam)`} />

      <SlabBody slab={MID} prefix={prefix} isDark={isDark} />
      <SlabTop slab={MID} groove={11} prefix={prefix} isDark={isDark} />
      <PanelLine slab={MID} side="left" v={0.78} isDark={isDark} />
      <PanelLine slab={MID} side="right" v={0.78} isDark={isDark} />
      <FaceMark slab={MID} side="left" u={0.62} v={0.42} w={34} h={7.5} fill={`url(#${prefix}-slot)`} blurId={`${prefix}-blur-sm`} />
      <FaceMark slab={MID} side="left" u={0.34} v={0.42} w={5} h={5} fill={`url(#${prefix}-slot)`} blurId={`${prefix}-blur-sm`} />
      <FaceMark slab={MID} side="left" u={0.42} v={0.42} w={5} h={5} fill={`url(#${prefix}-slot)`} blurId={`${prefix}-blur-sm`} />
      <FaceMark slab={MID} side="right" u={0.44} v={0.42} w={5} h={5} fill={`url(#${prefix}-slot)`} blurId={`${prefix}-blur-sm`} />
      <FaceMark slab={MID} side="right" u={0.52} v={0.42} w={5} h={5} fill={`url(#${prefix}-slot)`} blurId={`${prefix}-blur-sm`} />
      <FaceMark slab={MID} side="right" u={0.68} v={0.42} w={22} h={4.5} fill={`url(#${prefix}-slot)`} blurId={`${prefix}-blur-sm`} />
      <g className="n3-seam-pulse">
        <FaceMark slab={MID} side="left" u={0.2} v={0.42} w={7} h={2.6} fill={GOLD_ACCENT} glow blurId={`${prefix}-blur-sm`} />
      </g>

      <Fastener slab={MID} x={0} y={-MID.half + 28} prefix={prefix} isDark={isDark} />
      <Fastener slab={MID} x={-MID.half + 28} y={0} prefix={prefix} isDark={isDark} />
      <Fastener slab={MID} x={MID.half - 28} y={0} prefix={prefix} isDark={isDark} />
      <Fastener slab={MID} x={0} y={MID.half - 28} prefix={prefix} isDark={isDark} />

      <SlabBody slab={CAP} prefix={prefix} isDark={isDark} />
      <SlabTop slab={CAP} prefix={prefix} isDark={isDark} />
      <path d={topPath(CAP, 19)} fill={`url(#${prefix}-inlay)`} stroke={isDark ? 'rgba(229,169,86,0.3)' : '#DDD9D1'} strokeWidth="1.2" />
      <path d={topPath(CAP, 20.5)} fill="none" stroke={isDark ? '#454958' : '#FFFFFF'} strokeWidth="1" opacity="0.9" />

      <CoreLogo x={logoX} y={logoY} prefix={prefix} />
    </svg>
  );
};

const SyntraCoreShadow = ({ isDark, ...props }: SVGProps<SVGSVGElement> & { isDark: boolean }) => {
  const floor = { ...BASE, top: BASE.top + BASE.depth + 30 };
  return (
    <svg viewBox="0 0 1000 1000" aria-hidden {...props}>
      <defs>
        <filter id="tc-shadow-lg" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="26" />
        </filter>
        <filter id="tc-shadow-md" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <path d={topPath(floor, -14)} fill={isDark ? '#000000' : '#8A8377'} opacity={isDark ? '0.6' : '0.2'} filter="url(#tc-shadow-lg)" />
      <path d={topPath(floor, 6)} fill={isDark ? '#E5A956' : '#5D574D'} opacity={isDark ? '0.16' : '0.22'} filter="url(#tc-shadow-md)" />
    </svg>
  );
};

const NODES: [number, number][] = [
  [118, 132],
  [318, 82],
  [690, 96],
  [884, 188],
  [936, 470],
  [70, 512],
  [150, 858],
  [850, 846],
];

const SyntraDepthBackdrop = ({ isDark, ...props }: SVGProps<SVGSVGElement> & { isDark: boolean }) => (
  <svg viewBox="0 0 1000 1000" aria-hidden {...props}>
    <defs>
      <linearGradient id="tc-glass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={isDark ? '#252936' : '#FFFFFF'} stopOpacity={isDark ? '0.55' : '0.72'} />
        <stop offset="1" stopColor={isDark ? '#12141B' : '#FFFFFF'} stopOpacity="0.12" />
      </linearGradient>
    </defs>

    <g fill="url(#tc-glass)" stroke={isDark ? 'rgba(229,169,86,0.2)' : '#E3E0D9'} strokeWidth="1" opacity="0.4">
      <rect width="290" height="250" rx="22" transform="matrix(0.866 -0.5 0 1 232 300)" />
      <rect width="290" height="250" rx="22" transform="matrix(0.866 0.5 0 1 520 150)" />
    </g>

    <g fill={isDark ? '#14161D' : '#FFFFFF'} stroke={isDark ? 'rgba(229,169,86,0.45)' : '#CFCBC1'} strokeWidth="1">
      {NODES.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 4 : 3} opacity="0.85" />
      ))}
    </g>
  </svg>
);

// ───── TangentCore Content & Stage Definitions ─────
const EASE = [0.22, 1, 0.36, 1] as const;

const COPY = {
  eyebrow: 'AI SEARCH INTELLIGENCE & AGENCY OS',
  headline: ['Build, audit', 'and scale client', 'growth with'],
  accentWord: 'AI.',
  body: 'Track how ChatGPT, Gemini, Perplexity, Claude, DeepSeek, and Grok rank every client brand—repair schema gaps and convert visibility into retainers.',
  primaryCta: 'Run Audit',
  secondaryCta: 'Book Demo',
};

const METRICS = [
  { value: '6 LLMs', label: 'Engines Tracked', icon: 'users' },
  { value: '106+', label: 'Audit Signals', icon: 'shield' },
  { value: '99.9%', label: 'Agency Uptime', icon: 'star' },
] as const;

const MOTION = {
  floatDistance: 10,
  floatSeconds: 6.5,
  tiltDegrees: 3.5,
  ringParallax: 12,
  backdropParallax: 5,
  orbitSeconds: [70, 95],
  orbitOpenOpacity: 0.16,
};

const ARTBOARD = 1000;

const STAGES = [
  {
    title: 'Client Signals',
    items: ['Crawl', 'Schema', 'llms.txt'],
    apps: ['Slack', 'GitHub', 'Salesforce'],
    icon: 'sources',
    side: 'right',
  },
  {
    title: 'Brand Memory',
    items: ['Entities', 'Rivals', 'Prompts'],
    apps: ['Google Slides', 'Notion', 'Google Drive'],
    icon: 'context',
    side: 'left',
  },
  {
    title: 'TangentCore AI',
    items: ['Audit', 'Reasoning', 'Citations'],
    apps: ['OpenAI', 'Gemini', 'Claude'],
    side: 'right',
    main: true,
  },
  {
    title: 'Auto-Fix Engine',
    items: ['JSON-LD', 'Content', 'PR Pitch'],
    apps: ['Zapier', 'Slack', 'Airtable'],
    icon: 'automation',
    side: 'left',
  },
  {
    title: 'Agency Growth',
    items: ['SOV Lift', 'PDF Deck', 'Retainers'],
    apps: ['Notion', 'Google Sheets', 'Google Analytics'],
    icon: 'outcomes',
    side: 'right',
  },
] as const;

type Stage = (typeof STAGES)[number];
const isMain = (stage: Stage) => 'main' in stage && stage.main;

const EXPLODE = {
  spring: { stiffness: 105, damping: 25, mass: 1 },
  gap: 94,
  aiLift: 12,
  topPlateY: 230,
  stagger: 0.05,
  scales: [0.63, 0.62, 0.7, 1.07, 1.06],
};

const STAGE_CARDS = {
  left: { edge: -2, width: 31 },
  right: { edge: 0, width: 29 },
  restInset: 10,
  outward: 2,
  beadSeconds: 1.6,
};

// ───── Exploded Stack Geometry ─────
const PLATE_SLABS: SlabType[] = [
  { ...BASE, top: BASE.top + 17, depth: 17 },
  { ...BASE, top: BASE.top, depth: 17 },
  MID,
  { ...CAP, top: CAP.top + 7, depth: 7 },
  { ...CAP, top: CAP.top, depth: 7 },
];

const AI_PLATE = 2;
const TARGET_TOPS = PLATE_SLABS.map(
  (_, i) => EXPLODE.topPlateY + (PLATE_SLABS.length - 1 - i) * EXPLODE.gap - (i === AI_PLATE ? EXPLODE.aiLift : 0)
);
const TRAVEL = PLATE_SLABS.map((slab, i) => TARGET_TOPS[i] - slab.top);

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const plateProgress = (i: number, p: number) => {
  const delay = Math.abs(i - AI_PLATE) * EXPLODE.stagger;
  return clamp01((p - delay) / (1 - delay));
};
const plateY = (i: number, p: number) => TRAVEL[i] * plateProgress(i, p);
const plateScale = (i: number, p: number) => 1 + (EXPLODE.scales[i] - 1) * plateProgress(i, p);
const tipOffset = (i: number) => {
  const { half, radius } = PLATE_SLABS[i];
  return 0.866 * (2 * half - 0.586 * radius) * EXPLODE.scales[i];
};
const tipX = (i: number, side: 'left' | 'right') => CX + (side === 'right' ? 1 : -1) * tipOffset(i);
const cornerY = (i: number) => TARGET_TOPS[i] + PLATE_SLABS[i].depth / 2;

const SKIRT = [0, 4, 0, 10, 10];

const Plate = ({
  index,
  progress,
  isDark,
  children,
}: {
  index: number;
  progress: MotionValue<number>;
  isDark: boolean;
  children: ReactNode;
}) => {
  const y = useTransform(progress, (v) => plateY(index, v));
  const scale = useTransform(progress, (v) => plateScale(index, v));
  const apart = useTransform(progress, (v) => plateProgress(index, v));
  const shadow = useTransform(apart, (v) => v * (isDark ? 0.35 : 0.16));

  const slab = PLATE_SLABS[index];
  const skirt = SKIRT[index];

  return (
    <m.g style={{ y, scale }}>
      {index > 0 && (
        <m.path
          d={topPath(slab, -6, CX, slab.depth + 34)}
          fill={isDark ? '#000000' : '#6E6556'}
          filter="url(#tc-exp-blur-spill)"
          style={{ opacity: shadow }}
        />
      )}
      {skirt > 0 && (
        <m.g style={{ opacity: apart }}>
          <SlabBody slab={{ ...slab, top: slab.top + slab.depth - 1, depth: skirt + 1 }} prefix="tc-exp" isDark={isDark} />
        </m.g>
      )}
      {children}
    </m.g>
  );
};

const PlateNumber = ({
  slab,
  n,
  main = false,
  isDark,
}: {
  slab: SlabType;
  n: number;
  main?: boolean;
  isDark: boolean;
}) => {
  const k = slab.half * 0.56;
  const [x, y] = project(k, k, CX, slab.top);
  const plane = `matrix(${FACE_MATRIX.top} 0 0) rotate(-45)`;
  const label = String(n).padStart(2, '0');
  const text = {
    textAnchor: 'middle' as const,
    dominantBaseline: 'central' as const,
    fontSize: 25,
    fontWeight: 600,
    letterSpacing: 2.5,
  };

  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`} aria-hidden>
      <text {...text} transform={`translate(0 0.9) ${plane}`} fill={isDark ? '#090A0D' : '#FFFFFF'} opacity="0.85">
        {label}
      </text>
      <text {...text} transform={plane} fill={main ? '#E5A956' : isDark ? '#9E988E' : '#C4BEB3'}>
        {label}
      </text>
    </g>
  );
};

const AiEmphasis = ({ progress }: { progress: MotionValue<number> }) => {
  const on = useTransform(progress, (v) => clamp01((v - 0.5) / 0.4));
  const rim = useTransform(on, (v) => v * 0.92);
  const halo = useTransform(on, (v) => v * 0.58);
  const spill = useTransform(halo, (v) => v * 0.36);

  return (
    <g transform={`translate(${CX} ${MID.top}) matrix(${FACE_MATRIX.top} 0 0)`}>
      <m.circle r="86" fill={GOLD_ACCENT} filter="url(#tc-exp-blur-spill)" style={{ opacity: spill }} />
      <m.circle r="56" fill="none" stroke={GOLD_ACCENT} strokeWidth="1.4" style={{ opacity: rim }} />
      <m.circle r="38" fill="none" stroke={GOLD_ACCENT} strokeWidth="1" strokeDasharray="3 6" style={{ opacity: halo }} />
      <m.circle r="9" fill={GOLD_ACCENT} style={{ opacity: rim }} />
    </g>
  );
};

const SyntraExplodedCore = ({
  progress,
  isDark,
  ...props
}: SVGProps<SVGSVGElement> & { progress: MotionValue<number>; isDark: boolean }) => {
  const prefix = 'tc-exp';
  const strongGlow = useTransform(progress, (v) => clamp01((v - 0.4) / 0.5) * 0.68);
  const seam = { half: MID.half - 2, radius: MID.radius - 2, top: MID.top + MID.depth - 1, depth: SEAM_GAP + 1 };

  const inlay = (slab: (typeof PLATE_SLABS)[number]) => (
    <>
      <path d={topPath(slab, 19)} fill={`url(#${prefix}-inlay)`} stroke={isDark ? 'rgba(229,169,86,0.3)' : '#DDD9D1'} strokeWidth="1.2" />
      <path d={topPath(slab, 20.5)} fill="none" stroke={isDark ? '#454958' : '#FFFFFF'} strokeWidth="1" opacity="0.9" />
    </>
  );

  return (
    <svg viewBox="0 0 1000 1000" aria-hidden {...props}>
      <CoreDefs prefix={prefix} isDark={isDark} />

      <Plate index={0} progress={progress} isDark={isDark}>
        <SlabBody slab={PLATE_SLABS[0]} prefix={prefix} isDark={isDark} />
        <SlabTop slab={PLATE_SLABS[0]} groove={10} prefix={prefix} isDark={isDark} />
        <PlateNumber slab={PLATE_SLABS[0]} n={1} isDark={isDark} />
        <FaceMark slab={BASE} side="right" u={0.5} v={0.62} w={4.5} h={4.5} fill={`url(#${prefix}-slot)`} blurId={`${prefix}-blur-sm`} />
        <FaceMark slab={BASE} side="right" u={0.58} v={0.62} w={4.5} h={4.5} fill={`url(#${prefix}-slot)`} blurId={`${prefix}-blur-sm`} />
        <FaceMark slab={BASE} side="right" u={0.66} v={0.62} w={4.5} h={4.5} fill={`url(#${prefix}-slot)`} blurId={`${prefix}-blur-sm`} />
        <FaceMark slab={BASE} side="left" u={0.32} v={0.62} w={4.5} h={4.5} fill={`url(#${prefix}-slot)`} blurId={`${prefix}-blur-sm`} />
        <FaceMark slab={BASE} side="left" u={0.4} v={0.62} w={4.5} h={4.5} fill={`url(#${prefix}-slot)`} blurId={`${prefix}-blur-sm`} />
      </Plate>

      <Plate index={1} progress={progress} isDark={isDark}>
        <SlabBody slab={PLATE_SLABS[1]} prefix={prefix} isDark={isDark} />
        <SlabTop slab={PLATE_SLABS[1]} groove={10} prefix={prefix} isDark={isDark} />
        <PlateNumber slab={PLATE_SLABS[1]} n={2} isDark={isDark} />
        <PanelLine slab={BASE} side="left" v={0.3} isDark={isDark} />
        <PanelLine slab={BASE} side="right" v={0.3} isDark={isDark} />
      </Plate>

      <Plate index={AI_PLATE} progress={progress} isDark={isDark}>
        <g className="n3-seam-pulse">
          <path d={topPath(MID, 4, CX, BASE.top - MID.top)} fill={GOLD_ACCENT} opacity="0.28" filter={`url(#${prefix}-blur-spill)`} />
          <path d={bodyPath(seam)} fill={GOLD_ACCENT} opacity="0.62" filter={`url(#${prefix}-blur-glow)`} />
        </g>
        <m.path d={bodyPath(seam)} fill={GOLD_ACCENT} filter={`url(#${prefix}-blur-glow)`} style={{ opacity: strongGlow }} />
        <path d={bodyPath(seam)} fill={`url(#${prefix}-seam)`} />
        <SlabBody slab={MID} prefix={prefix} isDark={isDark} />
        <SlabTop slab={MID} groove={11} prefix={prefix} isDark={isDark} />
        <PlateNumber slab={MID} n={3} main isDark={isDark} />
        <PanelLine slab={MID} side="left" v={0.78} isDark={isDark} />
        <PanelLine slab={MID} side="right" v={0.78} isDark={isDark} />
        <FaceMark slab={MID} side="left" u={0.62} v={0.42} w={34} h={7.5} fill={`url(#${prefix}-slot)`} blurId={`${prefix}-blur-sm`} />
        <FaceMark slab={MID} side="left" u={0.34} v={0.42} w={5} h={5} fill={`url(#${prefix}-slot)`} blurId={`${prefix}-blur-sm`} />
        <FaceMark slab={MID} side="left" u={0.42} v={0.42} w={5} h={5} fill={`url(#${prefix}-slot)`} blurId={`${prefix}-blur-sm`} />
        <FaceMark slab={MID} side="right" u={0.44} v={0.42} w={5} h={5} fill={`url(#${prefix}-slot)`} blurId={`${prefix}-blur-sm`} />
        <FaceMark slab={MID} side="right" u={0.52} v={0.42} w={5} h={5} fill={`url(#${prefix}-slot)`} blurId={`${prefix}-blur-sm`} />
        <FaceMark slab={MID} side="right" u={0.68} v={0.42} w={22} h={4.5} fill={`url(#${prefix}-slot)`} blurId={`${prefix}-blur-sm`} />
        <g className="n3-seam-pulse">
          <FaceMark slab={MID} side="left" u={0.2} v={0.42} w={7} h={2.6} fill={GOLD_ACCENT} glow blurId={`${prefix}-blur-sm`} />
        </g>
        <Fastener slab={MID} x={0} y={-MID.half + 28} prefix={prefix} isDark={isDark} />
        <Fastener slab={MID} x={-MID.half + 28} y={0} prefix={prefix} isDark={isDark} />
        <Fastener slab={MID} x={MID.half - 28} y={0} prefix={prefix} isDark={isDark} />
        <Fastener slab={MID} x={0} y={MID.half - 28} prefix={prefix} isDark={isDark} />
        <AiEmphasis progress={progress} />
      </Plate>

      <Plate index={3} progress={progress} isDark={isDark}>
        <SlabBody slab={PLATE_SLABS[3]} prefix={prefix} isDark={isDark} />
        <SlabTop slab={PLATE_SLABS[3]} prefix={prefix} isDark={isDark} />
        {inlay(PLATE_SLABS[3])}
        <PlateNumber slab={PLATE_SLABS[3]} n={4} isDark={isDark} />
      </Plate>

      <Plate index={4} progress={progress} isDark={isDark}>
        <SlabBody slab={PLATE_SLABS[4]} prefix={prefix} isDark={isDark} />
        <SlabTop slab={PLATE_SLABS[4]} prefix={prefix} isDark={isDark} />
        {inlay(CAP)}
        <CoreLogo x={CX} y={CAP.top} prefix={prefix} />
      </Plate>
    </svg>
  );
};

// ───── Orbit Rings & Burnished Gold Crystal Particles ─────
const SyntraOrbitalSystem = ({ isDark, ...props }: SVGProps<SVGSVGElement> & { isDark: boolean }) => (
  <svg viewBox="0 0 1000 1000" aria-hidden {...props}>
    <g fill="none" stroke={isDark ? 'rgba(229,169,86,0.28)' : '#D9D2C5'} strokeWidth="1">
      <ellipse cx={CX} cy={CY} rx={RING_RX[0]} ry={RING_RX[0] * RING_FLATTEN} opacity="0.85" />
      <ellipse cx={CX} cy={CY} rx={RING_RX[1]} ry={RING_RX[1] * RING_FLATTEN} opacity="0.65" />
    </g>
  </svg>
);

type NodeType = { ring: 0 | 1; angle: number; size: number };
const NODES2: NodeType[] = [
  { ring: 0, angle: 20, size: 7 },
  { ring: 0, angle: 110, size: 5.5 },
  { ring: 0, angle: 200, size: 8 },
  { ring: 0, angle: 290, size: 6 },
  { ring: 1, angle: 60, size: 6 },
  { ring: 1, angle: 132, size: 8 },
  { ring: 1, angle: 204, size: 5.5 },
  { ring: 1, angle: 276, size: 7 },
  { ring: 1, angle: 348, size: 6.5 },
];

const Crystal = ({ size, prefix }: { size: number; prefix: string }) => (
  <g filter={`url(#${prefix}-crystal-shadow)`}>
    <circle r={size * 1.55} fill={`url(#${prefix}-crystal-halo)`} />
    <circle r={size} fill={`url(#${prefix}-crystal-body)`} />
    <circle r={size} fill={`url(#${prefix}-crystal-refract)`} />
    <circle r={size - 0.5} fill="none" stroke={`url(#${prefix}-crystal-rim)`} strokeWidth="1" />
    <ellipse
      cx={-size * 0.32}
      cy={-size * 0.4}
      rx={size * 0.36}
      ry={size * 0.2}
      transform={`rotate(-30 ${-size * 0.32} ${-size * 0.4})`}
      fill="#FFFFFF"
      opacity="0.95"
    />
    <circle cx={size * 0.34} cy={-size * 0.5} r={Math.max(0.7, size * 0.07)} fill="#FFFFFF" opacity="0.85" />
  </g>
);

const SyntraParticles = ({
  half,
  animate: shouldAnimate,
  paused = false,
  ...props
}: SVGProps<SVGSVGElement> & { half: 'back' | 'front'; animate: boolean; paused?: boolean }) => {
  const ref = useRef<SVGSVGElement>(null);
  const prefix = `tc-part-${half}`;
  const clipId = `${prefix}-clip`;

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    if (paused) svg.pauseAnimations();
    else svg.unpauseAnimations();
  }, [paused]);

  return (
    <svg ref={ref} viewBox="0 0 1000 1000" aria-hidden {...props}>
      <defs>
        <clipPath id={clipId}>
          {half === 'back' ? (
            <rect x="-200" y="-200" width="1400" height={CY + 200} />
          ) : (
            <rect x="-200" y={CY} width="1400" height="700" />
          )}
        </clipPath>
        <linearGradient id={`${prefix}-crystal-body`} x1="0.15" y1="0.1" x2="0.85" y2="0.95">
          <stop offset="0" stopColor="#FFF0CB" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#E5A956" stopOpacity="0.92" />
          <stop offset="1" stopColor="#B9732F" stopOpacity="0.98" />
        </linearGradient>
        <radialGradient id={`${prefix}-crystal-refract`} cx="0.6" cy="0.78" r="0.45">
          <stop offset="0" stopColor="#FFF8E6" stopOpacity="0.85" />
          <stop offset="1" stopColor="#FFF8E6" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${prefix}-crystal-rim`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="1" stopColor="#8F541A" stopOpacity="0.6" />
        </linearGradient>
        <radialGradient id={`${prefix}-crystal-halo`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.5" stopColor="#E5A956" stopOpacity="0.18" />
          <stop offset="1" stopColor="#E5A956" stopOpacity="0" />
        </radialGradient>
        <filter id={`${prefix}-crystal-shadow`} x="-80%" y="-80%" width="260%" height="260%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" floodColor="#7A4818" floodOpacity="0.3" />
        </filter>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        {NODES2.map((node, i) => {
          const rx = RING_RX[node.ring];
          const [x, y] = ringPoint(rx, node.angle);
          const dur = MOTION.orbitSeconds[node.ring];
          const reverse = node.ring === 1;
          const start = node.angle / 360;
          const begin = -dur * (reverse ? 1 - start : start);

          return (
            <g key={i} transform={shouldAnimate ? undefined : `translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
              <Crystal size={node.size} prefix={prefix} />
              {shouldAnimate && (
                <animateMotion
                  dur={`${dur}s`}
                  begin={`${begin}s`}
                  repeatCount="indefinite"
                  path={ringPath(rx)}
                  {...(reverse && { keyPoints: '1;0', keyTimes: '0;1', calcMode: 'linear' })}
                />
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
};

// ───── Construction Lines Backdrop ─────
const DOTS = Array.from({ length: 26 }, (_, i) => {
  const a = (i * 137.5 * Math.PI) / 180;
  const r = 160 + ((i * 53) % 340);
  return [
    round(CX + r * Math.cos(a) * 1.02),
    round(CY + r * Math.sin(a) * RING_FLATTEN * 1.6),
    0.8 + (i % 3) * 0.5,
  ] as const;
});

const SyntraTechnicalBackdrop = ({ isDark, ...props }: SVGProps<SVGSVGElement> & { isDark: boolean }) => {
  const strokeCol = isDark ? 'rgba(229,169,86,0.3)' : '#C9C5BC';
  return (
    <svg viewBox="0 0 1000 1000" aria-hidden {...props}>
      <defs>
        <linearGradient id="tc-axis-v" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={strokeCol} stopOpacity="0" />
          <stop offset="0.5" stopColor={strokeCol} stopOpacity="0.45" />
          <stop offset="1" stopColor={strokeCol} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="tc-axis-h" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={strokeCol} stopOpacity="0" />
          <stop offset="0.5" stopColor={strokeCol} stopOpacity="0.7" />
          <stop offset="1" stopColor={strokeCol} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={CX - 0.5} y="110" width="1" height="780" fill="url(#tc-axis-v)" />
      <rect x="70" y={CY - 0.5} width="860" height="1" fill="url(#tc-axis-h)" />
      <g fill={strokeCol}>
        {DOTS.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} opacity={0.35 + (i % 4) * 0.12} />
        ))}
      </g>
      <g stroke={strokeCol} strokeWidth="1" opacity="0.5">
        {([[212, 292], [790, 690], [860, 430], [150, 560]] as const).map(([x, y]) => (
          <path key={`${x}-${y}`} d={`M${x - 5} ${y}h10M${x} ${y - 5}v10`} />
        ))}
      </g>
    </svg>
  );
};

// ───── App Integration Brand Logos ─────
const SyntraAirtableLogo = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 256 215" aria-hidden {...props}>
    <path fill="#ffbf00" d="M114.259 2.701L18.86 42.176c-5.305 2.195-5.25 9.73.089 11.847l95.797 37.989a35.54 35.54 0 0 0 26.208 0l95.799-37.99c5.337-2.115 5.393-9.65.086-11.846L141.442 2.7a35.55 35.55 0 0 0-27.183 0" />
    <path fill="#26b5f8" d="M136.35 112.757v94.902c0 4.514 4.55 7.605 8.746 5.942l106.748-41.435a6.39 6.39 0 0 0 4.035-5.941V71.322c0-4.514-4.551-7.604-8.747-5.941l-106.748 41.434a6.39 6.39 0 0 0-4.035 5.942" />
    <path fill="#ed3049" d="m111.423 117.654l-31.68 15.296l-3.217 1.555L9.65 166.548C5.411 168.593 0 165.504 0 160.795V71.72c0-1.704.874-3.175 2.046-4.283a7.3 7.3 0 0 1 1.618-1.213c1.598-.959 3.878-1.215 5.816-.448l101.41 40.18c5.155 2.045 5.56 9.268.533 11.697" />
    <path fillOpacity=".25" d="m111.423 117.654l-31.68 15.296L2.045 67.438a7.3 7.3 0 0 1 1.618-1.213c1.598-.959 3.878-1.215 5.816-.448l101.41 40.18c5.155 2.045 5.56 9.268.533 11.697" />
  </svg>
);

const SyntraClaudeLogo = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 256 257" aria-hidden {...props}>
    <path fill="#d97757" d="m50.228 170.321l50.357-28.257l.843-2.463l-.843-1.361h-2.462l-8.426-.518l-28.775-.778l-24.952-1.037l-24.175-1.296l-6.092-1.297L0 125.796l.583-3.759l5.12-3.434l7.324.648l16.202 1.101l24.304 1.685l17.629 1.037l26.118 2.722h4.148l.583-1.685l-1.426-1.037l-1.101-1.037l-25.147-17.045l-27.22-18.017l-14.258-10.37l-7.713-5.25l-3.888-4.925l-1.685-10.758l7-7.713l9.397.649l2.398.648l9.527 7.323l20.35 15.75L94.817 91.9l3.889 3.24l1.555-1.102l.195-.777l-1.75-2.917l-14.453-26.118l-15.425-26.572l-6.87-11.018l-1.814-6.61c-.648-2.723-1.102-4.991-1.102-7.778l7.972-10.823L71.42 0l10.63 1.426l4.472 3.888l6.61 15.101l10.694 23.786l16.591 32.34l4.861 9.592l2.592 8.879l.973 2.722h1.685v-1.556l1.36-18.211l2.528-22.36l2.463-28.776l.843-8.1l4.018-9.722l7.971-5.25l6.222 2.981l5.12 7.324l-.713 4.73l-3.046 19.768l-5.962 30.98l-3.889 20.739h2.268l2.593-2.593l10.499-13.934l17.628-22.036l7.778-8.749l9.073-9.657l5.833-4.601h11.018l8.1 12.055l-3.628 12.443l-11.342 14.388l-9.398 12.184l-13.48 18.147l-8.426 14.518l.778 1.166l2.01-.194l30.46-6.481l16.462-2.982l19.637-3.37l8.88 4.148l.971 4.213l-3.5 8.62l-20.998 5.184l-24.628 4.926l-36.682 8.685l-.454.324l.519.648l16.526 1.555l7.065.389h17.304l32.21 2.398l8.426 5.574l5.055 6.805l-.843 5.184l-12.962 6.611l-17.498-4.148l-40.83-9.721l-14-3.5h-1.944v1.167l11.666 11.406l21.387 19.314l26.767 24.887l1.36 6.157l-3.434 4.86l-3.63-.518l-23.526-17.693l-9.073-7.972l-20.545-17.304h-1.36v1.814l4.73 6.935l25.017 37.59l1.296 11.536l-1.814 3.76l-6.481 2.268l-7.13-1.297l-14.647-20.544l-15.1-23.138l-12.185-20.739l-1.49.843l-7.194 77.448l-3.37 3.953l-7.778 2.981l-6.48-4.925l-3.436-7.972l3.435-15.749l4.148-20.544l3.37-16.333l3.046-20.285l1.815-6.74l-.13-.454l-1.49.194l-15.295 20.999l-23.267 31.433l-18.406 19.702l-4.407 1.75l-7.648-3.954l.713-7.064l4.277-6.286l25.47-32.405l15.36-20.092l9.917-11.6l-.065-1.686h-.583L44.07 198.125l-12.055 1.555l-5.185-4.86l.648-7.972l2.463-2.593l20.35-13.999z" />
  </svg>
);

const SyntraGeminiLogo = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 16 16" aria-hidden {...props}>
    <path fill="#448aff" d="M15 8.014A7.457 7.457 0 0 0 8.014 15h-.028A7.456 7.456 0 0 0 1 8.014v-.028A7.456 7.456 0 0 0 7.986 1h.028A7.457 7.457 0 0 0 15 7.986z" />
  </svg>
);

const SyntraGithubLogo = ({ isDark, ...props }: SVGProps<SVGSVGElement> & { isDark?: boolean }) => (
  <svg viewBox="0 0 256 250" aria-hidden {...props}>
    <path fill={isDark ? '#F5F2EB' : '#161614'} d="M128.001 0C57.317 0 0 57.307 0 128.001c0 56.554 36.676 104.535 87.535 121.46c6.397 1.185 8.746-2.777 8.746-6.158c0-3.052-.12-13.135-.174-23.83c-35.61 7.742-43.124-15.103-43.124-15.103c-5.823-14.795-14.213-18.73-14.213-18.73c-11.613-7.944.876-7.78.876-7.78c12.853.902 19.621 13.19 19.621 13.19c11.417 19.568 29.945 13.911 37.249 10.64c1.149-8.272 4.466-13.92 8.127-17.116c-28.431-3.236-58.318-14.212-58.318-63.258c0-13.975 5-25.394 13.188-34.358c-1.329-3.224-5.71-16.242 1.24-33.874c0 0 10.749-3.44 35.21 13.121c10.21-2.836 21.16-4.258 32.038-4.307c10.878.049 21.837 1.47 32.066 4.307c24.431-16.56 35.165-13.12 35.165-13.12c6.967 17.63 2.584 30.65 1.255 33.873c8.207 8.964 13.173 20.383 13.173 34.358c0 49.163-29.944 59.988-58.447 63.157c4.591 3.972 8.682 11.762 8.682 23.704c0 17.126-.148 30.91-.148 35.126c0 3.407 2.304 7.398 8.792 6.14C219.37 232.5 256 184.537 256 128.002C256 57.307 198.691 0 128.001 0" />
  </svg>
);

const SyntraGoogleAnalyticsLogo = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 256 284" aria-hidden {...props}>
    <path fill="#f9ab00" d="M256.003 247.933a35.224 35.224 0 0 1-39.376 35.161c-18.044-2.67-31.266-18.371-30.826-36.606V36.845C185.365 18.591 198.62 2.881 216.687.24a35.22 35.22 0 0 1 39.316 35.16z" />
    <path fill="#e37400" d="M35.101 213.193c19.386 0 35.101 15.716 35.101 35.101c0 19.386-15.715 35.101-35.101 35.101S0 267.68 0 248.295s15.715-35.102 35.101-35.102m92.358-106.387c-19.477 1.068-34.59 17.406-34.137 36.908v94.285c0 25.588 11.259 41.122 27.755 44.433a35.16 35.16 0 0 0 42.146-34.56V142.089a35.22 35.22 0 0 0-35.764-35.282" />
  </svg>
);

const SyntraGoogleDriveLogo = (props: SVGProps<SVGSVGElement>) => {
  const uid = useId().replace(/[^\w-]/g, '');
  return (
    <svg viewBox="0 0 256 238" aria-hidden {...props}>
      <defs>
        <linearGradient id={`${uid}a`} x1="86.9%" x2="7.6%" y1="94.3%" y2="46%">
          <stop offset="9%" stopColor="#ffe921" />
          <stop offset="100%" stopColor="#fec700" />
        </linearGradient>
        <linearGradient id={`${uid}b`} x1="99.5%" x2="23.4%" y1="93.9%" y2="54%">
          <stop offset="15%" stopColor="#a9a8ff" />
          <stop offset="33%" stopColor="#6d97ff" />
          <stop offset="48%" stopColor="#3186ff" />
        </linearGradient>
        <linearGradient id={`${uid}c`} x1="87.1%" x2="-.6%" y1="51.5%" y2="93.1%">
          <stop offset="55%" stopColor="#0ebc5f" />
          <stop offset="85%" stopColor="#78c9ff" />
        </linearGradient>
        <path id={`${uid}p`} d="M77.303 29.27c22.531-39.026 78.863-39.027 101.394 0l69.373 120.158c22.531 39.027-5.633 87.81-50.698 87.81H58.628c-45.065 0-73.23-48.783-50.698-87.81z" />
      </defs>
      <mask id={`${uid}m`} fill="#fff">
        <use href={`#${uid}p`} />
      </mask>
      <g mask={`url(#${uid}m)`}>
        <path fill={`url(#${uid}a)`} d="M341.719 295.937H200.166l-29.293-50.735l70.777-122.589z" transform="translate(-42.87 -58.67)" />
        <path fill={`url(#${uid}b)`} d="m0 295.916l100.069-173.325v.003l-29.282 50.723h58.57l70.783 122.596l-200.138.001z" transform="translate(-42.87 -58.67)" />
        <path fill={`url(#${uid}c)`} d="m170.881 0l70.781 122.6l-29.286 50.726H70.812z" transform="translate(-42.87 -58.67)" />
      </g>
    </svg>
  );
};

const SyntraGoogleSheetsLogo = (props: SVGProps<SVGSVGElement>) => {
  const uid = useId().replace(/[^\w-]/g, '');
  return (
    <svg viewBox="0 0 74 100" aria-hidden {...props}>
      <defs>
        <path id={`${uid}p`} fill="#fff" d="M45.398 1.43H7.867c-3.643 0-6.623 2.98-6.623 6.624v83.893c0 3.642 2.98 6.623 6.623 6.623h57.4c3.643 0 6.624-2.98 6.624-6.623V27.923z" />
      </defs>
      <mask id={`${uid}m`} width="71" height="98" x="1" y="1" maskUnits="userSpaceOnUse" style={{ maskType: 'alpha' }}>
        <use href={`#${uid}p`} />
      </mask>
      <g fill="none">
        <g mask={`url(#${uid}m)`}>
          <path fill="#0f9d58" d="M45.398 1.43H7.867c-3.643 0-6.623 2.98-6.623 6.624v83.893c0 3.642 2.98 6.623 6.623 6.623h57.4c3.643 0 6.624-2.98 6.624-6.623V27.923L56.436 16.884z" />
          <path fill="#f1f1f1" d="M18.905 48.896v32.012H54.23V48.896zM34.36 76.493H23.321v-5.52h11.038zm0-8.831H23.321v-5.52h11.038zm0-8.831H23.321v-5.52h11.038zm15.454 17.662H38.775v-5.52h11.038zm0-8.831H38.775v-5.52h11.038zm0-8.831H38.775v-5.52h11.038z" />
          <path fill="#87ceac" d="M45.398 1.43V21.3a6.62 6.62 0 0 0 6.623 6.623h19.87z" />
        </g>
      </g>
    </svg>
  );
};

const SyntraGoogleSlidesLogo = (props: SVGProps<SVGSVGElement>) => {
  const uid = useId().replace(/[^\w-]/g, '');
  return (
    <svg viewBox="0 0 73 100" aria-hidden {...props}>
      <defs>
        <path id={`${uid}p`} fill="#fff" d="M44.823 0h-38.1C3.026 0 0 3.026 0 6.723v85.165c0 3.697 3.026 6.723 6.723 6.723h58.27c3.699 0 6.724-3.026 6.724-6.723V26.894z" />
      </defs>
      <mask id={`${uid}m`} width="72" height="99" x="0" y="0" maskUnits="userSpaceOnUse" style={{ maskType: 'alpha' }}>
        <use href={`#${uid}p`} />
      </mask>
      <g fill="none" mask={`url(#${uid}m)`}>
        <path fill="#f4b400" d="M44.823 0h-38.1C3.026 0 0 3.026 0 6.723v85.165c0 3.697 3.026 6.723 6.723 6.723h58.27c3.699 0 6.724-3.026 6.724-6.723V26.894L56.03 15.688z" />
        <path fill="#f1f1f1" d="M50.426 44.823H21.291a3.37 3.37 0 0 0-3.362 3.362V77.32a3.37 3.37 0 0 0 3.362 3.362h29.135a3.37 3.37 0 0 0 3.362-3.362V48.185a3.37 3.37 0 0 0-3.362-3.362m-1.12 25.774H22.412V54.909h26.894z" />
        <path fill="#fada80" d="M44.823 0v20.17a6.72 6.72 0 0 0 6.724 6.724h20.17z" />
      </g>
    </svg>
  );
};

const SyntraNotionLogo = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 256 268" aria-hidden {...props}>
    <path fill="#fff" d="M16.092 11.538L164.09.608c18.179-1.56 22.85-.508 34.28 7.801l47.243 33.282C253.406 47.414 256 48.975 256 55.207v182.527c0 11.439-4.155 18.205-18.696 19.24L65.44 267.378c-10.913.517-16.11-1.043-21.825-8.327L8.826 213.814C2.586 205.487 0 199.254 0 191.97V29.726c0-9.352 4.155-17.153 16.092-18.188" />
    <path fill="#181818" d="M164.09.608L16.092 11.538C4.155 12.573 0 20.374 0 29.726v162.245c0 7.284 2.585 13.516 8.826 21.843l34.789 45.237c5.715 7.284 10.912 8.844 21.825 8.327l171.864-10.404c14.532-1.035 18.696-7.801 18.696-19.24V55.207c0-5.911-2.336-7.614-9.21-12.66l-1.185-.856L198.37 8.409C186.94.1 182.27-.952 164.09.608M69.327 52.22c-14.033.945-17.216 1.159-25.186-5.323L23.876 30.778c-2.06-2.086-1.026-4.69 4.163-5.207l142.274-10.395c11.947-1.043 18.17 3.12 22.842 6.758l24.401 17.68c1.043.525 3.638 3.637.517 3.637L71.146 52.095zm-16.36 183.954V81.222c0-6.767 2.077-9.887 8.3-10.413L230.02 60.93c5.724-.517 8.31 3.12 8.31 9.879v153.917c0 6.767-1.044 12.49-10.387 13.008l-161.487 9.361c-9.343.517-13.489-2.594-13.489-10.921" />
  </svg>
);

const SyntraOpenaiLogo = ({ isDark, ...props }: SVGProps<SVGSVGElement> & { isDark?: boolean }) => (
  <svg viewBox="0 0 256 260" aria-hidden {...props}>
    <path fill={isDark ? '#F5F2EB' : '#17181C'} d="M239.184 106.203a64.72 64.72 0 0 0-5.576-53.103C219.452 28.459 191 15.784 163.213 21.74A65.586 65.586 0 0 0 52.096 45.22a64.72 64.72 0 0 0-43.23 31.36c-14.31 24.602-11.061 55.634 8.033 76.74a64.67 64.67 0 0 0 5.525 53.102c14.174 24.65 42.644 37.324 70.446 31.36a64.72 64.72 0 0 0 48.754 21.744c28.481.025 53.714-18.361 62.414-45.481a64.77 64.77 0 0 0 43.229-31.36c14.137-24.558 10.875-55.423-8.083-76.483m-97.56 136.338a48.4 48.4 0 0 1-31.105-11.255l1.535-.87l51.67-29.825a8.6 8.6 0 0 0 4.247-7.367v-72.85l21.845 12.636c.218.111.37.32.409.563v60.367c-.056 26.818-21.783 48.545-48.601 48.601M37.158 197.93a48.35 48.35 0 0 1-5.781-32.589l1.534.921l51.722 29.826a8.34 8.34 0 0 0 8.441 0l63.181-36.425v25.221a.87.87 0 0 1-.358.665l-52.335 30.184c-23.257 13.398-52.97 5.431-66.404-17.803M23.549 85.38a48.5 48.5 0 0 1 25.58-21.333v61.39a8.29 8.29 0 0 0 4.195 7.316l62.874 36.272l-21.845 12.636a.82.82 0 0 1-.767 0L41.353 151.53c-23.211-13.454-31.171-43.144-17.804-66.405z" />
  </svg>
);

const SyntraSalesforceLogo = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 256 180" aria-hidden {...props}>
    <path fill="#00a1e0" d="M106.553 19.651c8.248-8.594 19.731-13.924 32.43-13.924c16.883 0 31.612 9.414 39.455 23.389a54.5 54.5 0 0 1 22.3-4.74c30.449 0 55.134 24.9 55.134 55.615c0 30.719-24.685 55.62-55.134 55.62a54.7 54.7 0 0 1-10.86-1.083c-6.908 12.321-20.07 20.645-35.178 20.645a40.1 40.1 0 0 1-17.632-4.058c-7.002 16.47-23.316 28.019-42.33 28.019c-19.8 0-36.674-12.529-43.152-30.1c-2.83.602-5.763.915-8.772.915c-23.574 0-42.686-19.308-42.686-43.13a43.2 43.2 0 0 1 21.345-37.36a49.4 49.4 0 0 1-4.088-19.727C17.385 22.336 39.626.128 67.06.128c16.106 0 30.42 7.658 39.494 19.523" />
  </svg>
);

const SyntraSlackLogo = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 256 256" aria-hidden {...props}>
    <path fill="#e01e5a" d="M53.841 161.32c0 14.832-11.987 26.82-26.819 26.82S.203 176.152.203 161.32c0-14.831 11.987-26.818 26.82-26.818H53.84zm13.41 0c0-14.831 11.987-26.818 26.819-26.818s26.819 11.987 26.819 26.819v67.047c0 14.832-11.987 26.82-26.82 26.82c-14.83 0-26.818-11.988-26.818-26.82z" />
    <path fill="#36c5f0" d="M94.07 53.638c-14.832 0-26.82-11.987-26.82-26.819S79.239 0 94.07 0s26.819 11.987 26.819 26.819v26.82zm0 13.613c14.832 0 26.819 11.987 26.819 26.819s-11.987 26.819-26.82 26.819H26.82C11.987 120.889 0 108.902 0 94.069c0-14.83 11.987-26.818 26.819-26.818z" />
    <path fill="#2eb67d" d="M201.55 94.07c0-14.832 11.987-26.82 26.818-26.82s26.82 11.988 26.82 26.82s-11.988 26.819-26.82 26.819H201.55zm-13.41 0c0 14.832-11.988 26.819-26.82 26.819c-14.831 0-26.818-11.987-26.818-26.82V26.82C134.502 11.987 146.489 0 161.32 0s26.819 11.987 26.819 26.819z" />
    <path fill="#ecb22e" d="M161.32 201.55c14.832 0 26.82 11.987 26.82 26.818s-11.988 26.82-26.82 26.82c-14.831 0-26.818-11.988-26.818-26.82V201.55zm0-13.41c-14.831 0-26.818-11.988-26.818-26.82c0-14.831 11.987-26.818 26.819-26.818h67.25c14.832 0 26.82 11.987 26.82 26.819s-11.988 26.819-26.82 26.819z" />
  </svg>
);

const SyntraZapierLogo = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 256 256" aria-hidden {...props}>
    <path fill="#E5A956" d="M128.08 0c7.231.013 14.343.624 21.256 1.78V76.3l52.831-52.696a128.4 128.4 0 0 1 16.34 13.789a128.5 128.5 0 0 1 13.84 16.312L179.513 106.4h74.715A127.6 127.6 0 0 1 256 127.587v.173c0 7.226-.613 14.306-1.772 21.2H179.5l52.847 52.682a129.6 129.6 0 0 1-13.824 16.312h-.015a128.3 128.3 0 0 1-16.326 13.789l-52.846-52.696v74.52a130.3 130.3 0 0 1-21.243 1.781h-.186a130.3 130.3 0 0 1-21.23-1.78v-74.52l-52.831 52.695a128.4 128.4 0 0 1-30.18-30.1L76.5 148.96H1.785A127 127 0 0 1 0 127.72v-.371c.012-1.875.135-4.166.311-6.536l.055-.713c.522-6.671 1.419-13.7 1.419-13.7H76.5L23.666 53.705a126.3 126.3 0 0 1 13.81-16.286l.026-.026a127.7 127.7 0 0 1 16.344-13.789L106.677 76.3V1.78A130.3 130.3 0 0 1 127.933 0z" />
  </svg>
);

type AppName = Stage['apps'][number];

const APP_LOGOS: Record<AppName, (props: SVGProps<SVGSVGElement> & { isDark?: boolean }) => ReactElement> = {
  Slack: SyntraSlackLogo,
  GitHub: SyntraGithubLogo,
  Salesforce: SyntraSalesforceLogo,
  'Google Slides': SyntraGoogleSlidesLogo,
  Notion: SyntraNotionLogo,
  'Google Drive': SyntraGoogleDriveLogo,
  Zapier: SyntraZapierLogo,
  Airtable: SyntraAirtableLogo,
  OpenAI: SyntraOpenaiLogo,
  Gemini: SyntraGeminiLogo,
  Claude: SyntraClaudeLogo,
  'Google Sheets': SyntraGoogleSheetsLogo,
  'Google Analytics': SyntraGoogleAnalyticsLogo,
};

const STAGE_ICONS = {
  sources: Cable,
  context: FilePen,
  automation: Workflow,
  outcomes: ChartNoAxesColumnIncreasing,
};

const AppLogos = ({
  stage,
  tiles,
  isDark,
  className,
}: {
  stage: Stage;
  tiles: boolean;
  isDark: boolean;
  className?: string;
}) => (
  <div className={cn('n3-stage-apps flex shrink-0 items-center', tiles ? 'gap-[0.45em]' : 'gap-[0.3em]', className)}>
    {stage.apps.map((app) => {
      const Logo = APP_LOGOS[app];
      const themeProps = app === 'GitHub' || app === 'OpenAI' ? { isDark } : {};
      return tiles ? (
        <span
          key={app}
          className={cn(
            'grid size-[2.15em] place-items-center rounded-[0.6em] border shadow-xs',
            isDark ? 'border-white/15 bg-[#1C1F2A]' : 'border-[#DDD5C7] bg-white'
          )}
        >
          <Logo {...themeProps} className="size-[1.2em]" />
        </span>
      ) : (
        <Logo key={app} {...themeProps} className="size-[1.4em]" />
      );
    })}
    <span className="sr-only">Works with {stage.apps.join(', ')}</span>
  </div>
);

const StageCardBody = ({ index, isDark }: { index: number; isDark: boolean }) => {
  const stage = STAGES[index];
  const main = isMain(stage);
  const Icon = 'icon' in stage ? STAGE_ICONS[stage.icon] : null;

  return (
    <div className="grid grid-cols-[1.35em_minmax(0,1fr)_auto] items-start gap-x-[0.5em]">
      <span className="text-[var(--tc-n3-grey)] col-start-1 row-start-1 flex h-[1.64em] items-center text-[0.8em] font-medium tabular-nums">
        {String(index + 1).padStart(2, '0')}
      </span>
      <div
        className={cn(
          'col-start-2 row-start-1 flex flex-wrap items-baseline justify-between gap-x-[0.6em]',
          main && 'col-span-2'
        )}
      >
        <p className="text-[var(--tc-n3-ink)] text-[1.05em] leading-[1.25] font-semibold tracking-[-0.015em] md:whitespace-nowrap">
          {stage.title}
        </p>
        {main && (
          <span className="text-[var(--tc-n3-accent)] shrink-0 text-[0.72em] font-bold tracking-[0.12em] uppercase">
            Main layer
          </span>
        )}
      </div>

      {Icon && (
        <span className="col-start-1 row-start-2 mt-[0.4em] flex h-[1.276em] items-center">
          <Icon className="text-[var(--tc-n3-accent)] size-[1.25em]" strokeWidth={1.7} aria-hidden />
        </span>
      )}
      <div className={cn('col-start-2 row-start-2 mt-[0.4em]', main && 'col-span-2')}>
        <p className="text-[var(--tc-n3-grey)] text-[0.88em] leading-[1.45]">{stage.items.join(' · ')}</p>
        {main && <AppLogos stage={stage} tiles isDark={isDark} className="mt-[0.75em] justify-end" />}
      </div>

      {!main && <AppLogos stage={stage} tiles={false} isDark={isDark} className="col-start-3 row-span-2 row-start-1 self-center" />}
    </div>
  );
};

// ───── Floating Stage Cards & Gold Connector Lines ─────
const pct = (n: number) => `${(n / ARTBOARD) * 100}%`;
const cardDirection = (index: number) => (STAGES[index].side === 'left' ? -1 : 1);

const StageCard = ({
  index,
  progress,
  open,
  lit,
  isDark,
  onHover,
}: {
  index: number;
  progress: MotionValue<number>;
  open: boolean;
  lit: boolean;
  isDark: boolean;
  onHover: (index: number | null) => void;
}) => {
  const opacity = useTransform(progress, [0.35, 0.9], [0, 1]);
  const x = useTransform(
    progress,
    [0, 1],
    [-cardDirection(index) * STAGE_CARDS.restInset, cardDirection(index) * STAGE_CARDS.outward]
  );

  const stage = STAGES[index];
  const { edge, width } = STAGE_CARDS[stage.side];
  const left = stage.side === 'left' ? edge : 100 - edge - width;

  return (
    <li
      style={{ top: pct(cornerY(index)), left: `${left}%`, width: `${width}%` }}
      className="absolute -translate-y-1/2"
    >
      <m.div
        style={{ opacity, x }}
        onPointerEnter={(e: ReactPointerEvent) => {
          if (e.pointerType === 'mouse') {
            onHover(index);
            if (soundEngine.isUnlocked()) soundEngine.playUiTick();
          }
        }}
        onPointerLeave={() => onHover(null)}
        className={cn(
          'n3-stage-card px-[0.9em] py-[0.85em]',
          open && 'pointer-events-auto',
          lit && 'n3-stage-card-lit'
        )}
      >
        <StageCardBody index={index} isDark={isDark} />
      </m.div>
    </li>
  );
};

const StageCards = ({
  progress,
  open,
  hovered,
  isDark,
  onHover,
}: {
  progress: MotionValue<number>;
  open: boolean;
  hovered: number | null;
  isDark: boolean;
  onHover: (index: number | null) => void;
}) => (
  <ul
    aria-label="How TangentCore works"
    aria-hidden={!open}
    className="n3-stage-cards-list pointer-events-none absolute inset-0 m-0 hidden list-none p-0 md:block"
  >
    {STAGES.map((stage, i) => (
      <StageCard
        key={stage.title}
        index={i}
        progress={progress}
        open={open}
        lit={hovered === i}
        isDark={isDark}
        onHover={onHover}
      />
    ))}
  </ul>
);

const lineEnds = (plate: number, card: number, side: 'left' | 'right') => {
  const dir = side === 'right' ? 1 : -1;
  return { plateX: plate + dir * 7, nodeX: card - dir * 10 };
};

const SyntraStageConnector = ({
  plate,
  card,
  y,
  side,
  index,
  main,
  lit,
  active,
  progress,
  isDark,
  className,
}: {
  className?: string;
  plate: number;
  card: number;
  y: number;
  side: 'left' | 'right';
  index: number;
  main: boolean;
  lit: boolean;
  active: boolean;
  progress: MotionValue<number>;
  isDark: boolean;
}) => {
  const show = useTransform(progress, [0.55, 0.9], [0, 1]);
  const t = useMotionValue(0);
  const beadX = useTransform(t, (k) => {
    const ends = lineEnds(plate, card, side);
    return ends.nodeX + (ends.plateX - ends.nodeX) * k;
  });
  const beadOpacity = useTransform([t, show], ([k, s]: number[]) => s * Math.sin(Math.PI * k));
  const { plateX, nodeX } = lineEnds(plate, card, side);

  useEffect(() => {
    if (!active) return;
    const controls = animate(t, [0, 1], {
      duration: STAGE_CARDS.beadSeconds,
      ease: 'easeInOut',
      repeat: Infinity,
      repeatDelay: 1.4,
      delay: 0.5 + index * 0.25,
    });
    return () => {
      controls.stop();
      t.set(0);
    };
  }, [active, index, t]);

  return (
    <m.svg aria-hidden viewBox={`0 0 ${ARTBOARD} ${ARTBOARD}`} style={{ opacity: show }} className={className}>
      <line x1={plateX} x2={nodeX} y1={y} y2={y} stroke={isDark ? 'rgba(229,169,86,0.28)' : '#CFCAC1'} strokeWidth="1" />
      <m.line
        x1={plateX}
        x2={nodeX}
        y1={y}
        y2={y}
        stroke={GOLD_ACCENT}
        strokeWidth="1.2"
        initial={false}
        animate={{ opacity: lit ? 0.95 : 0 }}
        transition={{ duration: 0.25 }}
      />
      <circle cx={plateX} cy={y} r="2.6" fill={isDark ? '#8C8980' : '#A8A399'} />
      <m.circle
        cx={nodeX}
        cy={y}
        r={main ? 10 : 8}
        fill={GOLD_ACCENT}
        initial={false}
        animate={{ opacity: lit || main ? 0.25 : 0.14 }}
        transition={{ duration: 0.25 }}
      />
      <circle cx={nodeX} cy={y} r="3.6" fill={GOLD_ACCENT} />
      <m.circle cx={beadX} cy={y} r="2.6" fill={GOLD_ACCENT} style={{ opacity: beadOpacity }} />
    </m.svg>
  );
};

const StageConnectors = ({
  progress,
  active,
  hovered,
  isDark,
}: {
  progress: MotionValue<number>;
  active: boolean;
  hovered: number | null;
  isDark: boolean;
}) => (
  <div className="pointer-events-none absolute inset-0 hidden md:block">
    {STAGES.map((stage, i) => {
      const { edge, width } = STAGE_CARDS[stage.side];
      const cardEdge = stage.side === 'left' ? (edge + width) * 10 : (100 - edge - width) * 10;
      return (
        <SyntraStageConnector
          key={stage.title}
          plate={tipX(i, stage.side)}
          card={cardEdge}
          y={cornerY(i)}
          side={stage.side}
          index={i}
          main={isMain(stage)}
          lit={hovered === i}
          active={active}
          progress={progress}
          isDark={isDark}
          className="pointer-events-none absolute inset-0 size-full overflow-visible"
        />
      );
    })}
  </div>
);

const StageList = ({ reduce, isDark }: { reduce: boolean; isDark: boolean }) => (
  <m.ul
    initial={reduce ? false : { opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.9, delay: 0.4, ease: EASE }}
    aria-label="How TangentCore works"
    className="m-0 grid list-none grid-cols-1 gap-2.5 p-0 text-[13px] sm:grid-cols-2 md:hidden"
  >
    {STAGES.map((stage, i) => (
      <li key={stage.title} className="n3-stage-card px-[1.05em] py-[0.95em]">
        <StageCardBody index={i} isDark={isDark} />
      </li>
    ))}
  </m.ul>
);

// ───── Interactive 3D Isometric Core Stage ─────
const subscribeToVisibility = (onChange: () => void) => {
  document.addEventListener('visibilitychange', onChange);
  return () => document.removeEventListener('visibilitychange', onChange);
};
const isPageVisible = () => !document.hidden;
const isPageVisibleOnServer = () => true;

const ParallaxLayer = ({
  x,
  y,
  reach,
  children,
}: {
  x: MotionValue<number>;
  y: MotionValue<number>;
  reach: number;
  children: ReactNode;
}) => {
  const tx = useTransform(x, (v) => v * reach);
  const ty = useTransform(y, (v) => v * reach);
  return (
    <m.div style={{ x: tx, y: ty }} className="pointer-events-none absolute inset-0">
      {children}
    </m.div>
  );
};

const Tilted = ({
  rotateX,
  rotateY,
  children,
}: {
  rotateX: MotionValue<number>;
  rotateY: MotionValue<number>;
  children: ReactNode;
}) => (
  <div className="pointer-events-none absolute inset-0 [perspective:1400px]">
    <m.div style={{ rotateX, rotateY }} className="absolute inset-0">
      <div className="n3-float absolute inset-0">{children}</div>
    </m.div>
  </div>
);

const DROP_TIMING = {
  yStart: 124,
  yHit: CAP.top - 6, // exact top face of the golden "T" mark (418)
  fallSeconds: 0.78,
  impactSeconds: 0.68,
  holdExpandedMs: 2150,
  closeSettleMs: 1050,
  idleGapMs: 360,
  initialDelayMs: 420,
} as const;

const GoldenDropOverlay = ({
  dropT,
  impactT,
  progress,
}: {
  dropT: MotionValue<number>;
  impactT: MotionValue<number>;
  progress: MotionValue<number>;
}) => {
  const uid = useId().replace(/:/g, '');
  const dropY = useTransform(dropT, [0, 1], [DROP_TIMING.yStart, DROP_TIMING.yHit]);
  const dropOpacity = useTransform(dropT, [0, 0.08, 0.9, 1], [0, 1, 1, 0]);
  const dropScaleX = useTransform(dropT, [0, 0.25, 0.85, 0.97, 1], [0.96, 0.92, 0.86, 1.18, 1.32]);
  const dropScaleY = useTransform(dropT, [0, 0.25, 0.85, 0.97, 1], [0.96, 1.08, 1.18, 0.72, 0.45]);
  const trailOpacity = useTransform(dropT, [0, 0.14, 0.78, 0.96, 1], [0, 0.72, 0.85, 0.25, 0]);

  const capY = useTransform(progress, (v) => plateY(4, v));
  const capScale = useTransform(progress, (v) => plateScale(4, v));

  const ring1R = useTransform(impactT, [0, 1], [8, 90]);
  const ring1Opacity = useTransform(impactT, [0, 0.12, 1], [0, 0.95, 0]);
  const ring1Width = useTransform(impactT, [0, 1], [3, 0.6]);

  const ring2R = useTransform(impactT, [0, 1], [4, 62]);
  const ring2Opacity = useTransform(impactT, [0, 0.18, 1], [0, 0.85, 0]);

  const flashOpacity = useTransform(impactT, [0, 0.12, 0.55, 1], [0, 0.92, 0.35, 0]);
  const flashScale = useTransform(impactT, [0, 0.45, 1], [0.45, 1.25, 1.65]);

  return (
    <svg viewBox="0 0 1000 1000" aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
      <defs>
        <linearGradient id={`${uid}-drop-body`} x1="0.2" y1="0.05" x2="0.85" y2="0.95">
          <stop offset="0%" stopColor="#FFF7DC" />
          <stop offset="32%" stopColor="#F5C469" />
          <stop offset="72%" stopColor="#E5A956" />
          <stop offset="100%" stopColor="#9A5917" />
        </linearGradient>
        <linearGradient id={`${uid}-drop-trail`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E5A956" stopOpacity="0" />
          <stop offset="60%" stopColor="#F5C469" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FFF4D0" stopOpacity="0.92" />
        </linearGradient>
        <radialGradient id={`${uid}-drop-halo`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#FFF3C8" stopOpacity="0.72" />
          <stop offset="55%" stopColor="#E5A956" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#E5A956" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-impact-flash`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#FFF9E6" stopOpacity="0.98" />
          <stop offset="45%" stopColor="#F0B962" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#E5A956" stopOpacity="0" />
        </radialGradient>
        <filter id={`${uid}-drop-glow`} x="-90%" y="-90%" width="280%" height="280%">
          <feGaussianBlur stdDeviation="5.5" />
        </filter>
      </defs>

      {/* Isometric impact ripple & flash locked to top ceramic plate + T */}
      <m.g style={{ y: capY, scale: capScale }}>
        <g transform={`translate(${CX} ${DROP_TIMING.yHit}) matrix(${FACE_MATRIX.top} 0 0)`}>
          <m.circle
            r="44"
            fill={`url(#${uid}-impact-flash)`}
            style={{ opacity: flashOpacity, scale: flashScale }}
          />
          <m.circle
            r={ring1R}
            fill="none"
            stroke="#FFF0CA"
            style={{ opacity: ring1Opacity, strokeWidth: ring1Width }}
          />
          <m.circle
            r={ring2R}
            fill="none"
            stroke="#E5A956"
            strokeWidth="1.5"
            style={{ opacity: ring2Opacity }}
          />
        </g>
      </m.g>

      {/* Falling liquid-gold droplet */}
      <m.g style={{ x: CX, y: dropY, opacity: dropOpacity }}>
        <m.rect
          x="-1.6"
          y="-108"
          width="3.2"
          height="74"
          rx="1.6"
          fill={`url(#${uid}-drop-trail)`}
          style={{ opacity: trailOpacity }}
        />
        <m.g style={{ scaleX: dropScaleX, scaleY: dropScaleY }}>
          <circle cx="0" cy="-16" r="24" fill={`url(#${uid}-drop-halo)`} filter={`url(#${uid}-drop-glow)`} />
          <path
            d="M0 0 C8.2 -6.8 11.4 -16.5 7.2 -27.5 C4.6 -34.2 1.6 -39.5 0 -43.5 C-1.6 -39.5 -4.6 -34.2 -7.2 -27.5 C-11.4 -16.5 -8.2 -6.8 0 0 Z"
            fill={`url(#${uid}-drop-body)`}
            stroke="#FFF2CE"
            strokeWidth="0.9"
          />
          <ellipse
            cx="-2.8"
            cy="-19"
            rx="2.2"
            ry="6.8"
            transform="rotate(-14 -2.8 -19)"
            fill="#FFFFFF"
            opacity="0.9"
          />
          <circle cx="3" cy="-11" r="1.15" fill="#FFF8E3" opacity="0.85" />
        </m.g>
      </m.g>
    </svg>
  );
};

const CoreVisual = ({ isDark }: { isDark: boolean }) => {
  const [coreHovered, setCoreHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const [autoOpen, setAutoOpen] = useState(false);
  const pointerType = useRef('mouse');
  const visualRef = useRef<HTMLDivElement>(null);
  const wasInteracting = useRef(false);
  const reduce = useReducedMotion() ?? false;
  const onScreen = useInView(visualRef, { initial: true, margin: '40px' });
  const pageVisible = useSyncExternalStore(subscribeToVisibility, isPageVisible, isPageVisibleOnServer);

  const userInteracting = coreHovered || pinned || hovered !== null;
  const open = userInteracting || autoOpen;

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const x = useSpring(px, { stiffness: 55, damping: 18, mass: 0.9 });
  const y = useSpring(py, { stiffness: 55, damping: 18, mass: 0.9 });
  const rotateY = useTransform(x, (v) => v * MOTION.tiltDegrees);

  const target = useMotionValue(0);
  const progress = useSpring(target, reduce ? { duration: 0.01 } : EXPLODE.spring);
  const dropT = useMotionValue(0);
  const impactT = useMotionValue(0);

  const rotateX = useTransform([y, progress], ([v, p]: number[]) => v * -MOTION.tiltDegrees + p * 4);
  const restOpacity = useTransform(progress, [0, 0.04], [1, 0]);
  const explodedOpacity = useTransform(progress, [0, 0.03], [0, 1]);
  const shadowOpacity = useTransform(progress, [0, 1], [1, 0.55]);
  const orbitOpacity = useTransform(progress, [0, 0.6], [1, MOTION.orbitOpenOpacity]);
  const hintOpacity = useTransform(progress, [0, 0.25], [1, 0]);

  const beadsPaused = userInteracting || !onScreen || !pageVisible;

  useEffect(() => {
    target.set(open ? 1 : 0);
  }, [open, target]);

  // Continuous live loop: golden drop hits T -> ripple + core expands -> holds -> closes -> repeats
  useEffect(() => {
    if (reduce || !onScreen || !pageVisible || userInteracting) {
      dropT.set(0);
      impactT.set(0);
      setAutoOpen(false);
      if (userInteracting) wasInteracting.current = true;
      return;
    }

    let cancelled = false;
    let activeTimers: number[] = [];
    let activeControls: Array<{ stop: () => void }> = [];

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(resolve, ms);
        activeTimers.push(id);
      });

    const playAnim = (mv: MotionValue<number>, from: number, to: number, options: Record<string, unknown>) =>
      new Promise<void>((resolve) => {
        mv.set(from);
        const ctrl = animate(mv, to, {
          ...options,
          onComplete: () => resolve(),
        });
        activeControls.push(ctrl);
      });

    const runCycle = async () => {
      const returningFromHover = wasInteracting.current;
      wasInteracting.current = false;

      // Wait longer if returning from hover so slabs finish settling before the next drop
      await wait(returningFromHover ? DROP_TIMING.closeSettleMs : DROP_TIMING.initialDelayMs);

      while (!cancelled) {
        impactT.set(0);

        // 1. Golden drop falls smoothly onto the "T" mark
        await playAnim(dropT, 0, 1, {
          duration: DROP_TIMING.fallSeconds,
          ease: [0.55, 0.06, 0.88, 0.36],
        });
        if (cancelled) break;

        // 2. Impact ripple across the T + expand core layers
        void playAnim(impactT, 0, 1, {
          duration: DROP_TIMING.impactSeconds,
          ease: [0.16, 1, 0.3, 1],
        });
        await wait(35);
        if (cancelled) break;
        setAutoOpen(true);

        // 3. Hold expanded so all 5 layers and cards read clearly
        await wait(DROP_TIMING.holdExpandedMs);
        if (cancelled) break;

        // 4. Close slabs cleanly back down
        setAutoOpen(false);
        await wait(DROP_TIMING.closeSettleMs + DROP_TIMING.idleGapMs);
      }
    };

    void runCycle();

    return () => {
      cancelled = true;
      activeTimers.forEach((id) => window.clearTimeout(id));
      activeControls.forEach((ctrl) => ctrl.stop());
      dropT.set(0);
      impactT.set(0);
    };
  }, [reduce, onScreen, pageVisible, userInteracting, dropT, impactT]);

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== 'mouse') return;
    const box = e.currentTarget.getBoundingClientRect();
    px.set(((e.clientX - box.left) / box.width - 0.5) * 2);
    py.set(((e.clientY - box.top) / box.height - 0.5) * 2);
  };

  const handlePointerLeave = () => {
    px.set(0);
    py.set(0);
    setCoreHovered(false);
    setHovered(null);
    setPinned(false);
  };

  const triggerUserHover = (next: boolean) => {
    setCoreHovered(next);
    if (next && !open && soundEngine.isUnlocked()) soundEngine.playDockWhoosh();
  };

  return (
    <LazyMotion features={domAnimation}>
      <>
        <div
          ref={visualRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="n3-enter n3-visual-box relative -my-[6%] -ml-[12.5%] aspect-square w-[125%] max-w-none md:mx-auto md:my-0 md:w-full md:max-w-[780px] lg:mx-0 lg:w-[104%] lg:max-w-none"
        >
          <div className="absolute inset-0">
            <div aria-hidden className="n3-halo pointer-events-none absolute inset-[6%]" />

            <div className="n3-fade-edge absolute inset-0">
              <ParallaxLayer x={x} y={y} reach={-MOTION.backdropParallax}>
                <SyntraDepthBackdrop isDark={isDark} className="absolute inset-0 size-full overflow-visible" />
                <SyntraTechnicalBackdrop isDark={isDark} className="absolute inset-0 size-full overflow-visible" />
              </ParallaxLayer>
            </div>

            <ParallaxLayer x={x} y={y} reach={MOTION.ringParallax}>
              <m.div style={{ opacity: orbitOpacity }} className="absolute inset-0">
                <SyntraOrbitalSystem isDark={isDark} className="absolute inset-0 size-full overflow-visible" />
                <SyntraParticles
                  half="back"
                  animate={!reduce}
                  paused={beadsPaused}
                  className="absolute inset-0 size-full overflow-visible"
                />
              </m.div>
            </ParallaxLayer>

            <m.div style={{ opacity: shadowOpacity }} className="absolute inset-0">
              <SyntraCoreShadow isDark={isDark} className="pointer-events-none absolute inset-0 size-full overflow-visible" />
            </m.div>

            <Tilted rotateX={rotateX} rotateY={rotateY}>
              <m.div style={{ opacity: restOpacity }} className="absolute inset-0">
                <SyntraCoreObject isDark={isDark} className="absolute inset-0 size-full overflow-visible" />
              </m.div>
              <m.div style={{ opacity: explodedOpacity }} className="absolute inset-0">
                <SyntraExplodedCore isDark={isDark} progress={progress} className="absolute inset-0 size-full overflow-visible" />
              </m.div>
              <GoldenDropOverlay dropT={dropT} impactT={impactT} progress={progress} />
              <StageConnectors progress={progress} active={open && !reduce} hovered={hovered} isDark={isDark} />
            </Tilted>

            <ParallaxLayer x={x} y={y} reach={MOTION.ringParallax}>
              <m.div style={{ opacity: orbitOpacity }} className="absolute inset-0">
                <SyntraParticles
                  half="front"
                  animate={!reduce}
                  paused={beadsPaused}
                  className="absolute inset-0 size-full overflow-visible"
                />
              </m.div>
            </ParallaxLayer>

            <Tilted rotateX={rotateX} rotateY={rotateY}>
              <StageCards
                progress={progress}
                open={open}
                hovered={hovered}
                isDark={isDark}
                onHover={(idx) => {
                  setHovered(idx);
                  if (idx !== null && !reduce && !open && soundEngine.isUnlocked()) {
                    soundEngine.playDockWhoosh();
                  }
                }}
              />
            </Tilted>
          </div>

          <m.p
            aria-hidden
            style={{ opacity: hintOpacity }}
            className="text-[var(--tc-n3-grey)] pointer-events-none absolute top-[84%] left-1/2 m-0 flex -translate-x-1/2 items-center gap-1.5 text-[12.5px] whitespace-nowrap"
          >
            <MousePointer2 className="text-[var(--tc-n3-accent)] size-3.5" strokeWidth={1.8} />
            <span className="[@media(hover:none)]:hidden">Hover core to inspect TangentCore layers</span>
            <span className="hidden [@media(hover:none)]:inline">Tap core to inspect TangentCore layers</span>
          </m.p>

          <button
            type="button"
            aria-expanded={open}
            aria-label="Show how TangentCore works inside"
            onPointerDown={(e) => {
              pointerType.current = e.pointerType;
              void soundEngine.tryUnlock();
            }}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse' && !reduce) triggerUserHover(true);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === 'mouse') setCoreHovered(false);
            }}
            onClick={(e: MouseEvent<HTMLButtonElement>) => {
              if (e.detail === 0 || pointerType.current !== 'mouse') {
                setPinned((prev) => {
                  const next = !prev;
                  if (next && soundEngine.isUnlocked()) soundEngine.playDockWhoosh();
                  return next;
                });
              }
            }}
            onBlur={() => setPinned(false)}
            className="focus-visible:outline-[var(--tc-n3-accent)] absolute top-[30%] left-[22%] h-[44%] w-[56%] cursor-pointer rounded-[3rem] focus-visible:outline-2 focus-visible:outline-offset-4"
          />
        </div>
        <StageList reduce={reduce} isDark={isDark} />
      </>
    </LazyMotion>
  );
};

// ───── 3D Cube Flip Label ─────
const FlipLabel = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span className="n3-flip-box">
    <span className={cn('n3-flip-face', className)}>{children}</span>
    <span aria-hidden className={cn('n3-flip-face n3-flip-back', className)}>
      {children}
    </span>
  </span>
);

// ───── Left Column Hero Copy & Domain Audit Funnel ─────
const ICONS = { users: Users, star: Star, shield: ShieldCheck };
const rise = (delay: number) => ({ style: { animationDelay: `${delay}s` } });

const HeroCopy = ({
  isDark,
  domainValue,
  calendlyUrl,
  onDomainChange,
  onDomainAudit,
}: {
  isDark: boolean;
  domainValue?: string;
  calendlyUrl: string;
  onDomainChange?: (val: string) => void;
  onDomainAudit?: (domain: string) => void;
}) => {
  const [localDomain, setLocalDomain] = useState('');
  const currentDomain = domainValue ?? localDomain;

  const updateDomain = (next: string) => {
    if (domainValue === undefined) setLocalDomain(next);
    onDomainChange?.(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = currentDomain
      .trim()
      .toLowerCase()
      .replace(/^(https?:\/\/)?(www\.)?/, '')
      .replace(/\/$/, '');
    if (!cleaned) return;
    await soundEngine.tryUnlock();
    soundEngine.playUiTick();
    onDomainAudit?.(cleaned);
  };

  return (
    <div className="flex flex-col justify-center">
      <p
        {...rise(0.1)}
        className="n3-rise text-[var(--tc-n3-grey)] font-mono flex items-center gap-3 text-[11px] font-bold tracking-[0.18em] uppercase"
      >
        <span aria-hidden className="n3-dot bg-[var(--tc-n3-accent)] size-2 rounded-full shrink-0" />
        {COPY.eyebrow}
      </p>

      <h1 id="n3-title" {...rise(0.18)} className="n3-rise n3-h1 text-[var(--tc-n3-ink)] mt-6 font-extrabold">
        {COPY.headline.map((line, i) => (
          <span key={line} className="block">
            {line}
            {i === COPY.headline.length - 1 && (
              <span className="text-[var(--tc-n3-accent)]"> {COPY.accentWord}</span>
            )}
          </span>
        ))}
      </h1>

      <p
        {...rise(0.3)}
        className="n3-rise text-[var(--tc-n3-grey)] mt-6 max-w-[31rem] text-[16px] leading-[1.6] lg:text-[18px]"
      >
        {COPY.body}
      </p>

      {/* Interactive Domain Audit Funnel + Secondary Link */}
      <div {...rise(0.4)} className="n3-rise mt-8 space-y-3.5">
        <form
          onSubmit={handleSubmit}
          className={cn(
            'flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-1.5 rounded-2xl border max-w-[31rem] transition-colors backdrop-blur-md shadow-xl',
            isDark
              ? 'bg-[#14161D]/90 border-[#E5A956]/25 focus-within:border-[#E5A956]/75'
              : 'bg-white/95 border-[#DDD5C7] focus-within:border-[#B9732F]'
          )}
        >
          <div className="flex items-center gap-2.5 flex-1 min-w-0 px-3 py-2 sm:py-0">
            <Globe className="size-4 shrink-0 text-[var(--tc-n3-accent)]" aria-hidden />
            <input
              type="text"
              value={currentDomain}
              onChange={(e) => updateDomain(e.target.value)}
              placeholder="Enter client domain (e.g. acme.com)…"
              aria-label="Enter website domain to audit"
              className="w-full bg-transparent text-sm font-medium outline-none text-[var(--tc-n3-ink)] placeholder:text-[var(--tc-n3-grey)]/75"
              required
            />
          </div>
          <button
            type="submit"
            className="n3-flip luxury-btn-primary inline-flex h-11 items-center justify-center rounded-xl px-5 text-sm whitespace-nowrap cursor-pointer"
          >
            <FlipLabel className="gap-2">
              {COPY.primaryCta}
              <ArrowRight className="size-4" strokeWidth={2} aria-hidden />
            </FlipLabel>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={calendlyUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => soundEngine.playUiTick()}
            className={cn(
              'n3-flip border-[var(--tc-n3-line)] text-[var(--tc-n3-ink)] inline-flex h-11 items-center rounded-full border px-5 text-sm font-semibold backdrop-blur-sm transition-colors',
              isDark ? 'bg-[#14161D]/70 hover:bg-[#1B1D26]' : 'bg-white/65 hover:bg-white'
            )}
          >
            <FlipLabel className="gap-2.5">
              <Calendar className="size-4 text-[var(--tc-n3-accent)]" strokeWidth={2} aria-hidden />
              {COPY.secondaryCta}
            </FlipLabel>
          </a>
        </div>
      </div>

      <dl {...rise(0.55)} className="n3-rise mt-10 grid grid-cols-3 sm:flex sm:items-stretch lg:mt-14">
        {METRICS.map(({ value, label, icon }, i) => {
          const Icon = ICONS[icon];
          return (
            <div
              key={label}
              className={cn(
                'flex flex-col items-start gap-2 pr-3 sm:flex-row sm:items-center sm:gap-3 sm:pr-7',
                i > 0 && 'border-[var(--tc-n3-line)] border-l pl-4 sm:pl-7'
              )}
            >
              <Icon className="text-[var(--tc-n3-accent)] size-7 shrink-0" strokeWidth={1.4} aria-hidden />
              <div>
                <dd className="text-[var(--tc-n3-ink)] text-[14px] leading-5 font-bold">{value}</dd>
                <dt className="text-[var(--tc-n3-grey)] text-[12px] leading-5">{label}</dt>
              </div>
            </div>
          );
        })}
      </dl>
    </div>
  );
};

// ───── Cursor-Tracked Isometric Floor Grid ─────
const CELL = { w: 84, h: 48 };
const SPOT = 340;

const SyntraFloorGrid = ({
  id,
  stroke = '#D3CFC6',
  strokeWidth = 0.8,
  ...props
}: SVGProps<SVGSVGElement> & { id: string; stroke?: string; strokeWidth?: number }) => (
  <svg aria-hidden width="100%" height="100%" {...props}>
    <defs>
      <pattern id={id} width={CELL.w} height={CELL.h} patternUnits="userSpaceOnUse">
        <path
          d={`M0 ${CELL.h / 2}L${CELL.w / 2} 0L${CELL.w} ${CELL.h / 2}M0 ${CELL.h / 2}L${CELL.w / 2} ${CELL.h}L${CELL.w} ${CELL.h / 2}`}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill={`url(#${id})`} />
  </svg>
);

const HeroFloor = ({ isDark }: { isDark: boolean }) => {
  const ref = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const litRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const spot = spotRef.current;
    const lit = litRef.current;
    const section = el?.parentElement;
    if (!el || !spot || !lit || !section) return;

    const resize = new ResizeObserver(([entry]) => {
      lit.style.width = `${entry.contentRect.width}px`;
      lit.style.height = `${entry.contentRect.height}px`;
    });
    resize.observe(section);

    let frame = 0;
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = section.getBoundingClientRect();
        const x = e.clientX - box.left - SPOT / 2;
        const y = e.clientY - box.top - SPOT / 2;
        spot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        lit.style.transform = `translate3d(${-x}px, ${-y}px, 0)`;
        el.dataset.spot = 'on';
      });
    };

    const handlePointerLeave = () => {
      cancelAnimationFrame(frame);
      el.dataset.spot = 'off';
    };

    section.addEventListener('pointermove', handlePointerMove);
    section.addEventListener('pointerleave', handlePointerLeave);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      section.removeEventListener('pointermove', handlePointerMove);
      section.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden data-spot="off" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <SyntraFloorGrid
        id="tc-floor-cell"
        stroke={isDark ? 'rgba(229,169,86,0.22)' : '#D3CFC6'}
        className="n3-floor absolute inset-0"
      />
      <div ref={spotRef} style={{ width: SPOT, height: SPOT }} className="n3-floor-spot">
        <div ref={litRef} className="n3-floor-lit">
          <SyntraFloorGrid id="tc-floor-cell-lit" stroke="#E5A956" strokeWidth={1.1} className="block size-full" />
        </div>
      </div>
    </div>
  );
};

// ───── Main Exported Component ─────
export interface CoreHeroProps {
  mode?: 'light' | 'dark';
  domainValue?: string;
  calendlyUrl?: string;
  onDomainChange?: (val: string) => void;
  onDomainAudit?: (domain: string) => void;
  className?: string;
}

const DEFAULT_CALENDLY_URL = process.env.NEXT_PUBLIC_CALENDLY_URL || 'https://calendly.com/tangentcore/demo';

const motionVars = {
  '--n3-float': MOTION.floatDistance,
  '--n3-float-seconds': `${MOTION.floatSeconds}s`,
} as CSSProperties;

export default function CoreHero({
  mode = 'light',
  domainValue,
  calendlyUrl = DEFAULT_CALENDLY_URL,
  onDomainChange,
  onDomainAudit,
  className = '',
}: CoreHeroProps) {
  const isDark = mode === 'dark';

  return (
    <>
      <style>{BLOCK_CSS}</style>
      <div
        data-mode={mode}
        style={motionVars}
        onClick={() => {
          void soundEngine.tryUnlock();
        }}
        className={cn('n3-root n3-bg font-sans text-[var(--tc-n3-ink)] w-full antialiased', className)}
      >
        <section id="top" aria-labelledby="n3-title" className="n3-hero relative isolate overflow-x-clip">
          <HeroFloor isDark={isDark} />
          <div className="n3-frame mx-auto grid max-w-[1440px] items-center gap-6 pt-8 pb-12 lg:min-h-[inherit] lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-10 lg:py-8 xl:gap-16">
            <HeroCopy
              isDark={isDark}
              domainValue={domainValue}
              calendlyUrl={calendlyUrl}
              onDomainChange={onDomainChange}
              onDomainAudit={onDomainAudit}
            />
            <CoreVisual isDark={isDark} />
          </div>
        </section>
      </div>
    </>
  );
}
