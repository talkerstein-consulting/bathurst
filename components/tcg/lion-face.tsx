"use client";

import { useEffect, useId, useRef } from "react";
import { LION } from "@/lib/lion-data";

/**
 * THE TCG LION, AS THE CHATBOT'S FACE (client, 2026-12-12: "replace clippy
 * with the lion chatbot").
 *
 * Ported from `326 TCG Assessor/chatbot-lion/svg-v3/index.html`, where it was
 * built as a standalone demo. Same drawing, same acting: every channel is a
 * spring that overshoots a little and settles; the eyes lead and the head
 * follows; blinks, micro-saccades, nods while listening, a sigh when idle; the
 * jaw speaks in syllables while talking. Five moods, set by the `mood` prop.
 *
 * WHAT CHANGED IN THE PORT:
 * - NO GSAP. The demo used its ticker and two timelines (blink, head turn).
 *   Here one requestAnimationFrame loop drives everything and the blink is a
 *   four-step curve evaluated from its start time, the same durations and
 *   easings. The head turn is left out — the chatbot never turns to profile —
 *   and so are the profile frames (lib/lion-data.ts keeps the front ten).
 * - EVERYTHING IS RELEASED ON UNMOUNT (G13): the loop, the five timers, the
 *   pointer listeners.
 * - IDS ARE PER INSTANCE (useId), since the SVG clips by id.
 * - Reduced motion: the pose for the mood, no loop, no blinks, no gaze.
 *
 * aria-hidden: the face is decoration on the control that holds it.
 */
export type LionMood = "idle" | "listening" | "thinking" | "talking" | "happy";

type Pt = [number, number];
type Shape = { cx: number; cy: number; pts: Pt[] };

const MOODS: Record<LionMood, { w: number; hL: number; hR: number; jaw: number; cw: number; tilt: number }> = {
  idle: { w: 1, hL: 1, hR: 1, jaw: 0, cw: 1, tilt: 0 },
  listening: { w: 1.06, hL: 1.3, hR: 1.26, jaw: 0.2, cw: 0.88, tilt: -5 },
  thinking: { w: 1, hL: 0.5, hR: 0.85, jaw: 0.04, cw: 0.94, tilt: 6 },
  talking: { w: 1, hL: 1, hR: 1, jaw: 0.25, cw: 1, tilt: 0 },
  happy: { w: 1.12, hL: 0.42, hR: 0.42, jaw: 0.7, cw: 1.08, tilt: -3 },
};
const GAZE_X = 1.5, GAZE_Y = 0.9, YAW = 5, EYE = 0.8, JAW_DROP = 11, JAW_ROT = 30;

const f2 = (n: number) => n.toFixed(2);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const rand = (a: number, b: number) => a + Math.random() * (b - a);

class Spring {
  v: number; t: number; vel = 0; k: number; c: number;
  constructor(v: number, k: number, zeta: number) { this.v = v; this.t = v; this.k = k; this.c = 2 * zeta * Math.sqrt(k); }
  step(dt: number, still: boolean) {
    if (still) { this.v = this.t; this.vel = 0; return this.v; }
    const n = Math.ceil(dt / (1 / 120)), h = dt / n;
    for (let i = 0; i < n; i++) { this.vel += (this.k * (this.t - this.v) - this.c * this.vel) * h; this.v += this.vel * h; }
    return this.v;
  }
  kick(v: number) { this.vel += v; }
}

