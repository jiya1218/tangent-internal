// TangentCore Prompt Bond — adapted from 000h by Cojeev (MIT licence)
"use client";

import * as React from "react";
import { type ClassValue, clsx } from "clsx";
import {
  animate,
  type AnimationPlaybackControls,
  type AnimationSequence,
  cancelFrame,
  frame,
  motion,
} from "framer-motion";
import { twMerge } from "tailwind-merge";
import { soundEngine } from "@/lib/sound-engine";

// ---- utils ----
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ---- Motion visibility & controls ----
function subscribePreferences(listener: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", listener);
  document.addEventListener("visibilitychange", listener);
  return () => {
    media.removeEventListener("change", listener);
    document.removeEventListener("visibilitychange", listener);
  };
}

const readPreferences = () =>
  document.visibilityState === "visible" &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function useMotionVisibility(ref: React.RefObject<Element | null>, mountedElement?: Element | null) {
  const enabled = React.useSyncExternalStore(subscribePreferences, readPreferences, () => false);
  const [inView, setInView] = React.useState(false);

  React.useEffect(() => {
    const element = mountedElement ?? ref.current;
    if (!element) {
      setInView(false);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.1,
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, mountedElement]);

  return { enabled, inView };
}

const BUTTON =
  "v-btn [display:inline-flex] items-center justify-center gap-[var(--s-2)] rounded-[var(--r-pill)] font-[number:var(--fw-control)] whitespace-nowrap motion-safe:active:[transform:translateY(1px)] -ghost bg-transparent text-[color:var(--v-text)] hover:bg-[var(--v-beige)] py-0";
const SIZE = {
  default: "h-[var(--ctl-md)] px-[var(--s-5)] text-[length:var(--fs-control)]",
  sm: "-sm h-[var(--ctl-sm)] px-[var(--s-4)] text-[length:var(--fs-small)]",
};

type ButtonProps = React.ComponentProps<"button"> & { size?: keyof typeof SIZE };

function Button({
  size = "default",
  className,
  disabled,
  type = "button",
  onClick,
  ...props
}: ButtonProps) {
  return (
    <button
      data-slot="button"
      data-part="root"
      data-state={disabled ? "disabled" : "rest"}
      type={type}
      disabled={disabled}
      aria-disabled={disabled || undefined}
      onClick={(event) => {
        if (disabled) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
      className={cn(BUTTON, SIZE[size], "leading-none", className)}
      {...props}
    />
  );
}

function InputControl({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      data-slot="input-control"
      data-part="input"
      className={cn(
        "min-w-0 flex-1 h-full [border:0] bg-transparent [outline:0] [padding:1px_2px] placeholder:text-[color:var(--v-text-2)]",
        className
      )}
      {...props}
    />
  );
}

function BubbleMe({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="bubble-content"
      data-part="content"
      className={cn(
        "v-bubble [display:inline-block] [max-width:min(80%,52ch)] [padding:var(--s-3)_var(--s-4)_var(--s-3)] [font-size:var(--fs-control)] [line-height:1.4] [overflow-wrap:anywhere] [position:relative] -me [background:var(--v-pink)] [border-radius:var(--r-card)_var(--r-card)_var(--r-xs)_var(--r-card)] [color:var(--v-on-accent)]",
        className
      )}
      {...props}
    />
  );
}

export type ThemeMode = "light" | "dark";

function applyTheme(mode: ThemeMode, quiet = false) {
  const root = document.documentElement;
  if (root.dataset.mode === mode) return;
  const set = () => {
    root.dataset.mode = mode;
  };
  const still = quiet || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || typeof document.startViewTransition !== "function") set();
  else document.startViewTransition(set);
}

const SUN =
  "M12 5C15.866 5 19 8.134 19 12C19 15.866 15.866 19 12 19C8.134 19 5 15.866 5 12C5 8.134 8.134 5 12 5Z";
const MOON =
  "M18.9 15.2C17.2 19.3 12.9 21.2 8.8 19.4C4.7 17.6 2.7 13 4.4 8.8C5.4 6.2 7.7 4.3 10.4 3.8C8.1 10.4 12.3 16.8 18.9 15.2Z";
const SPRING = { type: "spring", stiffness: 360, damping: 32, mass: 0.85 } as const;

function ThemeToggle({
  mode,
  onModeChange,
  responsive = false,
}: {
  mode: ThemeMode;
  onModeChange: (mode: ThemeMode) => void;
  responsive?: boolean;
}) {
  const quiet = !React.useSyncExternalStore(subscribePreferences, readPreferences, () => false);
  const dark = mode === "dark";
  const transition = quiet ? { duration: 0 } : SPRING;
  return (
    <Button
      size="sm"
      data-label="visible"
      data-responsive={responsive}
      role="switch"
      aria-checked={dark}
      aria-label="Dark appearance"
      title={`Switch to ${dark ? "light" : "dark"} theme`}
      className="v-theme-toggle"
      onClick={() => {
        soundEngine.playUiTick();
        onModeChange(dark ? "light" : "dark");
      }}
      data-slot="theme-toggle"
    >
      <svg
        data-slot="theme-toggle-icon"
        viewBox="0 0 24 24"
        width="22"
        height="22"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <motion.g
          initial={false}
          animate={{ rotate: dark ? 45 : 0 }}
          transition={transition}
          style={{ transformOrigin: "12px 12px" }}
        >
          {Array.from({ length: 8 }, (_, i) => (
            <motion.path
              key={i}
              d="M12 1.5V3"
              transform={`rotate(${i * 45} 12 12)`}
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              initial={false}
              animate={{ pathLength: dark ? 0 : 1, opacity: dark ? 0 : 1 }}
              transition={{ duration: quiet ? 0 : 0.2, delay: quiet ? 0 : i * 0.015 }}
            />
          ))}
        </motion.g>
        <motion.path
          initial={false}
          d={dark ? MOON : SUN}
          animate={{ d: dark ? MOON : SUN, rotate: dark ? -12 : 0 }}
          transition={transition}
          fill="currentColor"
          style={{ transformOrigin: "12px 12px" }}
        />
      </svg>
      <span className="v-theme-toggle__label">{dark ? "Dark" : "Light"}</span>
    </Button>
  );
}

// ---- Lucide path geometry icons ----
type IconPart = string | [tag: "rect" | "circle", attrs: Record<string, string>];
const geometry: Record<string, IconPart[]> = {
  brain: [
    "M12 18V5",
    "M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4",
    "M17.598 6.5A3 3 0 1 0 12 5a3 3 0 1 0-5.598 1.5",
    "M17.997 5.125a4 4 0 0 1 2.526 5.77",
    "M18 18a4 4 0 0 0 2-7.464",
    "M19.967 17.483A4 4 0 1 1 12 18a4 4 0 1 1-7.967-.517",
    "M6 18a4 4 0 0 1-2-7.464",
    "M6.003 5.125a4 4 0 0 0-2.526 5.77",
  ],
  bot: [
    "M12 8V4H8",
    ["rect", { width: "16", height: "12", x: "4", y: "8", rx: "2" }],
    "M2 14h2",
    "M20 14h2",
    "M15 13v2",
    "M9 13v2",
  ],
  file: ["M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z", "M14 3v5h5"],
  "file-text": [
    "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
    "M14 2v5a1 1 0 0 0 1 1h5",
    "M10 9H8",
    "M16 13H8",
    "M16 17H8",
  ],
  sparkles: [
    "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",
    "M20 2v4",
    "M22 4h-4",
    ["circle", { cx: "4", cy: "20", r: "2" }],
  ],
  users: [
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
    "M16 3.128a4 4 0 0 1 0 7.744",
    "M22 21v-2a4 4 0 0 0-3-3.87",
    ["circle", { cx: "9", cy: "7", r: "4" }],
  ],
  bookmark: [
    "M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z",
  ],
  zap: [
    "M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z",
  ],
  check: ["M20 6 9 17l-5-5"],
  play: [
    "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
  ],
  pause: [
    ["rect", { x: "14", y: "3", width: "5", height: "18", rx: "1" }],
    ["rect", { x: "5", y: "3", width: "5", height: "18", rx: "1" }],
  ],
  "arrow-right": ["M5 12h14", "m12 5 7 7-7 7"],
};

type PartMotion = {
  parts: "glyph" | number[];
  move?: [number, number];
  scale?: [number, number];
  pivot?: [number, number];
  trace?: boolean;
  delay?: number;
};

const recipes: Record<string, PartMotion[]> = {
  "file-text": [
    { parts: [2], trace: true },
    { parts: [3], trace: true, delay: 0.1 },
    { parts: [4], trace: true, delay: 0.2 },
  ],
  sparkles: [
    { parts: [1, 2], scale: [0.2, 0.2], pivot: [20, 4] },
    { parts: [3], scale: [0.18, 0.18], pivot: [4, 20], delay: 0.18 },
  ],
  users: [{ parts: [1, 2], move: [1, 0] }],
  bookmark: [{ parts: "glyph", move: [0, 1.5] }],
  zap: [{ parts: [0], trace: true }],
  check: [{ parts: [0], trace: true }],
  play: [{ parts: "glyph", move: [1.4, 0], scale: [-0.07, -0.07] }],
  pause: [
    { parts: [0], move: [-1.2, 0] },
    { parts: [1], move: [1.2, 0] },
  ],
  "arrow-right": [{ parts: "glyph", move: [2.5, 0] }],
};

type Frame = Record<string, { transform?: string; draw?: number }>;

function recipeFrame(motions: PartMotion[], p: number): Frame {
  const frameOut: Frame = {};
  for (const motionItem of motions) {
    const delay = motionItem.delay ?? 0;
    const t = Math.max(0, Math.min(1, (p - delay) / (1 - delay)));
    const pulse = Math.sin(Math.PI * t);
    const [cx, cy] = motionItem.pivot ?? [12, 12];
    const transform: string[] = [];
    if (motionItem.move)
      transform.push(`translate(${motionItem.move[0] * pulse} ${motionItem.move[1] * pulse})`);
    if (motionItem.scale)
      transform.push(
        `translate(${cx} ${cy}) scale(${Math.max(0.08, 1 + motionItem.scale[0] * pulse)} ${Math.max(0.08, 1 + motionItem.scale[1] * pulse)}) translate(${-cx} ${-cy})`
      );
    for (const part of motionItem.parts === "glyph" ? ["glyph"] : motionItem.parts) {
      frameOut[part] = {
        ...(transform.length ? { transform: transform.join(" ") } : {}),
        ...(motionItem.trace ? { draw: Math.min(1, t * 1.8) } : {}),
      };
    }
  }
  return frameOut;
}

function createPainter(svg: SVGSVGElement, frames: (p: number) => Frame) {
  const groups = new Map(
    Array.from(svg.querySelectorAll<SVGGElement>("[data-icon-part]")).map((g) => [
      g.dataset.iconPart!,
      g,
    ])
  );
  const written = new Map<Element, Map<string, string | null>>();
  const lengths = new Map<SVGGeometryElement, number>();

  const set = (node: Element, name: string, value: string) => {
    let saved = written.get(node);
    if (!saved) written.set(node, (saved = new Map()));
    if (!saved.has(name)) saved.set(name, node.getAttribute(name));
    node.setAttribute(name, value);
  };

  return {
    paint(p: number) {
      for (const [part, f] of Object.entries(frames(p))) {
        const group = groups.get(part);
        if (!group) continue;
        if (f.transform) set(group, "transform", f.transform);
        if (f.draw !== undefined)
          for (const shape of group.querySelectorAll<SVGGeometryElement>("path,rect,circle")) {
            const length = lengths.get(shape) ?? shape.getTotalLength();
            lengths.set(shape, length);
            set(shape, "stroke-dasharray", `${length} ${length}`);
            set(shape, "stroke-dashoffset", String(length * (1 - f.draw)));
          }
      }
    },
    restore() {
      for (const [node, saved] of written)
        for (const [name, before] of saved) {
          if (before === null) node.removeAttribute(name);
          else node.setAttribute(name, before);
        }
      written.clear();
    },
  };
}

type IconProps = React.ComponentProps<"svg"> & { name: string; size?: "default" | "sm" };

function Icon({ name, size = "default", className, ...props }: IconProps) {
  return (
    <svg
      data-slot="icon"
      data-icon-name={name}
      data-icon-treatment="outline"
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn(
        "v-icon [width:var(--icon-md)] [height:var(--icon-md)] [stroke:currentColor] [stroke-width:var(--icon-stroke)] [stroke-linecap:round] [stroke-linejoin:round] [fill:none] [flex:none]",
        size !== "default" && `-${size}`,
        className
      )}
      {...props}
    >
      <g data-icon-ink="">
        <g data-icon-part="glyph">
          {(geometry[name] ?? []).map((part, i) => (
            <g key={i} data-icon-part={i}>
              {typeof part === "string" ? <path d={part} /> : React.createElement(part[0], part[1])}
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}

const BUTTON_LIKE = "button,a[href],[role=button],[role=switch],label";
const BLOCKED = ':disabled,[disabled],[aria-disabled="true"]';

function AnimatedIcon({
  name,
  preset = "auto",
  active,
  size = "default",
  className,
}: {
  name: string;
  preset?: "auto" | "draw";
  active?: boolean;
  size?: "default" | "sm";
  className?: string;
}) {
  const host = React.useRef<HTMLSpanElement>(null);
  const { enabled, inView } = useMotionVisibility(host);
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [allowed, setAllowed] = React.useState(false);
  const [replay, setReplay] = React.useState(0);
  const [replaying, setReplaying] = React.useState(false);

  React.useEffect(() => {
    if (!replaying) return;
    const timer = setTimeout(() => setReplaying(false), 550);
    return () => clearTimeout(timer);
  }, [replay, replaying]);

  React.useEffect(() => {
    const node = host.current?.closest<HTMLElement>(BUTTON_LIKE) ?? host.current;
    if (!node) return;
    const eligible = () => !node.closest("[inert],[hidden]") && !node.matches(BLOCKED);
    const sync = () => {
      const ok = eligible();
      setAllowed(ok);
      if (!ok) {
        setHovered(false);
        setFocused(false);
        setReplaying(false);
      }
    };
    sync();
    const enter = (e: PointerEvent) => {
      if (e.pointerType !== "touch") setHovered(eligible());
    };
    const leave = () => setHovered(false);
    const focus = () => setFocused(eligible());
    const blur = (e: FocusEvent) => {
      if (!node.contains(e.relatedTarget as Node | null)) setFocused(false);
    };
    const press = (e: Event) => {
      if (e instanceof KeyboardEvent && (e.repeat || (e.key !== "Enter" && e.key !== " "))) return;
      if (e instanceof PointerEvent && e.button !== 0) return;
      if (eligible()) {
        setReplay((v) => v + 1);
        setReplaying(true);
      }
    };
    node.addEventListener("pointerenter", enter);
    node.addEventListener("pointerleave", leave);
    node.addEventListener("focusin", focus);
    node.addEventListener("focusout", blur);
    node.addEventListener("pointerdown", press);
    node.addEventListener("keydown", press);
    const attributes = new MutationObserver(sync);
    for (let el: Element | null = node; el; el = el.parentElement)
      attributes.observe(el, {
        attributes: true,
        attributeFilter: ["disabled", "aria-disabled", "inert", "hidden"],
      });
    return () => {
      node.removeEventListener("pointerenter", enter);
      node.removeEventListener("pointerleave", leave);
      node.removeEventListener("focusin", focus);
      node.removeEventListener("focusout", blur);
      node.removeEventListener("pointerdown", press);
      node.removeEventListener("keydown", press);
      attributes.disconnect();
    };
  }, []);

  const running = allowed && enabled && inView && (active ?? (hovered || focused || replaying));
  const intent = preset === "auto" ? "semantic" : preset;

  React.useEffect(() => {
    const svg = host.current?.querySelector<SVGSVGElement>("[data-slot=icon]");
    const recipe = recipes[name];
    if (!running || !svg || (intent === "semantic" && !recipe)) return;
    const frames = (p: number): Frame =>
      intent === "draw" ? { glyph: { draw: p } } : recipeFrame(recipe, p);
    const painter = createPainter(svg, frames);
    painter.paint(0);
    const controls = animate(0, 1, {
      duration: 0.55,
      ease: [0.22, 0.72, 0.22, 1],
      onUpdate: painter.paint,
      onComplete: painter.restore,
    });
    return () => {
      controls.stop();
      painter.restore();
    };
  }, [intent, running, name, active, replay]);

  return (
    <span
      ref={host}
      data-slot="animated-icon"
      data-preset={intent}
      data-animated={running || undefined}
      className="v-animated-icon"
    >
      <span>
        <Icon name={name} size={size} className={className} />
      </span>
    </span>
  );
}

// ---- Typography reveals & pointer proximity weight ----
function TextReveal({
  text,
  as: Tag = "span",
  stagger = 35,
  duration = 480,
  className,
  ...props
}: Omit<React.HTMLAttributes<HTMLElement>, "children"> & {
  text: string;
  as?: "span" | "p";
  stagger?: number;
  duration?: number;
}) {
  const host = React.useRef<HTMLElement>(null);
  const [mounted, setMounted] = React.useState<HTMLElement | null>(null);
  const setHost = React.useCallback((el: HTMLElement | null) => {
    host.current = el;
    setMounted(el);
  }, []);
  const { enabled, inView } = useMotionVisibility(host, mounted);
  const played = React.useRef<string | null>(null);

  React.useEffect(() => {
    if (!inView || !host.current || played.current === text) return;
    played.current = text;
    if (!enabled) return;
    const words = Array.from(host.current.querySelectorAll<HTMLElement>("[data-reveal-unit]"));
    if (!words.length) return;
    const step = Math.min(stagger / 1000, 0.6 / Math.max(1, words.length - 1));
    const controls = animate(
      words,
      {
        "--reveal-opacity": [0, 1],
        "--reveal-y": ["0.28em", "0em"],
        "--reveal-blur": ["5px", "0px"],
      } as unknown as Record<string, string[] | number[]>,
      {
        duration: duration / 1000,
        delay: (i) => i * step,
        ease: [0.2, 0.65, 0.25, 1],
      }
    );
    return () => {
      controls.stop();
      const live = words.filter((word) => word.isConnected);
      if (live.length)
        animate(
          live,
          { "--reveal-opacity": 1, "--reveal-y": "0em", "--reveal-blur": "0px" } as unknown as Record<
            string,
            string | number
          >,
          { duration: 0 }
        );
    };
  }, [text, enabled, inView, duration, stagger]);

  return (
    <Tag
      {...props}
      ref={setHost}
      data-slot="text-reveal"
      data-reveal-variant="soften"
      data-reveal-split="word"
      data-motion-quiet={!enabled || !inView}
      className={cn("v-text-reveal", className)}
    >
      <span className="v-text-reveal__accessible">{text}</span>
      <span aria-hidden="true" data-reveal-visual="">
        {text
          .split(/(\s+)/)
          .map((word, i) =>
            !word || /^\s+$/.test(word) ? (
              word
            ) : (
              <span key={i} data-reveal-word="" data-reveal-unit="">
                {word}
              </span>
            )
          )}
      </span>
    </Tag>
  );
}

const bounded = (value: number, min: number, max: number, fallback: number) =>
  Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback;

const graphemes = (text: string) =>
  Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text), (s) => s.segment);

function proximityWeight(distance: number, radius: number, from: number, to: number) {
  const p = 1 - bounded(distance / bounded(radius, 1, 1000, 120), 0, 1, 1);
  return from + (to - from) * p * p * (3 - 2 * p);
}

function VariableProximity({
  text,
  paused = false,
  radius = 150,
  fromWeight = 350,
  toWeight = 800,
  className,
}: {
  text: string;
  paused?: boolean;
  radius?: number;
  fromWeight?: number;
  toWeight?: number;
  className?: string;
}) {
  const host = React.useRef<HTMLDivElement>(null);
  const { enabled, inView } = useMotionVisibility(host);
  const running = enabled && inView && !paused;
  const frameRef = React.useRef(0);
  const point = React.useRef<{ x: number; y: number } | null>(null);
  const from = bounded(fromWeight, 200, 800, 350);
  const to = bounded(toWeight, 200, 800, 800);

  const paint = React.useCallback(() => {
    host.current?.querySelectorAll<HTMLElement>("[data-proximity-letter]").forEach((letter) => {
      const r = letter.getBoundingClientRect();
      const distance =
        point.current && running
          ? Math.hypot(point.current.x - r.x - r.width / 2, point.current.y - r.y - r.height / 2)
          : Infinity;
      const w = Math.round(proximityWeight(distance, radius, from, to));
      letter.style.fontVariationSettings = `"wght" ${w}, "wdth" 100`;
      letter.style.fontWeight = String(w);
    });
  }, [running, radius, from, to]);

  React.useEffect(() => {
    paint();
    return () => cancelAnimationFrame(frameRef.current);
  }, [paint, text]);

  return (
    <div
      ref={host}
      data-slot="variable-proximity"
      data-variant="weight"
      data-size="default"
      data-running={running}
      className={cn("v-variable-proximity", className)}
      onPointerMove={(e) => {
        if (e.pointerType === "touch" || !running) return;
        point.current = { x: e.clientX, y: e.clientY };
        cancelAnimationFrame(frameRef.current);
        frameRef.current = requestAnimationFrame(paint);
      }}
      onPointerLeave={() => {
        point.current = null;
        paint();
      }}
    >
      <span className="v-variable-proximity__accessible">{text}</span>
      <span aria-hidden="true" className="v-variable-proximity__line">
        {text.split(/(\s+)/).map((word, i) =>
          /^\s+$/.test(word) ? (
            word
          ) : (
            <span className="v-variable-proximity__word" key={i}>
              {graphemes(word).map((char, j) => (
                <span
                  key={j}
                  data-proximity-letter=""
                  style={{ fontVariationSettings: `"wght" ${from}, "wdth" 100`, fontWeight: from }}
                >
                  {char}
                </span>
              ))}
            </span>
          )
        )}
      </span>
    </div>
  );
}

// ---- WebGL SDF Living Membrane Surface ----
type MembraneCell = {
  x: number;
  y: number;
  hw: number;
  hh: number;
  r: number;
  tone: number;
  rot?: number;
  w?: number;
};
type MembraneStrand = {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  r: number;
  tone: number;
  taper?: number;
  w?: number;
};
type MembraneScene = {
  cells: readonly MembraneCell[];
  strands: readonly MembraneStrand[];
  blend?: number;
  wobble?: number;
  contour?: number;
  time?: number;
};
type MembranePalette = {
  tones: readonly [string, string, string, string];
  deep: readonly [string, string, string, string];
  paper: string;
  ink?: string;
  dim?: number;
  glow?: number;
};
type MembraneStatus = "webgl" | "fallback";

const MEMBRANE_LIMITS = { cells: 18, strands: 8 } as const;

const vertexSource = `
attribute vec2 aPosition;
void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }
`;

const fragmentSource = `
precision highp float;
uniform vec2 uSize;
uniform float uDpr;
uniform float uTime;
uniform int uCellCount;
uniform vec4 uCellA[${MEMBRANE_LIMITS.cells}];
uniform vec4 uCellB[${MEMBRANE_LIMITS.cells}];
uniform int uStrandCount;
uniform vec4 uStrandA[${MEMBRANE_LIMITS.strands}];
uniform vec4 uStrandB[${MEMBRANE_LIMITS.strands}];
uniform vec3 uTone[4];
uniform vec3 uDeep[4];
uniform vec3 uPaper; uniform vec3 uInk; uniform float uDim; uniform float uGlow;
uniform float uBlend;
uniform float uWobble;
uniform float uContour;

vec3 toneAt(int t) { if (t <= 0) return uTone[0]; if (t == 1) return uTone[1]; if (t == 2) return uTone[2]; return uTone[3]; }
vec3 deepAt(int t) { if (t <= 0) return uDeep[0]; if (t == 1) return uDeep[1]; if (t == 2) return uDeep[2]; return uDeep[3]; }
vec3 toneMix(float t) { t = clamp(t, 0.0, 3.0); int a = int(floor(t)); return mix(toneAt(a), toneAt(a + 1), fract(t)); }
vec3 deepMix(float t) { t = clamp(t, 0.0, 3.0); int a = int(floor(t)); return mix(deepAt(a), deepAt(a + 1), fract(t)); }

float sdCell(vec2 p, vec4 a, vec4 b) {
  vec2 q = p - a.xy;
  float c = cos(b.w), s = sin(b.w);
  q = vec2(c * q.x + s * q.y, -s * q.x + c * q.y);
  float r = min(b.x, min(a.z, a.w));
  vec2 e = max(a.zw - vec2(r), 0.0);
  vec2 d = abs(q) - e;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r;
}
float sdStrand(vec2 p, vec4 a, vec4 b) {
  vec2 pa = p - a.xy, ba = a.zw - a.xy;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-4), 0.0, 1.0);
  return length(pa - ba * h) - b.x * (1.0 - b.w * h);
}
float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uDpr - gl_FragCoord.y) / uDpr;
  float k = max(uBlend, 1.0);
  float d = 1e5, wsum = 0.0;
  vec3 tone = vec3(0.0), deep = vec3(0.0);
  for (int i = 0; i < ${MEMBRANE_LIMITS.cells}; i++) {
    if (i >= uCellCount) break;
    vec4 a = uCellA[i], b = uCellB[i];
    if (a.z <= 0.05 || a.w <= 0.05) continue;
    float di = sdCell(p, a, b);
    d = smin(d, di, k);
    float w = exp(-clamp(di, -80.0, 200.0) / (k * 1.5)) * b.z;
    tone += w * toneMix(b.y); deep += w * deepMix(b.y); wsum += w;
  }
  for (int i = 0; i < ${MEMBRANE_LIMITS.strands}; i++) {
    if (i >= uStrandCount) break;
    vec4 a = uStrandA[i], b = uStrandB[i];
    if (b.x <= 0.05) continue;
    float di = sdStrand(p, a, b);
    d = smin(d, di, k);
    float w = exp(-clamp(di, -80.0, 200.0) / (k * 1.5)) * b.z;
    tone += w * toneMix(b.y); deep += w * deepMix(b.y); wsum += w;
  }
  tone /= max(wsum, 1e-5); deep /= max(wsum, 1e-5);
  d += (sin(p.x * 0.021 + uTime * 0.9) * sin(p.y * 0.027 - uTime * 0.7) * 0.6 + sin((p.x - p.y) * 0.017 + uTime * 1.3) * 0.4) * uWobble;
  float cover = 1.0 - smoothstep(-0.9, 0.9, d);
  float halo = exp(-max(d, 0.0) / 34.0) * (1.0 - cover) * uGlow;
  if (cover <= 0.003 && halo <= 0.004) discard;
  float depth = clamp(-d / 56.0, 0.0, 1.0);
  vec3 body = mix(mix(tone, uPaper, 0.12), deep, depth * 0.26);
  float rim = 1.0 - smoothstep(0.0, 1.9, abs(d + 1.1));
  body = mix(body, deep, rim * 0.6);
  float ring = abs(fract(-d / 14.0) - 0.5);
  float lines = (1.0 - smoothstep(0.06, 0.16, ring)) * smoothstep(0.0, -7.0, d) * exp(d / 90.0) * uContour;
  body = mix(body, deep, lines * 0.34);
  body = mix(body, uInk, uDim);
  vec3 light = mix(tone, vec3(1.0), 0.25);
  gl_FragColor = vec4(body * cover + light * halo, cover + halo);
}
`;

type Rgb = [number, number, number];
type Program = {
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  buffer: WebGLBuffer;
  shaders: WebGLShader[];
  locations: Record<string, WebGLUniformLocation | null>;
};
type MembraneRenderer = {
  readonly status: MembraneStatus;
  resize(width: number, height: number, dpr: number): void;
  setPalette(palette: MembranePalette): void;
  draw(scene: MembraneScene): void;
  dispose(): void;
};

const uniformNames = [
  "uSize",
  "uDpr",
  "uTime",
  "uCellCount",
  "uCellA",
  "uCellB",
  "uStrandCount",
  "uStrandA",
  "uStrandB",
  "uTone",
  "uDeep",
  "uPaper",
  "uInk",
  "uDim",
  "uGlow",
  "uBlend",
  "uWobble",
  "uContour",
];

function colorParser() {
  const probe = typeof document === "undefined" ? null : document.createElement("canvas");
  if (probe) {
    probe.width = probe.height = 1;
  }
  const context = probe?.getContext("2d", { willReadFrequently: true }) ?? null;
  return (value: string, fallback: Rgb): Rgb => {
    if (!context) return fallback;
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = "#000";
    context.fillStyle = value;
    context.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
    return a === 0 ? fallback : [r / 255, g / 255, b / 255];
  };
}

// TangentCore Carbon & Burnished Gold Membrane Palette
const defaultPalette: MembranePalette = {
  tones: ["#F5D399", "#E5A956", "#D2D6DE", "#F7E2A6"],
  deep: ["#D89F48", "#B9732F", "#8E96A4", "#C98B36"],
  paper: "#FAF6EE",
};

function createMembraneRenderer(canvas: HTMLCanvasElement): MembraneRenderer {
  const parse = colorParser();
  let width = 1;
  let height = 1;
  let dpr = 1;
  let tones: Rgb[] = [];
  let deep: Rgb[] = [];
  let paper: Rgb = [1, 1, 1];
  let ink: Rgb = [0.09, 0.09, 0.11];
  let dim = 0;
  let glow = 0;
  let cssTones: string[] = [];
  let cssDeep: string[] = [];

  const cellA = new Float32Array(MEMBRANE_LIMITS.cells * 4);
  const cellB = new Float32Array(MEMBRANE_LIMITS.cells * 4);
  const strandA = new Float32Array(MEMBRANE_LIMITS.strands * 4);
  const strandB = new Float32Array(MEMBRANE_LIMITS.strands * 4);
  const toneFlat = new Float32Array(12);
  const deepFlat = new Float32Array(12);
  let program: Program | null = null;
  let fallback: CanvasRenderingContext2D | null = null;
  let disposed = false;

  function applyPalette(palette: MembranePalette) {
    tones = palette.tones.map((c, i) => parse(c, parse(defaultPalette.tones[i], [1, 1, 1])));
    deep = palette.deep.map((c, i) => parse(c, parse(defaultPalette.deep[i], [0.5, 0.5, 0.5])));
    paper = parse(palette.paper, parse(defaultPalette.paper, [1, 1, 1]));
    ink = parse(palette.ink ?? "#17181C", [0.09, 0.09, 0.11]);
    dim = Math.min(1, Math.max(0, palette.dim ?? 0));
    glow = Math.min(1, Math.max(0, palette.glow ?? 0));
    cssTones = [...palette.tones];
    cssDeep = [...palette.deep];
    for (let i = 0; i < 4; i++) {
      toneFlat.set(tones[i], i * 3);
      deepFlat.set(deep[i], i * 3);
    }
  }
  applyPalette(defaultPalette);

  function compile(gl: WebGLRenderingContext, type: number, source: string, shaders: WebGLShader[]) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("Shader allocation failed");
    shaders.push(shader);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(shader) ?? "Shader compilation failed");
    return shader;
  }

  function setupWebGL(): Program | null {
    let gl: WebGLRenderingContext | null = null;
    try {
      gl = canvas.getContext("webgl", {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "low-power",
      }) as WebGLRenderingContext | null;
    } catch {
      gl = null;
    }
    if (!gl) return null;
    const shaders: WebGLShader[] = [];
    try {
      const glProgram = gl.createProgram();
      if (!glProgram) throw new Error("Program allocation failed");
      gl.attachShader(glProgram, compile(gl, gl.VERTEX_SHADER, vertexSource, shaders));
      gl.attachShader(glProgram, compile(gl, gl.FRAGMENT_SHADER, fragmentSource, shaders));
      gl.linkProgram(glProgram);
      if (!gl.getProgramParameter(glProgram, gl.LINK_STATUS))
        throw new Error(gl.getProgramInfoLog(glProgram) ?? "Program link failed");
      const buffer = gl.createBuffer();
      if (!buffer) throw new Error("Buffer allocation failed");
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.useProgram(glProgram);
      const position = gl.getAttribLocation(glProgram, "aPosition");
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      const locations: Record<string, WebGLUniformLocation | null> = {};
      for (const name of uniformNames) locations[name] = gl.getUniformLocation(glProgram, name);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.clearColor(0, 0, 0, 0);
      return { gl, program: glProgram, buffer, shaders, locations };
    } catch {
      for (const shader of shaders) gl.deleteShader(shader);
      return null;
    }
  }

  program = setupWebGL();
  if (!program) fallback = canvas.getContext("2d");

  function drawFallback(scene: MembraneScene) {
    const ctx = fallback;
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = "round";
    for (const st of scene.strands) {
      if (st.r <= 0.05) continue;
      ctx.strokeStyle = cssTones[Math.round(Math.min(3, Math.max(0, st.tone)))];
      ctx.lineWidth = st.r * 2 * (1 - (st.taper ?? 0) * 0.5);
      ctx.beginPath();
      ctx.moveTo(st.ax, st.ay);
      ctx.lineTo(st.bx, st.by);
      ctx.stroke();
    }
    for (const c of scene.cells) {
      if (c.hw <= 0.05 || c.hh <= 0.05) continue;
      const tone = Math.round(Math.min(3, Math.max(0, c.tone)));
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot ?? 0);
      ctx.fillStyle = cssTones[tone];
      ctx.strokeStyle = cssDeep[tone];
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-c.hw, -c.hh, c.hw * 2, c.hh * 2, Math.min(c.r, c.hw, c.hh));
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawWebGL(scene: MembraneScene) {
    const { gl, locations } = program!;
    if (gl.isContextLost()) return;
    const cells = scene.cells.slice(0, MEMBRANE_LIMITS.cells);
    const strands = scene.strands.slice(0, MEMBRANE_LIMITS.strands);
    cellA.fill(0);
    cellB.fill(0);
    strandA.fill(0);
    strandB.fill(0);
    cells.forEach((c, i) => {
      cellA.set([c.x, c.y, c.hw, c.hh], i * 4);
      cellB.set([c.r, c.tone, c.w ?? 1, c.rot ?? 0], i * 4);
    });
    strands.forEach((s, i) => {
      strandA.set([s.ax, s.ay, s.bx, s.by], i * 4);
      strandB.set([s.r, s.tone, s.w ?? 1, s.taper ?? 0], i * 4);
    });
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(locations.uSize, width, height);
    gl.uniform1f(locations.uDpr, dpr);
    gl.uniform1f(locations.uTime, scene.time ?? 0);
    gl.uniform1i(locations.uCellCount, cells.length);
    gl.uniform4fv(locations.uCellA, cellA);
    gl.uniform4fv(locations.uCellB, cellB);
    gl.uniform1i(locations.uStrandCount, strands.length);
    gl.uniform4fv(locations.uStrandA, strandA);
    gl.uniform4fv(locations.uStrandB, strandB);
    gl.uniform3fv(locations.uTone, toneFlat);
    gl.uniform3fv(locations.uDeep, deepFlat);
    gl.uniform3f(locations.uInk, ink[0], ink[1], ink[2]);
    gl.uniform1f(locations.uDim, dim);
    gl.uniform1f(locations.uGlow, glow);
    gl.uniform3f(locations.uPaper, paper[0], paper[1], paper[2]);
    gl.uniform1f(locations.uBlend, scene.blend ?? 26);
    gl.uniform1f(locations.uWobble, scene.wobble ?? 0);
    gl.uniform1f(locations.uContour, scene.contour ?? 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  return {
    get status() {
      return program ? "webgl" : "fallback";
    },
    resize(nextWidth, nextHeight, nextDpr) {
      width = Math.max(1, nextWidth);
      height = Math.max(1, nextHeight);
      const ratio = Math.min(Math.max(nextDpr, 1), 2, Math.sqrt(1_400_000 / (width * height)));
      dpr = Math.max(0.5, ratio);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
    },
    setPalette(palette) {
      applyPalette(palette);
    },
    draw(scene) {
      if (disposed) return;
      if (program) drawWebGL(scene);
      else drawFallback(scene);
    },
    dispose() {
      disposed = true;
      if (program) {
        const { gl, buffer, program: glProgram, shaders } = program;
        if (!gl.isContextLost()) {
          gl.deleteBuffer(buffer);
          gl.deleteProgram(glProgram);
          for (const shader of shaders) gl.deleteShader(shader);
        }
        program = null;
      }
      fallback = null;
    },
  };
}

type MembraneHandle = {
  draw(scene: MembraneScene): void;
  size(): { width: number; height: number };
  status(): MembraneStatus;
};

type MembraneProps = Omit<React.ComponentProps<"div">, "children" | "ref"> & {
  ref?: React.Ref<MembraneHandle>;
  onMeasure?: (size: { width: number; height: number }) => void;
};

function readPalette(element: HTMLElement): MembranePalette {
  const style = getComputedStyle(element);
  const read = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback;
  return {
    tones: [
      read("--v-pink", "#F5D399"),
      read("--v-olive", "#E5A956"),
      read("--v-blue", "#D2D6DE"),
      read("--v-yellow", "#F7E2A6"),
    ],
    deep: [
      read("--v-pink-deep", "#D89F48"),
      read("--v-olive-deep", "#B9732F"),
      read("--v-blue-deep", "#8E96A4"),
      read("--v-yellow-deep", "#C98B36"),
    ],
    paper: read("--v-paper", read("--v-canvas", "#FBF8F2")),
    ink: read("--membrane-ink", "#17181C"),
    dim: Number(read("--membrane-dim", "0")) || 0,
    glow: Number(read("--membrane-glow", "0")) || 0,
  };
}

function Membrane({ ref, onMeasure, className, style, ...props }: MembraneProps) {
  const host = React.useRef<HTMLDivElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const renderer = React.useRef<MembraneRenderer | null>(null);
  const lastScene = React.useRef<MembraneScene | null>(null);
  const size = React.useRef({ width: 1, height: 1 });
  const measure = React.useRef(onMeasure);
  React.useLayoutEffect(() => {
    measure.current = onMeasure;
  }, [onMeasure]);

  React.useImperativeHandle(
    ref,
    () => ({
      draw(scene) {
        lastScene.current = scene;
        renderer.current?.draw(scene);
      },
      size: () => ({ ...size.current }),
      status: () => renderer.current?.status ?? "fallback",
    }),
    []
  );

  React.useEffect(() => {
    const element = host.current;
    const surface = canvas.current;
    if (!element || !surface) return;

    let current = createMembraneRenderer(surface);
    let measured: { width: number; height: number; dpr: number } | null = null;
    renderer.current = current;

    const repaint = () => {
      if (lastScene.current) current.draw(lastScene.current);
    };

    const resize = () => {
      const width = Math.max(1, element.clientWidth);
      const height = Math.max(1, element.clientHeight);
      const dpr = window.devicePixelRatio || 1;
      if (measured?.width === width && measured?.height === height && measured?.dpr === dpr) return;
      measured = { width, height, dpr };
      size.current = { width, height };
      current.resize(width, height, dpr);
      element.dataset.renderer = current.status;
      measure.current?.({ width, height });
      repaint();
    };

    const recolor = () => {
      current.setPalette(readPalette(element));
      repaint();
    };

    current.setPalette(readPalette(element));
    const observer = new ResizeObserver(resize);
    observer.observe(element);

    const fontsChanged = () => {
      measured = null;
      resize();
    };
    document.fonts?.addEventListener("loadingdone", fontsChanged);

    const theme = new MutationObserver(recolor);
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-mode", "data-skin", "class"],
    });
    window.addEventListener("v-theme", recolor);
    window.addEventListener("v-palette", recolor);

    const lost = (event: Event) => {
      event.preventDefault();
      element.dataset.renderer = "lost";
    };
    const restored = () => {
      current.dispose();
      current = createMembraneRenderer(surface);
      measured = null;
      renderer.current = current;
      current.setPalette(readPalette(element));
      resize();
    };
    surface.addEventListener("webglcontextlost", lost);
    surface.addEventListener("webglcontextrestored", restored);
    resize();

    return () => {
      observer.disconnect();
      theme.disconnect();
      document.fonts?.removeEventListener("loadingdone", fontsChanged);
      window.removeEventListener("v-theme", recolor);
      window.removeEventListener("v-palette", recolor);
      surface.removeEventListener("webglcontextlost", lost);
      surface.removeEventListener("webglcontextrestored", restored);
      current.dispose();
      renderer.current = null;
    };
  }, []);

  return (
    <div
      {...props}
      ref={host}
      data-slot="membrane"
      aria-hidden="true"
      className={cn("v-membrane", className)}
      style={{ position: "relative", pointerEvents: "none", ...style }}
    >
      <canvas
        ref={canvas}
        data-slot="membrane-canvas"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
      />
    </div>
  );
}

// ---- TangentCore Story Data ----
export const beats = [
  { cue: "Six AI engines. One live visibility workspace.", label: "Ready" },
  { cue: "Bonded. Your domain query lives inside TangentCore.", label: "Bond" },
  { cue: "Dispatched across ChatGPT, Gemini, Perplexity & Claude.", label: "Launch" },
  { cue: "Historical citation shares and competitor gaps pulled in.", label: "Recall" },
  { cue: "Schema templates, llms.txt & brand guidelines loaded.", label: "Prepare" },
  { cue: "AI crawlers and agency strategists inspect every signal.", label: "Reach" },
  { cue: "Visibility scored. 106 technical checks verified.", label: "Check" },
  { cue: "Baseline saved; executive report deck compiled.", label: "Keep" },
  { cue: "Weekly ranking drift noticed. Auto-fix ready?", label: "Notice" },
  { cue: "One audit ends. Every client workspace gets smarter.", label: "Again" },
] as const;

const LAST = beats.length - 1;
const INITIAL_IDLE_MS = 900;
const IDLE_MS = 4800;

type Kind = "memory" | "file" | "skill" | "teammate" | "subagent" | "report";
type Thing = { kind: Kind; title: string; sub: string; icon?: string; initials?: string };

const mem = (title: string, sub: string): Thing => ({ kind: "memory", title, sub, icon: "brain" });
const mate = (title: string, initials: string, sub: string): Thing => ({
  kind: "teammate",
  title,
  sub,
  initials,
});
const bot = (title: string, sub: string): Thing => ({ kind: "subagent", title, sub, icon: "bot" });
const rep = (title: string, sub: string): Thing => ({ kind: "report", title, sub, icon: "file-text" });
const file = (title: string, sub: string): Thing => ({ kind: "file", title, sub, icon: "file" });
const skill = (title: string, sub: string): Thing => ({ kind: "skill", title, sub, icon: "sparkles" });

const T = {
  citationBase: mem("citation baseline", "128 prompts tracked"),
  gapMatrix: mem("competitor gap matrix", "4 rivals indexed"),
  entityGraph: mem("entity knowledge graph", "verified 3 weeks ago"),
  promptLog: mem("prompt share log", "7-day velocity"),
  serpSnaps: mem("AI overview snapshots", "6 frontier models"),
  clientHistory: mem("workspace visibility", "14 active domains"),
  aarav: mate("Aarav", "AA", "owns technical SEO"),
  neha: mate("Neha", "NH", "reviews GEO copy"),
  rohan: mate("Rohan", "RH", "compiles client decks"),
  maya: mate("Maya", "MY", "audits crawler rules"),
  chatgpt: bot("ChatGPT-4o", "checks OpenAI citations"),
  gemini: bot("Gemini probe", "scans AI Overviews"),
  perplexity: bot("Perplexity bot", "reads source citations"),
  claude: bot("Claude auditor", "verifies E-E-A-T"),
  baselinePlan: mem("AEO baseline v1", "saved just now"),
  schemaFix: mem("deployed JSON-LD", "saved just now"),
  sovGain: mem("citation gain log", "saved just now"),
  blockerCause: mem("blocked GPTBot rule", "saved just now"),
  llmsTxt: file("llms.txt", "AI crawler directive"),
  schemaJson: file("schema.jsonld", "Organization + FAQ"),
  brandVoice: file("brand-voice.md", "agency tone guide"),
  aeoSkill: skill("AEO audit skill", "106 technical checks"),
  schemaSkill: skill("schema builder skill", "JSON-LD generator"),
  geoSkill: skill("GEO writer skill", "citation-ready copy"),
  recoverySkill: skill("crawler audit skill", "inspects robots.txt"),
};

type Story = {
  prompt: string;
  memories: [Thing, Thing];
  woven: [Thing, Thing];
  agents: [Thing, Thing];
  reach: string;
  kept: Thing;
  report: Thing;
  reply: [string, string, string];
  noticed: string;
  automation: string;
};

export const stories: Story[] = [
  {
    prompt: "Audit our brand in ChatGPT.",
    memories: [T.citationBase, T.gapMatrix],
    woven: [T.llmsTxt, T.aeoSkill],
    agents: [T.aarav, T.chatgpt],
    reach: "Assigned schema gaps to {0}; {1} is probing 128 prompts.",
    kept: T.baselinePlan,
    report: rep("9-section PDF deck", "92.4 score, dated"),
    reply: [
      "Audit complete: brand cited in 74% of commercial prompts across OpenAI and Perplexity.",
      "Pulled competitor gap history, and Aarav verified the schema directives.",
      "Saved the baseline and compiled your 9-section executive pitch PDF.",
    ],
    noticed: "You run pre-call prospect audits every Monday.",
    automation: "Auto-scan new prospects?",
  },
  {
    prompt: "Fix missing schema & llms.txt.",
    memories: [T.baselinePlan, T.entityGraph],
    woven: [T.schemaJson, T.schemaSkill],
    agents: [T.neha, T.gemini],
    reach: "Sent JSON-LD patch to {0}; {1} is verifying AI Overviews.",
    kept: T.schemaFix,
    report: rep("Schema health report", "106 signals passed"),
    reply: [
      "Generated Organization, Product, and FAQPage JSON-LD synced to your CMS.",
      "Neha approved the entity markup; Gemini probe verified zero crawl errors.",
      "Logged the deployment so AI Overviews index updated entities within days.",
    ],
    noticed: "Every site publish ships updated FAQ schema.",
    automation: "Sync schema on publish?",
  },
  {
    prompt: "Lift share in Perplexity answers.",
    memories: [T.schemaFix, T.promptLog],
    woven: [T.brandVoice, T.geoSkill],
    agents: [T.rohan, T.perplexity],
    reach: "Asked {0} for source benchmarks; {1} is reading citations.",
    kept: T.sovGain,
    report: rep("SOV benchmark deck", "6 AI engines mapped"),
    reply: [
      "Perplexity share climbed +18% across top 20 category comparison queries.",
      "Rohan benchmarked rival sources while Perplexity bot traced citation links.",
      "Saved the lift log and scheduled next week's executive summary.",
    ],
    noticed: "Weekly client SOV recaps go out every Friday.",
    automation: "Send SOV deck Fridays?",
  },
  {
    prompt: "Why did AI citations drop?",
    memories: [T.serpSnaps, T.clientHistory],
    woven: [T.llmsTxt, T.recoverySkill],
    agents: [T.maya, T.claude],
    reach: "Asked {0} to inspect deploy rules; {1} is reading robots.txt.",
    kept: T.blockerCause,
    report: rep("Recovery action queue", "GPTBot 403 cleared"),
    reply: [
      "Citations dipped because a recent CDN rule blocked GPTBot on /guides/*.",
      "Recalled yesterday's snapshots and Claude auditor confirmed the crawl block.",
      "Maya updated llms.txt access and queued instant re-indexing.",
    ],
    noticed: "Deploys sometimes overwrite robots directives.",
    automation: "Guard crawlers on deploy?",
  },
];

const storyAt = (run: number) => stories[run % stories.length];

type Part = { t: string; b?: boolean };
const fill = (template: string, names: string[]): Part[] =>
  template
    .split(/(\{\d\})/)
    .filter(Boolean)
    .map((p) => {
      const m = /^\{(\d)\}$/.exec(p);
      return m ? { t: names[+m[1]], b: true } : { t: p };
    });

const rowsFor = (s: Story): Record<number, Part[]> => ({
  1: fill("Recalled {0} and {1} from workspace.", [s.memories[0].title, s.memories[1].title]),
  2: fill("Loaded {0} and {1}, held close.", [s.woven[0].title, s.woven[1].title]),
  3: fill(s.reach, [s.agents[0].title, s.agents[1].title]),
  5: fill("Saved {0} and compiled {1}.", [s.kept.title, s.report.title]),
  6: [{ t: s.noticed }],
});

const KIND_TITLE: Record<Kind, string> = {
  memory: "Memory",
  file: "Config",
  skill: "Module",
  teammate: "Agency",
  subagent: "AI Engine",
  report: "Report",
};

const KIND_PRESET: Record<Kind, "auto" | "draw"> = {
  memory: "draw",
  file: "draw",
  skill: "auto",
  teammate: "auto",
  subagent: "draw",
  report: "auto",
};

const ROW_ICONS = ["", "brain", "sparkles", "users", "", "bookmark", "zap"];
const ROW_PRESET = ["auto", "draw", "auto", "auto", "auto", "auto", "auto"] as const;

type Env = (Thing | null)[];
const SLOTS = 8;
const BASE: Env = [
  T.citationBase,
  T.aarav,
  T.llmsTxt,
  T.chatgpt,
  null,
  null,
  null,
  null,
];

const slotOf = (env: Env, title: string) => env.findIndex((t) => t?.title === title);
type Played = { s: Story; upTo: number };

function envFor(played: Played[], current: Story, upTo: number): Env {
  const env = BASE.slice();
  const born = env.map((t, i) => (t ? i : -1));
  let tick = SLOTS;
  const need = new Set<string>();

  const put = (th: Thing) => {
    if (slotOf(env, th.title) >= 0) return;
    let slot = env.findIndex((t) => !t);
    if (slot < 0) {
      const spare = env.map((t, i) => (t && !need.has(t.title) ? i : -1)).filter((i) => i >= 0);
      slot = spare.reduce((a, b) => (born[a] <= born[b] ? a : b));
    }
    env[slot] = th;
    born[slot] = tick++;
  };

  const play = (s: Story, to: number) => {
    need.clear();
    [...s.memories, ...s.woven, ...s.agents, s.kept, s.report].forEach((t) => need.add(t.title));
    if (to >= 2) [...s.memories, ...s.woven, ...s.agents].forEach(put);
    if (to >= 7) {
      put(s.kept);
      put(s.report);
    }
  };

  played.forEach((p) => play(p.s, p.upTo));
  play(current, upTo);
  return env;
}

const freshBetween = (before: Env, after: Env) =>
  after.map((t, i) => (t && t.title !== before[i]?.title ? i : -1)).filter((i) => i >= 0);

// ---- World state & choreography ----
type Cell = {
  px: number;
  py: number;
  hw: number;
  hh: number;
  r: number;
  tone: number;
  rot: number;
  w: number;
};
type Strand = {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  r: number;
  tone: number;
  taper: number;
  w: number;
};
type Node_PromptBond = {
  px: number;
  py: number;
  o: number;
  s: number;
  t: number;
  free: number;
  rip: number;
  flash: number;
  busy: number;
};
type Row = { o: number; dy: number; p: number; g: number };
type Eye = { o: number; lid: number };
type World = {
  env: {
    free: number;
    breath: number;
    wobble: number;
    underline: number;
    pulse: number;
    contour: number;
    panel: number;
  };
  A: Cell;
  B: Cell;
  O: Cell[];
  PL: Cell;
  PR: Cell;
  K: Cell[];
  U: Cell[];
  Y: Cell;
  H: Cell[];
  strands: Strand[];
  nodes: Node_PromptBond[];
  rows: Row[];
  fold: { o: number; dy: number };
  eyes: Eye[];
  gaze: { px: number; py: number; w: number };
  lines: { a: number; b: number; c: number; check: number; typing: number };
};

const cell = (tone: number, w = 1): Cell => ({ px: 0, py: 0, hw: 0, hh: 0, r: 0, tone, rot: 0, w });
const strand = (tone: number): Strand => ({ ax: 0, ay: 0, bx: 0, by: 0, r: 0, tone, taper: 0, w: 1 });
const ROWS = 7;
const ORGANISMS = 6;
const RADII = [26, 23, 13, 11, 15, 10];

function createWorld(): World {
  return {
    env: { free: 1, breath: 0, wobble: 1.2, underline: 1, pulse: 0, contour: 0, panel: 0 },
    A: cell(0),
    B: cell(2),
    O: [cell(0), cell(2), cell(0), cell(2)],
    PL: cell(0),
    PR: cell(2),
    K: [cell(1, 1.4), cell(1, 1.4), cell(1, 1.2), cell(1, 1.2)],
    U: [cell(2), cell(2)],
    Y: cell(3),
    H: [cell(1.6, 1.3), cell(1.6, 1.3)],
    strands: Array.from({ length: 8 }, (_, i) => strand(i > 5 ? 0 : 1)),
    nodes: Array.from({ length: SLOTS }, () => ({
      px: 0,
      py: 0,
      o: 0,
      s: 1,
      t: 1,
      free: 1,
      rip: 1,
      flash: 0,
      busy: 0,
    })),
    rows: Array.from({ length: ROWS }, () => ({ o: 0, dy: 0, p: 0, g: 0 })),
    fold: { o: 0, dy: 0 },
    eyes: Array.from({ length: ORGANISMS }, () => ({ o: 1, lid: 0 })),
    gaze: { px: 0, py: 0, w: 0 },
    lines: { a: 0, b: 0, c: 0, check: 0, typing: 0 },
  };
}

type Roam = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; wait: number; r: number; seed: number };
type Capture = { t0: number; from: Point[] };
const createRoam = (): Roam[] => RADII.map((r, i) => ({ x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, wait: 0, r, seed: i * 1.7 }));

