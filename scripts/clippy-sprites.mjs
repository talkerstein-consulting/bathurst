// Clippy sprite sheet: node scripts/clippy-sprites.mjs   (run inside site/)
// Every frame is the SAME drawing as public/clippy.svg, posed by numbers. Writes
//   public/clippy/sprites.png   the sheet, one row per animation
//   public/clippy/sprites.json  rows, frame size, fps, loop flags
//
// THE WIRE IS A LIST OF POINTS, not an SVG path. Each shape it can become (the
// clip, a question mark, an exclamation mark, a motorbike) is built from line /
// arc / cubic segments and resampled to N points evenly spaced by length, so any
// two shapes blend point for point. That is the only way a paperclip can turn
// into a bike: two SVG paths only interpolate when their commands match.
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";

const W = 200, H = 270, SCALE = 0.8;
const CW = Math.round(W * SCALE), CH = Math.round(H * SCALE);
const FRAMES = 12, FPS = 12, N = 160;

const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, t)));
const wave = (i, n = FRAMES) => Math.sin((i / n) * Math.PI * 2);
const DEG = Math.PI / 180;

// ---- shapes ------------------------------------------------------------
const line = (x0, y0, x1, y1) => (t) => [lerp(x0, x1, t), lerp(y0, y1, t)];
const arc = (cx, cy, r, a0, a1) => (t) => { const a = lerp(a0, a1, t) * DEG; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
const cubic = (p0, p1, p2, p3) => (t) => { const u = 1 - t;
  return [0, 1].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]); };

function resample(segs) {
  const dense = [];
  for (const s of segs) for (let k = 0; k <= 60; k++) dense.push(s(k / 60));
  const len = [0];
  for (let k = 1; k < dense.length; k++) len.push(len[k - 1] + Math.hypot(dense[k][0] - dense[k - 1][0], dense[k][1] - dense[k - 1][1]));
  const out = []; let j = 0;
  for (let k = 0; k < N; k++) {
    const target = (len.at(-1) * k) / (N - 1);
    while (j < len.length - 2 && len[j + 1] < target) j++;
    const t = (target - len[j]) / (len[j + 1] - len[j] || 1);
    out.push([lerp(dense[j][0], dense[j + 1][0], t), lerp(dense[j][1], dense[j + 1][1], t)]);
  }
  return out;
}

// The clip, posed: sq squashes it (+ shorter), the tail swings by angle.
function clipShape({ sq = 0, tail = 35, tailLen = 49 } = {}) {
  const a = tail * DEG, ex = 144 + Math.sin(a) * tailLen, ey = 152 - Math.cos(a) * tailLen;
  const y = (v, k) => v + sq * k;
  return resample([
    line(84, y(122, .8), 84, y(178, .5)),
    arc(102, y(178, .5), 18, 180, 0),
    line(120, y(178, .5), 120, y(56, 1)),
    arc(90, y(56, 1), 30, 0, -180),
    line(60, y(56, 1), 60, y(208, .3)),
    arc(102, y(208, .3), 42, 180, 0),
    line(144, y(208, .3), 144, 152),
    cubic([144, 152], [144, 132], [lerp(144, ex, .35), lerp(152, ey, .75)], [ex, ey]),
  ]);
}
const QUESTION = resample([
  arc(100, 92, 40, 195, 405),
  cubic([128.3, 120.3], [112, 136], [100, 146], [100, 170]),
  line(100, 170, 100, 184),
]);
const EXCLAIM = resample([line(93, 44, 100, 182), line(100, 182, 107, 44)]);
const BIKE = resample([
  arc(52, 214, 26, -90, 270),                 // rear wheel
  line(52, 188, 76, 170), line(76, 170, 118, 170), // swingarm up to the seat
  line(118, 170, 140, 150), line(140, 150, 156, 150), // tank to the bars
  line(156, 150, 150, 188),                   // fork
  arc(150, 214, 26, -90, 270),                // front wheel
]);
const mix = (a, b, t) => a.map((p, k) => [lerp(p[0], b[k][0], t), lerp(p[1], b[k][1], t)]);
const toPath = (pts) => "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L");