/* ---- geometry: the skull surface the frames were rendered from ---------- */
const sx = (x: number) => ((x + LION.cx) * 2 - 1024) * LION.k + LION.c;
const sy = (y: number) => (y * 2 - 1000) * LION.k + LION.c;
const SK = LION.skull as unknown as { y0: number; rows: number[][] };
function surf(x: number, y: number): [number, number, number] {
  const [fc, fa, sc, sb, P] = SK.rows[clamp(Math.round(y) - SK.y0, 0, SK.rows.length - 1)];
  const u = clamp((x - fc) / fa, -0.999, 0.999), v = Math.pow(1 - Math.pow(Math.abs(u), P), 1 / P);
  const gx = (Math.sign(u) * Math.pow(Math.abs(u), P - 1)) / fa, gz = Math.pow(v, P - 1) / sb, gl = Math.hypot(gx, gz);
  return [sc + sb * v, gx / gl, gz / gl];
}
function decal(pts: readonly (readonly number[])[], c: number, s: number): Pt[] | null {
  const P = pts.map(([x, y]) => { const [z, nx, nz] = surf(x, y); return { X: x * c + z * s, Y: y, f: -nx * s + nz * c }; });
  const out: { X: number; Y: number }[] = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length];
    if (a.f >= 0) out.push(a);
    if (a.f >= 0 !== b.f >= 0) { const t = a.f / (a.f - b.f); out.push({ X: a.X + (b.X - a.X) * t, Y: a.Y + (b.Y - a.Y) * t }); }
  }
  return out.length < 3 ? null : out.map((p) => [sx(p.X), sy(p.Y)] as Pt);
}
function pathOf(q: Pt[] | null, smooth: boolean) {
  if (!q) return "";
  if (!smooth) return q.map((p, i) => (i ? "L" : "M") + f2(p[0]) + " " + f2(p[1])).join("") + "Z";
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m = mid(q[q.length - 1], q[0]);
  let d = "M" + f2(m[0]) + " " + f2(m[1]);
  for (let i = 0; i < q.length; i++) { const n = mid(q[i], q[(i + 1) % q.length]); d += "Q" + f2(q[i][0]) + " " + f2(q[i][1]) + " " + f2(n[0]) + " " + f2(n[1]); }
  return d + "Z";
}
function hull(P: Pt[]) {
  P.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: Pt[] = [], hi: Pt[] = [];
  for (const p of P) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of P.slice().reverse()) { while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
  return lo.slice(0, -1).concat(hi.slice(0, -1));
}
const NOSE_DEPTH = (y: number) => 58 - 40 * clamp((y - 492) / 68, 0, 1);
function nosePad(c: number, s: number) {
  const P: Pt[] = [];
  for (const [x, y] of LION.noseFace) {
    const [z] = surf(x, y);
    for (const zz of [z, z - NOSE_DEPTH(y)]) P.push([sx(x * c + zz * s), sy(y)]);
  }
  return hull(P);
}
function eyePts(e: Shape, w: number, h: number, b: number): Pt[] {
  let top = Infinity, bot = -Infinity;
  for (const [, y] of e.pts) { top = Math.min(top, y); bot = Math.max(bot, y); }
  const anchor = h < 1 ? top + (bot - top) * 0.3 : (top + bot) / 2;
  const blinkAnchor = top + (bot - top) * 0.72;
  const bw = 1 + 0.12 * Math.max(0, b);
  return e.pts.map(([x, y]) => {
    let yy = anchor + (y - anchor) * h;
    yy = blinkAnchor + (yy - blinkAnchor) * Math.max(0.04, 1 - 0.96 * b);
    return [e.cx + (x - e.cx) * EYE * w * bw, e.cy + (yy - e.cy) * EYE] as Pt;
  });
}
/* The demo's blink timeline: fast close (65ms, power2.in), held 45ms, open
   past neutral (130ms, power2.out), settle (180ms, sine.inOut). */
function blinkAt(ms: number) {
  if (ms < 0) return 0;
  if (ms < 65) { const t = ms / 65; return t * t; }
  if (ms < 110) return 1;
  if (ms < 240) { const t = (ms - 110) / 130; return 1 + (-0.12 - 1) * (1 - (1 - t) * (1 - t)); }
  if (ms < 420) { const t = (ms - 240) / 180; return -0.12 * (1 - (0.5 - Math.cos(Math.PI * t) / 2)); }
  return 0;
}

