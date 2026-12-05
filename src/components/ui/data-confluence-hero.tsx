"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, Globe, Sparkles } from "lucide-react";
import { soundEngine } from "@/lib/sound-engine";

/*
 * TangentCore Data Confluence Hero
 * Multiple AI visibility streams grow across a ground plane in true perspective and merge
 * tangentially into one unified core trunk. The camera glides forward and settles,
 * workflow node tags rise on each stream, and TangentCore's headline reveals above.
 * Styled exclusively in TangentCore's Carbon (#17181C / #090A0D) & Burnished Gold
 * (#E5A956 / #B9732F / #F5D399) identity with synced light/dark mode & domain audit funnel.
 */

export interface ConfluenceTag {
  id: string;
  label: string;
  color?: string;
}

export interface DataConfluenceHeroProps {
  eyebrow?: string;
  titleLines?: [string, string];
  description?: string;
  primaryAction?: { label: string; href: string };
  secondaryAction?: { label: string; href: string };
  tags?: ConfluenceTag[];
  /** Streams that merge into the trunk. Clamped to 4–16. */
  tributaries?: number;
  /** Multiplier for how fast light pulses travel along the streams. */
  flowSpeed?: number;
  /** Blur in px applied to the streams closest to the camera. */
  depthBlur?: number;
  /** Glowing points scattered on the ground beside the streams. */
  groundPoints?: number;
  /** Strength of the soft glow around each stream, 0–2. */
  glow?: number;
  /** How far the camera flies forward during the intro, in world units. */
  cameraTravel?: number;
  showTags?: boolean;
  /** Colour of the trunk, pulses and vanishing point light. */
  accentColor?: string;
  /** Controlled light/dark theme synced with TangentCore ThemeProvider. */
  mode?: "light" | "dark";
  /** Controlled domain audit input value. */
  domainValue?: string;
  onDomainChange?: (val: string) => void;
  onDomainAudit?: (domain: string) => void;
  className?: string;
}

// Scene constants, defined in a 1920 × 1080 reference frame.
const FRAME_W = 1920;
const FRAME_H = 1080;
const FOCAL = 1100;
const CAM_H = 220;
const HORIZON = FRAME_H * 0.39;
const NEAR_Z = 1000;
const FAR_Z = 2600;
const CLIP_Z = 140;
const STEP = 18;
const INTRO = 165;
const TITLE_AT = 84;
const POLE_H = 46;

const DEFAULT_TAGS: ConfluenceTag[] = [
  { id: "TC-01", label: "audit 6 LLMs" },
  { id: "TC-02", label: "repair JSON-LD" },
  { id: "TC-03", label: "track AI share" },
  { id: "TC-04", label: "benchmark rivals" },
  { id: "TC-05", label: "publish GEO" },
  { id: "TC-06", label: "export pitch" },
];

// Faint dashed contour lines across the ground, like a survey map.
const CONTOURS = [1500, 2100, 2800, 3700, 4900, 6500, 8600, 11500];

// Dust specks floating above the ground: x, height, z.
const DUST = (() => {
  const r = rng(77);
  return Array.from({ length: 90 }, () => [(r() - 0.4) * 9000, r() * 900 - 60, 500 + r() * 9000]);
})();

// The central core trunk in world units (x across, z away from the camera).
const TRUNK: Pt[] = [
  { x: -520, z: -200 },
  { x: -420, z: 300 },
  { x: -180, z: 1100 },
  { x: 120, z: 2100 },
  { x: 420, z: 3300 },
  { x: 760, z: 4600 },
  { x: 1320, z: 5900 },
  { x: 1180, z: 7300 },
  { x: 1500, z: 8600 },
  { x: 1900, z: 9200 },
  { x: 2350, z: 10800 },
  { x: 2800, z: 12400 },
  { x: 3250, z: 14000 },
  { x: 3700, z: 15600 },
];

type Pt = { x: number; z: number };

type Stream = {
  xs: Float32Array;
  zs: Float32Array;
  cum: Float32Array;
  len: number;
  width: number;
  trunk: boolean;
  start: number;
  dur: number;
  spacing: number;
  phase: number;
  speed: number;
};

type Anchor = { x: number; z: number; appear: number; tag: ConfluenceTag };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const outCubic = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const mod = (a: number, n: number) => ((a % n) + n) % n;

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function bezierEase(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1,
    bx = 3 * (x2 - x1) - cx,
    ax = 1 - cx - bx;
  const cy = 3 * y1,
    by = 3 * (y2 - y1) - cy,
    ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    let t = x;
    for (let i = 0; i < 8; i++) {
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= (sx(t) - x) / d;
    }
    t = clamp(t, 0, 1);
    return ((ay * t + by) * t + cy) * t;
  };
}
const cameraEase = bezierEase(0.3, 0.3, 0.55, 1);

function catmull(points: Pt[], per = 30): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    for (let j = 0; j < per; j++) {
      const t = j / per,
        t2 = t * t,
        t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push({ x: f(p0.x, p1.x, p2.x, p3.x), z: f(p0.z, p1.z, p2.z, p3.z) });
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

function bezier(p0: Pt, p1: Pt, p2: Pt, p3: Pt, n = 160): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      u = 1 - t;
    const a = u * u * u,
      b = 3 * u * u * t,
      c = 3 * u * t * t,
      d = t * t * t;
    out.push({ x: a * p0.x + b * p1.x + c * p2.x + d * p3.x, z: a * p0.z + b * p1.z + c * p2.z + d * p3.z });
  }
  return out;
}

