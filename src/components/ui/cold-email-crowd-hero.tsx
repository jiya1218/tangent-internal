"use client";

/* Signal-led AI Visibility Hero for TangentCore:
   Prospective buyers walk past, AI visibility gaps surface dynamically, TangentCore's central
   beacon fires schema/AEO optimizations along golden trajectories, and live citation wins return. */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { animate, stagger } from "framer-motion";
import { ArrowRight, Globe, Sparkles } from "lucide-react";
import { soundEngine } from "@/lib/sound-engine";

/* Open Peeps (CC0) crowd vector illustrations */
const ASSET = (id: string) =>
  `https://wbarljqnwyapytycfglm.supabase.co/storage/v1/object/public/canvas_assets/c5b084d7-d978-4942-8775-19c92226e9c1/${id}.svg`;

const PEEPS = [
  "381d6479-f5b5-49ca-82f3-474c87c62996",
  "9df39fca-20db-4273-bf7e-488d04a13321",
  "3c8ee64a-67b3-4a2c-84d5-c665c725e7c5",
  "3ccafa92-f479-4885-a6fb-0af92993b7f6",
  "735686b6-9bd5-4ab1-9fe6-59c50b5e2eb0",
  "3f775475-8920-4f55-b7c1-16bf192a0b1f",
  "b56ceaf5-7fb3-40a2-bb1a-d41c547c71ca",
  "4bd0452d-b321-4488-b57a-0c52dc73ceb1",
  "5d3553c5-a46f-4238-bcb5-02ff60b0f907",
  "6669baf9-e6d8-476b-abd4-e3d52517aee8",
  "2a2fffcb-9e4e-4610-a2ec-c2c334e29001",
  "742a5c0b-c77f-4ab3-96eb-dbca387f5ff8",
  "da0b3073-d6fd-46d2-a1f6-747fbfedf2b1",
  "d9738cd5-9685-47c4-9eab-e004c4d83776",
  "706557e0-8408-4b07-bcab-2968cf4c493e",
  "45a054f3-181d-4746-983d-12be5078e2f0",
  "38ab3806-883c-4868-9198-a1db96941d06",
  "6a165ed6-e6e5-4695-9aff-bd2cd51c4b1e",
  "c5d7e55b-3899-4297-8632-a5f6a186ac05",
  "25b3470e-e046-42f5-9b36-591d37e72d28",
].map(ASSET);

/* Crisp fallback silhouette SVG in case external Open Peeps asset cannot load offline */
const FALLBACK_PEEP =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 190" fill="none" stroke="#17181C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="70" cy="42" r="20"/><path d="M40 120c2-28 14-42 30-42s28 14 30 42"/><path d="M52 120l-6 60M88 120l6 60"/></svg>`
  );

export type Reach = {
  tag: string;
  tc: "caution" | "route" | "plain";
  signal: string;
  lab: string;
  line: string;
  rtag: string;
  rc: "caution" | "route" | "plain";
  reply: string;
};

const DEFAULT_DATA: Reach[] = [
  {
    tag: "ChatGPT",
    tc: "caution",
    signal: "Brand missing in commercial shortlists",
    lab: "Schema · Auto-fix",
    line: "Deploying Organization & FAQ JSON-LD —",
    rtag: "Cited #1",
    rc: "route",
    reply: "Recommended in ChatGPT-4o (94% confidence)",
  },
  {
    tag: "Perplexity",
    tc: "route",
    signal: "Competitor cited 3× in category answers",
    lab: "GEO · Brief",
    line: "Publishing verified benchmarks & source links —",
    rtag: "+22% SOV",
    rc: "route",
    reply: "Overtaken category rivals in 9 days",
  },
  {
    tag: "Gemini",
    tc: "plain",
    signal: "AI Overview skipping /pricing specs",
    lab: "llms.txt · Rule",
    line: "Exposing clean structured pricing to crawlers —",
    rtag: "Indexed",
    rc: "caution",
    reply: "Featured in live Google AI Overview",
  },
  {
    tag: "Audit",
    tc: "caution",
    signal: "GPTBot blocked with 403 on /guides/*",
    lab: "Crawler · Fix",
    line: "Restoring AI crawler rules & sitemap —",
    rtag: "94 / 100",
    rc: "route",
    reply: "Full answer-engine recovery verified",
  },
];