// ---- props -------------------------------------------------------------
const confettiBits = Array.from({ length: 26 }, (_, k) => {
  const r = (n) => ((Math.sin(k * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  return { x: 10 + r(1) * 180, y0: -20 - r(2) * 120, v: 14 + r(3) * 10, rot: r(4) * 360, spin: (r(5) - .5) * 90,
    w: 4 + r(6) * 5, c: ["#B3530E", "#7190B0", "#2F4A72", "#9DB2C9", "#1E7A4C", "#C7D4E2"][k % 6] };
});
const PROPS = {
  dot: (o) => `<circle cx="100" cy="${o.dotY ?? 212}" r="${9 * (o.dot ?? 1)}" fill="url(#wire)"/>`,
  megaphone: (o) => {
    // shaded like the wire: same gradient, a rim in the dark step, a highlight
    const s = o.mega ?? 1;
    return `<g transform="translate(160 118) rotate(-38) scale(${s})">
      <path d="M0 -5 L34 -19 L34 19 L0 5 Z" fill="url(#cone)" stroke="#4C6C94" stroke-width="1.5" stroke-linejoin="round"/>
      <ellipse cx="34" cy="0" rx="5" ry="19" fill="#2F4A72"/>
      <path d="M4 -4 L30 -15" stroke="#C7D4E2" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>
      <rect x="-7" y="-5" width="8" height="10" rx="2" fill="#4C6C94"/>
      ${[0, 1].map((k) => `<path d="M${44 + k * 9} -${11 + k * 6} Q${50 + k * 11} 0 ${44 + k * 9} ${11 + k * 6}" fill="none" stroke="#7190B0" stroke-width="3" stroke-linecap="round" opacity="${o.waves?.[k] ?? 0}"/>`).join("")}
    </g>`;
  },
  confetti: (o) => confettiBits.map((b) => {
    const y = b.y0 + b.v * o.t * 1.6;
    return y > H || y < -10 ? "" : `<rect x="${b.x - b.w / 2}" y="${y}" width="${b.w}" height="${b.w * .55}" rx="1" fill="${b.c}" transform="rotate(${b.rot + b.spin * o.t} ${b.x} ${y})"/>`;
  }).join(""),
  speed: (o) => [0, 1, 2].map((k) => `<path d="M${20 - k * 6} ${196 + k * 14} h${-22 + k * 4}" stroke="#9DB2C9" stroke-width="3" stroke-linecap="round" opacity="${o.speed ?? 0}"/>`).join(""),
};

// ---- one frame ---------------------------------------------------------
const REST = { tx: 0, ty: 0, rot: 0, s: 1, wire: null, openL: 1, openR: 1, wink: false, px: 0, py: 0, ps: 1,
  bLy: 0, bLr: 0, bRy: 0, bRr: 0, face: [0, 0], props: [], o: {} };

const eye = (cx, cy, open, px, py, ps) => open < 0.02 ? "" : `
  <g transform="translate(${cx} ${cy}) scale(1 ${open}) translate(${-cx} ${-cy})">
    <ellipse cx="${cx}" cy="${cy}" rx="19" ry="16" fill="url(#eye)" stroke="#4C6C94" stroke-width="1.5"/>
    <ellipse cx="${cx + 4 + px}" cy="${cy + 3 + py}" rx="${8 * ps}" ry="${7.5 * ps}" fill="#111"/>
    <circle cx="${cx + 1.5 + px}" cy="${cy + py}" r="${2 * Math.min(1, ps + 0.2)}" fill="#fff"/>
  </g>`;

function frame(p) {
  p = { ...REST, ...p };
  const d = toPath(p.wire ?? clipShape());
  const shut = p.wink && p.openR < 0.1 ? `<path d="M98 98 Q116 112 134 98" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round"/>` : "";
  const under = p.props.filter((k) => k === "speed").map((k) => PROPS[k](p.o)).join("");
  const over = p.props.filter((k) => k !== "speed" && k !== "confetti").map((k) => PROPS[k](p.o)).join("");
  const sky = p.props.includes("confetti") ? PROPS.confetti(p.o) : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${CW}" height="${CH}">
  <defs>
    <linearGradient id="wire" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9DB2C9"/><stop offset=".55" stop-color="#7190B0"/><stop offset="1" stop-color="#4C6C94"/></linearGradient>
    <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9DB2C9"/><stop offset=".55" stop-color="#7190B0"/><stop offset="1" stop-color="#4C6C94"/></linearGradient>
    <radialGradient id="eye" cx=".4" cy=".35" r=".7"><stop offset=".55" stop-color="#FFFFFF"/><stop offset="1" stop-color="#C7D4E2"/></radialGradient>
  </defs>
  <g transform="translate(${100 + p.tx} ${250 + p.ty}) rotate(${p.rot}) scale(${p.s}) translate(-100 -250)">
    ${under}
    <path d="${d}" fill="none" stroke="url(#wire)" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="#C7D4E2" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".8" transform="translate(-2.5 -1.5)"/>
    ${over}
    <g transform="translate(${p.face[0]} ${p.face[1]})">
      ${eye(68, 94, p.openL, p.px, p.py, p.ps)}
      ${eye(116, 98, p.openR, p.px, p.py, p.ps)}
      ${shut}
      <g fill="#111">
        <path transform="translate(0 ${p.bLy}) rotate(${p.bLr} 65 68)" d="M38 86 Q50 48 86 56 Q93 58 92 66 Q91 74 84 73 Q60 66 38 86 Z"/>
        <path transform="translate(0 ${p.bRy}) rotate(${p.bRr} 123 68)" d="M150 84 Q138 48 102 59 Q95 61 96 69 Q97 77 104 75 Q128 68 150 84 Z"/>
      </g>
    </g>
  </g>
  ${sky}
</svg>`;
}

// ---- the animations (movement kept small: a chatbot sits beside reading) --
const blinkAt = (i, at) => (i === at ? 0.06 : i === at - 1 || i === at + 1 ? 0.5 : 1);
// 0 -> 1 over frames a..b, held, then back over c..d (for the looping morphs)
const there = (i, a, b, c = 99, d = 99) => i < c ? ease((i - a) / (b - a)) : 1 - ease((i - c) / (d - c));

const q = (t) => ({ wire: mix(clipShape(), QUESTION, t), props: ["dot"], o: { dot: ease((t - .6) / .4) }, face: [lerp(0, 10, t), lerp(0, -6, t)],
  px: -3 * t, py: -4 * t, bLy: -4 * t, bRy: 1.5 * t, bRr: 6 * t });
const ANIMS = {
  idle:        { loop: true, f: (i) => ({ ty: -1.5 * (1 - Math.cos((i / FRAMES) * Math.PI * 2)), rot: -0.5 * wave(i), openL: blinkAt(i, 8), openR: blinkAt(i, 8) }) },
  look_around: { loop: true, f: (i) => { const x = [0, 2, 3.5, 3.5, 3.5, 1.5, -1.5, -3.5, -3.5, -3.5, -2, 0][i]; return { px: x, rot: x * 0.15, bLy: -Math.abs(x) * 0.3, bRy: -Math.abs(x) * 0.3 }; } },
  wink:        { loop: false, f: (i) => { const t = [1, .6, .1, 0, 0, 0, 0, 0, .1, .6, 1, 1][i]; return { wink: true, openR: t, bRy: (1 - t) * 4, bRr: (1 - t) * 5, bLy: -(1 - t) * 2, bLr: -(1 - t) * 3 }; } },
  greet:       { loop: false, f: (i) => { const h = Math.sin((i / (FRAMES - 1)) * Math.PI); return { ty: -5 * h, wire: clipShape({ sq: [0, 3, 4, 0, -3, -2, 0, 0, 2, 1, 0, 0][i] }), bLy: -5 * h, bRy: -5 * h }; } },
  wave:        { loop: true, f: (i) => ({ wire: clipShape({ tail: 35 + 15 * wave(i, 6) }), rot: -0.5 * wave(i), bLy: -2, bRy: -2 }) },
  think:       { loop: true, f: (i) => { const t = there(i, 0, 4, 8, 12);
    return { wire: mix(clipShape(), QUESTION, t), props: ["dot"], o: { dot: ease((t - .6) / .4) }, face: [lerp(0, 10, t), lerp(0, -6, t)],
      px: -3 * t, py: -4 * t, bLy: -4 * t, bRy: 1.5 * t, bRr: 6 * t, rot: -0.6 * wave(i) }; } },
  talk:        { loop: true, f: (i) => ({ wire: clipShape({ sq: 1.2 * wave(i, 4), tail: 42, tailLen: 40 }), props: ["megaphone"],
    o: { mega: 1 + 0.05 * Math.max(0, wave(i, 4)), waves: [Math.max(0, wave(i, 4)), Math.max(0, wave(i - 1, 4))] },
    bLy: -1.5 * Math.abs(wave(i, 6)), bRy: -1.5 * Math.abs(wave(i, 6)), rot: 0.4 * wave(i, 6) }) },
  alert:       { loop: false, f: (i) => { const t = ease(i / 3);
    return { wire: mix(clipShape(), EXCLAIM, t), props: ["dot"], o: { dot: [0, 0, 0, .4, 1.25, 1, 1, 1, 1, 1, 1, 1][i] }, face: [lerp(0, 8, t), lerp(0, -18, t)],
      ps: lerp(1, 0.6, t), bLy: -8 * t, bRy: -8 * t, ty: i === 3 ? -3 : 0 }; } },
  explain:     { loop: true, f: (i) => ({ wire: clipShape({ tail: 70 + 6 * wave(i, 6) }), rot: 1, px: 3, bLy: -3, bRr: -3 }) },
  congratulate:{ loop: true, f: (i) => ({ ty: -4 * Math.abs(wave(i, 6)), wire: clipShape({ sq: -2 * Math.abs(wave(i, 6)), tail: 45 + 10 * wave(i, 6) }),
    bLy: -6, bRy: -6, openL: 0.55, openR: 0.55, props: ["confetti"], o: { t: i } }) },
  goodbye:     { loop: false, f: (i) => { const m = ease(i / 4), go = ease((i - 4) / 7);
    return { wire: mix(clipShape(), BIKE, m), face: [lerp(0, 4, m), lerp(0, 52, m)], tx: 140 * go * go, s: 1 - go,
      props: ["speed"], o: { speed: i > 4 ? 1 - go * .5 : 0 }, bLy: -3 * m, bRy: -3 * m, px: 4 * m }; } },
  // THE PORTHOLE'S RESTING STATE (client, 2026-12-10): in his window he
  // idles as a question mark, and a hover turns him back into himself as
  // he rises. q(t) is the think pose at t (0 = clip, 1 = "?").
  question:    { loop: true, f: (i) => ({ ...q(1), ty: -1.5 * (1 - Math.cos((i / FRAMES) * Math.PI * 2)), rot: -0.6 * wave(i), openL: blinkAt(i, 8), openR: blinkAt(i, 8) }) },
  emerge:      { loop: false, f: (i) => ({ ...q(1 - ease(i / 7)), bLy: i > 7 ? -3 * Math.sin(((i - 7) / 4) * Math.PI) : q(1 - ease(i / 7)).bLy }) },
  submerge:    { loop: false, f: (i) => q(ease(i / 7)) },
};

// ---- render ------------------------------------------------------------
const names = Object.keys(ANIMS);
const tiles = [];
for (const [row, name] of names.entries())
  for (let i = 0; i < FRAMES; i++) {
    const p = ANIMS[name].f(i);
    tiles.push({ input: Buffer.from(p.s === 0 ? `<svg xmlns="http://www.w3.org/2000/svg" width="${CW}" height="${CH}"/>` : frame(p)), left: i * CW, top: row * CH });
  }

mkdirSync("public/clippy", { recursive: true });
await sharp({ create: { width: CW * FRAMES, height: CH * names.length, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite(tiles).png({ compressionLevel: 9, palette: true }).toFile("public/clippy/sprites.png");

writeFileSync("public/clippy/sprites.json", JSON.stringify({
  image: "/clippy/sprites.png", frameWidth: CW, frameHeight: CH, frames: FRAMES, fps: FPS,
  animations: Object.fromEntries(names.map((n, row) => [n, { row, loop: ANIMS[n].loop }])),
}, null, 2));
console.log(`${names.length} animations x ${FRAMES} frames, cell ${CW}x${CH}`);