function resample(dense: Pt[], step: number) {
  const pts: Pt[] = [dense[0]];
  let acc = 0;
  for (let i = 1; i < dense.length; i++) {
    let a = dense[i - 1];
    const b = dense[i];
    let seg = Math.hypot(b.x - a.x, b.z - a.z);
    while (acc + seg >= step) {
      const t = (step - acc) / seg;
      const p = { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t };
      pts.push(p);
      a = p;
      seg = Math.hypot(b.x - a.x, b.z - a.z);
      acc = 0;
    }
    acc += seg;
  }
  const last = dense[dense.length - 1];
  if (Math.hypot(last.x - pts[pts.length - 1].x, last.z - pts[pts.length - 1].z) > step * 0.25) pts.push(last);
  const xs = new Float32Array(pts.length);
  const zs = new Float32Array(pts.length);
  const cum = new Float32Array(pts.length);
  pts.forEach((p, i) => {
    xs[i] = p.x;
    zs[i] = p.z;
    if (i > 0) cum[i] = cum[i - 1] + Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
  });
  return { xs, zs, cum, len: cum[cum.length - 1] };
}

function indexAtZ(s: Stream, z: number) {
  let lo = 0,
    hi = s.zs.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (s.zs[mid] < z) lo = mid + 1;
    else hi = mid;
  }
  return clamp(lo, 1, s.zs.length - 2);
}

function buildContours(trunk: Stream): Pt[][][] {
  const TILT = 0.06;
  const trunkAt = (z: number) => {
    const i = indexAtZ(trunk, z);
    const dx = trunk.xs[i + 1] - trunk.xs[i - 1];
    const dz = trunk.zs[i + 1] - trunk.zs[i - 1];
    const l = Math.hypot(dx, dz) || 1;
    return { x: trunk.xs[i], z: trunk.zs[i], dx: dx / l, dz: dz / l };
  };
  return CONTOURS.map((cz) => {
    let tx = trunkAt(cz).x;
    for (let k = 0; k < 3; k++) tx = trunkAt(cz + tx * TILT).x;
    const w = 100 + 0.12 * Math.max(cz - 950, 0);
    const rise = w * 1.1;
    const end = trunkAt(cz + tx * TILT + rise);
    const pieces: Pt[][] = [];
    for (const side of [-1, 1]) {
      const pts: Pt[] = [];
      const x0 = tx + side * w;
      const outer = side < 0 ? -7000 : 9000;
      for (let x = outer; side < 0 ? x < x0 : x > x0; x -= side * 250) pts.push({ x, z: cz + x * TILT });
      const p0 = { x: x0, z: cz + x0 * TILT };
      const c1 = { x: x0 - side * w * 0.55, z: p0.z - side * w * 0.55 * TILT };
      const c2 = { x: end.x - end.dx * rise * 0.8, z: end.z - end.dz * rise * 0.8 };
      for (let k = 0; k <= 16; k++) {
        const t = k / 16;
        const u = 1 - t;
        const a = u * u * u,
          b = 3 * u * u * t,
          c = 3 * u * t * t,
          d = t * t * t;
        pts.push({ x: a * p0.x + b * c1.x + c * c2.x + d * end.x, z: a * p0.z + b * c1.z + c * c2.z + d * end.z });
      }
      pieces.push(pts);
    }
    return pieces;
  });
}

function buildStreams(count: number): Stream[] {
  const r = rng(20261201);
  const trunk: Stream = {
    ...resample(catmull(TRUNK), STEP),
    width: 9,
    trunk: true,
    start: 0,
    dur: 34,
    spacing: 1100,
    phase: 0,
    speed: 34,
  };
  const streams = [trunk];
  let t0 = 5;
  for (let i = 0; i < count; i++) {
    const close = i === 0;
    const u = clamp((i - 0.5 + (r() - 0.5) * 0.6) / Math.max(1, count - 1), 0, 1);
    const joinZ = close ? 1700 : 1500 + 8200 * Math.pow(u, 1.25);
    const side = close ? 1 : (i % 2 === 0 ? 1 : -1) * (r() < 0.18 ? -1 : 1);
    const L = close ? 1900 : 1100 + r() * 1500 + joinZ * 0.18;
    const ji = indexAtZ(trunk, joinZ);
    const J = { x: trunk.xs[ji], z: trunk.zs[ji] };
    let tx = trunk.xs[ji + 1] - trunk.xs[ji - 1];
    let tz = trunk.zs[ji + 1] - trunk.zs[ji - 1];
    const tl = Math.hypot(tx, tz);
    tx /= tl;
    tz /= tl;
    const sz = joinZ - L * (0.7 + r() * 0.25);
    const si = indexAtZ(trunk, sz);
    const sx = trunk.xs[si] + side * (close ? 640 : L * (0.55 + r() * 0.6));
    const p0 = { x: sx, z: sz };
    const p1 = { x: sx + side * L * 0.1 * (r() - 0.3), z: sz + L * 0.38 };
    const p2 = { x: J.x - tx * L * 0.42, z: J.z - tz * L * 0.42 };
    t0 += 2.8 + r() * 2.8;
    const spacing = 520 + r() * 700;
    streams.push({
      ...resample(bezier(p0, p1, p2, J), STEP),
      width: close ? 3.2 : 2.4 + r(),
      trunk: false,
      start: t0,
      dur: 24 + r() * 8,
      spacing,
      phase: r() * spacing,
      speed: 22 + r() * 14,
    });
  }
  return streams;
}