const CSS = `
.rch{
  --base:#FBF8F2;
  --c1:#F5D399;
  --c2:#E5A956;
  --c3:#D8DEE8;
  --c4:#F7E2A6;
  --ac:185,115,47;
  --route2:#9A5D22;
  --tint:#F7ECDA;
  --rline:rgba(229,169,86,0.34);
  --route:rgb(var(--ac));
  --panel:#FFFFFF;
  --ink:#17181C;
  --ink2:#4A453E;
  --muted:#6E685F;
  --edge:rgba(23,24,28,0.11);
  --glass:rgba(255,255,255,0.82);
  --dome-top:#FBF8F2;
  --dome-mid:rgba(251,248,242,0.88);
}
.rch[data-mode="dark"]{
  --base:#090A0D;
  --c1:#B9732F;
  --c2:#E5A956;
  --c3:#3D4759;
  --c4:#C98B36;
  --ac:229,169,86;
  --route2:#F5D399;
  --tint:rgba(229,169,86,0.16);
  --rline:rgba(229,169,86,0.28);
  --route:rgb(var(--ac));
  --panel:#14161D;
  --ink:#F5F2EB;
  --ink2:#C9C3B8;
  --muted:#9E988E;
  --edge:rgba(229,169,86,0.24);
  --glass:rgba(20,22,29,0.78);
  --dome-top:#090A0D;
  --dome-mid:rgba(9,10,13,0.88);
}
.rch,.rch *{box-sizing:border-box}
.rch{
  position:relative;
  width:100%;
  height:100%;
  min-height:600px;
  display:flex;
  flex-direction:column;
  overflow:hidden;
  background:var(--base);
  color:var(--ink);
  font-family:'Inter',ui-sans-serif,system-ui,sans-serif;
  -webkit-font-smoothing:antialiased;
  transition:background-color .35s ease,color .35s ease;
}
.rch a{color:inherit;text-decoration:none}
.rch .bg{position:absolute;inset:0;overflow:hidden;background:var(--base);pointer-events:none}
.rch .bg i{position:absolute;border-radius:50%;filter:blur(84px);opacity:.22;will-change:transform}
.rch[data-mode="dark"] .bg i{opacity:.14}
.rch .b1{left:-12%;top:48%;width:56%;height:82%;background:var(--c1);animation:rch-d1 24s ease-in-out infinite alternate}
.rch .b2{left:24%;top:56%;width:52%;height:74%;background:var(--c2);animation:rch-d2 28s ease-in-out infinite alternate}
.rch .b3{right:-14%;top:44%;width:54%;height:86%;background:var(--c3);animation:rch-d3 26s ease-in-out infinite alternate}
.rch .b4{left:50%;top:50%;width:26%;height:36%;background:var(--c4);animation:rch-d2 20s ease-in-out infinite alternate-reverse}
.rch .dome{
  position:absolute;left:-28%;right:-28%;top:-52%;height:112%;border-radius:50%;
  background:radial-gradient(closest-side,var(--dome-top) 64%,var(--dome-mid) 78%,transparent 100%);
}
.rch .grain{position:absolute;inset:0;width:100%;height:100%;opacity:.045}
.rch[data-mode="dark"] .grain{opacity:.07}
@keyframes rch-d1{to{transform:translate(8%,-6%) scale(1.08)}}
@keyframes rch-d2{to{transform:translate(-7%,-4%) scale(1.09)}}
@keyframes rch-d3{to{transform:translate(-6%,5%) scale(1.05)}}
.rch .fx{position:absolute;z-index:3;left:0;top:0;width:100%;height:100%;pointer-events:none}

/* Top Hero Content */
.rch .hero{
  position:relative;
  z-index:6;
  flex-shrink:0;
  width:100%;
  max-width:960px;
  margin:0 auto;
  padding:clamp(22px,4vh,44px) 20px 10px;
  text-align:center;
}
.rch .kick{
  display:inline-flex;align-items:center;gap:10px;
  font-family:'IBM Plex Mono',ui-monospace,monospace;
  font-size:11px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;
  color:var(--ink2);
}
.rch .kick i{
  width:6px;height:6px;border-radius:50%;
  background:var(--route);
  box-shadow:0 0 0 4px rgba(var(--ac),.18);
}
.rch h1{
  margin:14px 0 0;
  font-family:'Outfit',ui-sans-serif,system-ui,sans-serif;
  font-size:clamp(34px,5vw,66px);
  line-height:1.05;
  letter-spacing:-0.035em;
  font-weight:700;
}
.rch h1 .w{display:inline-block}
.rch h1 em{font-style:italic;color:var(--route);font-weight:700}
.rch .ph{position:relative;white-space:nowrap}
.rch .ph::after{
  content:"";position:absolute;z-index:-1;left:-.06em;right:-.06em;bottom:.08em;height:.32em;
  border-radius:.12em;background:var(--rline);
  transform:scaleX(0);transform-origin:0 50%;opacity:0;
}
.rch .ph.hit::after{animation:rch-mark 1.8s cubic-bezier(.5,0,.2,1)}
.rch .ph.lit::after{transform:none;opacity:1}
@keyframes rch-mark{0%{transform:scaleX(0);opacity:1}28%{transform:scaleX(1);opacity:1}76%{transform:scaleX(1);opacity:1}100%{transform:scaleX(1);opacity:0}}
.rch .lead{
  max-width:680px;margin:14px auto 0;
  font-size:clamp(14px,1.4vw,17px);line-height:1.55;color:var(--muted);
}

/* Interactive Domain Audit Bar inside CTA zone */
.rch .ctas{
  display:flex;flex-wrap:wrap;justify-content:center;align-items:center;
  gap:10px;margin-top:20px;
}
.rch .audit-form{
  display:flex;align-items:center;gap:8px;
  height:48px;width:min(460px,100%);
  padding:4px 4px 4px 14px;
  border-radius:14px;
  background:var(--glass);
  border:1px solid var(--edge);
  -webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);
  box-shadow:0 14px 32px -18px rgba(23,24,28,.22);
  transition:border-color .2s,box-shadow .2s;
}
.rch .audit-form:focus-within{
  border-color:rgba(var(--ac),.75);
  box-shadow:0 0 0 3px rgba(var(--ac),.16),0 16px 34px -18px rgba(23,24,28,.25);
}
.rch .audit-icon{flex:none;color:var(--route);opacity:.85}
.rch .audit-input{
  flex:1;min-width:0;height:100%;border:0;background:transparent;outline:0;
  font-size:14px;font-weight:500;color:var(--ink);
}
.rch .audit-input::placeholder{color:var(--muted);opacity:.78}
.rch .btn{
  display:inline-flex;align-items:center;justify-content:center;gap:7px;
  height:38px;padding:0 16px;border-radius:10px;border:1px solid var(--edge);
  background:var(--glass);color:var(--ink);font-size:13.5px;font-weight:600;
  cursor:pointer;white-space:nowrap;
  transition:background .2s,transform .25s cubic-bezier(.3,1.6,.5,1),box-shadow .25s;
}
.rch .btn:hover{background:var(--panel)}
.rch .btn.pri{
  border-color:transparent;background:var(--route);color:#FFFFFF;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.26),0 10px 22px -10px rgba(var(--ac),.75);
}
.rch[data-mode="dark"] .btn.pri{color:#17181C}
.rch .btn.pri:hover{
  background:var(--route2);transform:translateY(-1px);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.26),0 14px 26px -10px rgba(var(--ac),.8);
}
.rch .btn.sec{height:48px;padding:0 18px;border-radius:14px}

/* Bottom Stage: Beacon + Live Fix Compose Pill + Walking Crowd */
.rch .stage{
  position:relative;
  flex:1 1 auto;
  width:100%;
  min-height:280px;
}
.rch .beacon{
  position:absolute;z-index:5;left:50%;top:18px;width:58px;height:58px;margin-left:-29px;
}
.rch .btile{
  width:100%;height:100%;border-radius:17px;
  background:linear-gradient(145deg,#1F2128,#111216);
  border:1px solid rgba(229,169,86,.45);
  display:grid;place-items:center;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 0 0 6px var(--glass),0 0 0 7px rgba(var(--ac),.22),0 16px 32px -12px rgba(var(--ac),.65);
}
.rch .btile img{width:28px;height:28px;object-fit:contain;display:block}
.rch .compose{position:absolute;z-index:5;left:50%;top:88px;pointer-events:none}
.rch .cen{position:absolute;left:0;top:0;transform:translateX(-50%);width:max-content}
.rch .cbox{
  display:flex;align-items:center;gap:8px;height:30px;padding:0 13px 0 5px;
  border-radius:999px;background:var(--panel);border:1px solid var(--edge);
  box-shadow:0 14px 30px -14px rgba(23,24,28,.35);
  font-size:12.5px;color:var(--ink);white-space:nowrap;
  transform:scale(0);transform-origin:50% 0;
}
.rch .cbox .lab{
  height:20px;padding:0 8px;border-radius:999px;
  background:var(--tint);color:var(--route2);
  font:600 10.5px/20px 'IBM Plex Mono',ui-monospace,monospace;
}
.rch .caret{width:1.5px;height:13px;margin-left:-5px;background:var(--route);animation:rch-blink 1s steps(1) infinite}
@keyframes rch-blink{50%{opacity:0}}

.rch .crowd{
  position:absolute;z-index:2;left:0;right:0;top:86px;bottom:0;pointer-events:none;overflow:hidden;
}
.rch .pw{position:absolute;left:0}
.rch .pe{width:100%;height:100%;will-change:transform;transform-origin:50% 88%}
.rch .hp{position:relative;width:100%;height:100%}
.rch .pw img{display:block;width:100%;height:100%;transition:filter .45s,transform .5s cubic-bezier(.3,1.6,.5,1)}
.rch .ok{
  position:absolute;left:64%;top:8%;width:22px;height:22px;border-radius:50%;
  background:var(--route);box-shadow:0 0 0 2.5px var(--panel),0 6px 12px -4px rgba(var(--ac),.6);
  display:grid;place-items:center;transform:scale(0);
  transition:transform .45s cubic-bezier(.3,1.7,.5,1);
}
.rch .ok svg{width:12px;height:12px}
.rch .pw.done .ok{transform:scale(1)}

.rch .tip{position:absolute;z-index:4;left:0;top:0;pointer-events:none;will-change:transform}
.rch .tip .cen{top:auto;bottom:0}
.rch .tbox{
  position:relative;display:flex;align-items:center;gap:8px;height:35px;padding:0 12px 0 6px;
  border-radius:11px;background:var(--panel);border:1px solid var(--edge);
  box-shadow:0 18px 36px -16px rgba(23,24,28,.38),0 2px 6px -2px rgba(23,24,28,.14);
  font-size:12.5px;font-weight:600;color:var(--ink);white-space:nowrap;
  transform:scale(0);transform-origin:50% 100%;
}
.rch .tbox::after{
  content:"";position:absolute;left:50%;bottom:-5px;width:9px;height:9px;margin-left:-5px;
  background:var(--panel);border-right:1px solid var(--edge);border-bottom:1px solid var(--edge);
  transform:rotate(45deg);
}
.rch .tbox.reply{font-weight:500}
.rch .tg{display:inline-flex;align-items:center;height:21px;padding:0 7px;border-radius:6px;font-size:11px;font-weight:600}
.rch .tg.caution{color:#7A4E16;background:#FBF0D9}
.rch .tg.route{color:#1C6B3A;background:#DBF0E1}
.rch .tg.plain{color:#4B4A47;background:#EFEFED}
.rch[data-mode="dark"] .tg.caution{color:#F5D399;background:rgba(229,169,86,.18)}
.rch[data-mode="dark"] .tg.route{color:#7EE0A5;background:rgba(52,211,153,.16)}
.rch[data-mode="dark"] .tg.plain{color:#D2D6DE;background:rgba(255,255,255,.1)}

@media (max-width:640px){
  .rch .btn.sec{display:none}
  .rch .beacon{width:50px;height:50px;margin-left:-25px;top:10px}
  .rch .compose{top:70px}
  .rch .crowd{top:68px}
}
@media (prefers-reduced-motion:reduce){.rch *{animation:none!important;transition:none!important}}
`;