export function LionFace({ mood = "idle", className }: { mood?: LionMood; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const svg = useRef<SVGSVGElement>(null);
  const moodRef = useRef<LionMood>(mood);
  const setMoodRef = useRef<(m: LionMood) => void>(() => {});

  useEffect(() => {
    const root = svg.current;
    if (!root) return;
    const $ = (sel: string) => root.querySelector(sel) as SVGElement;
    const body = $("[data-part=body]"), chin = $("[data-part=chin]"), jawG = $("[data-part=jaw]"), rig = $("[data-part=rig]");
    const mouthEl = $("[data-part=mouth]"), noseEl = $("[data-part=nose]");
    const eyeEls = [...root.querySelectorAll("[data-part=eye]")] as SVGElement[];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const sp = {
      hL: new Spring(1, 260, 0.42), hR: new Spring(1, 215, 0.42), w: new Spring(1, 200, 0.5),
      jaw: new Spring(0, 300, 0.48), slide: new Spring(0, 120, 0.6), cw: new Spring(1, 220, 0.5),
      tilt: new Spring(0, 70, 0.55), bob: new Spring(0, 140, 0.32),
      gx: new Spring(0, 520, 0.8), gy: new Spring(0, 520, 0.8), yaw: new Spring(0, 38, 0.82), pitch: new Spring(0, 45, 0.8),
    };
    const timers = new Set<number>();
    const later = (fn: () => void, ms: number) => { const id = window.setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };

    let mood: LionMood = moodRef.current;
    let frame = -1, last = performance.now(), emphasis = 0, laughUntil = 0, nextSyl = 0;
    let blinkStart = -1e9, lastBlink = -1e9;
    const t0 = performance.now();

    const target = (name: LionMood, pre = 1) => {
      const m = MOODS[name];
      sp.w.t = m.w; sp.tilt.t = m.tilt; sp.jaw.t = m.jaw; sp.cw.t = m.cw; sp.slide.t = 0;
      sp.hL.t = m.hL * pre; sp.hR.t = m.hR * pre;
    };
    target(mood);

    const blink = () => { lastBlink = blinkStart = performance.now(); };
    const sinceBlink = () => performance.now() - lastBlink;

    let look = { x: 0, y: 0 }, following = false;
    const lookAt = (x: number, y: number, headShare = 0.7) => {
      if (following) return;
      const big = Math.hypot(x - look.x, y - look.y) > 0.7;
      look = { x, y };
      sp.gx.t = x; sp.gy.t = y;
      sp.yaw.t = x * YAW * headShare; sp.pitch.t = y * headShare;
      if (big && Math.random() < 0.3 && sp.hL.v > 0.45 && sinceBlink() > 3500) blink();
      later(() => { if (look.x === x && look.y === y) { sp.gx.t = x * 0.55; sp.gy.t = y * 0.55; } }, 260);
    };

    const act = (now: number, t: number) => {
      if (still) return;
      if (mood === "talking" && now >= nextSyl) {
        const gap = Math.random() < 0.16, open = gap ? 0 : rand(0.25, 1);
        sp.jaw.t = open; sp.cw.t = gap ? 1 : rand(0.86, 1.08); sp.slide.t = gap ? 0 : rand(-0.5, 0.5);
        if (open > 0.8) { emphasis = 1; sp.bob.kick(-7); }
        if (gap && Math.random() < 0.5) lookAt(rand(-0.45, 0.45), rand(-0.2, 0.15), 0.8);
        nextSyl = now + (gap ? rand(220, 380) : rand(85, 170));
      }
      if (mood === "thinking") sp.slide.t = 1.3 * Math.sin(t * 1.4);
      if (mood === "happy" && now < laughUntil) sp.jaw.t = Math.floor((laughUntil - now) / 120) % 2 ? 0.45 : 1;
      else if (mood === "happy") sp.jaw.t = MOODS.happy.jaw;
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const t = (now - t0) / 1000;
      act(now, t);
      emphasis *= Math.exp(-dt * 6);
      for (const k in sp) sp[k as keyof typeof sp].step(dt, still);
      const b = still ? 0 : blinkAt(now - blinkStart);

      const i = clamp(Math.round((sp.yaw.v - LION.a0) / LION.step), 0, LION.frames.length - 1);
      if (i !== frame) { body.setAttribute("d", LION.frames[i]); chin.setAttribute("d", LION.chins[i]); frame = i; }
      const a = LION.a0 + i * LION.step, th = (a * Math.PI) / 180, c = Math.cos(th), s = Math.sin(th);

      (LION.eyeShapes as unknown as Shape[]).forEach((e, n) => {
        const lid = 1 - 0.22 * Math.max(0, sp.gy.v) + 0.08 * Math.max(0, -sp.gy.v);
        const h = Math.max(0.05, (n === 0 ? sp.hL.v : sp.hR.v) * (1 + 0.06 * emphasis) * lid);
        let q = decal(eyePts(e, sp.w.v, h, b), c, s);
        if (q) q = q.map(([x, y]) => [x + sp.gx.v * GAZE_X * c, y + sp.gy.v * GAZE_Y] as Pt);
        eyeEls[n]?.setAttribute("d", pathOf(q, true));
      });
      noseEl.setAttribute("d", pathOf(nosePad(c, s), false));
      mouthEl.setAttribute("d", pathOf(decal(LION.mouthLine, c, s), true));

      const jaw = Math.max(0, sp.jaw.v);
      const [hx, hy, hz] = LION.hinge;
      const px = sx(hx * c + hz * s), py = sy(hy);
      const stretch = clamp(sp.jaw.vel * 0.035, -0.14, 0.2);
      const scY = 1 + stretch, scX = sp.cw.v * (1 - stretch * 0.5);
      jawG.setAttribute("transform",
        `translate(${f2(sp.slide.v * c)} ${f2(jaw * JAW_DROP * c)}) rotate(${f2(jaw * JAW_ROT * s)} ${f2(px)} ${f2(py)}) ` +
        `translate(${f2(px)} ${f2(py)}) scale(${f2(scX)} ${f2(scY)}) translate(${f2(-px)} ${f2(-py)})`);

      const breathe = still ? 0 : Math.sin(t * 1.6) * 0.6;
      const drift = still ? 0 : 0.9 * Math.sin(t * 0.37) + 0.45 * Math.sin(t * 0.91 + 1.3);
      rig.setAttribute("transform", `translate(0 ${f2(breathe + sp.bob.v * 0.12 - jaw * 0.6 + sp.pitch.v * 1.6)}) rotate(${f2(sp.tilt.v + drift)} 93.6 122)`);
    };

    let raf = 0;
    const loop = (now: number) => { render(now); raf = requestAnimationFrame(loop); };

    /* the mood change: a quick anticipation squint, then the new pose */
    setMoodRef.current = (name: LionMood) => {
      const prev = mood; mood = name;
      if (still) { target(name); render(performance.now()); return; }
      if (prev === name) { target(name); return; }
      target(name, 0.78); sp.jaw.t = 0;
      later(() => {
        if (mood !== name) return;
        target(name);
        if (name === "happy") { sp.bob.kick(-38); sp.w.kick(1.2); laughUntil = performance.now() + 720; }
        if (name === "listening") { sp.hL.kick(1.6); sp.hR.kick(1.3); sp.bob.kick(-12); }
        if (name === "thinking") sp.tilt.kick(-8);
      }, 85);
    };

    if (still) { render(performance.now()); return () => { timers.forEach(clearTimeout); }; }

    raf = requestAnimationFrame(loop);

    const HABITS: Record<LionMood, () => [number, number, number, number]> = {
      idle: () => (Math.random() < 0.45 ? [0, 0, 2400, 5200] : [rand(-1, 1), rand(-0.55, 0.45), 1400, 3400]),
      listening: () => (Math.random() < 0.8 ? [rand(-0.12, 0.12), rand(-0.08, 0.08), 1800, 3600] : [rand(-0.5, 0.5), 0.2, 700, 1300]),
      thinking: () => [Math.random() < 0.5 ? -0.9 : 0.85, rand(-1, -0.7), 1500, 2800],
      talking: () => (Math.random() < 0.72 ? [rand(-0.1, 0.1), 0, 1200, 2600] : [rand(-0.7, 0.7), rand(-0.3, 0.3), 500, 1000]),
      happy: () => [rand(-0.15, 0.15), -0.1, 1600, 3000],
    };
    const scheduleBlink = () => later(() => {
      if (sp.hL.v > 0.45 && sinceBlink() > 2500) { blink(); if (Math.random() < 0.08) later(blink, 500); }
      scheduleBlink();
    }, rand(4500, 9000));
    const scheduleLook = () => {
      const [x, y, lo, hi] = HABITS[mood]();
      if (!following) lookAt(x, y);
      later(scheduleLook, rand(lo, hi));
    };
    const scheduleSaccade = () => later(() => { sp.gx.t += rand(-0.09, 0.09); sp.gy.t += rand(-0.06, 0.06); scheduleSaccade(); }, rand(350, 900));
    const scheduleBeat = () => later(() => {
      if (mood === "listening") { sp.bob.kick(-16); later(() => sp.bob.kick(-10), 260); if (Math.random() < 0.4) { sp.hL.kick(-1.2); sp.hR.kick(-1); } }
      else if (mood === "idle" && Math.random() < 0.35) { sp.jaw.t = 0.12; sp.bob.kick(10); sp.hL.t = sp.hR.t = 0.8; later(() => { if (mood === "idle") target("idle"); }, 900); }
      else if (mood === "thinking") sp.tilt.kick(rand(-4, 4));
      scheduleBeat();
    }, rand(2200, 4200));
    scheduleBlink(); scheduleLook(); scheduleSaccade(); scheduleBeat();

    /* he watches the pointer while it moves; his own habits resume after */
    let followTimer = 0, lastGaze = { x: 0, y: 0 };
    const onMove = (ev: PointerEvent) => {
      const r = root.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height * 0.42, reach = Math.max(r.width * 1.4, 160);
      const x = Math.tanh((ev.clientX - cx) / reach), y = Math.tanh((ev.clientY - cy) / reach);
      following = true;
      sp.gx.t = x; sp.gy.t = y * 0.9; sp.yaw.t = x * YAW * 0.75; sp.pitch.t = y * 0.6;
      look = { x, y };
      if (Math.hypot(x - lastGaze.x, y - lastGaze.y) > 1.2) {
        lastGaze = { x, y };
        if (sp.hL.v > 0.45 && sinceBlink() > 3500 && Math.random() < 0.35) blink();
      }
      clearTimeout(followTimer);
      followTimer = window.setTimeout(() => { following = false; }, 2500);
    };
    const onLeave = () => { clearTimeout(followTimer); following = false; lookAt(0, 0); };
    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(followTimer);
      timers.forEach(clearTimeout);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  useEffect(() => {
    moodRef.current = mood;
    setMoodRef.current(mood);
  }, [mood]);

  const inner = `${uid}-inner`, face = `${uid}-face`, bodyId = `${uid}-body`;
  return (
    <svg ref={svg} className={className} viewBox="0 0 187.25 187.25" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={inner}><circle cx="93.6253" cy="93.6253" r="79.7" /></clipPath>
        <clipPath id={face}><use href={`#${bodyId}`} /></clipPath>
      </defs>
      <circle cx="93.6253" cy="93.6253" r="93.6253" fill="#19254A" />
      <circle cx="93.6253" cy="93.6253" r="86.4" fill="none" stroke="#F7F6F3" strokeWidth="1" />
      <circle cx="93.6253" cy="93.6253" r="80.8" fill="none" stroke="#F7F6F3" strokeWidth="2" />
      <g clipPath={`url(#${inner})`}>
        <g data-part="rig">
          <path id={bodyId} data-part="body" fill="#F7F6F3" fillRule="evenodd" d={LION.frames[4]} />
          <g data-part="jaw">
            <path data-part="chin" fill="#F7F6F3" stroke="#19254A" strokeWidth="1.6" paintOrder="stroke" fillRule="evenodd" d={LION.chins[4]} />
          </g>
          <g clipPath={`url(#${face})`} fill="#19254A">
            <path data-part="nose" d="" />
            <path data-part="mouth" d="" />
            <path data-part="eye" d="" />
            <path data-part="eye" d="" />
          </g>
        </g>
      </g>
    </svg>
  );
}