function buildGroundPoints(streams: Stream[], nodeCount: number) {
  const r = rng(4242);
  const clearOf = (x: number, z: number, gap: number) => {
    for (const st of streams) {
      for (let i = 0; i < st.xs.length; i += 3) {
        if (Math.abs(st.zs[i] - z) < gap && Math.abs(st.xs[i] - x) < gap) return false;
      }
    }
    return true;
  };
  const nodes: { x: number; z: number; appear: number; phase: number; size: number }[] = [];
  let guard = 0;
  while (nodes.length < nodeCount && guard++ < 2000) {
    const cz = CONTOURS[Math.floor(r() * (CONTOURS.length - 1))];
    const x = 110 + (r() * 2 - 1) * Math.max(cz - 950, 400) * 0.95;
    const z = cz + x * 0.06;
    if (!clearOf(x, z, 220)) continue;
    if (nodes.some((n) => Math.abs(n.z - z) < 200 && Math.abs(n.x - x) < Math.max(cz - 950, 400) * 0.22)) continue;
    nodes.push({ x, z, appear: 16 + nodes.length * 2.5 + r() * 6, phase: r() * Math.PI * 2, size: 0.8 + r() * 0.5 });
  }
  const specks = Array.from({ length: 320 }, () => {
    const z = 700 + Math.pow(r(), 0.8) * 11000;
    return { x: 110 + (r() * 2 - 1) * Math.max(z - 950, 300) * 1.1, z, a: 0.3 + r() * 0.7 };
  });
  return { nodes, specks };
}

function reachFrame(s: Stream, at: number) {
  const frac = clamp(at / s.len, 0, 1);
  return s.start + (1 - Math.cbrt(1 - frac)) * s.dur;
}

type Box = { x0: number; y0: number; x1: number; y1: number };
const hit = (a: Box, b: Box, m = 14) => a.x0 < b.x1 + m && b.x0 < a.x1 + m && a.y0 < b.y1 + m && b.y0 < a.y1 + m;

// Protect entire left typography + domain audit column so tags only rise cleanly in the open center/right field
const NO_GO: Box[] = [
  { x0: 0, y0: 0, x1: 1040, y1: HORIZON + 60 },
  { x0: 0, y0: HORIZON + 20, x1: 940, y1: FRAME_H },
];

function tagBox(x: number, z: number, camX: number, camZ: number): Box | null {
  const zp = z - camZ;
  if (zp < 460) return null;
  const sc = clamp(1450 / zp, 0.95, 1.5);
  const gx = FRAME_W / 2 + (FOCAL * (x - camX)) / zp;
  const gy = HORIZON + (FOCAL * CAM_H) / zp;
  const top = gy - (POLE_H * FOCAL) / zp - 26 * sc - 34 * sc;
  return { x0: gx - 14 * sc, y0: top, x1: gx - 14 * sc + 225 * sc, y1: gy + 6 };
}

function placeTags(streams: Stream[], tags: ConfluenceTag[], camZ: number): Anchor[] {
  const appear = [40, 48, 57, 64, 75, 86, 94, 100];
  const targets = [1080, 1720, 2420, 3250, 4150, 5100, 5800];
  const camX = 110;
  const candidates: { s: Stream; i: number; zp: number; box: Box }[] = [];
  streams.forEach((st, si) => {
    if (si === 1) return;
    for (let i = 4; i < st.xs.length - 4; i += 4) {
      const box = tagBox(st.xs[i], st.zs[i], camX, camZ);
      if (!box) continue;
      if (box.x0 < 60 || box.x1 > FRAME_W - 40) continue;
      if (reachFrame(st, st.cum[i]) > 92) continue;
      if (NO_GO.some((b) => hit(b, box, 12))) continue;
      candidates.push({ s: st, i, zp: st.zs[i] - camZ, box });
    }
  });
  const chosen: typeof candidates = [];
  for (let k = 0; k < Math.min(tags.length, targets.length); k++) {
    let best: (typeof candidates)[number] | null = null;
    let bestScore = Infinity;
    for (const c of candidates) {
      if (chosen.some((o) => o.s === c.s && Math.abs(o.i - c.i) < 70)) continue;
      if (chosen.some((o) => hit(o.box, c.box, 38))) continue;
      const score = Math.abs(c.zp - targets[k]);
      if (score < bestScore) {
        bestScore = score;
        best = c;
      }
    }
    if (!best || bestScore > 1100) continue;
    chosen.push(best);
  }
  return chosen.map(({ s: st, i }, k) => ({
    x: st.xs[i],
    z: st.zs[i],
    appear: Math.max(appear[k], reachFrame(st, st.cum[i]) + 2),
    tag: tags[k],
  }));
}

function toRgb(color: string, probe: CanvasRenderingContext2D): [number, number, number] {
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = "#000";
  probe.fillStyle = color;
  probe.fillRect(0, 0, 1, 1);
  const d = probe.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2]];
}
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const css = (c: number[]) => `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
const clearOf = (c: number[]) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, 0)`;

type Palette = {
  bg: string;
  fg: string;
  line: string;
  trunk: string;
  pulse: string;
  glow: string;
  clear: string;
  dark: boolean;
};