export interface ColdEmailCrowdHeroProps {
  brand?: string;
  data?: Reach[];
  mode?: "light" | "dark";
  domainValue?: string;
  onDomainChange?: (val: string) => void;
  onDomainAudit?: (domain: string) => void;
  className?: string;
}

export function ColdEmailCrowdHero({
  brand = "TangentCore",
  data = DEFAULT_DATA,
  mode = "light",
  domainValue,
  onDomainChange,
  onDomainAudit,
  className = "",
}: ColdEmailCrowdHeroProps) {
  const ref = useRef<HTMLDivElement>(null);
  const darkRef = useRef(mode === "dark");
  const peepsRef = useRef<any[]>([]);
  const [localDomain, setLocalDomain] = useState("");
  const currentDomain = domainValue ?? localDomain;

  const updateDomain = (next: string) => {
    if (domainValue === undefined) setLocalDomain(next);
    onDomainChange?.(next);
  };

  const handleAuditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = currentDomain
      .trim()
      .toLowerCase()
      .replace(/^(https?:\/\/)?(www\.)?/, "")
      .replace(/\/$/, "");
    if (!cleaned) return;
    soundEngine.playUiTick();
    onDomainAudit?.(cleaned);
  };

  useEffect(() => {
    darkRef.current = mode === "dark";
    const inv = darkRef.current ? "invert(1) " : "";
    for (const p of peepsRef.current) {
      if (p.state === "walk" && !p.reached) {
        p.img.style.filter = `${inv}blur(${Math.max(0, (74 - p.t) * 0.045).toFixed(2)}px) contrast(${(0.36 + 0.3 * p.depth).toFixed(2)}) brightness(${(1 / (0.68 + 0.15 * p.depth)).toFixed(2)})`;
      } else if (p.state === "locked") {
        p.img.style.filter = darkRef.current ? "invert(1) contrast(1.1)" : "none";
      }
    }
  }, [mode]);

  useEffect(() => {
    const root = ref.current!;
    const $ = (s: string) => root.querySelector(s) as HTMLElement;
    const frozen = !!navigator.webdriver || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const A: typeof animate | null = frozen ? null : animate;
    let seed = frozen ? 11 : (Math.random() * 1e9) | 0;
    const rnd = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

    const fx = $(".fx") as HTMLCanvasElement;
    const g = fx.getContext("2d")!;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const crowd = $(".crowd");
    const beaconEl = $(".beacon");

    let W = root.clientWidth || 1200;
    let H = root.clientHeight || 760;
    let BX = W / 2;
    let BY = H * 0.56;
    let TOP = H * 0.62;
    let BH = Math.max(180, H - TOP);

    const size = () => {
      const rRect = root.getBoundingClientRect();
      const bRect = beaconEl.getBoundingClientRect();
      const cRect = crowd.getBoundingClientRect();
      W = root.clientWidth || 1;
      H = root.clientHeight || 1;
      BX = bRect.width ? bRect.left - rRect.left + bRect.width / 2 : W / 2;
      BY = bRect.height ? bRect.top - rRect.top + bRect.height / 2 : H * 0.56;
      TOP = cRect.height ? cRect.top - rRect.top : H * 0.62;
      BH = Math.max(160, cRect.height || H * 0.38);
      fx.width = W * dpr;
      fx.height = H * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(root);

    const accent = () => {
      const ac = darkRef.current ? "229,169,86" : "185,115,47";
      return { col: `rgb(${ac})`, al: (o: number) => `rgba(${ac},${o})` };
    };

    const P: any[] = [];
    peepsRef.current = P;
    crowd.innerHTML = "";
    const fade = (p: any) =>
      `${darkRef.current ? "invert(1) " : ""}blur(${Math.max(0, (74 - p.t) * 0.045).toFixed(2)}px) contrast(${(0.36 + 0.3 * p.depth).toFixed(2)}) brightness(${(1 / (0.68 + 0.15 * p.depth)).toFixed(2)})`;

    function place(p: any, anywhere: boolean) {
      const scale = Math.min(1.04, Math.max(0.64, BH / 340));
      p.t = 34 + rnd() * 52;
      p.depth = (p.t - 34) / 52;
      p.w = (128 + (p.t - 34) * 2.2) * scale;
      p.h = p.w * 1.35;
      p.dir = rnd() < 0.5 ? 1 : -1;
      p.speed = 108 / (13 + rnd() * 25);
      p.x = anywhere ? -4 + rnd() * 108 : p.dir > 0 ? -10 : 110;
      p.v = 1;
      p.state = "walk";
      p.reached = false;
      p.ph = rnd() * 6.283;
      p.f = 1.5 + p.speed * 0.22;
      p.bob = 0;
      p.px = (p.x / 100) * W;
      p.el.className = "pw";
      p.el.style.cssText = `top:${p.t.toFixed(2)}%;width:${p.w.toFixed(1)}px;height:${p.h.toFixed(1)}px;z-index:${p.t | 0}`;
      p.img.src = PEEPS[(rnd() * PEEPS.length) | 0];
      p.img.style.filter = fade(p);
      p.img.style.transform = `scaleX(${p.dir})`;
    }

    for (let i = 0; i < 34; i++) {
      const el = document.createElement("div");
      el.innerHTML =
        '<div class="pe"><div class="hp"><img alt="" draggable="false" decoding="async"><i class="ok"><svg viewBox="0 0 24 24"><path fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7.5"/></svg></i></div></div>';
      crowd.appendChild(el);
      const img = el.querySelector("img")!;
      img.onerror = () => {
        if (img.src !== FALLBACK_PEEP) img.src = FALLBACK_PEEP;
      };
      const p = { el, pe: el.firstChild as HTMLElement, hp: el.firstChild!.firstChild as HTMLElement, img };
      place(p, true);
      P.push(p);
    }

    const head = (p: any) => [p.px, TOP + (BH * p.t) / 100 - p.h / 2 + p.h * 0.28 + p.bob];

    const S: any[] = [0, 1, 2].map(() => {
      const tip = document.createElement("div");
      tip.className = "tip";
      tip.innerHTML = '<div class="cen"><div class="tbox"></div></div>';
      root.appendChild(tip);
      return { tip, box: tip.querySelector(".tbox"), p: null };
    });

    const btile = $(".btile");
    const cbox = $(".cbox");
    const clab = $(".cbox .lab");
    const ctxt = $(".cbox .txt");
    let comp: any = null;

    const pop = (el: HTMLElement, on: boolean) => {
      if (A)
        A(
          el,
          { scale: on ? [0, 1] : [1, 0], opacity: on ? [0, 1] : [1, 0] },
          on ? { type: "spring", stiffness: 420, damping: 22 } : { duration: 0.2 }
        );
      else {
        el.style.transform = `scale(${on ? 1 : 0})`;
        el.style.opacity = on ? "1" : "0";
      }
    };

    const flip = (s: any) => {
      const d = s.d;
      const set = () => {
        s.box.className = "tbox reply";
        s.box.innerHTML = `<span class="tg ${d.rc}">${d.rtag}</span>“${d.reply}”`;
      };
      if (A)
        A(s.box, { rotateX: [0, 90] }, { duration: 0.14, ease: "easeIn" }).then(() => {
          set();
          A(s.box, { rotateX: [-90, 0] }, { type: "spring", stiffness: 480, damping: 20 });
        });
      else set();
    };

    const hop = (p: any) => {
      if (A) A(p.hp, { y: [0, -22, 0], scale: [1, 1.06, 1] }, { duration: 0.55, ease: [0.3, 0, 0.3, 1] });
    };
    const bump = (k: number) => {
      if (A) A(btile, { scale: [1, k, 1] }, { duration: 0.42, ease: [0.3, 0, 0.2, 1] });
    };
    const hit = (c: string) => {
      if (frozen) return;
      const e = $("." + c);
      if (!e) return;
      e.classList.remove("hit");
      void e.offsetWidth;
      e.classList.add("hit");
    };

    let side = 1;
    let di = 0;
    let nextAt = 0.35;

    function pick() {
      const act = S.filter((s) => s.p).map((s) => s.p.px);
      const cx = W / 2;
      const ok = (p: any) => {
        if (p.state !== "walk" || p.reached || p.t < 46) return false;
        const f = p.px + ((p.dir * p.speed) / 100) * W * 2.2;
        return (
          p.px > W * 0.12 &&
          p.px < W * 0.88 &&
          f > W * 0.1 &&
          f < W * 0.9 &&
          Math.abs(p.px - cx) > Math.min(130, W * 0.14) &&
          act.every((a) => Math.abs(a - p.px) > Math.min(360, W * 0.28))
        );
      };
      let c = P.filter(ok);
      const pref = c.filter((p) => (p.px - cx) * side > 0);
      if (pref.length) c = pref;
      if (!c.length) return null;
      side = -side;
      return c[(rnd() * c.length) | 0];
    }

    function start(now: number) {
      const s = S.find((x) => !x.p);
      if (!s) {
        nextAt = now + 0.2;
        return;
      }
      const p = pick();
      if (!p) {
        nextAt = now + 0.25;
        return;
      }
      s.p = p;
      s.d = data[di++ % data.length];
      s.t0 = now;
      s.st = 0;
      s.ly = 0;
      nextAt = now + 2.15;
      p.state = "locked";
      p.el.style.zIndex = 200;
      p.img.style.filter = darkRef.current ? "invert(1) contrast(1.1)" : "none";
      p.img.style.transform = `scaleX(${p.dir}) scale(1.07)`;
    }

    const pulseEnvelope = (x: number, y: number, rot: number, sc: number) => {
      const { col, al } = accent();
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      g.scale(sc, sc);
      g.globalAlpha = 1;
      g.setLineDash([]);
      g.shadowColor = al(0.65);
      g.shadowBlur = 16;
      g.fillStyle = darkRef.current ? "#14161D" : "#FFFFFF";
      g.strokeStyle = col;
      g.lineWidth = 2;
      g.lineJoin = "round";
      g.beginPath();
      g.roundRect(-14, -9.5, 28, 19, 4);
      g.fill();
      g.shadowBlur = 0;
      g.stroke();
      g.beginPath();
      g.moveTo(-11.5, -6.5);
      g.lineTo(0, 2);
      g.lineTo(11.5, -6.5);
      g.stroke();
      g.restore();
    };

    function drawReach(s: any, a: number, now: number, hx: number, hy: number) {
      const p = s.p;
      const { col, al } = accent();
      const P0 = [BX, BY];
      const P1 = [(P0[0] + hx) / 2, Math.min(BY, hy) - (24 + Math.abs(hx - P0[0]) * 0.06)];
      const B = (u: number) => {
        const v = 1 - u;
        return [v * v * P0[0] + 2 * v * u * P1[0] + u * u * hx, v * v * P0[1] + 2 * v * u * P1[1] + u * u * hy];
      };
      const seg = (u0: number, u1: number, n: number) => {
        g.beginPath();
        for (let i = 0; i <= n; i++) {
          const q = B(u0 + ((u1 - u0) * i) / n);
          if (i) g.lineTo(q[0], q[1]);
          else g.moveTo(q[0], q[1]);
        }
        g.stroke();
      };

      g.strokeStyle = col;
      g.lineCap = "round";

      if (a < 3.4) {
        const R = p.w * 0.27;
        const k = Math.min(1, a / 0.45);
        const e = 1 - Math.pow(1 - k, 3);
        g.save();
        g.translate(hx, hy);
        g.rotate(now * 1.25);
        g.globalAlpha = 0.9 * k;
        g.lineWidth = 2;
        g.setLineDash([R * 0.5, R * 0.285]);
        g.beginPath();
        g.arc(0, 0, R * (2.15 - 1.15 * e), 0, 6.2832);
        g.stroke();
        g.restore();
      }
      if (a < 5.8) {
        g.save();
        g.lineWidth = 1.25;
        if (a < 3.4) {
          g.globalAlpha = 0.55;
          g.setLineDash([3, 6]);
          g.lineDashOffset = -now * 24;
          seg(0, Math.min(1, a / 0.55), 28);
        } else {
          g.globalAlpha = 0.35 * Math.min(1, (5.8 - a) / 0.4);
          seg(0, 1, 28);
        }
        g.restore();
      }
      if (a >= 2.6 && a < 3.4) {
        const u = ease((a - 2.6) / 0.8);
        g.save();
        g.shadowColor = al(0.8);
        g.shadowBlur = 14;
        for (let i = 0; i < 14; i++) {
          const u1 = u - (0.46 * i) / 14;
          const u0 = u - (0.46 * (i + 1)) / 14;
          if (u1 <= 0) break;
          const f = 1 - i / 14;
          g.globalAlpha = f * 0.22;
          g.lineWidth = 15 * f;
          seg(Math.max(0, u0), u1, 3);
          g.globalAlpha = f * 0.95;
          g.lineWidth = 5.5 * f + 1;
          seg(Math.max(0, u0), u1, 3);
        }
        g.restore();
        const q = B(u);
        const q2 = B(Math.min(1, u + 0.02));
        const dx = q2[0] - q[0];
        pulseEnvelope(
          q[0],
          q[1],
          Math.atan2(q2[1] - q[1], Math.abs(dx) || 1e-6) * (dx >= 0 ? 1 : -1) * 0.6,
          Math.min(1, (a - 2.6) / 0.14)
        );
      }
      if (a >= 3.4 && a < 4.05) {
        const k = (a - 3.4) / 0.65;
        const e = 1 - Math.pow(1 - k, 3);
        g.save();
        g.globalAlpha = 1 - k;
        g.lineWidth = 2.4;
        g.beginPath();
        g.arc(hx, hy, p.w * 0.2 + e * p.w * 0.3, 0, 6.2832);
        g.stroke();
        g.lineWidth = 2;
        for (let i = 0; i < 10; i++) {
          const an = (i / 10) * 6.2832 + s.t0;
          const r0 = p.w * 0.28 + e * p.w * 0.2;
          const r1 = r0 + 11 * (1 - k);
          g.beginPath();
          g.moveTo(hx + Math.cos(an) * r0, hy + Math.sin(an) * r0);
          g.lineTo(hx + Math.cos(an) * r1, hy + Math.sin(an) * r1);
          g.stroke();
        }
        g.restore();
      }
      if (a >= 4.95 && a < 5.65) {
        const u = 1 - ease((a - 4.95) / 0.7);
        g.save();
        for (let i = 0; i < 8; i++) {
          const u0 = u + (0.22 * i) / 8;
          const u1 = u + (0.22 * (i + 1)) / 8;
          if (u0 >= 1) break;
          g.globalAlpha = (1 - i / 8) * 0.72;
          g.lineWidth = 3 * (1 - i / 10);
          seg(u0, Math.min(1, u1), 3);
        }
        const q = B(u);
        g.globalAlpha = 1;
        g.shadowColor = al(0.85);
        g.shadowBlur = 12;
        g.fillStyle = col;
        g.beginPath();
        g.arc(q[0], q[1], 5.5, 0, 6.2832);
        g.fill();
        g.shadowBlur = 0;
        g.fillStyle = "#fff";
        g.beginPath();
        g.arc(q[0], q[1], 2.2, 0, 6.2832);
        g.fill();
        g.restore();
      }
    }

    let mx = 0;
    let tmx = 0;
    const onMove = (e: PointerEvent) => {
      tmx = (e.clientX - root.getBoundingClientRect().left) / Math.max(1, W) - 0.5;
    };
    addEventListener("pointermove", onMove);

    function tick(now: number, dt: number, draw: boolean) {
      const { al } = accent();
      mx += (tmx - mx) * Math.min(1, dt * 4);
      for (const p of P) {
        const tv = p.state === "walk" ? 1 : p.state === "locked" ? 0.45 : 0;
        p.v += (tv - p.v) * Math.min(1, dt * 5);
        p.x += p.dir * p.speed * p.v * dt;
        if ((p.x > 111 || p.x < -11) && p.state === "walk") place(p, false);
        const s = Math.sin(now * Math.PI * p.f + p.ph);
        p.bob = -Math.abs(s) * (1.5 + 2.2 * p.depth) * p.v;
        p.px = (p.x / 100) * W - mx * p.depth * W * 0.02;
        if (draw) {
          p.pe.style.transform = `translate3d(${(p.px - p.w / 2).toFixed(1)}px,${(-p.h / 2 + p.bob).toFixed(1)}px,0) rotate(${(s * 0.65 * p.v).toFixed(2)}deg)`;
        }
      }
      if (now >= nextAt) start(now);
      if (draw) g.clearRect(0, 0, W, H);

      for (const s of S) {
        if (!s.p) continue;
        const a = now - s.t0;
        const p = s.p;
        const d = s.d;
        if (s.st < 1 && a >= 0.7) {
          s.st = 1;
          s.box.className = "tbox";
          s.box.innerHTML = `<span class="tg ${d.tc}">${d.tag}</span>${d.signal}`;
          pop(s.box, true);
        }
        if (s.st < 2 && a >= 1.5) {
          s.st = 2;
          comp = { d, t0: now, n: -1 };
          clab.textContent = d.lab;
          ctxt.textContent = "";
          pop(cbox, true);
        }
        if (s.st < 3 && a >= 2.6) {
          s.st = 3;
          if (comp && comp.d === d) {
            pop(cbox, false);
            comp = null;
          }
          bump(1.16);
          hit("p1");
        }
        if (s.st < 4 && a >= 3.4) {
          s.st = 4;
          p.state = "read";
          p.reached = true;
          p.img.style.filter = `${darkRef.current ? "invert(1) " : ""}drop-shadow(0 0 14px ${al(0.65)})`;
          hop(p);
        }
        if (s.st < 5 && a >= 4.1) {
          s.st = 5;
          flip(s);
          hit("p2");
        }
        if (s.st < 6 && a >= 5.65) {
          s.st = 6;
          bump(1.1);
          p.el.classList.add("done");
        }
        if (s.st < 7 && a >= 6.35) {
          s.st = 7;
          pop(s.box, false);
          p.state = "walk";
          p.el.style.zIndex = p.t | 0;
          p.img.style.transform = `scaleX(${p.dir})`;
          p.img.style.filter = `${darkRef.current ? "invert(1) " : ""}drop-shadow(0 0 8px ${al(0.45)})`;
        }
        if (a >= 6.8) {
          s.p = null;
          continue;
        }
        if (draw) {
          const [hx, hy] = head(p);
          s.hx = hx;
          s.ty = Math.max(TOP + 34, hy - p.h * 0.21 - 12);
          let lift = 0;
          for (const o of S) {
            if (o !== s && o.p && o.t0 < s.t0 && Math.abs(o.hx - hx) < 340 && Math.abs(o.ty - s.ty) < 46) {
              lift = -44;
            }
          }
          s.ly += (lift - s.ly) * Math.min(1, dt * 8);
          s.tip.style.transform = `translate(${hx.toFixed(1)}px,${(s.ty + s.ly).toFixed(1)}px)`;
          drawReach(s, a, now, hx, hy);
        }
      }
      if (comp) {
        const L = comp.d.line;
        const n = Math.ceil(Math.min(1, (now - comp.t0) / 0.75) * L.length);
        if (n !== comp.n) {
          comp.n = n;
          ctxt.textContent = L.slice(0, n);
        }
      }
    }

    let raf = 0;
    if (frozen) {
      let i = 0;
      for (; i < 1500; i++) {
        tick(i / 60, 1 / 60, false);
        if (i > 380 && S.filter((s) => s.p).length > 1 && S.some((s) => s.p && i / 60 - s.t0 > 3.0 && i / 60 - s.t0 < 3.1))
          break;
      }
      tick(i / 60, 0, true);
      $(".p1")?.classList.add("lit");
    } else {
      animate(
        root.querySelectorAll("h1 .w"),
        { opacity: [0, 1], y: [24, 0], filter: ["blur(8px)", "blur(0px)"] },
        { duration: 0.75, ease: [0.2, 0.7, 0.2, 1], delay: stagger(0.07) }
      );
      animate(
        root.querySelectorAll(".kick,.lead,.ctas"),
        { opacity: [0, 1], y: [14, 0] },
        { duration: 0.7, ease: [0.2, 0.7, 0.2, 1], delay: stagger(0.08, { startDelay: 0.18 }) }
      );
      animate(btile, { scale: [0, 1] }, { type: "spring", stiffness: 320, damping: 18, delay: 0.4 });
      animate(crowd, { opacity: [0, 1] }, { duration: 0.75 });
      let last = performance.now();
      let now = 0;
      const loop = (ms: number) => {
        const dt = Math.min(0.25, Math.max(0, (ms - last) / 1000));
        last = ms;
        now += dt;
        tick(now, dt, true);
        raf = requestAnimationFrame(loop);
      };
      loop(last);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener("pointermove", onMove);
      S.forEach((s) => s.tip.remove());
      crowd.innerHTML = "";
      peepsRef.current = [];
    };
  }, [data]);

  return (
    <div ref={ref} data-mode={mode} className={`rch ${className}`}>
      <style>{CSS}</style>
      <div className="bg" aria-hidden="true">
        <i className="b1" />
        <i className="b2" />
        <i className="b3" />
        <i className="b4" />
        <div className="dome" />
        <svg className="grain">
          <filter id="rch-n">
            <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves={2} stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#rch-n)" />
        </svg>
      </div>

      <div className="hero">
        <span className="kick">
          <i />
          Signal-Led AI Search OS · 6 Engines Live
        </span>
        <h1>
          <span className="w">Be</span> <span className="w">the</span> <span className="w">brand</span>{" "}
          <span className="ph p1">
            <span className="w">AI</span> <span className="w">engines</span>
          </span>{" "}
          <em>
            <span className="ph p2">
              <span className="w">recommend.</span>
            </span>
          </em>
        </h1>
        <p className="lead">
          {brand} spots where ChatGPT, Gemini, and Perplexity skip your clients, deploys schema &amp;{" "}
          <code>llms.txt</code> fixes, and turns visibility gaps into cited pipeline.
        </p>

        <div className="ctas">
          <form onSubmit={handleAuditSubmit} className="audit-form">
            <Globe className="w-4 h-4 audit-icon" aria-hidden="true" />
            <input
              type="text"
              value={currentDomain}
              onChange={(e) => updateDomain(e.target.value)}
              placeholder="Enter website domain (e.g. acme.com)…"
              aria-label="Enter website domain to audit"
              className="audit-input"
              required
            />
            <button type="submit" className="btn pri">
              Run Live Audit
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
          <Link href="/dashboard/aeo" className="btn sec">
            <Sparkles className="w-4 h-4" />
            Open Workspace
          </Link>
        </div>
      </div>

      <div className="stage">
        <div className="crowd" aria-hidden="true" />
        <div className="beacon" aria-hidden="true">
          <div className="btile">
            <img src="/logo.png" alt="" />
          </div>
        </div>
        <div className="compose" aria-hidden="true">
          <div className="cen">
            <div className="cbox">
              <span className="lab" />
              <span className="txt" />
              <i className="caret" />
            </div>
          </div>
        </div>
      </div>

      <canvas className="fx" aria-hidden="true" />
    </div>
  );
}

export default ColdEmailCrowdHero;