function damp(r: Roam, tx: number, ty: number, smooth: number, dt: number) {
  const omega = 2 / smooth;
  const x = omega * dt;
  const ex = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const cx = r.x - tx;
  const cy = r.y - ty;
  const ux = (r.vx + omega * cx) * dt;
  const uy = (r.vy + omega * cy) * dt;
  r.vx = (r.vx - omega * ux) * ex;
  r.vy = (r.vy - omega * uy) * ex;
  r.x = tx + (cx + ux) * ex;
  r.y = ty + (cy + uy) * ex;
}

type Point = { x: number; y: number };
type Size = { w: number; h: number };
type Rect = { cx: number; cy: number; hw: number; hh: number };
type Layout = {
  W: number;
  H: number;
  k: number;
  field: Rect;
  panel: Rect & { left: number; right: number; top: number; bottom: number };
  composerDy: number;
  endL: Point;
  endR: Point;
  docks: Point[];
  rest: Point[];
  bounds: { x0: number; y0: number; x1: number; y1: number };
  slots: Point[];
  rims: Point[];
  holds: Point[];
  roomy: boolean;
  headFit: number | null;
  rows: Point[];
  reply: { x: number; y: number; w: number; h: number };
};

const clearX = (k: number) => 50 * k + 6;

function scatter(
  W: number,
  H: number,
  k: number,
  panel: { left: number; right: number },
  roomy: boolean,
  head: { l: number; r: number; t: number; b: number } | null = null
): Point[] {
  let seed = 11;
  const rnd = () => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  };
  const labelW = roomy ? 140 * k : 0;
  const rowH = roomy ? 104 * k : 64;
  const per = SLOTS / 2;
  const bands = roomy
    ? [
        { x0: 44 * k + labelW, x1: panel.left - 84 * k },
        { x0: panel.right + 84 * k, x1: W - 44 * k - labelW },
      ]
    : [
        { x0: 26, x1: Math.max(26, panel.left - 44) },
        { x0: Math.min(W - 26, panel.right + 44), x1: W - 26 },
      ];
  const y0 = roomy ? 126 * k : 96;
  const y1 = H - (roomy ? 148 * k : 126);
  const rowsCount = Math.max(per, Math.floor((y1 - y0) / rowH));
  const step = (y1 - y0) / rowsCount;
  const slack = Math.max(0, step - rowH);

  const pick = () => {
    const idx = Array.from({ length: rowsCount }, (_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    return idx.slice(0, per);
  };

  const chosen = [pick(), pick()];
  const pts: Point[] = [];
  const edge = roomy ? 30 * k : 22;
  for (let i = 0; i < SLOTS; i++) {
    const b = bands[i % 2];
    const row = chosen[i % 2][i >> 1];
    pts.push({
      x: Math.min(W - edge, Math.max(edge, b.x0 + rnd() * (b.x1 - b.x0))),
      y: y0 + row * step + rowH / 2 + rnd() * slack,
    });
  }

  if (head) {
    const hx = roomy ? clearX(k) : 18 + 7 + 6;
    const hy = (roomy ? 28 * k : 18) + 6 * k + 4;
    const hits = (p: Point) =>
      p.y + hy > head.t && p.y - hy < head.b && p.x + hx > head.l && p.x - hx < head.r;
    for (const side of [0, 1]) {
      const b = bands[side];
      const out = side ? head.r + hx : head.l - hx;
      const room = side ? out <= Math.max(b.x0, b.x1) : out >= Math.min(b.x0, b.x1);
      const mine = pts.filter((_, i) => i % 2 === side);
      if (!room && mine.some(hits)) {
        const lo = y0 + rowH / 2;
        const hi = y1 - rowH / 2;
        const top = Math.min(hi, head.b + hy);
        if (hi > lo)
          mine.forEach((p) => {
            p.y = top + ((p.y - lo) * (hi - top)) / (hi - lo);
          });
      }
      mine.forEach((p) => {
        if (hits(p)) p.x = out;
      });
    }
  }
  return pts;
}

function measure(
  stage: HTMLElement,
  form: HTMLElement,
  panel: HTMLElement,
  rowEls: (HTMLElement | null)[],
  replyEl: HTMLElement | null,
  formDy: number
): Layout | null {
  const s = stage.getBoundingClientRect();
  const f = form.getBoundingClientRect();
  const p = panel.getBoundingClientRect();
  if (!s.width || !f.width || !p.width) return null;

  const W = s.width;
  const H = s.height;
  const cx = f.left - s.left + f.width / 2;
  const cy = f.top - s.top + f.height / 2 - formDy;
  const hw = f.width / 2 + 10;
  const hh = f.height / 2 + 6;
  const k = Math.min(1.8, Math.max(0.62, hw / 290));
  const pl = p.left - s.left;
  const pt = p.top - s.top;
  const pcx = pl + p.width / 2;
  const pcy = pt + p.height / 2;
  const phw = p.width / 2 + 10;
  const phh = p.height / 2 + 8;
  const composerDy = pt + p.height - f.height / 2 - 10 * k - cy;
  const inset = Math.min(90, H * 0.1);
  const bounds = { x0: 40 * k, y0: inset, x1: W - 40 * k, y1: H - inset };
  const place = (x: number, y: number): Point => ({
    x: Math.min(bounds.x1, Math.max(bounds.x0, x)),
    y: Math.min(bounds.y1, Math.max(bounds.y0, y)),
  });
  const endL = { x: cx - hw + hh * 0.3, y: cy };
  const endR = { x: cx + hw - hh * 0.3, y: cy };
  const rows = Array.from({ length: ROWS }, (_, i) => {
    const el = rowEls[i];
    return el ? { x: pl + el.offsetLeft + 10, y: pt + el.offsetTop + el.offsetHeight / 2 } : { x: pcx, y: pcy };
  });
  const reply = replyEl
    ? { x: pl + replyEl.offsetLeft, y: pt + replyEl.offsetTop, w: replyEl.offsetWidth, h: replyEl.offsetHeight }
    : { x: pcx - 60, y: pcy, w: 120, h: 40 };
  const left = pcx - phw;
  const right = pcx + phw;
  const top = pcy - phh;
  const bottom = pcy + phh;
  const roomy = left >= 230 * k && W - right >= 230 * k;
  const hdEl = stage.querySelector<HTMLElement>(".prompt-headline");
  const hd = hdEl?.getBoundingClientRect();
  const head =
    hd && hd.width
      ? { l: hd.left - s.left, r: hd.right - s.left, t: hd.top - s.top, b: hd.bottom - s.top }
      : null;
  const headFit =
    roomy && hdEl && hd && hd.width
      ? (parseFloat(getComputedStyle(hdEl).fontSize) * (W - 2 * (184 * k + clearX(k)))) / hd.width
      : null;
  const slots = scatter(W, H, k, { left, right }, roomy, head);
  const cl = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  const rims = slots.map((sl) =>
    sl.x < left || sl.x > right
      ? { x: sl.x < left ? left + 6 : right - 6, y: cl(sl.y, top + 24 * k, bottom - 24 * k) }
      : { x: cl(sl.x, left + 24 * k, right - 24 * k), y: sl.y < pcy ? top + 6 : bottom - 6 }
  );
  const hx = roomy ? 18 * k : -4;
  const holds = [
    { x: left - hx, y: top + 78 * k },
    { x: right + hx, y: top + 78 * k },
    { x: left - hx, y: top + 150 * k },
    { x: right + hx, y: top + 150 * k },
  ];

  return {
    W,
    H,
    k,
    field: { cx, cy, hw, hh },
    panel: { cx: pcx, cy: pcy, hw: phw, hh: phh, left, right, top, bottom },
    composerDy,
    endL,
    endR,
    bounds,
    docks: [
      endL,
      endR,
      { x: cx - hw * 0.35, y: cy - hh + 3 },
      { x: cx + hw * 0.3, y: cy - hh + 3 },
      { x: cx - hw * 0.05, y: cy + hh - 3 },
      { x: cx + hw * 0.5, y: cy + hh - 3 },
    ],
    rest: [
      place(cx - hw * 0.75, cy - hh - 80 * k),
      place(cx + hw * 0.7, cy + hh + 78 * k),
      place(cx - hw - 150 * k, cy - 40 * k),
      place(cx + hw * 0.25, cy - hh - 150 * k),
      place(cx - hw * 0.3, cy + hh + 140 * k),
      place(cx + hw + 160 * k, cy + 30 * k),
    ],
    slots,
    rims,
    holds,
    roomy,
    rows,
    reply,
    headFit,
  };
}

const at = (p: Point) => ({ px: p.x, py: p.y });
const zero = { hw: 0, hh: 0, r: 0 };
const pocket = (size: Size, k: number, anchor: Point) => ({
  px: anchor.x,
  py: anchor.y,
  hw: size.w / 2 + 9 * k,
  hh: size.h / 2 + 9 * k,
  r: Math.min(size.h / 2 + 9 * k, 22 * k),
});

function floatPose(w: World, L: Layout, env: Env) {
  w.nodes.forEach((n, i) => {
    Object.assign(n, { ...at(L.slots[i]), o: env[i] ? 1 : 0, s: 1, t: 1, free: 1, rip: 1, flash: 0, busy: 0 });
  });
}

function restPose(w: World, L: Layout, roam: Roam[], env: Env) {
  const k = L.k;
  Object.assign(w.env, { free: 1, breath: 0, wobble: 1.2, underline: 1, pulse: 0, contour: 0, panel: 0 });
  [w.A, w.B, ...w.O].forEach((c, i) => {
    const r = RADII[i] * k;
    Object.assign(c, { ...at(L.rest[i]), hw: r, hh: r, r, rot: 0 });
    const o = roam[i];
    o.x = L.rest[i].x;
    o.y = L.rest[i].y;
    o.vx = o.vy = 0;
    o.r = r;
    o.wait = 0;
    o.tx = o.x;
    o.ty = o.y;
  });
  for (const c of [w.PL, w.PR, ...w.K, ...w.U, w.Y, ...w.H])
    Object.assign(c, { px: L.field.cx, py: L.field.cy, ...zero, rot: 0 });
  for (const s of w.strands)
    Object.assign(s, { ax: L.field.cx, ay: L.field.cy, bx: L.field.cx, by: L.field.cy, r: 0, taper: 0 });
  floatPose(w, L, env);
  for (const r of w.rows) {
    r.o = 0;
    r.dy = 0;
    r.p = 0;
    r.g = 0;
  }
  w.fold.o = 0;
  w.fold.dy = 0;
  for (const e of w.eyes) {
    e.o = 1;
    e.lid = 0;
  }
  Object.assign(w.gaze, { px: L.field.cx, py: L.field.cy, w: 0 });
  Object.assign(w.lines, { a: 0, b: 0, c: 0, check: 0, typing: 0 });
}

function bondedPose(w: World, L: Layout, roam: Roam[], env: Env) {
  restPose(w, L, roam, env);
  const e = L.field.hh + 3;
  const F = L.field;
  Object.assign(w.env, { free: 0, breath: 1, wobble: 1.5, underline: 0, contour: 0.7 });
  Object.assign(w.A, { ...at(L.endL), hw: e, hh: e, r: e });
  Object.assign(w.B, { ...at(L.endR), hw: e, hh: e, r: e });
  [w.A, w.B, ...w.O].forEach((c, i) => {
    const o = roam[i];
    o.x = L.docks[i].x;
    o.y = L.docks[i].y;
    o.vx = o.vy = 0;
    if (i > 1) Object.assign(c, { ...at(L.docks[i]), ...zero });
  });
  const half = (F.cx - L.endL.x) / 2 + 8;
  Object.assign(w.PL, { px: L.endL.x + half, py: F.cy, hw: half, hh: F.hh + 2, r: F.hh + 2 });
  Object.assign(w.PR, { px: L.endR.x - half, py: F.cy, hw: half, hh: F.hh + 2, r: F.hh + 2 });
  w.eyes.forEach((ey, i) => {
    if (i > 0) Object.assign(ey, { o: 0, lid: 1 });
  });
  Object.assign(w.gaze, { px: F.cx, py: F.cy, w: 1 });
}

function docksFor(L: Layout, env: Env, s: Story): Point[] {
  const used = new Set<number>();
  return s.woven.map((th) => {
    const a = slotOf(env, th.title);
    const sd = a >= 0 && L.slots[a].x >= L.W / 2 ? 1 : 0;
    const i = used.has(sd) ? sd + 2 : sd;
    used.add(sd);
    return L.holds[i];
  });
}

function holdPose(w: World, L: Layout, env: Env, s: Story) {
  const k = L.k;
  const docks = docksFor(L, env, s);
  s.woven.forEach((th, i) => {
    const a = slotOf(env, th.title);
    if (a < 0) return;
    const D = docks[i];
    Object.assign(w.nodes[a], { ...at(D), s: 0.8, t: 0, free: 0 });
    Object.assign(w.H[i], { ...at(D), hw: 26 * k, hh: 24 * k, r: 18 * k, rot: 0 });
  });
}

const headL = (L: Layout) => ({ px: L.panel.left + 30 * L.k, py: L.panel.top + 4 * L.k, hw: 22 * L.k, hh: 22 * L.k, r: 22 * L.k });
const headR = (L: Layout) => ({ px: L.panel.right - 30 * L.k, py: L.panel.top + 4 * L.k, hw: 20 * L.k, hh: 20 * L.k, r: 20 * L.k });
const bodyL = (L: Layout) => ({ px: L.panel.cx - L.panel.hw * 0.22, py: L.panel.cy, hw: L.panel.hw * 0.78, hh: L.panel.hh, r: 30 * L.k });
const bodyR = (L: Layout) => ({ px: L.panel.cx + L.panel.hw * 0.22, py: L.panel.cy, hw: L.panel.hw * 0.78, hh: L.panel.hh, r: 30 * L.k });

function panelPose(w: World, L: Layout, roam: Roam[], upTo: number, folded: boolean, env: Env, s: Story) {
  bondedPose(w, L, roam, env);
  if (upTo > 4) holdPose(w, L, env, s);
  Object.assign(w.env, { panel: 1, contour: 0.3 });
  Object.assign(w.A, headL(L));
  Object.assign(w.B, headR(L));
  Object.assign(w.PL, bodyL(L));
  Object.assign(w.PR, bodyR(L));
  Object.assign(w.gaze, { px: L.panel.cx, py: L.panel.top + 40 * L.k, w: 1 });
  w.rows[0].o = 1;
  w.fold.o = folded ? 1 : 0;
  const done = (i: number) => {
    const r = w.rows[i];
    r.o = 1;
    r.g = 1;
  };
  if (upTo > 3) done(1);
  if (upTo > 4) done(2);
  if (upTo > 5) done(3);
  if (upTo > 6) {
    w.rows[4].o = 1;
    Object.assign(w.lines, { a: 1, b: 1, c: 1, check: 1 });
  }
  if (upTo > 7) done(5);
  if (upTo > 8) done(6);
}

type Beat = { seq: AnimationSequence; still: number };
const flow = [0.6, 0, 0.15, 1] as const;
const settle = [0.4, 0, 0.2, 1] as const;
const haul = [0.65, 0, 0.35, 1] as const;
const inOut = "easeInOut" as const;
const out = "easeOut" as const;
const spring = (stiffness: number, damping: number) => ({ type: "spring" as const, stiffness, damping });
const lookAt = (w: World, p: Point, t: number, d = 0.4): AnimationSequence[number] => [
  w.gaze,
  { ...at(p), w: 1 },
  { duration: d, at: t },
];
const home = (w: World, L: Layout, t: number): AnimationSequence[number] => [
  w.gaze,
  { px: L.panel.cx, py: L.panel.top + 40 * L.k },
  { duration: 0.5, at: t },
];
const land = (w: World, L: Layout, i: number, t: number): AnimationSequence => [
  [w.rows[i], { dy: 8 * L.k, g: 0, p: 0 }, { duration: 0.01, at: 0 }],
  [w.rows[i], { o: 1, dy: 0 }, { duration: 0.5, ease: settle, at: t }],
];
const ripple = (w: World, i: number, t: number): AnimationSequence => [
  [w.rows[i], { p: 1 }, { duration: 0.08, at: t }],
  [w.rows[i], { p: 0 }, { duration: 0.85, ease: out, at: t + 0.1 }],
];
const arrive = (w: World, i: number, t: number): AnimationSequence => [
  [w.rows[i], { g: 1 }, { ...spring(240, 14), at: t }],
  ...ripple(w, i, t + 0.02),
];
const surface = (n: Node_PromptBond, M: Point, t: number, text = 1): AnimationSequence => [
  [n, { ...at(M), o: 0, s: 0.5, t: text, rip: 0, flash: 0, busy: 0 }, { duration: 0.01, at: t }],
  [n, { o: 1, s: 1 }, { ...spring(170, 13), at: t + 0.02 }],
  [n, { flash: 1 }, { duration: 0.1, at: t + 0.02 }],
  [n, { flash: 0 }, { duration: 0.5, ease: out, at: t + 0.12 }],
  [n, { rip: 1 }, { duration: 0.8, ease: out, at: t + 0.04 }],
];
const widen = (w: World, t: number, d = 0.7): AnimationSequence => [
  [w.eyes[0], { lid: -0.2 }, { duration: 0.2, at: t }],
  [w.eyes[0], { lid: 0 }, { duration: 0.35, at: t + d }],
];
const blink = (w: World, t: number): AnimationSequence => [
  [w.eyes[0], { lid: 1 }, { duration: 0.1, at: t }],
  [w.eyes[0], { lid: 0 }, { duration: 0.22, at: t + 0.12 }],
];

function bond(w: World, L: Layout): Beat {
  const e = L.field.hh + 3;
  const F = L.field;
  const half = (F.cx - L.endL.x) / 2 + 8;
  return {
    still: 1.2,
    seq: [
      [w.env, { underline: 3.0 }, { duration: 0.35, ease: out, at: 0 }],
      lookAt(w, { x: F.cx, y: F.cy }, 0.05, 0.2),
      [w.env, { free: 0 }, { duration: 0.18, at: 0.28 }],
      [w.A, { hw: e, hh: e, r: e }, { ...spring(320, 16), at: 0.28 }],
      [w.B, { hw: e, hh: e, r: e }, { ...spring(320, 16), at: 0.31 }],
      ...w.O.map((c, i): AnimationSequence[number] => [c, zero, { duration: 0.28, at: 0.38 + i * 0.04 }]),
      ...w.eyes.slice(2).map((ey, i): AnimationSequence[number] => [ey, { o: 0 }, { duration: 0.2, at: 0.35 + i * 0.04 }]),
      [w.PL, { px: L.endL.x + 2, py: F.cy, hw: 2, hh: F.hh + 2, r: F.hh + 2 }, { duration: 0.01, at: 0.3 }],
      [w.PR, { px: L.endR.x - 2, py: F.cy, hw: 2, hh: F.hh + 2, r: F.hh + 2 }, { duration: 0.01, at: 0.33 }],
      [w.PL, { px: L.endL.x + half, hw: half }, { duration: 0.52, ease: flow, at: 0.31 }],
      [w.PR, { px: L.endR.x - half, hw: half }, { duration: 0.52, ease: flow, at: 0.34 }],
      [w.env, { underline: 0 }, { duration: 0.42, at: 0.32 }],
      [w.eyes[1], { lid: 1 }, { duration: 0.22, at: 0.4 }],
      [w.eyes[1], { o: 0 }, { duration: 0.24, at: 0.58 }],
      [w.PL, { hh: F.hh + 8 }, { duration: 0.12, ease: out, at: 0.8 }],
      [w.PR, { hh: F.hh + 8 }, { duration: 0.12, ease: out, at: 0.82 }],
      [w.A, { hw: e + 4, hh: e + 4, r: e + 4 }, { duration: 0.12, ease: out, at: 0.8 }],
      [w.B, { hw: e + 4, hh: e + 4, r: e + 4 }, { duration: 0.12, ease: out, at: 0.82 }],
      [w.PL, { hh: F.hh + 2 }, { ...spring(210, 15), at: 0.92 }],
      [w.PR, { hh: F.hh + 2 }, { ...spring(210, 15), at: 0.94 }],
      [w.A, { hw: e, hh: e, r: e }, { ...spring(210, 15), at: 0.92 }],
      [w.B, { hw: e, hh: e, r: e }, { ...spring(210, 15), at: 0.94 }],
      [w.eyes[0], { lid: 0.45 }, { duration: 0.1, at: 0.82 }],
      [w.eyes[0], { lid: 0 }, { duration: 0.2, at: 0.96 }],
      [w.env, { contour: 0.7 }, { duration: 0.45, at: 0.6 }],
      [w.env, { wobble: 1.5 }, { duration: 0.35, at: 0.78 }],
      [w.env, { breath: 1 }, { duration: 0.25, at: 0.95 }],
    ],
  };
}

function launch(w: World, L: Layout, again: boolean, fresh: number[]): Beat {
  const k = L.k;
  const [sent, ...rest] = w.rows;
  const arrivals = fresh.flatMap((i, j): AnimationSequence => [
    [w.nodes[i], { o: 0, free: 1 }, { duration: 0.01, at: 0 }],
    ...surface(w.nodes[i], L.slots[i], 0.32 + j * 0.14),
  ]);
  if (again)
    return {
      still: 0.9,
      seq: [
        [rest, { o: 0, g: 0, p: 0 }, { duration: 0.22, at: 0 }],
        [w.lines, { a: 0, b: 0, c: 0, check: 0, typing: 0 }, { duration: 0.22, at: 0 }],
        [sent, { dy: -12 * k, o: 0 }, { duration: 0.22, ease: settle, at: 0 }],
        [w.fold, { o: 0, dy: 8 * k }, { duration: 0.01, at: 0 }],
        [w.fold, { o: 1, dy: 0 }, { duration: 0.3, ease: settle, at: 0.16 }],
        [sent, { dy: 24 * k }, { duration: 0.01, at: 0.32 }],
        [sent, { dy: 0, o: 1 }, { duration: 0.4, ease: settle, at: 0.35 }],
        ...blink(w, 0.25),
        home(w, L, 0.35),
        ...arrivals,
      ],
    };
  return {
    still: 0.95,
    seq: [
      [sent, { dy: 24 * k, o: 0 }, { duration: 0.01, at: 0 }],
      [w.PL, bodyL(L), { duration: 0.62, ease: flow, at: 0.03 }],
      [w.PR, bodyR(L), { duration: 0.62, ease: flow, at: 0.03 }],
      [w.env, { panel: 1 }, { duration: 0.62, ease: flow, at: 0.03 }],
      [w.A, headL(L), { duration: 0.56, ease: flow, at: 0.06 }],
      [w.B, headR(L), { duration: 0.56, ease: flow, at: 0.09 }],
      [w.env, { contour: 0.3 }, { duration: 0.5, at: 0.15 }],
      home(w, L, 0.25),
      [sent, { dy: 0, o: 1 }, { duration: 0.42, ease: settle, at: 0.3 }],
      ...arrivals,
    ],
  };
}

function recall(w: World, L: Layout, sizes: Size[], env: Env, s: Story): Beat {
  const k = L.k;
  const [S0, S1] = w.strands;
  const [K0, K1] = w.K;
  const [U0, U1] = w.U;
  const row = L.rows[1];

  const one = (S: Strand, K: Cell, U: Cell, slot: number, t: number): AnimationSequence => {
    const n = w.nodes[slot];
    const M = L.slots[slot];
    const P = L.rims[slot];
    const pk = pocket(sizes[slot], k, M);
    const tug = { x: M.x + (P.x - M.x) * 0.18, y: M.y + (P.y - M.y) * 0.18 };
    return [
      lookAt(w, M, t + 0.05),
      [S, { ax: P.x, ay: P.y, bx: P.x, by: P.y, r: 9 * k, taper: 0.35, tone: 1 }, { duration: 0.01, at: t }],
      [S, { bx: M.x, by: M.y }, { duration: 0.7, ease: out, at: t + 0.02 }],
      [n, { free: 0 }, { duration: 0.3, at: t + 0.6 }],
      [K, { px: M.x, py: M.y, ...zero, r: pk.r, tone: 1, w: 1.3, rot: 0 }, { duration: 0.01, at: t + 0.72 }],
      [K, { hw: pk.hw, hh: pk.hh }, { ...spring(210, 14), at: t + 0.75 }],
      [n, { flash: 1 }, { duration: 0.1, at: t + 0.75 }],
      [n, { flash: 0 }, { duration: 0.4, ease: out, at: t + 0.85 }],
      [n, { s: 1.1 }, { duration: 0.14, ease: out, at: t + 0.75 }],
      [n, { s: 1 }, { duration: 0.3, at: t + 0.89 }],
      [[n, K], { px: tug.x, py: tug.y }, { duration: 0.5, ease: inOut, at: t + 1.0 }],
      [S, { bx: tug.x, by: tug.y }, { duration: 0.5, ease: inOut, at: t + 1.0 }],
      [U, { px: tug.x, py: tug.y, ...zero, r: 5 * k, tone: 1, w: 1.3, rot: 0 }, { duration: 0.01, at: t + 1.45 }],
      [U, { hw: 6 * k, hh: 6 * k }, { duration: 0.15, at: t + 1.47 }],
      [S, { r: 12 * k }, { duration: 0.3, at: t + 1.5 }],
      [n, { s: 0.9 }, { duration: 0.5, at: t + 1.5 }],
      [U, { px: P.x, py: P.y }, { duration: 0.6, ease: inOut, at: t + 1.62 }],
      [U, { hw: 9 * k, hh: 9 * k, r: 9 * k }, { duration: 0.15, at: t + 2.22 }],
      [w.env, { pulse: 1 }, { duration: 0.12, at: t + 2.22 }],
      [w.env, { pulse: 0 }, { duration: 0.35, at: t + 2.34 }],
      [U, { px: row.x, py: row.y }, { duration: 0.4, ease: inOut, at: t + 2.45 }],
      [U, zero, { duration: 0.25, at: t + 2.85 }],
      [K, zero, { duration: 0.35, at: t + 2.3 }],
      [S, { r: 8 * k }, { duration: 0.2, at: t + 2.3 }],
      [S, { bx: P.x, by: P.y, taper: 0.9 }, { duration: 0.5, ease: inOut, at: t + 2.5 }],
      [S, { r: 0 }, { duration: 0.2, at: t + 2.95 }],
      [n, { px: M.x, py: M.y, s: 1 }, { ...spring(120, 12), at: t + 2.4 }],
      [n, { free: 1 }, { duration: 0.5, at: t + 2.6 }],
    ];
  };

  const a = slotOf(env, s.memories[0].title);
  const b = slotOf(env, s.memories[1].title);
  return {
    still: 2.0,
    seq: [
      ...one(S0, K0, U0, a < 0 ? 0 : a, 0),
      ...one(S1, K1, U1, b < 0 ? 2 : b, 0.5),
      ...widen(w, 0.8, 1.2),
      ...land(w, L, 1, 2.8),
      ...arrive(w, 1, 3.35),
      ...ripple(w, 1, 3.9),
      home(w, L, 4.3),
    ],
  };
}

function prepare(w: World, L: Layout, sizes: Size[], env: Env, s: Story): Beat {
  const k = L.k;
  const [S0, S1] = w.strands;
  const [K0, K1] = w.K;
  const [U0, U1] = w.U;
  const [H0, H1] = w.H;
  const row = L.rows[2];

  const one = (S: Strand, K: Cell, U: Cell, Hc: Cell, slot: number, D: Point, t: number): AnimationSequence => {
    const n = w.nodes[slot];
    const M = L.slots[slot];
    const P = L.rims[slot];
    const pk = pocket(sizes[slot], k, M);
    return [
      lookAt(w, M, t + 0.05),
      [S, { ax: P.x, ay: P.y, bx: P.x, by: P.y, r: 8 * k, taper: 0.35, tone: 1.6 }, { duration: 0.01, at: t }],
      [S, { bx: M.x, by: M.y }, { duration: 0.65, ease: out, at: t + 0.02 }],
      [n, { free: 0 }, { duration: 0.3, at: t + 0.55 }],
      [K, { px: M.x, py: M.y, ...zero, r: pk.r, tone: 1.6, w: 1.3, rot: 0 }, { duration: 0.01, at: t + 0.67 }],
      [K, { hw: pk.hw, hh: pk.hh }, { duration: 0.35, ease: out, at: t + 0.7 }],
      [n, { flash: 1 }, { duration: 0.1, at: t + 0.7 }],
      [n, { flash: 0 }, { duration: 0.4, ease: out, at: t + 0.8 }],
      [n, { t: 0 }, { duration: 0.25, at: t + 1.0 }],
      [S, { r: 11 * k }, { duration: 0.3, at: t + 1.1 }],
      [[n, K], { px: D.x, py: D.y }, { duration: 0.9, ease: haul, at: t + 1.15 }],
      [n, { s: 0.8 }, { duration: 0.9, ease: haul, at: t + 1.15 }],
      [K, { hw: pk.hw * 0.8, hh: pk.hh * 0.8 }, { duration: 0.9, ease: haul, at: t + 1.15 }],
      [S, { bx: D.x, by: D.y }, { duration: 0.9, ease: haul, at: t + 1.15 }],
      [Hc, { px: D.x, py: D.y, hw: pk.hw * 0.8, hh: pk.hh * 0.8, r: pk.r, tone: 1.6, w: 1.3, rot: 0 }, { duration: 0.01, at: t + 2.05 }],
      [K, zero, { duration: 0.01, at: t + 2.06 }],
      [S, { bx: P.x, by: P.y, taper: 0.9 }, { duration: 0.4, ease: inOut, at: t + 2.1 }],
      [S, { r: 0 }, { duration: 0.2, at: t + 2.45 }],
      [U, { px: D.x, py: D.y, ...zero, r: 5 * k, tone: 1.6, w: 1.3, rot: 0 }, { duration: 0.01, at: t + 2.1 }],
      [U, { hw: 6 * k, hh: 6 * k }, { duration: 0.15, at: t + 2.12 }],
      [U, { px: row.x, py: row.y }, { duration: 0.55, ease: inOut, at: t + 2.3 }],
      [U, zero, { duration: 0.25, at: t + 2.85 }],
      [w.env, { pulse: 1 }, { duration: 0.1, at: t + 2.3 }],
      [w.env, { pulse: 0 }, { duration: 0.3, at: t + 2.4 }],
    ];
  };

  const a = slotOf(env, s.woven[0].title);
  const b = slotOf(env, s.woven[1].title);
  const docks = docksFor(L, env, s);
  return {
    still: 2.3,
    seq: [
      ...one(S0, K0, U0, H0, a < 0 ? 3 : a, docks[0], 0),
      ...one(S1, K1, U1, H1, b < 0 ? 6 : b, docks[1], 0.45),
      ...land(w, L, 2, 2.7),
      ...arrive(w, 2, 3.2),
      ...ripple(w, 2, 3.7),
      home(w, L, 4.0),
    ],
  };
}

function reach(w: World, L: Layout, sizes: Size[], env: Env, s: Story): Beat {
  const a0 = slotOf(env, s.agents[0].title);
  const b0 = slotOf(env, s.agents[1].title);
  const a = a0 < 0 ? 1 : a0;
  const b = b0 < 0 ? 5 : b0;
  const others = env.map((t, i) => (t?.kind === "subagent" && i !== b ? i : -1)).filter((i) => i >= 0);

  const inform = others.flatMap((i, j): AnimationSequence => {
    const n = w.nodes[i];
    const t = 2.85 + j * 0.22;
    return [
      [n, { rip: 0, flash: 0.7 }, { duration: 0.01, at: t }],
      [n, { rip: 1 }, { duration: 0.9, ease: out, at: t + 0.02 }],
      [n, { flash: 0 }, { duration: 0.5, ease: out, at: t + 0.12 }],
      [n, { busy: 1 }, { duration: 0.15, at: t + 0.05 }],
      [n, { busy: 0 }, { duration: 0.3, at: t + 1.1 }],
    ];
  });

  const k = L.k;
  const [S0, S1] = w.strands;
  const [K0, K1, K2] = w.K;
  const [U0, U1] = w.U;
  const row = L.rows[3];

  const one = (S: Strand, U: Cell, K: Cell, slot: number, t: number): AnimationSequence => {
    const n = w.nodes[slot];
    const Tgt = L.slots[slot];
    const Q = L.rims[slot];
    const pk = pocket(sizes[slot], k, Tgt);
    return [
      lookAt(w, Tgt, t + 0.05),
      [S, { ax: Q.x, ay: Q.y, bx: Q.x, by: Q.y, r: 8 * k, taper: 0.3, tone: 2 }, { duration: 0.01, at: t }],
      [S, { bx: Tgt.x, by: Tgt.y }, { duration: 0.7, ease: out, at: t + 0.02 }],
      [n, { free: 0 }, { duration: 0.3, at: t + 0.6 }],
      [U, { px: pk.px, py: pk.py, ...zero, r: pk.r, tone: 2, rot: 0 }, { duration: 0.01, at: t + 0.72 }],
      [U, { hw: pk.hw, hh: pk.hh }, { ...spring(240, 15), at: t + 0.75 }],
      [n, { s: 1.08 }, { duration: 0.14, ease: out, at: t + 0.75 }],
      [n, { s: 1 }, { duration: 0.3, at: t + 0.89 }],
      [K, { px: row.x, py: row.y, hw: 7 * k, hh: 7 * k, r: 7 * k, tone: 0, w: 1.4 }, { duration: 0.01, at: t + 0.9 }],
      [K, at(Q), { duration: 0.45, ease: inOut, at: t + 0.95 }],
      [K, at(Tgt), { duration: 0.75, ease: inOut, at: t + 1.4 }],
      [K, zero, { duration: 0.15, at: t + 2.15 }],
      [n, { s: 1.2 }, { duration: 0.15, ease: out, at: t + 2.1 }],
      [n, { s: 1 }, { duration: 0.4, at: t + 2.25 }],
      [n, { busy: 1 }, { duration: 0.2, at: t + 2.15 }],
      [n, { busy: 0 }, { duration: 0.2, at: t + 2.95 }],
      [U, zero, { duration: 0.4, at: t + 3.05 }],
      [S, { bx: Q.x, by: Q.y, taper: 0.9 }, { duration: 0.5, ease: inOut, at: t + 3.05 }],
      [S, { r: 0 }, { duration: 0.2, at: t + 3.5 }],
      [n, { free: 1 }, { duration: 0.5, at: t + 3.1 }],
    ];
  };

  return {
    still: 1.9,
    seq: [
      ...one(S0, U0, K0, a, 0),
      ...one(S1, U1, K1, b, 0.45),
      [w.nodes[b], { rip: 0 }, { duration: 0.01, at: 2.7 }],
      [w.nodes[b], { rip: 1 }, { duration: 0.8, ease: out, at: 2.72 }],
      ...inform,
      ...land(w, L, 3, 0.4),
      ...arrive(w, 3, 0.75),
      [w.eyes[1], { o: 1, lid: 0 }, { duration: 0.35, at: 0.4 }],
      [w.eyes[1], { lid: 1 }, { duration: 0.3, at: 3.5 }],
      [w.eyes[1], { o: 0 }, { duration: 0.3, at: 3.8 }],
      [K2, { ...at(L.slots[a]), hw: 6 * k, hh: 6 * k, r: 6 * k, tone: 2, w: 1.4 }, { duration: 0.01, at: 2.4 }],
      [K2, at(L.rims[a]), { duration: 0.55, ease: inOut, at: 2.45 }],
      [K2, { px: row.x, py: row.y }, { duration: 0.4, ease: inOut, at: 3.0 }],
      [K2, zero, { duration: 0.2, at: 3.4 }],
      ...ripple(w, 3, 3.35),
      home(w, L, 3.9),
    ],
  };
}

function check(w: World, L: Layout): Beat {
  const k = L.k;
  const [K0] = w.K;
  const R = L.reply;
  return {
    still: 3,
    seq: [
      [w.rows[4], { dy: 8 * k }, { duration: 0.01, at: 0 }],
      [w.rows[4], { o: 1, dy: 0 }, { duration: 0.4, ease: settle, at: 0 }],
      [w.lines, { typing: 1 }, { duration: 0.3, at: 0.1 }],
      [w.eyes[0], { lid: 0.35 }, { duration: 0.3, at: 0.2 }],
      lookAt(w, { x: R.x + R.w / 2, y: R.y + R.h / 2 }, 0.2),
      [w.lines, { typing: 0 }, { duration: 0.25, at: 1.0 }],
      [w.eyes[0], { lid: 0 }, { duration: 0.3, at: 1.1 }],
      [w.lines, { a: 1 }, { duration: 0.5, ease: out, at: 1.1 }],
      [w.lines, { b: 1 }, { duration: 0.5, ease: out, at: 1.35 }],
      [w.lines, { c: 1 }, { duration: 0.45, ease: out, at: 1.6 }],
      [K0, { px: R.x + R.w - 8, py: R.y + R.h + 2, ...zero, tone: 1, w: 1.4, rot: 0 }, { duration: 0.01, at: 2.05 }],
      [K0, { hw: 7 * k, hh: 7 * k, r: 7 * k }, { duration: 0.15, at: 2.1 }],
      [K0, { px: R.x + 8 }, { duration: 0.9, ease: inOut, at: 2.25 }],
      [K0, zero, { duration: 0.2, at: 3.15 }],
      [w.lines, { check: 1 }, { duration: 0.3, at: 3.0 }],
      ...blink(w, 3.05),
      home(w, L, 3.5),
    ],
  };
}

function keep(w: World, L: Layout, env: Env, s: Story): Beat {
  const k = L.k;
  const [S0, S1] = w.strands;
  const [K0, K1] = w.K;
  const R = L.reply;
  const row = L.rows[5];
  const a0 = slotOf(env, s.kept.title);
  const b0 = slotOf(env, s.report.title);
  const a = a0 < 0 ? SLOTS - 2 : a0;
  const b = b0 < 0 ? SLOTS - 1 : b0;
  const nA = w.nodes[a];
  const nB = w.nodes[b];
  const MA = L.slots[a];
  const PA = L.rims[a];
  const MB = L.slots[b];
  const PB = L.rims[b];
  return {
    still: 3.4,
    seq: [
      [nA, { ...at(MA), o: 0, s: 0.4, t: 0, free: 0, rip: 1, flash: 0, busy: 0 }, { duration: 0.01, at: 0 }],
      [nB, { ...at(MB), o: 0, s: 0.4, t: 0, free: 0, rip: 1, flash: 0, busy: 0 }, { duration: 0.01, at: 0 }],
      [K0, { px: R.x + R.w * 0.4, py: R.y + R.h * 0.55, ...zero, tone: 1, w: 1.5, rot: 0 }, { duration: 0.01, at: 0 }],
      [K0, { hw: 8 * k, hh: 8 * k, r: 8 * k }, { duration: 0.2, at: 0.1 }],
      lookAt(w, { x: R.x + R.w * 0.4, y: R.y + R.h * 0.55 }, 0, 0.3),
      [K0, { px: row.x, py: row.y }, { duration: 0.7, ease: inOut, at: 0.4 }],
      ...land(w, L, 5, 0.85),
      ...arrive(w, 5, 1.15),
      [K1, { px: row.x, py: row.y, ...zero, tone: 3, w: 1.5, rot: 0 }, { duration: 0.01, at: 1.2 }],
      [K1, { hw: 8 * k, hh: 8 * k, r: 8 * k }, { duration: 0.2, at: 1.25 }],
      [K0, at(PA), { duration: 0.5, ease: inOut, at: 1.3 }],
      [K1, at(PB), { duration: 0.5, ease: inOut, at: 1.45 }],
      [S1, { ax: PA.x, ay: PA.y, bx: PA.x, by: PA.y, r: 9 * k, taper: 0.3, tone: 1 }, { duration: 0.01, at: 1.4 }],
      [S1, { bx: MA.x, by: MA.y }, { duration: 0.85, ease: out, at: 1.45 }],
      [K0, at(MA), { duration: 0.85, ease: out, at: 1.8 }],
      [S0, { ax: PB.x, ay: PB.y, bx: PB.x, by: PB.y, r: 9 * k, taper: 0.3, tone: 3 }, { duration: 0.01, at: 1.55 }],
      [S0, { bx: MB.x, by: MB.y }, { duration: 0.85, ease: out, at: 1.6 }],
      [K1, at(MB), { duration: 0.85, ease: out, at: 1.95 }],
      lookAt(w, MA, 1.9),
      lookAt(w, MB, 2.5),
      [K0, { hw: 0, hh: 0 }, { duration: 0.3, at: 2.7 }],
      ...surface(nA, MA, 2.66, 0),
      [nA, { t: 1 }, { duration: 0.3, at: 2.95 }],
      [K1, { hw: 0, hh: 0 }, { duration: 0.3, at: 2.85 }],
      ...surface(nB, MB, 2.81, 0),
      [nB, { t: 1 }, { duration: 0.3, at: 3.1 }],
      ...blink(w, 3.2),
      [S1, { bx: PA.x, by: PA.y, taper: 0.95 }, { duration: 0.5, ease: inOut, at: 3.3 }],
      [S1, { r: 0 }, { duration: 0.2, at: 3.75 }],
      [S0, { bx: PB.x, by: PB.y, taper: 0.95 }, { duration: 0.5, ease: inOut, at: 3.45 }],
      [S0, { r: 0 }, { duration: 0.2, at: 3.9 }],
      [nA, { free: 1 }, { duration: 0.6, at: 3.4 }],
      [nB, { free: 1 }, { duration: 0.6, at: 3.55 }],
      home(w, L, 3.9),
    ],
  };
}

function notice(w: World, L: Layout): Beat {
  const k = L.k;
  const [K0, K1, K2] = w.K;
  const Y = w.Y;
  const row = L.rows[6];
  const y = L.panel.bottom - 9 * k;
  const dot = (K: Cell, x: number, t: number): AnimationSequence => [
    [K, { px: x, py: y, ...zero, r: 5 * k, tone: 3, w: 1.6, rot: 0 }, { duration: 0.01, at: t }],
    [K, { hw: 5 * k, hh: 5 * k }, { duration: 0.18, ease: out, at: t + 0.02 }],
    [w.env, { pulse: 1 }, { duration: 0.1, at: t }],
    [w.env, { pulse: 0 }, { duration: 0.32, at: t + 0.1 }],
  ];
  return {
    still: 2.6,
    seq: [
      ...[1, 2, 3, 5].flatMap((i, j) => ripple(w, i, 0.05 + j * 0.16)),
      ...dot(K0, L.panel.cx - 44 * k, 0),
      ...dot(K1, L.panel.cx, 0.32),
      ...dot(K2, L.panel.cx + 44 * k, 0.64),
      lookAt(w, { x: L.panel.cx, y }, 0.3),
      [[K0, K1, K2], { px: row.x, py: row.y, hw: 7 * k, hh: 7 * k, r: 7 * k }, { duration: 0.55, ease: inOut, at: 1.05 }],
      [[K1, K2], zero, { duration: 0.2, at: 1.5 }],
      [Y, { px: L.panel.right + 2, py: row.y, ...zero, r: 16 * k, tone: 3, rot: 0 }, { duration: 0.01, at: 1.5 }],
      [Y, { hw: 18 * k, hh: 14 * k }, { ...spring(210, 15), at: 1.55 }],
      [K0, zero, { duration: 0.3, at: 1.6 }],
      ...land(w, L, 6, 1.4),
      ...arrive(w, 6, 1.55),
      ...ripple(w, 6, 2.7),
      lookAt(w, { x: row.x + 40 * k, y: row.y }, 1.6),
      ...widen(w, 1.7, 0.9),
      [Y, { hw: 0, hh: 0, px: L.panel.right - 8 }, { duration: 0.5, ease: inOut, at: 4.2 }],
      home(w, L, 4.4),
    ],
  };
}

function release(w: World, L: Layout, env: Env, s: Story): Beat {
  return {
    still: 1,
    seq: s.woven.flatMap((th, i): AnimationSequence => {
      const a = slotOf(env, th.title);
      if (a < 0) return [];
      const n = w.nodes[a];
      const M = L.slots[a];
      return [
        [w.H[i], zero, { duration: 0.35, at: 0.05 + i * 0.1 }],
        [n, { px: M.x, py: M.y, s: 1 }, { ...spring(110, 12), at: 0.1 + i * 0.1 }],
        [n, { t: 1 }, { duration: 0.3, at: 0.55 + i * 0.1 }],
        [n, { free: 1 }, { duration: 0.5, at: 0.45 + i * 0.1 }],
      ];
    }),
  };
}

const LANDED: Record<number, number> = { 3: 2.8, 4: 1.2, 5: 0.4, 6: 0, 7: 0.85, 8: 1.4 };

function buildBeat(
  beat: number,
  w: World,
  L: Layout,
  run: number,
  sizes: Size[],
  again: boolean,
  env: Env,
  fresh: number[]
): Beat | null {
  const s = storyAt(run);
  switch (beat) {
    case 1:
      return bond(w, L);
    case 2:
      return launch(w, L, again, fresh);
    case 3:
      return recall(w, L, sizes, env, s);
    case 4:
      return prepare(w, L, sizes, env, s);
    case 5:
      return reach(w, L, sizes, env, s);
    case 6:
      return check(w, L);
    case 7:
      return keep(w, L, env, s);
    case 8:
      return notice(w, L);
    case LAST:
      return release(w, L, env, s);
    default:
      return null;
  }
}

type Fold = { prompt: string; kept: string };
const UiContext = React.createContext(1);

function ownsKeys(stage: HTMLElement | null, target: Element | null) {
  const host = stage?.closest("[data-slot=prompt-bond]") ?? stage;
  return !target || target === document.body || target === document.documentElement || !host || host.contains(target);
}

/** Detects clean domain strings like acme.com or https://stripe.com so real user scans launch directly */
function looksLikeDomain(raw: string): boolean {
  const clean = raw.trim().toLowerCase().replace(/^(https?:\/\/)?(www\.)?/, "").split("/")[0];
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(clean) && !clean.includes(" ");
}

function PromptBondImpl({
  moving,
  quiet,
  onDomainAudit,
}: {
  moving: boolean;
  active?: boolean;
  quiet: boolean;
  onDomainAudit?: (domain: string) => void;
}) {
  const [beat, setBeat] = React.useState(0);
  const [prompt, setPrompt] = React.useState("");
  const [sent, setSent] = React.useState("");
  const [run, setRun] = React.useState(0);
  const [folds, setFolds] = React.useState<Fold[]>([]);
  const [noted, setNoted] = React.useState(false);
  const [stopped, setStopped] = React.useState(false);
  const [stoppedAt, setStoppedAt] = React.useState(0);
  const [compact, setCompact] = React.useState(false);
  const [checkOn, setCheckOn] = React.useState(false);
  const [glyphOn, setGlyphOn] = React.useState<boolean[]>(() => Array(ROWS).fill(false));
  const [picked, setPicked] = React.useState<string | null>(null);
  const [ready, setReady] = React.useState(0);

  const glyphRef = React.useRef<boolean[]>(Array(ROWS).fill(false));
  const input = React.useRef<HTMLInputElement>(null);
  const form = React.useRef<HTMLFormElement>(null);
  const stage = React.useRef<HTMLDivElement>(null);
  const panel = React.useRef<HTMLDivElement>(null);
  const membrane = React.useRef<MembraneHandle>(null);
  const eyeRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const foldEl = React.useRef<HTMLDivElement>(null);
  const nodeRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const rowRefs = React.useRef<(HTMLElement | null)[]>([]);
  const reply = React.useRef<HTMLDivElement>(null);

  const world = React.useRef(createWorld());
  const roam = React.useRef(createRoam());
  const layout = React.useRef<Layout | null>(null);
  const capture = React.useRef<Capture | null>(null);
  const formDy = React.useRef(0);
  const reached = React.useRef(0);
  const pending = React.useRef<string | null>(null);
  const controls = React.useRef<AnimationPlaybackControls | null>(null);
  const generation = React.useRef(0);
  const clock_ = React.useRef(0);
  const pointer = React.useRef<Point | null>(null);
  const checkRef = React.useRef(false);
  const typing = React.useRef<{ text: string; at: number; fast: boolean; n: number } | null>(null);
  const typed = React.useRef(false);
  const idle = React.useRef<number | null>(null);
  const scene = React.useRef({
    cells: Array.from({ length: 17 }, (): MembraneCell => ({ x: 0, y: 0, hw: 0, hh: 0, r: 0, tone: 0, rot: 0, w: 1 })),
    strands: Array.from({ length: 8 }, (): MembraneStrand => ({ ax: 0, ay: 0, bx: 0, by: 0, r: 0, tone: 0, taper: 0, w: 1 })),
  });

  const bonded = beat > 0;
  const story = storyAt(run);
  const lastFold = folds[folds.length - 1];
  const upTo = beat === LAST && stopped ? stoppedAt : beat;
  const played = React.useMemo(
    (): Played[] =>
      folds.flatMap((f) => {
        const s = stories.find((x) => x.prompt === f.prompt);
        return s ? [{ s, upTo: f.kept ? LAST : 2 }] : [];
      }),
    [folds]
  );
  const env = React.useMemo(() => envFor(played, story, upTo), [played, story, upTo]);
  const fresh = React.useMemo(
    () => (beat === 2 ? freshBetween(envFor(played, story, 1), env) : []),
    [played, story, env, beat]
  );

  const state = React.useRef({
    moving,
    quiet,
    beat,
    prompt,
    run,
    sent,
    stopped,
    folded: folds.length > 0,
    env,
  });
  React.useLayoutEffect(() => {
    state.current = { moving, quiet, beat, prompt, run, sent, stopped, folded: folds.length > 0, env };
  }, [moving, quiet, beat, prompt, run, sent, stopped, folds.length, env]);

  const prevEnv = React.useRef(env);
  const [lively, setLively] = React.useState(-1);

  React.useEffect(() => {
    if (!moving || quiet) return;
    let off = 0;
    const id = window.setInterval(() => {
      const alive = state.current.env.map((t, i) => (t ? i : -1)).filter((i) => i >= 0);
      setLively(alive[Math.floor(Math.random() * alive.length)] ?? -1);
      off = window.setTimeout(() => setLively(-1), 1300);
    }, 2400);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(off);
    };
  }, [moving, quiet]);

  const startRef = React.useRef<() => void>(() => {});

  const stepRoam = React.useCallback((i: number, dt: number, L: Layout) => {
    const R = roam.current;
    const r = R[i];
    const k = L.k;
    const F = L.field;
    const cap = capture.current;
    if (cap) {
      const tc = clock_.current - cap.t0;
      const dock = L.docks[i];
      const from = cap.from[i];
      const startAt = 0.08 + i * 0.04;
      if (tc >= 0.65) {
        r.x = dock.x;
        r.y = dock.y;
        r.vx = r.vy = 0;
        return;
      }
      if (tc < startAt) {
        const dx = dock.x - from.x;
        const dy = dock.y - from.y;
        const d = Math.hypot(dx, dy) || 1;
        const pull = (i < 2 ? 18 : 10) * k;
        damp(r, from.x - (dx / d) * pull, from.y - (dy / d) * pull, 0.12, dt);
      } else damp(r, dock.x, dock.y, i < 2 ? 0.14 : 0.13, dt);
      return;
    }
    r.wait -= dt;
    let dx = r.tx - r.x;
    let dy = r.ty - r.y;
    let d = Math.hypot(dx, dy);
    if (r.wait <= 0 || d < 18 * k) {
      const b = L.bounds;
      if (Math.random() < 0.4) {
        const a = Math.random() * Math.PI * 2;
        r.tx = F.cx + Math.cos(a) * (F.hw + 70 * k + Math.random() * 90 * k);
        r.ty = F.cy + Math.sin(a) * (F.hh + 60 * k + Math.random() * 70 * k);
      } else {
        r.tx = b.x0 + Math.random() * (b.x1 - b.x0);
        r.ty = b.y0 + Math.random() * (b.y1 - b.y0);
      }
      r.tx = Math.min(b.x1, Math.max(b.x0, r.tx));
      r.ty = Math.min(b.y1, Math.max(b.y0, r.ty));
      r.wait = 2.5 + Math.random() * 4;
      dx = r.tx - r.x;
      dy = r.ty - r.y;
      d = Math.hypot(dx, dy) || 1;
    }
    const maxS = (i < 2 ? 36 : 48) * k * (0.85 + (0.3 * ((i * 7) % 5)) / 5);
    const maxF = (i < 2 ? 60 : 80) * k;
    const arriveDist = Math.min(1, d / (140 * k));
    let fx = (dx / d) * maxS * arriveDist - r.vx;
    let fy = (dy / d) * maxS * arriveDist - r.vy;
    const fm = Math.hypot(fx, fy);
    if (fm > maxF) {
      fx *= maxF / fm;
      fy *= maxF / fm;
    }
    for (let j = 0; j < ORGANISMS; j++) {
      if (j === i) continue;
      const ex = r.x - R[j].x;
      const ey = r.y - R[j].y;
      const dd = Math.hypot(ex, ey) || 1;
      const minD = r.r + R[j].r + 30 * k;
      if (dd < minD) {
        fx += (ex / dd) * (minD - dd) * 4;
        fy += (ey / dd) * (minD - dd) * 4;
      }
    }
    const kx = F.hw + 30 * k - Math.abs(r.x - F.cx);
    const ky = F.hh + 26 * k - Math.abs(r.y - F.cy);
    if (kx > 0 && ky > 0) {
      if (kx < ky) fx += Math.sign(r.x - F.cx || 1) * kx * 6;
      else fy += Math.sign(r.y - F.cy || 1) * ky * 6;
    }
    const b = L.bounds;
    if (r.x < b.x0) fx += (b.x0 - r.x) * 5;
    if (r.x > b.x1) fx += (b.x1 - r.x) * 5;
    if (r.y < b.y0) fy += (b.y0 - r.y) * 5;
    if (r.y > b.y1) fy += (b.y1 - r.y) * 5;
    r.vx += fx * dt;
    r.vy += fy * dt;
    r.x += r.vx * dt;
    r.y += r.vy * dt;
  }, []);

  const paint = React.useCallback(
    (delta: number) => {
      const w = world.current;
      const L = layout.current;
      const m = membrane.current;
      if (!L || !m) return;

      const { moving: live, quiet: still } = state.current;
      const dt = live && !still ? Math.min(delta, 40) / 1000 : 0;
      clock_.current += dt;
      const t = clock_.current;
      const k = L.k;
      const f = w.env.free;
      const p = pointer.current;
      const R = roam.current;

      if (f > 0) for (let i = 0; i < ORGANISMS; i++) stepRoam(i, dt, L);

      const ty = typing.current;
      if (ty) {
        const per = ty.fast ? 0.24 / ty.text.length : 0.022;
        const n = Math.min(ty.text.length, Math.floor((t - ty.at) / per));
        if (n !== ty.n) {
          ty.n = n;
          setPrompt(ty.text.slice(0, n));
        }
        if (n === ty.text.length && t - ty.at > per * n + (ty.fast ? 0.06 : 0.14)) {
          typing.current = null;
          startRef.current();
        }
      }

      const breath = 1 + w.env.breath * 0.012 * Math.sin(t * 1.9);
      const pulse = w.env.pulse * 3 * k;
      const outCells = scene.current.cells;
      const put = (
        i: number,
        c: Cell,
        x = c.px,
        y = c.py,
        hw = c.hw,
        hh = c.hh,
        r = c.r,
        rot = c.rot
      ) => {
        const o = outCells[i];
        o.x = x;
        o.y = y;
        o.hw = hw;
        o.hh = hh;
        o.r = r;
        o.tone = c.tone;
        o.rot = rot;
        o.w = c.w;
      };
      const lean = (r: Roam) => {
        if (!p || f <= 0 || capture.current) return { x: 0, y: 0 };
        const dx = p.x - r.x;
        const dy = p.y - r.y;
        const d = Math.hypot(dx, dy);
        if (d > 150 * k || d < 1) return { x: 0, y: 0 };
        const a = (1 - d / (150 * k)) * 9 * k * f;
        return { x: (dx / d) * a, y: (dy / d) * a };
      };

      const pos: Point[] = [];
      [w.A, w.B, ...w.O].forEach((c, i) => {
        const r = R[i];
        const sp = Math.hypot(r.vx, r.vy);
        const e = Math.min(0.32, sp / (110 * k));
        const ang = sp > 1 ? Math.atan2(r.vy, r.vx) : 0;
        const l = lean(r);
        const bob = Math.sin(t * 1.1 + r.seed) * 3 * k;
        const x = c.px + (r.x + l.x - c.px) * f;
        const y = c.py + (r.y + l.y + bob - c.py) * f;
        const hw = (c.hw + (r.r * (1 + e) - c.hw) * f) * breath;
        const hh = (c.hh + (r.r * (1 - e * 0.5) - c.hh) * f) * breath;
        const rr = c.r + (r.r - c.r) * f;
        pos[i] = { x, y };
        put(i, c, x, y, hw, hh, rr, f > 0 ? ang : c.rot);
      });

      put(6, w.PL, w.PL.px, w.PL.py, w.PL.hw, w.PL.hh * breath + pulse);
      put(7, w.PR, w.PR.px, w.PR.py, w.PR.hw, w.PR.hh * breath + pulse);
      w.K.forEach((c, i) => put(8 + i, c));
      w.U.forEach((c, i) => put(12 + i, c));
      put(14, w.Y);
      w.H.forEach((c, i) => put(15 + i, c));

      const strands = scene.current.strands;
      w.strands.forEach((s, i) => {
        Object.assign(strands[i], s);
      });

      const probe = (i: number, hostPt: Point, target: Point, phase: number) => {
        const s = strands[6 + i];
        const amt = (capture.current ? 0 : f) * Math.pow(Math.max(0, Math.sin(t * 0.8 + phase)), 3);
        const dx = target.x - hostPt.x;
        const dy = target.y - hostPt.y;
        const d = Math.hypot(dx, dy) || 1;
        s.ax = hostPt.x;
        s.ay = hostPt.y;
        s.bx = hostPt.x + (dx / d) * 46 * k * amt;
        s.by = hostPt.y + (dy / d) * 46 * k * amt;
        s.r = 9 * k * amt;
        s.taper = 0.7;
        s.tone = i ? 2 : 0;
        s.w = 1;
      };
      probe(0, pos[0], { x: L.endL.x + 40 * k, y: L.field.cy }, 0);
      probe(1, pos[1], { x: L.endR.x - 40 * k, y: L.field.cy }, 2.4);

      m.draw({
        cells: outCells,
        strands,
        blend: 24 * k + 4,
        wobble: still ? 0 : w.env.wobble,
        contour: w.env.contour,
        time: t,
      });

      const gazeTo = (from: Point) => {
        let tx: number;
        let tyVal: number;
        if (w.gaze.w > 0.5) {
          tx = w.gaze.px;
          tyVal = w.gaze.py;
        } else if (p) {
          tx = p.x;
          tyVal = p.y;
        } else {
          tx = L.field.cx;
          tyVal = L.field.cy;
        }
        const dx = tx - from.x;
        const dy = tyVal - from.y;
        const d = Math.hypot(dx, dy) || 1;
        const a = Math.min(1, d / 80) * 3.5 * k;
        return { x: (dx / d) * a, y: (dy / d) * a };
      };

      w.eyes.forEach((e, i) => {
        const el = eyeRefs.current[i];
        if (!el) return;
        const g = gazeTo(pos[i]);
        el.style.transform = `translate(${(pos[i].x + g.x).toFixed(1)}px,${(pos[i].y + g.y - 2 * k).toFixed(1)}px)`;
        el.style.opacity = String(e.o);
        el.style.setProperty("--lid", e.lid.toFixed(3));
      });

      const changedSides = nodeRefs.current.map((el, i) => {
        if (!el) return null;
        const side = L.slots[i].x < L.W / 2 ? "left" : "right";
        if (el.dataset.side === side) return null;
        el.dataset.side = side;
        return el;
      });
      const origins = changedSides.map((el) => {
        const g = el?.querySelector<HTMLElement>(".thing-shape");
        return g ? g.offsetLeft + g.offsetWidth / 2 : null;
      });
      changedSides.forEach((el, i) => {
        const gx = origins[i];
        if (el && gx !== null) {
          el.dataset.gx = gx.toFixed(1);
          el.style.transformOrigin = `${gx.toFixed(1)}px 50%`;
        }
      });

      w.nodes.forEach((n, i) => {
        const el = nodeRefs.current[i];
        if (!el) return;
        const d = (still ? 0 : n.free) * (L.roomy ? 1 : 0.6);
        const ox =
          (Math.sin(t * 0.5 + i * 1.3) * 13 + Math.sin(t * 0.21 + i * 0.7) * 7) *
          k *
          d *
          (L.roomy ? 1 : 0.35);
        const oy = (Math.cos(t * 0.38 + i * 0.9) * 4 + Math.cos(t * 0.17 + i) * 2) * k * d;
        const rot = Math.sin(t * 0.3 + i) * 4 * d;
        el.style.transform = `translate(${(n.px + ox).toFixed(1)}px,${(n.py + oy).toFixed(1)}px) translate(${-(el.dataset.gx ?? 0)}px,-50%) rotate(${rot.toFixed(2)}deg) scale(${n.s.toFixed(3)})`;
        el.style.opacity = String(n.o);
        const st = el.style;
        st.setProperty("--t", n.t.toFixed(3));
        st.setProperty("--rip", n.rip.toFixed(3));
        st.setProperty("--flash", n.flash.toFixed(3));
        st.setProperty("--busy", n.busy.toFixed(3));
        st.setProperty("--free", n.free.toFixed(2));
      });

      if (state.current.beat === 2 && w.rows[0].o > 0.05 && state.current.prompt) setPrompt("");
      if (pending.current && w.rows[0].o < 0.05) {
        setSent(pending.current);
        pending.current = null;
      }

      w.rows.forEach((r, i) => {
        const el = rowRefs.current[i];
        if (!el) return;
        el.style.opacity = String(r.o);
        el.style.setProperty("--dy", `${r.dy.toFixed(1)}px`);
        el.style.setProperty("--p", r.p.toFixed(3));
        el.style.setProperty("--g", r.g.toFixed(3));
        const on = r.g > 0.4;
        if (glyphRef.current[i] !== on) {
          glyphRef.current[i] = on;
          setGlyphOn((prev) => {
            const next = [...prev];
            next[i] = on;
            return next;
          });
        }
        const hidden = r.o < 0.5;
        if (el.inert !== hidden) {
          el.inert = hidden;
          el.setAttribute("aria-hidden", hidden ? "true" : "false");
        }
      });

      if (foldEl.current) {
        foldEl.current.style.opacity = String(w.fold.o);
        foldEl.current.style.transform = `translateY(${w.fold.dy.toFixed(1)}px)`;
      }

      if (reply.current) {
        const el = reply.current;
        el.style.setProperty("--la", String(w.lines.a));
        el.style.setProperty("--lb", String(w.lines.b));
        el.style.setProperty("--lc", String(w.lines.c));
        el.style.setProperty("--check", String(w.lines.check));
        el.style.setProperty("--typing", String(w.lines.typing));
        const on = w.lines.check > 0.5;
        if (on !== checkRef.current) {
          checkRef.current = on;
          setCheckOn(on);
        }
      }

      if (form.current) {
        const dy = w.env.panel * L.composerDy;
        formDy.current = dy;
        form.current.style.transform = `translateY(${dy.toFixed(1)}px)`;
        form.current.style.setProperty("--line", w.env.underline.toFixed(3));
      }

      if (panel.current) {
        const el = panel.current;
        const open = w.env.panel > 0.5;
        el.style.opacity = String(w.env.panel);
        if ((el.dataset.open === "true") !== open) {
          el.dataset.open = open ? "true" : "false";
          el.inert = !open;
        }
      }
    },
    [stepRoam]
  );

  const paintSoon = React.useCallback(
    (frames = 4) => {
      let left = frames;
      const tick = () => {
        paint(0);
        if (--left <= 0) cancelFrame(tick);
      };
      frame.postRender(tick, true);
    },
    [paint]
  );

  React.useEffect(() => {
    const tick = ({ delta }: { delta: number }) => paint(delta);
    if (moving && !quiet) {
      frame.postRender(tick, true);
      return () => cancelFrame(tick);
    }
    paintSoon();
  }, [moving, quiet, paint, paintSoon, beat, ready]);

  const relayout = React.useCallback(() => {
    if (!stage.current || !form.current || !panel.current) return;
    const L = measure(
      stage.current,
      form.current,
      panel.current,
      rowRefs.current,
      reply.current,
      formDy.current
    );
    if (!L) return;
    const first = !layout.current;
    layout.current = L;
    setCompact(!L.roomy);
    if (L.headFit) stage.current.style.setProperty("--headline-fit", `${L.headFit.toFixed(1)}px`);
    else stage.current.style.removeProperty("--headline-fit");
    const w = world.current;
    const { beat: b, stopped: st, folded, env: ev } = state.current;
    if (b === 0) restPose(w, L, roam.current, ev);
    else if (b === 1) bondedPose(w, L, roam.current, ev);
    else panelPose(w, L, roam.current, b === LAST && st ? reached.current : b, folded, ev, storyAt(state.current.run));
    if (first || b > 0) setReady((v) => v + 1);
  }, []);

  React.useEffect(() => {
    const cap = stage.current?.querySelector(".prompt-caption");
    if (!cap || typeof ResizeObserver === "undefined") return;
    let h = cap.getBoundingClientRect().height;
    const ro = new ResizeObserver(() => {
      const n = cap.getBoundingClientRect().height;
      if (Math.abs(n - h) < 0.5) return;
      h = n;
      relayout();
    });
    ro.observe(cap);
    return () => ro.disconnect();
  }, [relayout]);

  React.useEffect(() => {
    const hd = stage.current?.querySelector(".prompt-headline");
    if (!hd || typeof ResizeObserver === "undefined") return;
    let size = getComputedStyle(hd).fontSize;
    let live = true;
    const ro = new ResizeObserver(() => {
      const n = getComputedStyle(hd).fontSize;
      if (n === size) return;
      size = n;
      relayout();
    });
    ro.observe(hd);
    document.fonts?.ready.then(() => {
      if (live) relayout();
    });
    return () => {
      live = false;
      ro.disconnect();
    };
  }, [relayout]);

  React.useLayoutEffect(() => {
    if (!folds.length || !stage.current || !form.current || !panel.current) return;
    const L = measure(
      stage.current,
      form.current,
      panel.current,
      rowRefs.current,
      reply.current,
      formDy.current
    );
    if (L) layout.current = L;
  }, [folds.length]);

  React.useEffect(() => {
    const L = layout.current;
    const w = world.current;
    controls.current?.stop();
    controls.current = null;
    if (!L) return;

    if (beat === 1) {
      if (!capture.current)
        capture.current = { t0: clock_.current, from: roam.current.map((r) => ({ x: r.x, y: r.y })) };
      [w.A, w.B, ...w.O].forEach((c, i) => Object.assign(c, at(L.docks[i])));
      if (quiet || !moving)
        roam.current.forEach((r, i) => {
          r.x = L.docks[i].x;
          r.y = L.docks[i].y;
          r.vx = r.vy = 0;
        });
    } else capture.current = null;

    const dimensions = nodeRefs.current.map((el) => {
      const g = el?.querySelector<HTMLElement>(".thing-shape");
      const width = g?.offsetWidth ?? 30;
      const height = g?.offsetHeight ?? 30;
      return { w: width, h: height, gx: g ? g.offsetLeft + width / 2 : width / 2 };
    });
    const sizes = dimensions.map(({ w: width, h: height, gx }, i): Size => {
      const el = nodeRefs.current[i];
      if (el) {
        el.dataset.gx = gx.toFixed(1);
        el.style.transformOrigin = `${gx.toFixed(1)}px 50%`;
      }
      return { w: width, h: height };
    });

    env.forEach((th, i) => {
      if (th?.title !== prevEnv.current[i]?.title)
        w.nodes[i].o = th && beat !== 2 && beat !== 7 ? 1 : 0;
    });
    prevEnv.current = env;

    const built = buildBeat(beat, w, L, run, sizes, folds.length > 0, env, fresh);
    if (beat === LAST)
      panelPose(
        w,
        L,
        roam.current,
        stopped ? reached.current : LAST,
        folds.length > 0,
        env,
        story
      );
    if (!built) {
      if (beat === 0) restPose(w, L, roam.current, env);
      return;
    }

    const own = ++generation.current;
    let cancelled = false;
    const c = animate(built.seq, { defaultTransition: { ease: "easeInOut" } });
    controls.current = c;
    if (quiet || !moving) {
      c.pause();
      c.time = quiet ? built.still : 0;
    }
    c.finished.then(
      () => {
        if (cancelled || generation.current !== own || !state.current.moving || state.current.quiet) return;
        c.complete();
        setBeat((b) => Math.min(LAST, b + 1));
      },
      () => {}
    );
    return () => {
      cancelled = true;
      if (controls.current === c) {
        c.stop();
        controls.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat, ready, quiet, run]);

  React.useEffect(() => {
    const c = controls.current;
    if (!c || quiet) return;
    if (moving) c.play();
    else c.pause();
  }, [moving, quiet]);

  const nextPrompt = () => storyAt(state.current.beat === 0 ? 0 : state.current.run + 1).prompt;

  const typeThenStart = React.useCallback((text: string, fast: boolean) => {
    if (state.current.quiet || !state.current.moving) {
      setPrompt(text);
      typing.current = null;
      window.setTimeout(() => startRef.current(), 60);
      return;
    }
    typing.current = { text, at: clock_.current, fast, n: 0 };
  }, []);

  const start = React.useCallback(() => {
    const { beat: b, prompt: text, quiet: still, moving: live } = state.current;
    if (b !== 0 && b !== LAST) return;
    if (typing.current) {
      const ty = typing.current;
      typing.current = null;
      setPrompt(ty.text);
      window.setTimeout(() => startRef.current(), 40);
      return;
    }
    const trimmed = text.trim();
    if (trimmed && looksLikeDomain(trimmed) && onDomainAudit) {
      soundEngine.playUiTick();
      onDomainAudit(trimmed);
      return;
    }
    if (!trimmed) {
      typeThenStart(nextPrompt(), true);
      return;
    }
    const partial = !typed.current
      ? stories.find((s) => s.prompt.startsWith(text) && s.prompt !== text)
      : undefined;
    if (partial) {
      typeThenStart(partial.prompt, true);
      return;
    }
    typed.current = false;
    setNoted(false);
    setPicked(null);
    input.current?.blur();
    soundEngine.playUiTick();
    const chosen = stories.findIndex((s) => s.prompt === trimmed);
    if (b === 0) {
      if (chosen >= 0) setRun(chosen);
      setSent(trimmed);
      setBeat(1);
      return;
    }
    const previous = storyAt(state.current.run);
    setFolds((f) => [...f, { prompt: state.current.sent, kept: state.current.stopped ? "" : previous.kept.title }].slice(-3));
    if (still || !live) setSent(trimmed);
    else pending.current = trimmed;
    setStopped(false);
    setRun((r) => (chosen >= 0 ? chosen : r + 1));
    setBeat(2);
  }, [typeThenStart, onDomainAudit]);

  React.useLayoutEffect(() => {
    startRef.current = start;
  }, [start]);

  const stop = (e: React.MouseEvent) => {
    e.preventDefault();
    const b = state.current.beat;
    if (b < 2 || b >= LAST) return;
    const landed = LANDED[b] !== undefined && (controls.current?.time ?? 0) >= LANDED[b];
    reached.current = landed ? b + 1 : b;
    setStoppedAt(reached.current);
    setStopped(true);
    controls.current?.complete();
    setBeat(LAST);
  };

  React.useEffect(() => {
    const onEnter = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.isComposing || e.defaultPrevented) return;
      const target = e.target as HTMLElement;
      if (
        target !== input.current &&
        target.closest("input,button,a,textarea,[role=button],[role=switch],[contenteditable]")
      )
        return;
      if (!ownsKeys(stage.current, target)) return;
      if (state.current.beat !== 0 && state.current.beat !== LAST) return;
      e.preventDefault();
      start();
    };
    window.addEventListener("keydown", onEnter);
    return () => window.removeEventListener("keydown", onEnter);
  }, [start]);

  React.useEffect(() => {
    if (!moving || quiet || (beat !== 0 && beat !== LAST)) return;
    const clear = () => {
      if (idle.current !== null) {
        window.clearTimeout(idle.current);
        idle.current = null;
      }
    };
    const arm = () => {
      clear();
      idle.current = window.setTimeout(() => {
        idle.current = null;
        if (typed.current || typing.current || state.current.prompt.trim()) return;
        typeThenStart(nextPrompt(), false);
      }, beat === 0 ? INITIAL_IDLE_MS : IDLE_MS);
    };
    const activity = (e: Event) => {
      if (typing.current && !(e.type === "keydown" && (e as KeyboardEvent).key === "Enter")) {
        typing.current = null;
        if (!typed.current) setPrompt("");
      }
      arm();
    };
    window.addEventListener("keydown", activity, true);
    window.addEventListener("pointerdown", activity, true);
    arm();
    return () => {
      clear();
      window.removeEventListener("keydown", activity, true);
      window.removeEventListener("pointerdown", activity, true);
    };
  }, [moving, quiet, beat, typeThenStart]);

  const next = () => {
    soundEngine.playUiTick();
    controls.current?.complete();
    setBeat((b) => Math.min(LAST, b + 1));
  };
  const back = () => {
    soundEngine.playUiTick();
    controls.current?.complete();
    setBeat((b) => Math.max(1, b - 1));
  };
  const acceptSuggestion = () => {
    soundEngine.playUiTick();
    setNoted(true);
    const c = controls.current;
    if (c && c.time < 4.05) c.time = 4.05;
    if (!moving || quiet) paintSoon();
  };
  const pick = (text: string) => {
    soundEngine.playUiTick();
    typing.current = null;
    typed.current = false;
    setPicked(text);
    typeThenStart(text, true);
  };
  const onPointer = (e: React.PointerEvent) => {
    const s = stage.current?.getBoundingClientRect();
    if (!s) return;
    pointer.current = { x: e.clientX - s.left, y: e.clientY - s.top };
  };

  const rows = rowsFor(story);
  const ui = React.useContext(UiContext);
  const cue =
    beat === 8 && noted
      ? "Scheduled. TangentCore monitors this every week."
      : beat === LAST && stopped
      ? "Paused. Enter a domain or try another workflow."
      : beats[beat].cue;
  const composing = beat === 0 || beat === LAST;
  const working = bonded && !composing;
  const suggestions =
    beat === 0 ? stories.slice(0, 3).map((s) => s.prompt) : beat === LAST ? [storyAt(run + 1).prompt] : [];

  React.useEffect(() => {
    if (composing && matchMedia("(hover:hover) and (pointer:fine)").matches)
      requestAnimationFrame(() => {
        if (ownsKeys(stage.current, document.activeElement)) input.current?.focus({ preventScroll: true });
      });
  }, [composing]);

  const renderParts = (ps: Part[]) => (
    <span className="chat-row-text">
      {ps.map((p, j) => (p.b ? <b key={j}>{p.t}</b> : <span key={j}>{p.t}</span>))}
    </span>
  );

  return (
    <div
      className="prompt-story"
      ref={stage}
      data-beat={beat}
      data-bonded={bonded}
      data-moving={moving}
      data-quiet={quiet}
      data-compact={compact}
      onPointerMove={onPointer}
      onPointerLeave={() => {
        pointer.current = null;
      }}
    >
      <Membrane ref={membrane} className="prompt-membrane" style={{ position: "absolute" }} onMeasure={relayout} />

      <div className="stage-layer" aria-hidden="true">
        {RADII.map((_, i) => (
          <span
            key={i}
            className="eyes"
            data-small={i > 1}
            ref={(el) => {
              eyeRefs.current[i] = el;
            }}
          >
            <i />
            <i />
          </span>
        ))}
        {env.map((th, i) => {
          const kind = th?.kind ?? "memory";
          return (
            <span
              key={i}
              ref={(el) => {
                nodeRefs.current[i] = el;
              }}
              className="thing"
              data-kind={kind}
              data-empty={!th}
              style={{ "--i": i } as React.CSSProperties}
            >
              <span className="thing-shape">
                <i className="thing-ring" />
                <i className="thing-flash" />
                {th?.initials ? (
                  <b>{th.initials}</b>
                ) : (
                  <AnimatedIcon
                    name={th?.icon ?? "brain"}
                    preset={KIND_PRESET[kind]}
                    active={lively === i}
                    size="sm"
                  />
                )}
                <span className="thing-busy">
                  <i />
                  <i />
                  <i />
                </span>
              </span>
              <span className="thing-label">
                <em>{KIND_TITLE[kind]}</em>
                <b>{th?.title ?? ""}</b>
                <small>{th?.sub ?? ""}</small>
              </span>
            </span>
          );
        })}
      </div>

      <div className="prompt-title">
        <div className="prompt-headline" role="heading" aria-level={1}>
          <VariableProximity
            className="headline-part headline-one"
            text="Every AI engine."
            radius={Math.round(160 * ui)}
            fromWeight={650}
            toWeight={800}
            paused={!moving}
          />
          <VariableProximity
            className="headline-part headline-two"
            text="One growth core."
            radius={Math.round(160 * ui)}
            fromWeight={400}
            toWeight={750}
            paused={!moving}
          />
        </div>
      </div>

      <div className="prompt-theatre" role="group" aria-label="TangentCore AI visibility workflow">
        <div className="chat-panel" ref={panel} data-open="false" inert>
          {lastFold && (
            <div className="chat-fold" ref={foldEl}>
              <span className="chat-fold-prompt">› {lastFold.prompt}</span>
              {lastFold.kept && (
                <span className="chat-fold-kept">
                  <AnimatedIcon name="bookmark" size="sm" />
                  {lastFold.kept}
                </span>
              )}
              {folds.length > 1 && <span className="chat-fold-more">+{folds.length - 1} earlier</span>}
            </div>
          )}

          <div
            className="chat-sent"
            ref={(el) => {
              rowRefs.current[0] = el;
            }}
          >
            <BubbleMe className="chat-bubble chat-bubble-me">{sent}</BubbleMe>
          </div>

          <ul className="chat-work">
            {[1, 2, 3].map((i) => (
              <li
                key={i}
                className="chat-row"
                data-tone={["memory", "prepare", "reach"][i - 1]}
                ref={(el) => {
                  rowRefs.current[i] = el;
                }}
              >
                <span className="chat-row-glyph">
                  <AnimatedIcon name={ROW_ICONS[i]} preset={ROW_PRESET[i]} active={glyphOn[i]} size="sm" />
                </span>
                {renderParts(rows[i])}
              </li>
            ))}
          </ul>

          <div
            className="chat-reply"
            ref={(el) => {
              rowRefs.current[4] = el;
            }}
          >
            <span className="chat-glyph" aria-hidden="true" />
            <div className="chat-bubble chat-bubble-reply" ref={reply}>
              <span className="chat-typing" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <p className="reply-text">
                {story.reply.map((line, j) => (
                  <span key={j} className="reply-line">
                    {line}
                    {j < 2 ? " " : ""}
                  </span>
                ))}
              </p>
              <span className="response-check">
                <AnimatedIcon name="check" preset="draw" active={checkOn} size="sm" />
              </span>
            </div>
          </div>

          <ul className="chat-work">
            <li
              className="chat-row"
              data-tone="kept"
              ref={(el) => {
                rowRefs.current[5] = el;
              }}
            >
              <span className="chat-row-glyph">
                <AnimatedIcon name="bookmark" preset={ROW_PRESET[5]} active={glyphOn[5]} size="sm" />
              </span>
              {renderParts(rows[5])}
            </li>
            <li
              className="chat-row chat-row-action"
              data-tone="automation"
              ref={(el) => {
                rowRefs.current[6] = el;
              }}
            >
              <span className="chat-row-glyph">
                <AnimatedIcon name={ROW_ICONS[6]} preset={ROW_PRESET[6]} active={glyphOn[6]} size="sm" />
              </span>
              {renderParts(rows[6])}
              <Button className="bud-button" onClick={acceptSuggestion} disabled={noted}>
                {noted && <AnimatedIcon name="check" preset="auto" active size="sm" />}
                {noted ? "Automation active" : story.automation}
              </Button>
            </li>
          </ul>
        </div>

        <form
          className="living-prompt"
          ref={form}
          data-has-text={composing && prompt.trim().length > 0}
          onSubmit={(e) => {
            e.preventDefault();
            start();
          }}
        >
          <span className="prompt-prefix" aria-hidden="true">
            ›
          </span>
          <InputControl
            ref={input}
            aria-label="Enter domain or prompt"
            value={prompt}
            maxLength={80}
            placeholder={
              beat === 0
                ? "Enter client domain (acme.com) or workflow…"
                : beat === LAST
                ? "Audit another domain or prompt…"
                : undefined
            }
            readOnly={!composing}
            onChange={(e) => {
              typed.current = e.target.value.length > 0;
              setPrompt(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing && e.key === "Enter") e.preventDefault();
            }}
          />
          <Button
            type={working ? "button" : "submit"}
            className="prompt-send"
            data-state={working ? "stop" : "send"}
            disabled={beat === 1}
            onClick={working ? stop : undefined}
            aria-label={working ? "Stop working" : beat === LAST ? "Send another query" : "Start TangentCore"}
          >
            <span className="send-glyph">
              <AnimatedIcon name="arrow-right" size="sm" />
            </span>
            <span className="stop-glyph">
              <i />
            </span>
          </Button>
        </form>
      </div>

      <div className="prompt-caption">
        {suggestions.length > 0 && (
          <div className="prompt-thoughts" role="group" aria-label="Workflows to try">
            <span className="thoughts-label">{beat === 0 ? "or run a workflow" : "next"}</span>
            {suggestions.map((s, i) => (
              <Button
                key={s}
                className="thought"
                style={{ "--i": i } as React.CSSProperties}
                data-picked={picked === s}
                onClick={() => pick(s)}
              >
                <i className="thought-tail" aria-hidden="true">
                  <b />
                  <b />
                </i>
                {s}
              </Button>
            ))}
          </div>
        )}
        <TextReveal as="p" text={cue} stagger={24} duration={440} aria-live="polite" aria-atomic="true" />
        {beat === 0 ? (
          <Button className="enter-invitation" onClick={start}>
            Press <kbd>Enter ↵</kbd>
          </Button>
        ) : beat === LAST ? (
          <p className="again-hint">
            Enter a domain or press <kbd>Enter ↵</kbd>
          </p>
        ) : (
          <div className="lifecycle-progress" aria-label={`Workflow step: ${beats[beat].label}`}>
            {beats.slice(1, LAST).map((b, i) => (
              <span key={b.label} data-complete={beat > i + 1} data-current={beat === i + 1} title={b.label} />
            ))}
          </div>
        )}
        {bonded && beat < LAST && (
          <div className="lifecycle-steps">
            <Button className="lifecycle-step" onClick={back} disabled={beat <= 1} aria-label="Previous step">
              <span aria-hidden="true">←</span> Back
            </Button>
            <Button className="lifecycle-step" onClick={next} aria-label="Next step">
              Next <span aria-hidden="true">→</span>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export function PromptBond(props: Parameters<typeof PromptBondImpl>[0]) {
  return (
    <>
      <TangentBondStyles />
      <PromptBondImpl {...props} />
    </>
  );
}

// ---- Smooth Living Carbon & Burnished Gold Gradient Backdrop ----
function BondField({ mode, moving }: { mode: ThemeMode; moving: boolean }) {
  return (
    <div aria-hidden="true" className="bond-background" data-mode={mode} data-moving={moving}>
      <div className="bond-silk-a" />
      <div className="bond-silk-b" />
    </div>
  );
}

export type PromptBondSceneProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Optional external controlled dark/light mode synced with TangentCore ThemeProvider */
  mode?: ThemeMode;
  onModeChange?: (mode: ThemeMode) => void;
  /** Invoked when a visitor submits a real website domain (e.g. acme.com) in the prompt capsule */
  onDomainAudit?: (domain: string) => void;
};

export function PromptBondScene({
  mode: controlledMode,
  onModeChange,
  onDomainAudit,
  className,
  ...props
}: PromptBondSceneProps) {
  const host = React.useRef<HTMLDivElement>(null);
  const { enabled, inView } = useMotionVisibility(host);
  const [paused, setPaused] = React.useState(false);
  const [replayKey, setReplayKey] = React.useState(0);
  const [internalMode, setInternalMode] = React.useState<ThemeMode>("light");
  const [ui, setUi] = React.useState<number | null>(null);
  const mirror = React.useRef(false);
  const moving = enabled && inView && !paused;

  const mode = controlledMode ?? internalMode;

  React.useLayoutEffect(() => {
    const el = host.current;
    if (!el) return;
    let last = 0;
    const fit = () => {
      const next =
        el.clientWidth <= 700
          ? 1
          : Math.min(
              1.65,
              Math.max(el.clientWidth <= 1024 ? 0.9 : 0.82, Math.min(el.clientWidth / 1440, el.clientHeight / 860))
            );
      el.style.setProperty("--ui", next.toFixed(3));
      if (Math.abs(next - last) > 0.005) {
        last = next;
        setUi(next);
      }
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  React.useLayoutEffect(() => {
    if (controlledMode) return;
    const el = host.current;
    if (!el) return;
    const root = document.documentElement;
    const read = () => {
      if (mirror.current && root.dataset.mode) root.classList.toggle("dark", root.dataset.mode === "dark");
      setInternalMode(el.closest(".dark") || root.dataset.mode === "dark" ? "dark" : "light");
    };
    read();
    const observer = new MutationObserver(read);
    for (let node = el.parentElement; node; node = node.parentElement)
      observer.observe(node, { attributes: true, attributeFilter: ["class", "data-mode"] });
    return () => observer.disconnect();
  }, [controlledMode]);

  const changeMode = (next: ThemeMode) => {
    if (onModeChange) {
      onModeChange(next);
      return;
    }
    mirror.current = true;
    applyTheme(next, paused);
  };

  return (
    <div
      {...props}
      ref={host}
      data-slot="prompt-bond"
      data-mode={mode}
      className={cn("bond-scene", mode === "dark" && "dark", className)}
    >
      <div className="bond-demo" data-moving={moving}>
        <BondField mode={mode} moving={moving} />
        {ui !== null && (
          <UiContext.Provider value={ui}>
            <PromptBond key={replayKey} moving={moving} active={moving} quiet={!enabled} onDomainAudit={onDomainAudit} />
          </UiContext.Provider>
        )}
        <div className="bond-bottom" role="group" aria-label="Scene controls">
          <div className="bond-motion">
            <Button
              className="replay-button"
              onClick={() => {
                soundEngine.playUiTick();
                setReplayKey((k) => k + 1);
              }}
            >
              <AnimatedIcon name="play" size="sm" />
              Replay
            </Button>
            <Button
              className="pause-button"
              aria-label={paused ? "Resume motion" : "Pause motion"}
              aria-pressed={paused}
              onClick={() => {
                soundEngine.playUiTick();
                setPaused((v) => !v);
              }}
            >
              <AnimatedIcon name={paused ? "play" : "pause"} size="sm" />
            </Button>
          </div>
          <ThemeToggle mode={mode} responsive onModeChange={changeMode} />
        </div>
      </div>
    </div>
  );
}

// ---- TangentCore Branded Styles (Carbon #17181C + Burnished Gold #E5A956 / #B9732F) ----
const TANGENT_BOND_CSS = `
@layer theme, base, components, utilities, cojeev-states, cojeev-accessibility;

.bond-scene{
  container: prompt-bond / size;
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  min-height: 600px;
  overflow: hidden;
  color-scheme: light;
  font-synthesis: none;
  --v-pink: #F5D399;
  --v-olive: #E5A956;
  --v-blue: #D2D6DE;
  --v-yellow: #F7E2A6;
  --v-pink-deep: #D89F48;
  --v-olive-deep: #B9732F;
  --v-blue-deep: #7B8494;
  --v-yellow-deep: #C98B36;
  --v-canvas: #FBF8F2;
  --v-paper: #FFFFFF;
  --v-beige: #EFE8DB;
  --v-ink: #17181C;
  --v-on-ink: #FBF8F2;
  --v-on-accent: #17181C;
  --v-text: #17181C;
  --v-text-2: #524B42;
  --v-disabled-ink: #6E685F;
  --v-disabled-face: #EFE8DB;
  --v-disabled-edge: #C6BCAD;
  --v-brand: #B9732F;
  --v-border: #D6CCBD;
  --font-display: var(--font-display), 'Outfit', ui-sans-serif, system-ui, sans-serif;
  --font-text: var(--font-sans), 'Inter', ui-sans-serif, system-ui, -apple-system, sans-serif;
  --fs-body: 15px;
  --fs-control: 14px;
  --fs-small: 13px;
  --fs-meta: 12px;
  --lh-body: 1.45;
  --fw-regular: 400;
  --fw-medium: 500;
  --fw-body: var(--fw-regular);
  --fw-control: var(--fw-medium);
  --s-2: 8px; --s-3: 12px; --s-4: 16px; --s-5: 20px; --s-6: 24px;
  --r-xs: 4px; --r-sm: 8px; --r-card: 20px; --r-panel: 24px; --r-pill: 999px;
  --icon-sm: 16px;
  --icon-md: 20px;
  --icon-stroke: 1.6;
  --ctl-sm: 32px;
  --ctl-md: 40px;
  --t-micro: 120ms;
  --enter: cubic-bezier(.2,.8,.2,1);
  --mfill: transparent;
  --mstroke: transparent;
  background: var(--v-canvas);
  color: var(--v-text);
  font-family: var(--font-text);
  -webkit-text-size-adjust: 100%;
}

.bond-scene[data-mode="dark"], .dark .bond-scene{
  color-scheme: dark;
  --v-canvas: #090A0D;
  --v-paper: #14161D;
  --v-beige: #1D202A;
  --v-ink: #F5F2EB;
  --v-on-ink: #090A0D;
  --v-on-accent: #17181C;
  --v-text: #F5F2EB;
  --v-text-2: #B7B2A8;
  --v-disabled-ink: #8C8980;
  --v-disabled-face: #1D202A;
  --v-disabled-edge: #3D414D;
  --v-border: rgba(229, 169, 86, 0.25);
  --v-brand: #E5A956;
}

.bond-scene, .bond-scene *, .bond-scene *::before, .bond-scene *::after { box-sizing: border-box; }
.bond-scene button { cursor: pointer; font-family: inherit; -webkit-tap-highlight-color: transparent; }
.bond-scene button:focus-visible { outline: 2px solid var(--v-brand); outline-offset: 4px; }
.bond-scene .v-btn { display: inline-flex; position: relative; align-items: center; justify-content: center; text-decoration: none; line-height: 1.2; }
.bond-demo { position: absolute; inset: 0; isolation: isolate; overflow: hidden; color: var(--v-ink); font-family: var(--font-text); }

/* Smooth silk radial backdrop matching TangentCore's gold/carbon identity */
.bond-background {
  position: absolute; inset: 0; overflow: hidden; pointer-events: none;
  background: radial-gradient(ellipse at 14% 25%, #FFF6E3 0%, transparent 58%),
              radial-gradient(ellipse at 85% 82%, #F3E5CA 0%, transparent 62%),
              #FBF8F2;
}
.bond-background[data-mode="dark"] {
  background: radial-gradient(ellipse at 18% 60%, rgba(185, 115, 47, 0.16) 0%, transparent 62%),
              radial-gradient(ellipse at 88% 22%, rgba(229, 169, 86, 0.12) 0%, transparent 66%),
              #090A0D;
}
.bond-silk-a, .bond-silk-b {
  position: absolute; border-radius: 999px; filter: blur(68px); opacity: 0.55;
  animation: pb-silk-drift 18s ease-in-out infinite alternate;
}
.bond-silk-a {
  width: 55%; height: 55%; top: -12%; left: -8%;
  background: radial-gradient(circle, rgba(229, 169, 86, 0.28), transparent 70%);
}
.bond-silk-b {
  width: 50%; height: 50%; bottom: -14%; right: -6%; animation-delay: -9s;
  background: radial-gradient(circle, rgba(185, 115, 47, 0.22), transparent 70%);
}
.bond-background[data-moving="false"] .bond-silk-a,
.bond-background[data-moving="false"] .bond-silk-b { animation-play-state: paused; }
@keyframes pb-silk-drift {
  0% { transform: translate(0, 0) scale(1); }
  100% { transform: translate(4%, 6%) scale(1.08); }
}

@layer cojeev-states {
.v-variable-proximity { display: grid; position: relative; place-items: center; min-inline-size: 0; inline-size: 100%; font-family: var(--font-display); line-height: 1.08; }
.v-variable-proximity__accessible, .v-text-reveal__accessible { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0; }
.v-variable-proximity__line { max-inline-size: 100%; text-align: center; }
.v-variable-proximity [data-proximity-letter] { transition: font-variation-settings 120ms ease-out, font-weight 120ms ease-out; }
.v-variable-proximity[data-running="false"] [data-proximity-letter] { transition: none; }

.v-bubble[data-slot].-me { background: var(--v-pink); border-radius: var(--r-card) var(--r-card) var(--r-xs) var(--r-card); color: var(--v-on-accent); }
.v-bubble[data-slot] { min-width: 0; max-width: min(100%, 65ch); overflow-wrap: anywhere; }
.v-btn[data-slot] { text-decoration: none; transition: background var(--t-micro) var(--enter), color var(--t-micro), transform var(--t-micro) var(--enter); }
.v-btn[data-slot] .v-icon { width: 18px; height: 18px; }
.v-icon:where([data-slot]).-sm { width: var(--icon-sm); height: var(--icon-sm); }
.v-icon:where([data-slot]) { overflow: visible; }

.v-text-reveal { overflow-wrap: anywhere; }
.v-text-reveal [data-reveal-word] { display: inline-block; max-inline-size: 100%; overflow-wrap: anywhere; }
.v-text-reveal [data-reveal-unit] {
  display: inline-block; max-inline-size: 100%;
  opacity: var(--reveal-opacity, 1);
  transform: perspective(12em) translateY(var(--reveal-y, 0em));
  filter: blur(var(--reveal-blur, 0px));
}
.v-text-reveal[data-motion-quiet="true"] [data-reveal-unit] { opacity: 1; transform: none; filter: none; }

.bond-scene .v-btn.v-theme-toggle[data-slot][data-label] {
  gap: var(--s-2); height: calc(38px * var(--ui,1)); width: calc(104px * var(--ui,1)); min-width: calc(104px * var(--ui,1));
  padding: 0 calc(12px * var(--ui,1)); border-radius: var(--r-pill);
  background: var(--v-paper); color: var(--v-text);
  box-shadow: inset 0 0 0 1px var(--v-border);
  transition: background-color .16s ease, box-shadow .16s ease;
}
.bond-scene .v-btn.v-theme-toggle[data-slot][data-label]:is(:hover,:focus-visible) {
  background: var(--v-beige); box-shadow: inset 0 0 0 1px var(--v-brand);
}
[data-slot="theme-toggle-icon"] { flex: none; overflow: visible; }
.v-theme-toggle__label { color: inherit; font: var(--fw-medium) calc(12px * var(--ui,1))/1 var(--font-text); }
[data-slot="animated-icon"], [data-slot="animated-icon"] > span { display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; vertical-align: middle; }
[data-slot="animated-icon"] svg { overflow: visible; }

/* Bottom controls bar leaves room on the right on mobile/desktop cleanly away from page corner toggle */
.bond-bottom {
  position: absolute; z-index: 8; bottom: 0; left: 0; right: 0;
  height: calc(78px * var(--ui,1));
  display: flex; align-items: center; justify-content: space-between;
  gap: calc(12px * var(--ui,1));
  padding: 0 clamp(24px, 4.5%, 64px);
  padding-right: clamp(132px, 12vw, 172px);
}
.bond-motion { display: flex; align-items: center; gap: calc(4px * var(--ui,1)); }
.bond-bottom .v-btn[data-slot] { height: calc(38px * var(--ui,1)); min-height: calc(38px * var(--ui,1)); font-size: calc(13px * var(--ui,1)); }
.bond-bottom .v-btn[data-slot] .v-icon { width: calc(16px * var(--ui,1)); height: calc(16px * var(--ui,1)); }
.bond-bottom .replay-button.v-btn[data-slot] {
  color: var(--v-text-2); gap: calc(6px * var(--ui,1)); padding: 0 calc(12px * var(--ui,1));
  background: transparent; box-shadow: none; transition: color .2s, background .2s;
}
.bond-bottom .replay-button.v-btn[data-slot]:hover { color: var(--v-text); background: color-mix(in srgb, var(--v-ink) 7%, transparent); }
.bond-bottom .pause-button.v-btn[data-slot] {
  width: calc(38px * var(--ui,1)); min-width: calc(38px * var(--ui,1)); padding: 0;
  color: var(--v-text-2); background: transparent; box-shadow: none; transition: color .2s, background .2s;
}
.bond-bottom .pause-button.v-btn[data-slot]:hover { color: var(--v-text); background: color-mix(in srgb, var(--v-ink) 7%, transparent); }

@container prompt-bond (max-width:700px) {
  .bond-bottom { height: 76px; padding: 0 16px; padding-right: 118px; gap: 6px; }
  .bond-scene .v-btn.v-theme-toggle[data-slot][data-label] { width: 38px; min-width: 38px; padding: 0; gap: 0; }
  .v-theme-toggle__label { display: none; }
}

.prompt-story {
  position: absolute; inset: 0;
  --u: var(--ui, 1);
  --story-top: calc(76px * var(--u));
  --story-bottom: calc(84px * var(--u));
  padding: var(--story-top) 0 var(--story-bottom);
  box-sizing: border-box;
  display: flex; align-items: center; flex-direction: column; justify-content: center;
  color: var(--v-text);
  --ink-on-body: #17181C;
  --paper-on-body: rgba(255, 252, 246, 0.84);
  --field-glass: rgba(255, 255, 255, 0.78);
  --field-edge: rgba(23, 24, 28, 0.14);
  --field-ink: var(--v-ink);
}

:where(.prompt-story) .prompt-title { position: relative; text-align: center; z-index: 4; }
:where(.prompt-story) .prompt-title .prompt-headline {
  font: 700 min(calc(54px * var(--u)), 4.2cqw, var(--headline-fit, 999px))/1.05 var(--font-display);
  letter-spacing: -0.035em; margin: 0; font-variant-ligatures: none; display: block;
}
:where(.prompt-story) .prompt-title .headline-part.v-variable-proximity {
  display: inline-block; min-block-size: 0; inline-size: auto; padding: 0; background: none; border-radius: 0;
  overflow: visible; color: inherit; font: inherit; letter-spacing: inherit; white-space: nowrap;
}
:where(.prompt-story) .prompt-title .headline-part + .headline-part { margin-left: .28em; }
:where(.prompt-story) .prompt-title .v-variable-proximity__line { white-space: nowrap; overflow-wrap: normal; text-align: inherit; }
:where(.prompt-story) .prompt-title .v-variable-proximity__word { display: inline; }
:where(.prompt-story) .prompt-title .headline-part.headline-two.v-variable-proximity { color: var(--v-brand); }

:where(.prompt-story) .prompt-membrane { position: absolute; inset: 0; z-index: 2; --membrane-ink: #17181C; --membrane-dim: 0; --membrane-glow: .18; }
:where(.prompt-story) .stage-layer { position: absolute; inset: 0; z-index: 3; pointer-events: none; }
:where(.prompt-story) .prompt-theatre {
  position: relative; width: min(calc(920px * var(--u)), 100%);
  height: min(calc(430px * var(--u)), 46cqh); flex-shrink: 0;
  margin: calc(22px * var(--u)) 0 calc(4px * var(--u));
  --field-w: min(calc(590px * var(--u)), 86%);
  --field-h: calc(62px * var(--u));
  --panel-h: calc(100% - var(--field-h));
}

:where(.prompt-story) .living-prompt {
  position: absolute; isolation: isolate; z-index: 4; left: 50%; top: 50%;
  width: var(--field-w); height: var(--field-h); translate: -50% -50%;
  display: flex; align-items: center; gap: calc(12px * var(--u));
  padding: 0 calc(8px * var(--u)) 0 calc(18px * var(--u));
  color: var(--field-ink);
  transition: color .45s ease .35s, padding .5s cubic-bezier(.4,0,.2,1) .2s;
  will-change: transform;
}
:where(.prompt-story) .living-prompt::before {
  content: ""; position: absolute; inset: -4px -3px; z-index: -1; border-radius: 999px;
  background: var(--field-glass);
  box-shadow: inset 0 1px 0 #ffffff66, 0 0 0 1px var(--field-edge),
              0 0 0 calc(max(var(--line,1) - 1, 0) * 1.4px) color-mix(in srgb, var(--v-olive) 75%, transparent),
              0 14px 40px -22px #0006;
  transition: opacity .35s, box-shadow .3s;
}
:where(.prompt-story) .living-prompt:focus-within::before {
  box-shadow: inset 0 1px 0 #ffffff66, 0 0 0 1px color-mix(in srgb, var(--v-brand) 55%, transparent),
              0 0 0 calc(max(var(--line,1) - 1, 0) * 1.4px) color-mix(in srgb, var(--v-olive) 75%, transparent),
              0 14px 40px -22px #0006;
}
.prompt-story[data-bonded=true] .living-prompt::before { opacity: 0; transition: opacity .55s cubic-bezier(.4,0,.2,1) .3s; }
:where(.prompt-story) .living-prompt [data-slot=input-control] {
  font: 400 calc(18px * var(--u)) var(--font-text); color: inherit; width: 100%; border-radius: 14px;
  caret-color: var(--v-brand); background: transparent; outline: 0;
}
:where(.prompt-story) .living-prompt [data-slot=input-control]::placeholder { color: color-mix(in srgb, var(--field-ink) 52%, transparent); }
:where(.prompt-story) .living-prompt [data-slot=input-control]:focus-visible { outline: 0; box-shadow: none; }
:where(.prompt-story) .prompt-prefix { font: 400 calc(24px * var(--u)) var(--font-text); opacity: .55; transition: opacity .9s; }

:where(.prompt-story) .prompt-send.v-btn[data-slot] {
  position: relative; width: calc(44px * var(--u)); min-width: calc(44px * var(--u));
  height: calc(44px * var(--u)); min-height: calc(44px * var(--u)); padding: 0;
  color: inherit; background: transparent; box-shadow: none;
  transition: opacity .6s, background .35s, color .35s, transform .25s cubic-bezier(.4,0,.2,1);
}
:where(.prompt-story) .prompt-send:disabled { opacity: .55; }
:where(.prompt-story) .prompt-send.v-btn[data-slot] .v-icon { width: calc(18px * var(--u)); height: calc(18px * var(--u)); }
:where(.prompt-story) .living-prompt[data-has-text=true] .prompt-send.v-btn[data-slot] {
  background: var(--v-brand); color: #FFFFFF;
}
.bond-scene[data-mode="dark"] :where(.prompt-story) .living-prompt[data-has-text=true] .prompt-send.v-btn[data-slot] {
  color: #17181C;
}
:where(.prompt-story) .living-prompt[data-has-text=true] .prompt-send.v-btn[data-slot]:hover { transform: translateX(2px); }
:where(.prompt-story) .send-glyph, :where(.prompt-story) .stop-glyph {
  position: absolute; inset: 0; display: grid; place-items: center;
  transition: opacity .28s, transform .28s cubic-bezier(.4,0,.2,1);
}
:where(.prompt-story) .stop-glyph { opacity: 0; transform: scale(.4); }
:where(.prompt-story) .stop-glyph i { display: block; width: calc(11px * var(--u)); height: calc(11px * var(--u)); border-radius: 3px; background: currentColor; animation: pb-stop-breathe 1.8s ease-in-out infinite; }
:where(.prompt-story) .prompt-send[data-state=stop] .send-glyph { opacity: 0; transform: translateX(8px) scale(.5); }
:where(.prompt-story) .prompt-send[data-state=stop] .stop-glyph { opacity: 1; transform: none; }

.prompt-story[data-bonded=true] .living-prompt { color: var(--ink-on-body); padding-left: calc(34px * var(--u)); }
.prompt-story[data-bonded=true] .living-prompt [data-slot=input-control] { caret-color: var(--ink-on-body); }
.prompt-story[data-bonded=true] .living-prompt [data-slot=input-control]::placeholder { color: color-mix(in srgb, var(--ink-on-body) 45%, transparent); }
.prompt-story[data-bonded=true] .prompt-send:disabled { opacity: .28; }
.prompt-story[data-beat="9"] .prompt-send { opacity: 1; }
.prompt-story[data-beat="2"] .living-prompt, .prompt-story[data-beat="3"] .living-prompt, .prompt-story[data-beat="4"] .living-prompt, .prompt-story[data-beat="5"] .living-prompt, .prompt-story[data-beat="6"] .living-prompt, .prompt-story[data-beat="7"] .living-prompt, .prompt-story[data-beat="8"] .living-prompt, .prompt-story[data-beat="9"] .living-prompt {
  padding-left: calc(22px * var(--u));
}

:where(.prompt-story) .chat-panel {
  position: absolute; z-index: 4; left: 50%; top: 50%; translate: -50% -50%;
  width: var(--field-w); height: var(--panel-h); box-sizing: border-box;
  padding: calc(12px * var(--u)) calc(20px * var(--u)) calc(var(--field-h) + 2px * var(--u));
  display: flex; flex-direction: column; gap: calc(5px * var(--u));
  color: var(--ink-on-body); opacity: 0; pointer-events: none; overflow: hidden;
}
:where(.prompt-story) .chat-panel[data-open=true] { pointer-events: auto; }
:where(.prompt-story) .chat-fold {
  position: absolute; left: calc(20px * var(--u)); right: calc(20px * var(--u)); top: calc(5px * var(--u));
  display: flex; align-items: center; gap: calc(8px * var(--u)); height: calc(15px * var(--u));
  padding: 0 2px 1px; font: 500 calc(10px * var(--u))/1.3 var(--font-text); opacity: 0;
  border-bottom: 1px solid color-mix(in srgb, var(--ink-on-body) 14%, transparent);
}
:where(.prompt-story) .chat-panel:has(.chat-fold) { padding-top: calc(25px * var(--u)); }
:where(.prompt-story) .chat-fold-prompt { flex: 1 1 auto; min-width: 0; opacity: .65; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
:where(.prompt-story) .chat-fold-kept { flex: none; display: inline-flex; align-items: center; gap: 4px; padding: 1px calc(6px * var(--u)); border-radius: 8px; background: var(--paper-on-body); white-space: nowrap; }
:where(.prompt-story) .chat-fold-kept svg.v-icon { width: calc(9px * var(--u)); height: calc(9px * var(--u)); }
:where(.prompt-story) .chat-fold-more { flex: none; opacity: .5; white-space: nowrap; }
:where(.prompt-story) .chat-sent { align-self: flex-end; max-width: 82%; will-change: transform, opacity; }
:where(.prompt-story) .chat-bubble.v-bubble[data-slot] {
  background: var(--paper-on-body); color: var(--ink-on-body);
  font: 400 calc(13px * var(--u))/1.35 var(--font-text);
  padding: calc(6px * var(--u)) calc(12px * var(--u)) calc(7px * var(--u)); max-width: none;
}
:where(.prompt-story) .chat-bubble-me.v-bubble[data-slot] {
  border-radius: 14px 14px 4px 14px;
  box-shadow: inset 0 0 0 100vmax var(--paper-on-body);
}
:where(.prompt-story) .chat-work { list-style: none; margin: 0; padding: 0 2px; display: flex; flex-direction: column; align-items: flex-start; gap: calc(6px * var(--u)); }
:where(.prompt-story) .chat-sent, :where(.prompt-story) .chat-reply { transform: translateY(var(--dy, 0px)); }
:where(.prompt-story) .chat-row {
  position: relative; display: flex; align-items: center; gap: calc(10px * var(--u));
  min-height: calc(18px * var(--u)); font: 500 calc(12px * var(--u))/1.3 var(--font-text);
  opacity: 0; transform: translateY(var(--dy, 0px)); --tone: var(--v-olive-deep);
}
:where(.prompt-story) .chat-row-text { min-width: 0; overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
:where(.prompt-story) .chat-row-text b { font-weight: 700; box-shadow: inset 0 -1.5px 0 color-mix(in srgb, var(--tone) 75%, transparent); }
:where(.prompt-story) .chat-row[data-tone=prepare] { --tone: color-mix(in srgb, var(--v-olive-deep) 60%, var(--v-blue-deep)); }
:where(.prompt-story) .chat-row[data-tone=reach] { --tone: var(--v-blue-deep); }
:where(.prompt-story) .chat-row[data-tone=kept], :where(.prompt-story) .chat-row[data-tone=automation] { --tone: var(--v-yellow-deep); }
:where(.prompt-story) .chat-row-glyph {
  position: relative; flex: none; display: grid; place-items: center;
  width: calc(18px * var(--u)); height: calc(18px * var(--u)); border-radius: 50%;
  background: color-mix(in srgb, var(--tone) 72%, transparent); color: var(--ink-on-body);
  transform: scale(var(--g, 1));
}
:where(.prompt-story) .chat-row-glyph::after {
  content: ""; position: absolute; inset: -3px; border-radius: 50%; border: 1.5px solid var(--tone);
  opacity: calc(var(--p, 0) * .8); transform: scale(calc(1 + (1 - var(--p, 0)) * 1.2));
}
:where(.prompt-story) .chat-row-glyph svg.v-icon { width: calc(11px * var(--u)); height: calc(11px * var(--u)); stroke-width: 2.1; }
:where(.prompt-story) .chat-row-action { min-height: calc(26px * var(--u)); flex-wrap: wrap; row-gap: 4px; }
:where(.prompt-story) .chat-row-action .chat-row-text { flex: 0 1 auto; }
:where(.prompt-story) .chat-reply { display: flex; gap: calc(9px * var(--u)); align-items: flex-end; max-width: 88%; opacity: 0; }
:where(.prompt-story) .chat-glyph {
  flex: none; width: calc(15px * var(--u)); height: calc(15px * var(--u)); margin-bottom: calc(5px * var(--u));
  border-radius: 44% 56% 52% 48%/56% 46% 54% 44%; background: var(--v-olive);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ink-on-body) 18%, transparent);
}
:where(.prompt-story) .chat-bubble-reply {
  position: relative; flex: 1; min-width: calc(170px * var(--u)); display: flex; flex-direction: column;
  gap: calc(6px * var(--u)); padding: calc(7px * var(--u)) calc(12px * var(--u)) calc(8px * var(--u));
  border-radius: 14px 14px 14px 4px; background: var(--paper-on-body);
}
:where(.prompt-story) .reply-text { margin: 0; font: 400 calc(12px * var(--u))/1.42 var(--font-text); min-height: 2.85em; }
:where(.prompt-story) .reply-line { opacity: var(--la, 0); transform: translateY(calc((1 - var(--la, 0)) * 3px)); display: inline; }
:where(.prompt-story) .reply-line:nth-child(2) { opacity: var(--lb, 0); transform: translateY(calc((1 - var(--lb, 0)) * 3px)); }
:where(.prompt-story) .reply-line:nth-child(3) { opacity: var(--lc, 0); transform: translateY(calc((1 - var(--lc, 0)) * 3px)); }
:where(.prompt-story) .chat-typing { position: absolute; left: calc(12px * var(--u)); top: 50%; translate: 0 -50%; display: flex; gap: 4px; opacity: var(--typing, 0); }
:where(.prompt-story) .chat-typing i { width: calc(5px * var(--u)); height: calc(5px * var(--u)); border-radius: 50%; background: var(--ink-on-body); opacity: .5; animation: pb-typing 1.1s ease-in-out infinite; }
:where(.prompt-story) .chat-typing i:nth-child(2) { animation-delay: .15s; }
:where(.prompt-story) .chat-typing i:nth-child(3) { animation-delay: .3s; }
:where(.prompt-story) .response-check { position: absolute; right: calc(-26px * var(--u)); bottom: calc(8px * var(--u)); color: var(--ink-on-body); opacity: var(--check, 0); scale: calc(.6 + .4 * var(--check, 0)); }
:where(.prompt-story) .response-check svg.v-icon { width: calc(16px * var(--u)); height: calc(16px * var(--u)); }
:where(.prompt-story) .bud-button.v-btn[data-slot] {
  height: calc(26px * var(--u)); min-height: calc(26px * var(--u)); font-size: calc(11px * var(--u)); font-weight: 600;
  padding: 0 calc(11px * var(--u)); gap: 6px;
  background: color-mix(in srgb, var(--tone) 48%, var(--paper-on-body));
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--tone) 65%, transparent), 0 0 0 calc(var(--p, 0) * 7px) color-mix(in srgb, var(--tone) 35%, transparent);
  color: var(--ink-on-body); white-space: nowrap; transform: scale(calc(.7 + .3 * var(--g, 1))); transform-origin: left center;
}
:where(.prompt-story) .bud-button:disabled { opacity: .85; }
:where(.prompt-story) .bud-button.v-btn[data-slot]:not(:disabled):hover { background: color-mix(in srgb, var(--tone) 62%, var(--paper-on-body)); }
:where(.prompt-story) .bud-button.v-btn[data-slot] .v-icon { width: calc(13px * var(--u)); height: calc(13px * var(--u)); }

:where(.prompt-story) .eyes { position: absolute; left: 0; top: 0; display: flex; gap: calc(6px * var(--u)); translate: -50% -50%; will-change: transform; }
:where(.prompt-story) .eyes i { display: block; width: calc(3px * var(--u)); height: calc(6px * var(--u)); border-radius: 50%; background: #17181C; transform: scaleY(calc(1 - var(--lid, 0))); animation: pb-blink 5.4s infinite; }
:where(.prompt-story) .eyes[data-small=true] { gap: calc(4px * var(--u)); }
:where(.prompt-story) .eyes[data-small=true] i { width: calc(2px * var(--u)); height: calc(4px * var(--u)); }
:where(.prompt-story) .eyes:nth-child(2) i { animation-delay: -2.7s; animation-duration: 6.1s; }
:where(.prompt-story) .eyes:nth-child(3) i { animation-delay: -1.3s; animation-duration: 5.9s; }
:where(.prompt-story) .eyes:nth-child(4) i { animation-delay: -4.1s; animation-duration: 6.6s; }
:where(.prompt-story) .eyes:nth-child(5) i { animation-delay: -3.2s; animation-duration: 5.2s; }
:where(.prompt-story) .eyes:nth-child(6) i { animation-delay: -.8s; animation-duration: 7s; }

:where(.prompt-story) .thing {
  position: absolute; left: 0; top: 0; display: flex; align-items: center; gap: calc(10px * var(--u));
  color: var(--v-text); opacity: 0; white-space: nowrap; will-change: transform, opacity;
  --kind: var(--v-olive-deep); --fill: var(--v-olive); --phase: calc(var(--i, 0) * -1.15s);
}
:where(.prompt-story) .thing[data-empty=true] { display: none; }
:where(.prompt-story) .thing[data-side=left] { flex-direction: row-reverse; }
:where(.prompt-story) .thing[data-kind=teammate] { --kind: var(--v-blue-deep); --fill: var(--v-blue); }
:where(.prompt-story) .thing[data-kind=subagent] { --kind: #4A515E; --fill: #2A2E38; }
:where(.prompt-story) .thing[data-kind=report] { --kind: var(--v-yellow-deep); --fill: var(--v-yellow); }
:where(.prompt-story) .thing[data-kind=skill] { --kind: var(--v-olive-deep); --fill: var(--v-pink); }
:where(.prompt-story) .thing[data-kind=file] { --kind: var(--v-pink-deep); --fill: var(--v-pink); }

:where(.prompt-story) .thing-shape {
  position: relative; flex: none; display: grid; place-items: center;
  width: calc(40px * var(--u)); height: calc(38px * var(--u));
  color: #17181C;
  background: radial-gradient(130% 120% at 28% 22%, color-mix(in srgb, var(--fill) 45%, #fff) 0%, var(--fill) 48%, color-mix(in srgb, var(--fill) 72%, var(--kind)) 100%);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--kind) 50%, transparent), inset 0 1px 1px #ffffff8c, 0 8px 18px -12px color-mix(in srgb, var(--kind) 48%, #000);
  border-radius: 46% 54% 52% 48%/56% 44% 56% 44%;
  animation: pb-blob 9s ease-in-out infinite; animation-delay: var(--phase);
}
:where(.prompt-story) .thing-shape svg.v-icon { width: calc(16px * var(--u)); height: calc(16px * var(--u)); stroke-width: 1.75; }
:where(.prompt-story) .thing[data-kind=memory] .thing-shape::after { content: ""; position: absolute; inset: -2px; border-radius: inherit; border: 1.5px solid var(--kind); opacity: 0; animation: pb-recall 7s ease-out infinite; animation-delay: var(--phase); pointer-events: none; }
:where(.prompt-story) .thing[data-kind=file] .thing-shape { width: calc(36px * var(--u)); height: calc(42px * var(--u)); animation: pb-blob 8.5s ease-in-out infinite, pb-flutter 9s ease-in-out infinite; }
:where(.prompt-story) .thing[data-kind=skill] .thing-shape { width: calc(42px * var(--u)); height: calc(38px * var(--u)); animation-duration: 6.5s; }
:where(.prompt-story) .thing[data-kind=skill] .thing-shape svg.v-icon { animation: pb-twinkle 5s ease-in-out infinite; }
:where(.prompt-story) .thing[data-kind=teammate] .thing-shape { width: calc(38px * var(--u)); height: calc(38px * var(--u)); font: 700 calc(11px * var(--u))/1 var(--font-display); animation: pb-blob 11s ease-in-out infinite, pb-nod 8s ease-in-out infinite; }
:where(.prompt-story) .thing[data-kind=teammate] .thing-shape::before { content: ""; position: absolute; right: 0; bottom: 1px; width: calc(9px * var(--u)); height: calc(9px * var(--u)); border-radius: 50%; background: var(--v-olive-deep); box-shadow: 0 0 0 2px var(--v-paper); animation: pb-presence 3.2s ease-in-out infinite; }
:where(.prompt-story) .thing[data-kind=subagent] .thing-shape { width: calc(48px * var(--u)); height: calc(36px * var(--u)); color: #F5D399; animation-duration: 7s; }
:where(.prompt-story) .thing[data-kind=subagent] .thing-shape::after {
  content: ""; position: absolute; left: 0; top: 0; width: calc(6px * var(--u)); height: calc(6px * var(--u));
  border-radius: 50%; background: var(--v-olive); box-shadow: 0 0 0 2px var(--v-paper), 0 0 calc(8px * var(--busy, 0)) var(--v-olive);
  opacity: calc(.65 + .35 * var(--busy, 0)); offset-path: inset(calc(-6px * var(--u)) round 50% / 45%);
  animation: pb-orbit calc(6.4s - 5.3s * var(--busy, 0)) linear infinite; animation-delay: var(--phase); pointer-events: none;
}
:where(.prompt-story) .thing[data-kind=report] .thing-shape { width: calc(38px * var(--u)); height: calc(42px * var(--u)); animation-duration: 10s; }
:where(.prompt-story) .thing[data-kind=report] .thing-shape::before { content: ""; position: absolute; inset: 0; border-radius: inherit; background: linear-gradient(115deg, transparent 38%, #ffffffb0 50%, transparent 62%) no-repeat; background-size: 300% 100%; background-position: 150% 0; animation: pb-glint 8s ease-in-out infinite; pointer-events: none; }
:where(.prompt-story) .thing-ring { position: absolute; inset: -8px; border-radius: inherit; border: 2px solid var(--kind); opacity: calc((1 - var(--rip, 1)) * .9); transform: scale(calc(1 + var(--rip, 1) * .9)); pointer-events: none; }
:where(.prompt-story) .thing-flash { position: absolute; inset: 0; border-radius: inherit; background: #fff; opacity: calc(var(--flash, 0) * .65); pointer-events: none; }
:where(.prompt-story) .thing-busy { position: absolute; left: 50%; bottom: calc(-13px * var(--u)); translate: -50% 0; display: none; gap: 3px; opacity: var(--busy, 0); }
:where(.prompt-story) .thing[data-kind=teammate] .thing-busy { display: flex; }
:where(.prompt-story) .thing-busy i { width: calc(4px * var(--u)); height: calc(4px * var(--u)); border-radius: 50%; background: var(--kind); animation: pb-typing 1s ease-in-out infinite; }
:where(.prompt-story) .thing-label { display: flex; flex-direction: column; gap: calc(2px * var(--u)); font: 600 calc(12px * var(--u))/1.15 var(--font-text); opacity: var(--t, 1); transform: translateX(calc((1 - var(--t, 1)) * 6px)); }
:where(.prompt-story) .thing-label em { display: flex; align-items: center; gap: 5px; font: 700 calc(8.5px * var(--u))/1 var(--font-text); font-style: normal; letter-spacing: .16em; text-transform: uppercase; color: var(--v-text-2); }
:where(.prompt-story) .thing-label em::before { content: ""; width: calc(5px * var(--u)); height: calc(5px * var(--u)); border-radius: 50%; background: var(--kind); }
:where(.prompt-story) .thing-label small { display: none; }
:where(.prompt-story) .thing[data-side=left] .thing-label { align-items: flex-end; text-align: right; transform: translateX(calc((var(--t, 1) - 1) * 6px)); }
:where(.prompt-story) .thing[data-side=left] .thing-label em { flex-direction: row-reverse; }

.prompt-story[data-compact=true] .thing { gap: 0; }
.prompt-story[data-compact=true] .thing-label { display: none; }
.prompt-story[data-compact=true] .thing-shape { width: 32px; height: 31px; }
.prompt-story[data-compact=true] .thing[data-kind=teammate] .thing-shape { width: 31px; height: 31px; font-size: 9px; }
.prompt-story[data-compact=true] .thing[data-kind=subagent] .thing-shape { width: 38px; height: 28px; }
.prompt-story[data-compact=true] .thing[data-kind=report] .thing-shape { width: 30px; height: 34px; }
.prompt-story[data-compact=true] .thing[data-kind=file] .thing-shape { width: 28px; height: 34px; }
.prompt-story[data-compact=true] .thing[data-kind=skill] .thing-shape { width: 34px; height: 30px; }
.prompt-story[data-compact=true] .thing-shape svg.v-icon { width: 14px; height: 14px; }

:where(.prompt-story) .prompt-caption { text-align: center; height: calc(122px * var(--u)); min-height: 0; padding-top: calc(6px * var(--u)); box-sizing: border-box; position: relative; z-index: 5; display: flex; flex-direction: column; align-items: center; }
:where(.prompt-story) .prompt-caption > p { margin: 0 calc(18px * var(--u)) calc(10px * var(--u)); font-size: calc(13px * var(--u)); line-height: 1.5; color: var(--v-text-2); }
.prompt-story[data-beat="1"] .prompt-caption > p { animation: pb-cue-late 0.95s both; }
:where(.prompt-story) .prompt-thoughts { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: calc(8px * var(--u)) calc(10px * var(--u)); margin: calc(4px * var(--u)) calc(16px * var(--u)) calc(12px * var(--u)); }
:where(.prompt-story) .thoughts-label { font-size: calc(10px * var(--u)); letter-spacing: .14em; text-transform: uppercase; color: var(--v-text-2); margin-right: calc(4px * var(--u)); }
:where(.prompt-story) .thought.v-btn[data-slot] {
  position: relative; height: calc(32px * var(--u)); min-height: calc(32px * var(--u)); font-size: calc(12px * var(--u)); font-weight: 500; padding: 0 calc(14px * var(--u));
  color: var(--v-text); background: var(--field-glass); box-shadow: inset 0 1px 0 #ffffff55, 0 0 0 1px var(--field-edge); border-radius: 999px;
  animation: pb-chip-in .5s both, pb-chip-float 5.6s ease-in-out infinite; animation-delay: calc(var(--i, 0) * .12s + .25s), calc(var(--i, 0) * -1.9s);
  transition: transform .25s, opacity .25s, box-shadow .25s, background .25s;
}
:where(.prompt-story) .thought.v-btn[data-slot]:hover { box-shadow: inset 0 1px 0 #ffffff55, 0 0 0 1px var(--v-brand); background: var(--v-paper); transform: translateY(-1px); }
:where(.prompt-story) .thought[data-picked=true].v-btn[data-slot] { opacity: 0; transform: scale(.85); }
:where(.prompt-story) .thought-tail { position: absolute; left: -1px; bottom: -5px; display: block; width: 14px; height: 12px; }
:where(.prompt-story) .thought-tail b { position: absolute; border-radius: 50%; background: var(--field-glass); box-shadow: inset 0 1px 0 #ffffff55, 0 0 0 1px var(--field-edge); }
:where(.prompt-story) .thought-tail b:first-child { left: 5px; bottom: 5px; width: 7px; height: 7px; }
:where(.prompt-story) .thought-tail b:last-child { left: 0; bottom: 0; width: 4px; height: 4px; }
:where(.prompt-story) .enter-invitation.v-btn[data-slot] { font-size: calc(11px * var(--u)); gap: calc(8px * var(--u)); background: transparent; color: var(--v-text); box-shadow: none; height: calc(34px * var(--u)); }
:where(.prompt-story) .prompt-caption kbd { font: calc(10px * var(--u)) var(--font-text); padding: calc(4px * var(--u)) calc(8px * var(--u)); border: 1px solid color-mix(in srgb, var(--v-text) 25%, transparent); border-radius: 7px; }
:where(.prompt-story) .prompt-caption > p.again-hint { font-size: calc(11px * var(--u)); color: var(--v-text); }
:where(.prompt-story) .lifecycle-progress { display: flex; gap: calc(8px * var(--u)); justify-content: center; padding: calc(10px * var(--u)) 0 calc(6px * var(--u)); }
:where(.prompt-story) .lifecycle-progress span { width: calc(5px * var(--u)); height: calc(5px * var(--u)); border-radius: 999px; background: var(--v-text); opacity: .18; transition: width .5s, opacity .5s; }
:where(.prompt-story) .lifecycle-progress [data-current=true] { width: calc(24px * var(--u)); background: var(--v-brand); opacity: .9; }
:where(.prompt-story) .lifecycle-progress [data-complete=true] { opacity: .48; background: var(--v-olive); }
:where(.prompt-story) .lifecycle-steps { display: flex; gap: 4px; margin-top: calc(2px * var(--u)); }
:where(.prompt-story) .lifecycle-step.v-btn[data-slot] { font-size: calc(10px * var(--u)); color: var(--v-text-2); gap: calc(8px * var(--u)); height: calc(34px * var(--u)); padding: 0 calc(12px * var(--u)); box-shadow: none; background: transparent; }
:where(.prompt-story) .lifecycle-step.v-btn[data-slot]:not(:disabled):hover { color: var(--v-text); }
:where(.prompt-story) .lifecycle-step:disabled { opacity: .35; }

/* Dark Theme Overrides for TangentCore Story */
.bond-scene[data-mode="dark"] .prompt-story, .dark .prompt-story {
  --ink-on-body: #F5F2EB;
  --paper-on-body: rgba(18, 20, 27, 0.82);
  --field-glass: rgba(20, 22, 29, 0.72);
  --field-edge: rgba(229, 169, 86, 0.35);
  --field-ink: #F5F2EB;
}
.bond-scene[data-mode="dark"] :where(.prompt-story) .eyes i, .dark :where(.prompt-story) .eyes i { background: rgba(245, 242, 235, 0.9); }
.bond-scene[data-mode="dark"] :where(.prompt-story) .prompt-membrane, .dark :where(.prompt-story) .prompt-membrane {
  --membrane-ink: #1C1914; --membrane-dim: .44; --membrane-glow: .38;
}
.bond-scene[data-mode="dark"] :where(.prompt-story) .thing-label, .dark :where(.prompt-story) .thing-label { color: #F5F2EB; text-shadow: 0 1px 10px #00000080; }
.bond-scene[data-mode="dark"] :where(.prompt-story) .thing-label em, .dark :where(.prompt-story) .thing-label em,
.bond-scene[data-mode="dark"] :where(.prompt-story) .thing-label small, .dark :where(.prompt-story) .thing-label small { color: #B7B2A8; }
.bond-scene[data-mode="dark"] :where(.prompt-story) .thought.v-btn[data-slot]:hover, .dark :where(.prompt-story) .thought.v-btn[data-slot]:hover {
  background: rgba(29, 32, 42, 0.95);
}

.prompt-story[data-quiet=true] :is(.eyes i,.chat-typing i,.stop-glyph i,.thought,.thing-busy i,.thing-shape,.thing-shape::before,.thing-shape::after,.thing-shape svg.v-icon) { animation: none; }
@keyframes pb-cue-late { 0%, 78% { opacity: 0; } 100% { opacity: 1; } }
@keyframes pb-blink { 0%, 46%, 50%, 100% { scale: 1 1; } 48% { scale: 1 .1; } }
@keyframes pb-typing { 0%, 100% { translate: 0 0; opacity: .45; } 50% { translate: 0 -3px; opacity: 1; } }
@keyframes pb-stop-breathe { 0%, 100% { scale: 1; opacity: .85; } 50% { scale: 1.18; opacity: 1; } }
@keyframes pb-orbit { to { offset-distance: 100%; } }
@keyframes pb-blob { 0%, 100% { border-radius: 46% 54% 52% 48%/56% 44% 56% 44%; } 33% { border-radius: 58% 42% 45% 55%/42% 60% 40% 58%; } 66% { border-radius: 44% 56% 60% 40%/54% 44% 56% 46%; } }
@keyframes pb-chip-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes pb-chip-float { 0%, 100% { translate: 0 0; } 50% { translate: 0 -3px; } }
@keyframes pb-recall { 0% { opacity: .55; transform: scale(1); } 30% { opacity: 0; transform: scale(1.7); } 100% { opacity: 0; transform: scale(1.7); } }
@keyframes pb-flutter { 0%, 86%, 100% { transform: skewX(0) rotate(0); } 90% { transform: skewX(3deg) rotate(-1.5deg); } 95% { transform: skewX(-2deg) rotate(1deg); } }
@keyframes pb-twinkle { 0%, 70%, 100% { transform: scale(1) rotate(0); } 80% { transform: scale(1.22) rotate(-8deg); } 90% { transform: scale(.96) rotate(4deg); } }
@keyframes pb-nod { 0%, 80%, 100% { rotate: 0deg; } 86% { rotate: -4deg; } 93% { rotate: 3deg; } }
@keyframes pb-presence { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.25); opacity: .75; } }
@keyframes pb-glint { 0%, 70% { background-position: 150% 0; } 85%, 100% { background-position: -50% 0; } }

@container prompt-bond (max-width:700px) {
  .prompt-story { --story-top: 64px; --story-bottom: 84px; }
  :where(.prompt-story) .prompt-title .prompt-headline { font-size: 34px; }
  :where(.prompt-story) .prompt-title .headline-part + .headline-part { margin-left: 0; }
  :where(.prompt-story) .prompt-title .headline-part { display: block; }
  :where(.prompt-story) .prompt-theatre { height: auto; flex: 1 1 auto; min-height: 280px; max-height: min(370px, 50cqh); margin: 16px 0 0; --field-w: 72%; --field-h: 54px; --panel-h: calc(100% - 42px); }
  :where(.prompt-story) .living-prompt { gap: 7px; padding: 0 4px 0 14px; }
  :where(.prompt-story) .living-prompt [data-slot=input-control] { font-size: 14px; }
  :where(.prompt-story) .prompt-caption { height: 110px; }
  :where(.prompt-story) .thoughts-label { display: none; }
  :where(.prompt-story) .thought.v-btn[data-slot] { font-size: 11px; height: 28px; padding: 0 11px; }
  :where(.prompt-story) .thought:nth-child(n+4) { display: none; }
  :where(.prompt-story) .chat-row-action .chat-row-text { display: none; }
  :where(.prompt-story) .chat-fold-kept { display: none; }
  :where(.prompt-story) .chat-row-text { -webkit-line-clamp: 1; }
  :where(.prompt-story) .response-check { right: -20px; }
}
}

@layer cojeev-accessibility {
  .prompt-story[data-moving=false] * { animation-play-state: paused; }
  @media (prefers-reduced-motion: reduce) {
    .bond-scene *, .bond-scene *::before, .bond-scene *::after { animation: none; transition: none; }
  }
}
`;

function TangentBondStyles() {
  return (
    <style href="tangentcore-prompt-bond" precedence="default">
      {TANGENT_BOND_CSS}
    </style>
  );
}

export default PromptBondScene;