export default function DataConfluenceHero({
  eyebrow = "TangentCore · AI Search & Agency OS",
  titleLines = ["Every AI engine", "converges here."],
  description = "Benchmark 6 AI search engines per client, fix schema gaps, and win retainers with live proof.",
  primaryAction = { label: "Run Live Audit", href: "/dashboard/aeo" },
  secondaryAction = { label: "See how it works", href: "#capabilities" },
  tags = DEFAULT_TAGS,
  tributaries = 9,
  flowSpeed = 1,
  groundPoints = 16,
  depthBlur = 11,
  glow = 0.72,
  cameraTravel = 950,
  showTags = true,
  accentColor = "#E5A956",
  mode = "light",
  domainValue,
  onDomainChange,
  onDomainAudit,
  className = "",
}: DataConfluenceHeroProps) {
  const rootRef = useRef<HTMLElement>(null);
  const farRef = useRef<HTMLCanvasElement>(null);
  const midRef = useRef<HTMLCanvasElement>(null);
  const nearRef = useRef<HTMLCanvasElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [blurScale, setBlurScale] = useState(1);
  const [localDomain, setLocalDomain] = useState("");
  const currentDomain = domainValue ?? localDomain;

  const updateDomain = (next: string) => {
    if (domainValue === undefined) setLocalDomain(next);
    onDomainChange?.(next);
  };

  const handleAuditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = currentDomain
      .trim()
      .toLowerCase()
      .replace(/^(https?:\/\/)?(www\.)?/, "")
      .replace(/\/$/, "");
    if (!cleaned) return;
    await soundEngine.tryUnlock();
    soundEngine.playUiTick();
    onDomainAudit?.(cleaned);
  };

  const count = Math.round(clamp(tributaries, 4, 16));
  const streams = useMemo(() => buildStreams(count), [count]);
  const nodeCount = Math.round(clamp(groundPoints, 0, 40));
  const contours = useMemo(() => buildContours(streams[0]), [streams]);
  const ground = useMemo(() => buildGroundPoints(streams, nodeCount), [streams, nodeCount]);
  const anchors = useMemo(() => placeTags(streams, tags, cameraTravel), [streams, tags, cameraTravel]);

  const live = useRef({ flowSpeed, glow, cameraTravel, showTags, accentColor, mode });
  live.current = { flowSpeed, glow, cameraTravel, showTags, accentColor, mode };

  useEffect(() => {
    const root = rootRef.current;
    const canvases = [farRef.current, midRef.current, nearRef.current];
    if (!root || canvases.some((c) => !c)) return;
    const [far, mid, near] = canvases.map((c) => c!.getContext("2d")!);
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const maxN = Math.max(...streams.map((st) => st.xs.length)) + 2;
    const bufX = new Float32Array(maxN);
    const bufY = new Float32Array(maxN);
    const bufZ = new Float32Array(maxN);
    const bufS = new Float32Array(maxN);
    const bufW = new Float32Array(maxN);
    const bufNX = new Float32Array(maxN);
    const bufNY = new Float32Array(maxN);

    let W = 0,
      H = 0,
      dpr = 1,
      scale = 1,
      offX = 0,
      offY = 0;
    let palette: Palette;
    let paletteKey = "";
    const tagWidths = new Map<string, number>();
    const monoFont = '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    const sansFont = '"Inter", system-ui, -apple-system, sans-serif';
    const chimedTags = new Set<string>();
    let lastChimeMs = 0;

    const readPalette = () => {
      const dark = live.current.mode === "dark";
      const key = `${dark}|${live.current.accentColor}`;
      if (key === paletteKey) return;
      paletteKey = key;
      const bg = toRgb(dark ? "#090A0D" : "#FBF8F2", probe);
      const fg = toRgb(dark ? "#F5F2EB" : "#17181C", probe);
      const accent = toRgb(live.current.accentColor, probe);
      const bronze = toRgb("#B9732F", probe);
      palette = {
        bg: css(bg),
        fg: css(fg),
        dark,
        line: css(dark ? mix(fg, accent, 0.34) : mix(fg, bronze, 0.32)),
        trunk: css(dark ? accent : mix(bronze, accent, 0.38)),
        pulse: css(dark ? mix(accent, [255, 244, 214], 0.45) : mix(accent, [255, 245, 224], 0.3)),
        glow: css(accent),
        clear: clearOf(dark ? accent : mix(bronze, accent, 0.38)),
      };
    };

    const measure = () => {
      tagWidths.clear();
      for (const a of anchors) {
        mid.font = `600 17px ${monoFont}`;
        const idW = mid.measureText(a.tag.id).width;
        mid.font = `500 17px ${sansFont}`;
        const labelW = mid.measureText(a.tag.label).width;
        tagWidths.set(a.tag.id, 18 + 10 + 8 + idW + 10 + labelW + 16);
      }
    };

    const resize = () => {
      const rect = root.getBoundingClientRect();
      W = rect.width;
      H = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      scale = Math.max(W / FRAME_W, H / FRAME_H);
      const aspect = W / Math.max(1, H);
      const focusX = FRAME_W / 2 + 120 * clamp((1.5 - aspect) / 1, 0, 1);
      offX = W / 2 - focusX * scale;
      offY = H * 0.39 - HORIZON * scale;
      for (const c of canvases) {
        c!.width = Math.round(W * dpr);
        c!.height = Math.round(H * dpr);
      }
      setBlurScale(scale);
    };

    const draw = (f: number) => {
      readPalette();
      const L = live.current;
      const camT = cameraEase(clamp(f / INTRO, 0, 1));
      const camZ = L.cameraTravel * camT;
      const camX = -140 + 250 * camT;
      const glowK = L.glow * (palette.dark ? 1.15 : 0.72);
      const flowF = Math.max(0, f) * L.flowSpeed;
      const FCH = FOCAL * CAM_H;

      for (const ctx of [far, mid, near]) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * offX, dpr * offY);
        ctx.lineCap = "butt";
        ctx.globalCompositeOperation = palette.dark ? "lighter" : "source-over";
      }

      const vpx = FRAME_W / 2 + FOCAL * (450 / 1600);
      const haze = far.createLinearGradient(0, HORIZON - 70, 0, HORIZON + 120);
      haze.addColorStop(0, palette.clear);
      haze.addColorStop(0.4, palette.trunk);
      haze.addColorStop(1, palette.clear);
      far.globalAlpha = palette.dark ? 0.08 : 0.06;
      far.fillStyle = haze;
      far.fillRect(-FRAME_W, HORIZON - 70, FRAME_W * 3, 190);

      const sky = 0.55 + 0.45 * smooth(0, INTRO, f);
      far.save();
      far.translate(vpx, HORIZON);
      far.scale(2.1, 1);
      const halo = far.createRadialGradient(0, 0, 0, 0, 0, 420);
      halo.addColorStop(0, palette.trunk);
      halo.addColorStop(0.45, palette.trunk);
      halo.addColorStop(1, palette.clear);
      far.globalAlpha = (palette.dark ? 0.18 : 0.12) * sky * clamp(L.glow, 0, 2);
      far.fillStyle = halo;
      far.fillRect(-420, -420, 840, 420);
      far.restore();

      const hz = far.createLinearGradient(-200, 0, FRAME_W + 200, 0);
      hz.addColorStop(0, palette.clear);
      hz.addColorStop(clamp(vpx / FRAME_W, 0.2, 0.8), palette.trunk);
      hz.addColorStop(1, palette.clear);
      far.globalAlpha = (palette.dark ? 0.38 : 0.34) * sky;
      far.fillStyle = hz;
      far.fillRect(-200, HORIZON - 0.75, FRAME_W + 400, 1.5);

      const contourA = smooth(4, 50, f);
      if (contourA > 0) {
        CONTOURS.forEach((cz, ci) => {
          const ctx = cz - camZ < FAR_Z ? mid : far;
          ctx.strokeStyle = palette.fg;
          ctx.beginPath();
          for (const piece of contours[ci]) {
            let started = false;
            for (const pt of piece) {
              const zp = pt.z - camZ;
              if (zp < CLIP_Z) {
                started = false;
                continue;
              }
              const sx = FRAME_W / 2 + (FOCAL * (pt.x - camX)) / zp;
              const sy = HORIZON + FCH / zp;
              if (started) ctx.lineTo(sx, sy);
              else ctx.moveTo(sx, sy);
              started = true;
            }
          }
          const zc = cz - camZ;
          ctx.globalAlpha = contourA * (palette.dark ? 0.14 : 0.13) * clamp(1 - (zc - 3000) / 9000, 0.25, 1);
          ctx.lineWidth = clamp(1.4 * (1500 / Math.max(zc, 300)), 0.5, 1.6);
          ctx.setLineDash([10, 9]);
          ctx.stroke();
          ctx.setLineDash([]);
        });
      }

      far.fillStyle = palette.fg;
      for (const [dx, dy, dz] of DUST) {
        const zp = dz - camZ;
        if (zp < 300) continue;
        const sx = FRAME_W / 2 + (FOCAL * (dx - camX)) / zp;
        const sy = HORIZON + (FOCAL * (CAM_H - dy)) / zp;
        const twinkle = 0.6 + 0.4 * Math.sin(f / 22 + dx);
        far.globalAlpha = (palette.dark ? 0.34 : 0.22) * twinkle * clamp(2200 / zp, 0.2, 1);
        const r = clamp(1800 / zp, 0.8, 2.2);
        far.fillRect(sx - r / 2, sy - r / 2, r, r);
      }

      const speckA = smooth(0, 40, f);
      for (const sp of ground.specks) {
        const zp = sp.z - camZ;
        if (zp < 260) continue;
        const ctx = zp < FAR_Z ? mid : far;
        const sx = FRAME_W / 2 + (FOCAL * (sp.x - camX)) / zp;
        const sy = HORIZON + FCH / zp;
        const r = clamp(1400 / zp, 0.7, 2);
        ctx.globalAlpha = speckA * sp.a * (palette.dark ? 0.42 : 0.28) * clamp(1 - (zp - 4000) / 9000, 0.3, 1);
        ctx.fillStyle = palette.fg;
        ctx.fillRect(sx - r / 2, sy - r / 2, r, r);
      }

      for (const nd of ground.nodes) {
        const zp = nd.z - camZ;
        if (zp < 300) continue;
        const on = smooth(nd.appear, nd.appear + 16, f);
        if (on <= 0) continue;
        const ctx = zp < NEAR_Z ? near : zp < FAR_Z ? mid : far;
        const sx = FRAME_W / 2 + (FOCAL * (nd.x - camX)) / zp;
        const sy = HORIZON + FCH / zp;
        const core = clamp((nd.size * 7000) / zp, 2.4, 8);
        const breathe = 0.75 + 0.25 * Math.sin(f / 26 + nd.phase);
        const halo = core * 5;
        const gr = ctx.createRadialGradient(sx, sy, 0, sx, sy, halo);
        gr.addColorStop(0, palette.glow);
        gr.addColorStop(0.3, palette.glow);
        gr.addColorStop(1, palette.clear);
        const depthA = clamp(1 - (zp - 5000) / 8000, 0.35, 1);
        ctx.globalAlpha = on * breathe * depthA * (palette.dark ? 0.85 : 0.6) * clamp(L.glow, 0.3, 2);
        ctx.fillStyle = gr;
        ctx.fillRect(sx - halo, sy - halo, halo * 2, halo * 2);
        ctx.globalAlpha = on * depthA * (palette.dark ? 0.95 : 0.88);
        ctx.fillStyle = palette.dark ? palette.pulse : palette.trunk;
        ctx.beginPath();
        ctx.arc(sx, sy, core / 2, 0, Math.PI * 2);
        ctx.fill();
      }

      const vpA = smooth(TITLE_AT, TITLE_AT + 40, f) * clamp(L.glow, 0, 2);
      if (vpA > 0) {
        const breathe = 0.9 + 0.1 * Math.sin(f / 30);
        const gr = far.createRadialGradient(vpx, HORIZON, 0, vpx, HORIZON, 340);
        gr.addColorStop(0, palette.pulse);
        gr.addColorStop(0.14, palette.trunk);
        gr.addColorStop(1, palette.clear);
        far.globalAlpha = 0.55 * vpA * breathe * (palette.dark ? 1 : 0.62);
        far.fillStyle = gr;
        far.fillRect(vpx - 340, HORIZON - 340, 680, 680);
        const flare = far.createLinearGradient(vpx - 520, 0, vpx + 520, 0);
        flare.addColorStop(0, palette.clear);
        flare.addColorStop(0.5, palette.pulse);
        flare.addColorStop(1, palette.clear);
        far.globalAlpha = 0.65 * vpA * breathe;
        far.fillStyle = flare;
        far.fillRect(vpx - 520, HORIZON - 1, 1040, 2);
      }

      for (const st of streams) {
        const g = outCubic((f - st.start) / st.dur);
        if (g <= 0) continue;
        const visLen = g * st.len;
        const pulseOn = clamp((f - st.start - st.dur) / 20, 0, 1);
        const head = flowF * st.speed + st.phase;
        const base = st.trunk ? 1 : 0.64;
        const color = st.trunk ? palette.trunk : palette.line;
        const n = st.xs.length;

        let m = 0;
        for (let i = 0; i < n && st.cum[i] < visLen; i++) {
          bufS[m] = st.cum[i];
          bufZ[m] = st.zs[i] - camZ;
          bufX[m] = st.xs[i];
          m++;
        }
        if (m === 0) continue;
        if (visLen < st.len && m < n) {
          const i = m - 1;
          const t = (visLen - st.cum[i]) / (st.cum[i + 1] - st.cum[i]);
          bufS[m] = visLen;
          bufX[m] = st.xs[i] + (st.xs[i + 1] - st.xs[i]) * t;
          bufZ[m] = st.zs[i] + (st.zs[i + 1] - st.zs[i]) * t - camZ;
          m++;
        }
        for (let k = 0; k < m; k++) {
          const zp = bufZ[k];
          if (zp < CLIP_Z) continue;
          bufX[k] = FRAME_W / 2 + (FOCAL * (bufX[k] - camX)) / zp;
          bufY[k] = HORIZON + FCH / zp;
          bufW[k] = ((st.width * FOCAL) / zp / 2) * (1 + 0.3 * (1 - smooth(NEAR_Z - 160, NEAR_Z + 160, zp)));
        }
        for (let k = 0; k < m; k++) {
          if (bufZ[k] < CLIP_Z) continue;
          const pk = k > 0 && bufZ[k - 1] >= CLIP_Z ? k - 1 : k;
          const nk = k < m - 1 ? k + 1 : k;
          let dx = bufX[nk] - bufX[pk];
          let dy = bufY[nk] - bufY[pk];
          const dl = Math.hypot(dx, dy) || 1;
          dx /= dl;
          dy /= dl;
          bufNX[k] = -dy;
          bufNY[k] = dx;
        }
        const quad = (ctx: CanvasRenderingContext2D, k: number, mul: number, add: number) => {
          const ha = Math.max(bufW[k] * mul + add, 0.35);
          const hb = Math.max(bufW[k + 1] * mul + add, 0.35);
          ctx.beginPath();
          ctx.moveTo(bufX[k] + bufNX[k] * ha, bufY[k] + bufNY[k] * ha);
          ctx.lineTo(bufX[k + 1] + bufNX[k + 1] * hb, bufY[k + 1] + bufNY[k + 1] * hb);
          ctx.lineTo(bufX[k + 1] - bufNX[k + 1] * hb, bufY[k + 1] - bufNY[k + 1] * hb);
          ctx.lineTo(bufX[k] - bufNX[k] * ha, bufY[k] - bufNY[k] * ha);
          ctx.closePath();
          ctx.fill();
        };

        for (let k = 0; k < m - 1; k++) {
          const za = bufZ[k];
          const zb = bufZ[k + 1];
          if (za < CLIP_Z || zb < CLIP_Z) continue;
          const zm = (za + zb) / 2;
          const wNear = 1 - smooth(NEAR_Z - 160, NEAR_Z + 160, zm);
          const wFar = smooth(FAR_Z - 250, FAR_Z + 250, zm);
          const wMid = Math.max(0, 1 - wNear - wFar);
          const fade = clamp(1 - (zm - FAR_Z) / 7000, 0.06, 1);
          const a = base * fade;

          let pulse = 0;
          if (pulseOn > 0 && zm > 1300) {
            const dd = mod(head - bufS[k], st.spacing);
            const pw = st.trunk ? 240 : 170;
            if (dd < pw) pulse = (1 - dd / pw) ** 2 * pulseOn * smooth(1300, 2200, zm);
          }

          for (let li = 0; li < 3; li++) {
            const weight = li === 0 ? wNear : li === 1 ? wMid : wFar;
            if (weight < 0.01) continue;
            const ctx = li === 0 ? near : li === 1 ? mid : far;
            ctx.fillStyle = color;
            if (glowK > 0 && zm < 7000) {
              ctx.globalAlpha = a * weight * (st.trunk ? 0.24 : 0.13) * glowK;
              quad(ctx, k, st.trunk ? 3.2 : 3.4, 1);
            }
            ctx.globalAlpha = a * weight * (palette.dark ? 0.88 : 0.94);
            quad(ctx, k, 1, 0);
            if (pulse > 0.01) {
              ctx.globalAlpha = pulse * weight * (palette.dark ? 0.98 : 0.88);
              ctx.fillStyle = palette.pulse;
              quad(ctx, k, 1.25, 0.25);
            }
          }
        }
        const last = m - 1;
        const tip: [number, number, number] | null = bufZ[last] >= CLIP_Z ? [bufX[last], bufY[last], bufZ[last]] : null;

        if (g < 1 && tip) {
          const [tx, ty, tz] = tip;
          const ctx = tz < NEAR_Z ? near : tz > FAR_Z ? far : mid;
          const rad = clamp((30 * FOCAL) / tz, 4, 70);
          const grad = ctx.createRadialGradient(tx, ty, 0, tx, ty, rad);
          grad.addColorStop(0, palette.pulse);
          grad.addColorStop(1, palette.clear);
          ctx.globalAlpha = palette.dark ? 0.92 : 0.68;
          ctx.fillStyle = grad;
          ctx.fillRect(tx - rad, ty - rad, rad * 2, rad * 2);
        }
      }

      if (!L.showTags) return;

      mid.globalCompositeOperation = "source-over";
      const visible = anchors
        .map((a) => ({ a, zp: a.z - camZ }))
        .filter(({ a, zp }) => zp > 420 && f >= a.appear)
        .sort((p, q) => q.zp - p.zp);

      for (const { a, zp } of visible) {
        if (!chimedTags.has(a.tag.id)) {
          chimedTags.add(a.tag.id);
          const nowMs = performance.now();
          if (!reduced && visible && soundEngine.isUnlocked() && nowMs - lastChimeMs > 300) {
            lastChimeMs = nowMs;
            soundEngine.playSignalPop();
          }
        }

        const k = clamp((f - a.appear) / 14, 0, 1);
        const sc = clamp(1450 / zp, 0.92, 1.48);
        const gx = FRAME_W / 2 + (FOCAL * (a.x - camX)) / zp;
        const gy = HORIZON + FCH / zp;
        const pole = (POLE_H * outCubic(k) * FOCAL) / zp + 24 * sc * outCubic(k);
        const topY = gy - pole;
        const fade = clamp(1 - (zp - 3800) / 3000, 0.4, 1);
        const pin = 8 * sc;
        const baseW = tagWidths.get(a.tag.id) ?? 190;
        const capX = gx - 14 * sc;
        if (capX * scale + offX < 8 || (capX + baseW * sc) * scale + offX > W - 8) continue;

        mid.globalAlpha = fade;
        mid.fillStyle = a.tag.color ?? palette.trunk;
        mid.fillRect(gx - pin / 2, gy - pin / 2, pin, pin);

        mid.globalAlpha = 0.55 * fade;
        mid.strokeStyle = palette.fg;
        mid.lineWidth = 1.4 * sc;
        mid.beginPath();
        mid.moveTo(gx, gy - pin / 2);
        mid.lineTo(gx, topY);
        mid.stroke();

        const ca = smooth(0.35, 1, k) * fade;
        if (ca <= 0) continue;
        const h = 30 * sc;
        const w = baseW * sc;
        const x = gx - 14 * sc;
        const y = topY - h - 2 * sc + (1 - outCubic(k)) * 8 * sc;

        mid.globalAlpha = ca * (palette.dark ? 0.88 : 0.94);
        mid.fillStyle = palette.dark ? "#14161D" : "#FFFFFF";
        mid.beginPath();
        mid.roundRect(x, y, w, h, h / 2);
        mid.fill();
        mid.globalAlpha = ca * (palette.dark ? 0.35 : 0.16);
        mid.strokeStyle = palette.dark ? "#E5A956" : palette.fg;
        mid.lineWidth = 1 * sc;
        mid.stroke();

        mid.globalAlpha = ca;
        mid.fillStyle = a.tag.color ?? palette.trunk;
        mid.beginPath();
        mid.arc(x + 17 * sc, y + h / 2, 4 * sc, 0, Math.PI * 2);
        mid.fill();

        mid.textBaseline = "middle";
        mid.font = `600 ${17 * sc}px ${monoFont}`;
        mid.globalAlpha = ca * 0.62;
        mid.fillStyle = palette.fg;
        const idX = x + 30 * sc;
        mid.fillText(a.tag.id, idX, y + h / 2 + 0.5 * sc);
        const idW = mid.measureText(a.tag.id).width;
        mid.font = `500 ${17 * sc}px ${sansFont}`;
        mid.globalAlpha = ca;
        mid.fillText(a.tag.label, idX + idW + 10 * sc, y + h / 2 + 0.5 * sc);
      }
    };

    resize();
    readPalette();
    measure();

    let frame = 0;
    let raf = 0;
    let last = 0;
    let visible = true;
    const end = INTRO + 30;

    const tick = (now: number) => {
      const dt = last ? Math.min(now - last, 50) : 16;
      last = now;
      frame += (dt / 1000) * 30;
      draw(frame);
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (reduced || raf || !visible || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const revealTimer = window.setTimeout(() => setRevealed(true), reduced ? 0 : (TITLE_AT / 30) * 1000);
    if (reduced) draw(end);
    else start();

    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) draw(end);
    });
    ro.observe(root);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(root);
    const mo = new MutationObserver(() => {
      paletteKey = "";
      if (reduced) draw(end);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);

    return () => {
      stop();
      window.clearTimeout(revealTimer);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [streams, anchors, ground, contours, mode]);

  const words = titleLines.map((line) => line.split(" "));
  let wordIndex = 0;
  const rise = (i: number, extra = 0): CSSProperties => ({
    transitionDelay: `${i * 70 + extra}ms`,
  });

  const isDark = mode === "dark";

  return (
    <section
      ref={rootRef}
      data-dch-root=""
      data-mode={mode}
      onClick={() => {
        void soundEngine.tryUnlock();
      }}
      className={`relative isolate flex h-full min-h-[600px] w-full overflow-hidden transition-colors duration-300 ${
        isDark ? "bg-[#090A0D] text-[#F5F2EB]" : "bg-[#FBF8F2] text-[#17181C]"
      } ${className}`}
      style={
        {
          "--dch-ink": isDark ? accentColor : "#B9732F",
        } as CSSProperties
      }
    >
      <canvas
        ref={farRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ filter: `blur(${1.2 * blurScale}px)` }}
      />
      <canvas ref={midRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
      <canvas
        ref={nearRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ filter: `blur(${depthBlur * blurScale}px)` }}
      />

      {/* Soft Carbon / Ivory radial scrim behind top-left & bottom-left typography for razor-sharp contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isDark
            ? "radial-gradient(92% 62% at 0% 0%, rgba(9, 10, 13, 0.88) 0%, transparent 62%), radial-gradient(78% 62% at 0% 100%, rgba(9, 10, 13, 0.96) 0%, rgba(9, 10, 13, 0.85) 44%, transparent 78%)"
            : "radial-gradient(92% 62% at 0% 0%, rgba(251, 248, 242, 0.88) 0%, transparent 62%), radial-gradient(78% 62% at 0% 100%, rgba(251, 248, 242, 0.96) 0%, rgba(251, 248, 242, 0.86) 44%, transparent 78%)",
        }}
      />

      <div className="relative z-10 flex w-full flex-col justify-between gap-8 px-6 pt-[clamp(2rem,5.5vh,4rem)] pb-[clamp(2rem,5.5vh,3.75rem)] sm:px-10 lg:px-16">
        <div>
          <p
            className={`mb-4 inline-flex items-center gap-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[color:var(--dch-ink)] transition-[opacity,transform] duration-700 ease-out ${
              revealed ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-[color:var(--dch-ink)] shadow-[0_0_10px_rgba(229,169,86,0.6)]" />
            {eyebrow}
          </p>
          <h1 className="font-display text-[clamp(2.5rem,5.2vw,5.25rem)] leading-[0.98] font-extrabold tracking-[-0.035em] text-balance">
            {words.map((line, li) => (
              <span key={li} className={li === 1 ? "block text-[color:var(--dch-ink)]" : "block"}>
                {line.map((word, wi) => {
                  const i = wordIndex++;
                  return (
                    <span key={wi} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                      <span
                        className={`inline-block transition-[opacity,transform] duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          revealed ? "translate-y-0 opacity-100" : "translate-y-[0.9em] opacity-0"
                        }`}
                        style={rise(i)}
                      >
                        {word}
                      </span>
                      {wi < line.length - 1 ? "\u00A0" : null}
                    </span>
                  );
                })}
              </span>
            ))}
          </h1>
        </div>

        <div className="max-w-[28.5rem]">
          <p
            className={`text-sm leading-relaxed transition-[opacity,transform] duration-700 ease-out sm:text-[15px] ${
              isDark ? "text-[#B7B7B5]" : "text-[#524B42]"
            } ${revealed ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}
            style={rise(wordIndex, 220)}
          >
            {description}
          </p>

          <div
            className={`mt-4 space-y-2.5 transition-[opacity,transform] duration-700 ease-out ${
              revealed ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
            }`}
            style={rise(wordIndex, 340)}
          >
            {/* Interactive Live Domain Audit Bar (wired to TangentCore LeadCaptureModal) */}
            {onDomainAudit ? (
              <form
                onSubmit={handleAuditSubmit}
                className={`flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-1.5 rounded-2xl border backdrop-blur-md shadow-xl transition-colors ${
                  isDark
                    ? "bg-[#14161D]/90 border-[#E5A956]/25 focus-within:border-[#E5A956]/70"
                    : "bg-white/95 border-[#D6CCBD] focus-within:border-[#B9732F]"
                }`}
              >
                <div className="flex items-center gap-2.5 flex-1 min-w-0 px-3 py-2 sm:py-0">
                  <Globe className="w-4 h-4 shrink-0 text-[color:var(--dch-ink)]" aria-hidden="true" />
                  <input
                    type="text"
                    value={currentDomain}
                    onChange={(e) => updateDomain(e.target.value)}
                    placeholder="Enter client domain (e.g. acme.com)…"
                    aria-label="Enter website domain to audit"
                    className={`w-full bg-transparent text-sm font-medium outline-none ${
                      isDark ? "text-[#F5F2EB] placeholder:text-[#8C8980]" : "text-[#17181C] placeholder:text-[#6E685F]"
                    }`}
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl luxury-btn-primary px-5 text-sm whitespace-nowrap cursor-pointer"
                >
                  <span>{primaryAction.label}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={primaryAction.href}
                  className="inline-flex h-11 items-center gap-2 rounded-xl luxury-btn-primary px-6 text-sm"
                >
                  <span>{primaryAction.label}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/dashboard/aeo"
                onClick={() => soundEngine.playUiTick()}
                className={`inline-flex h-10 items-center gap-2 rounded-full border px-5 text-xs font-bold backdrop-blur-sm transition-colors ${
                  isDark
                    ? "border-white/15 bg-[#14161D]/75 text-[#F5F2EB] hover:border-[#E5A956]/50 hover:bg-[#1B1D26]"
                    : "border-[#D6CCBD] bg-white/80 text-[#17181C] hover:border-[#B9732F] hover:bg-white"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[color:var(--dch-ink)]" />
                <span>Open GEO Studio</span>
              </Link>
              <a
                href={secondaryAction.href}
                onClick={() => soundEngine.playUiTick()}
                className={`inline-flex h-10 items-center rounded-full border px-5 text-xs font-semibold backdrop-blur-sm transition-colors ${
                  isDark
                    ? "border-white/10 bg-transparent text-[#B7B7B5] hover:text-white hover:bg-white/5"
                    : "border-[#E5E3DF] bg-transparent text-[#524B42] hover:text-[#17181C] hover:bg-black/5"
                }`}
              >
                {secondaryAction.label}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
