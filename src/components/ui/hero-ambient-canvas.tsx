'use client';

import React, { useEffect, useRef, useState } from 'react';

interface HeroAmbientCanvasProps {
  isDark: boolean;
}

interface Point2D {
  x: number;
  y: number;
}

interface GlassShard {
  pts: Point2D[];
  cx: number;
  cy: number;
  seed: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  flip: number;
  vFlip: number;
  opacity: number;
  triggerAt: number;
  started: boolean;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

type GlassPhase = 'intact' | 'shattering' | 'revealed';

/**
 * One-Click Glass Shatter & Full Reveal Hero Backdrop:
 * - Intact State: Sleek faceted architectural glass pane catching subtle cursor light refraction (no accidental breaking on hover)
 * - One Click Anywhere: A radial crack wave races across the entire hero pane, shattering all shards outward in one clean cinematic burst
 * - Revealed State: Once shattered, the entire radiant Carbon & Burnished Gold 3D orbital core remains cleanly revealed and cursor-reactive (no endless re-breaking)
 */
export function HeroAmbientCanvas({ isDark }: HeroAmbientCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<GlassPhase>('intact');
  const resetFnRef = useRef<(() => void) | null>(null);
  const [uiPhase, setUiPhase] = useState<GlassPhase>('intact');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const smooth = { x: 0, y: 0 };
    const target = { x: 0, y: 0, active: false };
    let shards: GlassShard[] = [];
    const shockwaves: Shockwave[] = [];

    const seeded = (n: number) => {
      const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return s - Math.floor(s);
    };

    const buildTessellation = () => {
      shards = [];
      if (!width || !height) return;

      const targetCell = width < 640 ? 96 : 118;
      const cols = Math.max(6, Math.ceil(width / targetCell) + 1);
      const rows = Math.max(4, Math.ceil(height / targetCell) + 1);
      const cellW = width / (cols - 1);
      const cellH = height / (rows - 1);

      const grid: Point2D[][] = [];
      for (let r = 0; r < rows; r++) {
        const row: Point2D[] = [];
        for (let c = 0; c < cols; c++) {
          const isEdgeX = c === 0 || c === cols - 1;
          const isEdgeY = r === 0 || r === rows - 1;
          const jx = isEdgeX ? 0 : (seeded(r * 97 + c * 31) - 0.5) * cellW * 0.62;
          const jy = isEdgeY ? 0 : (seeded(r * 53 + c * 89 + 7) - 0.5) * cellH * 0.62;
          row.push({ x: c * cellW + jx, y: r * cellH + jy });
        }
        grid.push(row);
      }

      let id = 0;
      for (let r = 0; r < rows - 1; r++) {
        for (let c = 0; c < cols - 1; c++) {
          const tl = grid[r][c];
          const tr = grid[r][c + 1];
          const br = grid[r + 1][c + 1];
          const bl = grid[r + 1][c];

          const flipDiag = seeded(r * 41 + c * 17) > 0.5;
          const tris: Point2D[][] = flipDiag
            ? [
                [tl, tr, br],
                [tl, br, bl],
              ]
            : [
                [tl, tr, bl],
                [tr, br, bl],
              ];

          for (const pts of tris) {
            const cx = (pts[0].x + pts[1].x + pts[2].x) / 3;
            const cy = (pts[0].y + pts[1].y + pts[2].y) / 3;
            shards.push({
              pts,
              cx,
              cy,
              seed: seeded(++id * 13.37),
              ox: 0,
              oy: 0,
              vx: 0,
              vy: 0,
              angle: 0,
              vAngle: 0,
              flip: 0,
              vFlip: 0,
              opacity: 1,
              triggerAt: 0,
              started: false,
            });
          }
        }
      }
    };

    resetFnRef.current = () => {
      phaseRef.current = 'intact';
      setUiPhase('intact');
      shockwaves.length = 0;
      buildTessellation();
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!target.active) {
        target.x = width * 0.5;
        target.y = height * 0.44;
        smooth.x = target.x;
        smooth.y = target.y;
      }

      if (phaseRef.current === 'intact') {
        buildTessellation();
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const triggerWholeGlassShatter = (bx: number, by: number) => {
      if (phaseRef.current !== 'intact') return;
      const now = performance.now();
      phaseRef.current = 'shattering';
      setUiPhase('shattering');

      const maxCornerDist = Math.max(
        Math.hypot(bx, by),
        Math.hypot(width - bx, by),
        Math.hypot(bx, height - by),
        Math.hypot(width - bx, height - by)
      );

      shockwaves.push({
        x: bx,
        y: by,
        radius: 12,
        maxRadius: maxCornerDist * 1.08,
        alpha: 0.95,
      });

      for (const s of shards) {
        const dx = s.cx - bx;
        const dy = s.cy - by;
        const dist = Math.hypot(dx, dy);
        const norm = maxCornerDist > 1 ? 1 - dist / maxCornerDist : 1;
        const nx = dist > 1 ? dx / dist : (s.seed - 0.5) * 2;
        const ny = dist > 1 ? dy / dist : -1;

        s.triggerAt = now + dist * 0.38;
        s.started = false;
        const speedBoost = 2.8 + norm * 5.2 + s.seed * 2.4;
        s.vx = nx * speedBoost + (s.seed - 0.5) * 1.8;
        s.vy = ny * (speedBoost * 0.85) - (1.8 + norm * 2.2);
        s.vAngle = (s.seed - 0.5) * 0.16;
        s.vFlip = (0.05 + s.seed * 0.08) * (s.seed > 0.5 ? 1 : -1);
      }
    };

    let time = 0;

    const drawRevealedScene = (goldRgb: string, hiRgb: string, carbonRgb: string) => {
      const normX = width ? smooth.x / width - 0.5 : 0;
      const normY = height ? smooth.y / height - 0.5 : 0;

      // Ambient radial gold glow centered around cursor & hero focal point
      const spotGrad = ctx.createRadialGradient(
        smooth.x,
        smooth.y,
        12,
        smooth.x,
        smooth.y,
        Math.max(300, width * 0.42)
      );
      spotGrad.addColorStop(0, `rgba(${hiRgb}, ${isDark ? 0.24 : 0.22})`);
      spotGrad.addColorStop(0.45, `rgba(${goldRgb}, ${isDark ? 0.11 : 0.09})`);
      spotGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = spotGrad;
      ctx.fillRect(0, 0, width, height);

      // Dual atmospheric edge blooms
      const leftGlow = ctx.createRadialGradient(
        width * 0.14 + normX * 36,
        height * 0.35 + normY * 26,
        8,
        width * 0.14 + normX * 36,
        height * 0.35 + normY * 26,
        Math.max(240, width * 0.32)
      );
      leftGlow.addColorStop(0, `rgba(${goldRgb}, ${isDark ? 0.2 : 0.18})`);
      leftGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = leftGlow;
      ctx.fillRect(0, 0, width, height);

      const rightGlow = ctx.createRadialGradient(
        width * 0.86 - normX * 36,
        height * 0.58 - normY * 26,
        8,
        width * 0.86 - normX * 36,
        height * 0.58 - normY * 26,
        Math.max(240, width * 0.32)
      );
      rightGlow.addColorStop(0, `rgba(${hiRgb}, ${isDark ? 0.18 : 0.18})`);
      rightGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = rightGlow;
      ctx.fillRect(0, 0, width, height);

      // Clean cursor-parallax architectural rings & orbital beacons underneath
      const cx = width * 0.5 + normX * 26;
      const cy = height * 0.45 + normY * 20;
      const scaleBase = Math.min(width, height);
      const rings = [
        { rx: Math.max(220, scaleBase * 0.46), ry: Math.max(105, scaleBase * 0.2), rot: -0.18 + normX * 0.1, speed: 0.55 },
        { rx: Math.max(320, scaleBase * 0.64), ry: Math.max(150, scaleBase * 0.27), rot: 0.14 - normY * 0.08, speed: -0.4 },
        { rx: Math.max(420, scaleBase * 0.82), ry: Math.max(195, scaleBase * 0.35), rot: -0.04 + normX * 0.05, speed: 0.28 },
      ];

      rings.forEach((ring, idx) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ring.rot);

        ctx.beginPath();
        ctx.ellipse(0, 0, ring.rx, ring.ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle =
          idx === 1
            ? `rgba(${hiRgb}, ${isDark ? 0.3 : 0.25})`
            : `rgba(${carbonRgb}, ${isDark ? 0.09 : 0.07})`;
        ctx.lineWidth = idx === 1 ? 1.4 : 1;
        ctx.stroke();

        // Orbiting light node
        const a = time * ring.speed + idx * 2.1;
        const px = Math.cos(a) * ring.rx;
        const py = Math.sin(a) * ring.ry;
        const glow = ctx.createRadialGradient(px, py, 0, px, py, 16);
        glow.addColorStop(0, `rgba(${hiRgb}, 0.9)`);
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px, py, 16, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = isDark ? '#FFF2D6' : '#8A511B';
        ctx.beginPath();
        ctx.arc(px, py, 2.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      });
    };

    const draw = () => {
      time += 0.011;
      const now = performance.now();
      ctx.clearRect(0, 0, width, height);

      // Smooth damped cursor position
      smooth.x += (target.x - smooth.x) * 0.085;
      smooth.y += (target.y - smooth.y) * 0.085;

      const goldRgb = isDark ? '229,169,86' : '185,115,47';
      const hiRgb = isDark ? '248,224,174' : '232,175,92';
      const carbonRgb = isDark ? '255,255,255' : '23,24,28';

      // 1. Always render the glowing TangentCore scene underneath
      drawRevealedScene(goldRgb, hiRgb, carbonRgb);

      // 2. Render frosted/smoked glass pane (when intact) or single-shot flying shards (when shattering)
      if (phaseRef.current !== 'revealed') {
        let activeShards = 0;

        for (const s of shards) {
          if (phaseRef.current === 'shattering') {
            if (!s.started && now >= s.triggerAt) {
              s.started = true;
            }
            if (s.started) {
              s.vx *= 0.992;
              s.vy += 0.22; // crisp gravity fall
              s.ox += s.vx;
              s.oy += s.vy;
              s.angle += s.vAngle;
              s.flip += s.vFlip;
              if (now - s.triggerAt > 650) {
                s.opacity -= 0.028;
              }
            }
          }

          if (s.opacity <= 0.01 || s.cy + s.oy > height + 180) {
            continue;
          }
          activeShards++;

          ctx.save();
          ctx.translate(s.cx + s.ox, s.cy + s.oy);
          ctx.rotate(s.angle);

          if (s.started) {
            const scaleY = Math.max(0.2, Math.abs(Math.cos(s.flip)));
            ctx.scale(1, scaleY);
          }

          ctx.beginPath();
          ctx.moveTo(s.pts[0].x - s.cx, s.pts[0].y - s.cy);
          ctx.lineTo(s.pts[1].x - s.cx, s.pts[1].y - s.cy);
          ctx.lineTo(s.pts[2].x - s.cx, s.pts[2].y - s.cy);
          ctx.closePath();

          // Soft cursor refraction across the intact glass pane
          const distToCursor = Math.hypot(s.cx - smooth.x, s.cy - smooth.y);
          const lightProx = target.active ? Math.max(0, 1 - distToCursor / 240) : 0.1;

          if (isDark) {
            ctx.fillStyle = `rgba(12, 14, 20, ${(s.started ? 0.68 : 0.80) * s.opacity})`;
          } else {
            ctx.fillStyle = `rgba(248, 247, 245, ${(s.started ? 0.68 : 0.82) * s.opacity})`;
          }
          ctx.fill();

          // Subtle metallic glint
          const glint = (0.03 + s.seed * 0.04 + lightProx * 0.11) * s.opacity;
          ctx.fillStyle = s.started
            ? `rgba(${hiRgb}, ${(0.18 + Math.abs(Math.sin(s.flip)) * 0.22) * s.opacity})`
            : `rgba(${goldRgb}, ${glint})`;
          ctx.fill();

          // Bevel edges (glow golden near cursor / during shatter wave)
          if (s.started) {
            ctx.strokeStyle = `rgba(${hiRgb}, ${0.85 * s.opacity})`;
            ctx.lineWidth = 1.3;
          } else {
            ctx.strokeStyle =
              lightProx > 0.2
                ? `rgba(${hiRgb}, ${(0.12 + lightProx * 0.38) * s.opacity})`
                : isDark
                ? `rgba(229, 169, 86, ${0.12 * s.opacity})`
                : `rgba(23, 24, 28, ${0.08 * s.opacity})`;
            ctx.lineWidth = 0.85;
          }
          ctx.stroke();

          ctx.restore();
        }

        // Transition permanently to 'revealed' once all shards have exited
        if (phaseRef.current === 'shattering' && activeShards === 0) {
          phaseRef.current = 'revealed';
          setUiPhase('revealed');
          shards = [];
        }
      }

      // 3. Draw radial click shockwave
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.radius += 22;
        sw.alpha *= 0.93;
        if (sw.alpha < 0.02 || sw.radius > sw.maxRadius) {
          shockwaves.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${hiRgb}, ${sw.alpha})`;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      rafId = requestAnimationFrame(draw);
    };

    draw();

    const handleMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      target.x = e.clientX - rect.left;
      target.y = e.clientY - rect.top;
      target.active = true;
    };

    const handleClick = (e: MouseEvent) => {
      // Only trigger shatter if currently intact (one clean shatter reveals full scene permanently)
      if (phaseRef.current !== 'intact') return;
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      target.x = cx;
      target.y = cy;
      target.active = true;
      triggerWholeGlassShatter(cx, cy);
    };

    const handleLeave = () => {
      target.active = false;
      target.x = width * 0.5;
      target.y = height * 0.44;
    };

    const sectionEl = canvas.parentElement?.parentElement;
    sectionEl?.addEventListener('mousemove', handleMove);
    sectionEl?.addEventListener('click', handleClick);
    sectionEl?.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('resize', resize);
      sectionEl?.removeEventListener('mousemove', handleMove);
      sectionEl?.removeEventListener('click', handleClick);
      sectionEl?.removeEventListener('mouseleave', handleLeave);
      cancelAnimationFrame(rafId);
    };
  }, [isDark]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Center Readability Feather Keeping Hero Copy Ultra Sharp */}
      <div
        className="absolute inset-0"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse 42% 36% at 50% 42%, rgba(10,11,14,0.62) 0%, transparent 100%)'
            : 'radial-gradient(ellipse 42% 36% at 50% 42%, rgba(252,252,251,0.68) 0%, transparent 100%)',
        }}
      />

      {/* Subtle Corner Prompt (Before Shatter) / Optional Replay Button (After Reveal) */}
      <div className="absolute bottom-4 right-5 z-20 pointer-events-auto">
        {uiPhase === 'intact' ? (
          <div
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-mono font-semibold pointer-events-none ${
              isDark
                ? 'bg-[#121419]/85 border-white/10 text-[#9CA3AF]'
                : 'bg-white/90 border-[#E4E5E9] text-[#52565E]'
            } backdrop-blur-md`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#E5A956] animate-pulse" />
            <span>Click anywhere to shatter &amp; reveal</span>
          </div>
        ) : uiPhase === 'revealed' ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              resetFnRef.current?.();
            }}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-mono font-semibold transition-colors ${
              isDark
                ? 'bg-[#121419]/85 border-white/10 text-[#9CA3AF] hover:text-[#E5A956] hover:border-[#E5A956]/40'
                : 'bg-white/90 border-[#E4E5E9] text-[#52565E] hover:text-[#17181C] hover:border-[#C88339]'
            } backdrop-blur-md`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Restore glass</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
