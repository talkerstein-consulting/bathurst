/* ============================================================================
   THE STYLESHEET, FROM THE DATA.

   lib/design/system.ts holds the system as values. This turns those values
   into the `:root` block a project actually ships, so a new build does not
   begin by copying someone else's globals.css and hoping the two stay in
   step: it begins by calling tokensCss() and getting exactly what system.ts
   says, every time.

   It is also what makes the visualizer portable. A page that injects this has
   no dependency on any stylesheet at all, which is the whole reason it can be
   dropped into a project that has not got one yet.

   WHAT IT DOES NOT EMIT: the @font-face block (that is fontsCss(), because it
   needs to know where the files are served from) or the component rules. Tokens are portable; a card's
   anatomy is not, because it belongs to markup. The modules ship as CSS in
   app/editorial.css and app/sections.css.
   ========================================================================== */

import {
  DITHER,
  FACES,
  GRID,
  PALETTE,
  RADII,
  SEPARATORS,
  SPACE,
  STROKES,
  TINTS,
  TYPE,
  MOTION,
} from "./system";

export type FaceStack = { head: string; body: string; script?: string };

/* ---------------------------------------------------------------- faces --
   THE FACES ARE PART OF THE SYSTEM, not a thing a project picks. system.ts
   names them (FACES) and this builds the stack: the real face first, then the
   substitutes to show while it loads or if it cannot.

   An earlier version of this file defaulted to Georgia and Futura "because
   the files are licensed". That confused two different things. The licence is
   on the FILES; the family NAME in a stack is just a string, and a TCG page
   set in Georgia is not the TCG design system — it is a page that failed to
   load it. The real stack is the default. The override exists for a project
   that genuinely has no licence, and it should be a decision somebody makes
   on purpose. */

/** What each face falls back to while it loads, or if it never does. */
const SUBSTITUTES: Record<string, string> = {
  "--head": 'Georgia, "Times New Roman", serif',
  "--body": 'Futura, "Century Gothic", "Trebuchet MS", sans-serif',
  "--script": '"Brush Script MT", cursive',
};

const stack = (tok: string) => {
  const face = FACES.find((f) => f.tok === tok);
  if (!face) throw new Error(`no face for ${tok}`);
  return `"${face.name}", ${SUBSTITUTES[tok]}`;
};

/** The system's own faces. This is the default; do not pass anything else
    unless the project cannot licence them. */
export const TCG_FACES: FaceStack = {
  head: stack("--head"),
  body: stack("--body"),
  script: stack("--script"),
};

/**
 * @deprecated The substitutes alone, with no TCG face in front of them. Kept
 * only so an import of the old name does not break; it renders the system in
 * the wrong face and should not be used.
 */
export const FALLBACK_FACES: FaceStack = {
  head: SUBSTITUTES["--head"],
  body: SUBSTITUTES["--body"],
  script: SUBSTITUTES["--script"],
};

/**
 * The @font-face block for the faces TCG self-hosts.
 *
 * Jost is NOT here: it is a Google face, loaded by next/font in app/layout.tsx
 * (weights 300/400/500/600, roman and italic) or by a stylesheet link in a
 * project that has no Next. Everything else is a file in public/fonts.
 */
export function fontsCss(base = "/fonts"): string {
  const cheltenham: [number, "normal" | "italic", string][] = [
    [300, "normal", "CheltenhamStdLightCond"],
    [300, "italic", "CheltenhamStdLightCondIt"],
    [400, "normal", "CheltenhamStdBookCond"],
    [400, "italic", "CheltenhamStdBookCondIt"],
    [700, "normal", "CheltenhamStdBoldCond"],
  ];
  const face = (family: string, weight: number, style: string, file: string) =>
    `@font-face {
  font-family: "${family}";
  font-style: ${style};
  font-weight: ${weight};
  font-display: swap;
  src: url("${base}/${file}.woff2") format("woff2");
}`;
  return [
    ...cheltenham.map(([w, st, f]) => face("Cheltenham Cond", w, st, f)),
    face("Slowly Signature", 400, "normal", "SlowlySignature"),
  ].join("\n");
}

const hexToRgb = (hex: string) => {
  const h = hex.replace("#", "");
  const n = parseInt(
    h.length === 3
      ? [...h].map((c) => c + c).join("")
      : h.slice(0, 6),
    16,
  );
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/**
 * The `:root` block, built from system.ts.
 *
 * `fluid` emits the type scale as clamp() between its phone and desktop
 * values, which is what the build ships. Pass false for a fixed scale and set
 * the phone sizes yourself in a media query — a fluid scale is a convenience,
 * not a rule, and the two ends are the only sizes that were ever specified.
 */
export function tokensCss(
  faces: FaceStack = TCG_FACES,
  { fluid = true, selector = ":root" } = {},
): string {
  const ink = PALETTE.find((p) => p.tok === "--steel")!.hex;
  const [r, g, b] = hexToRgb(ink);

  const line = (tok: string, v: string | number) => `  ${tok}: ${v};`;
  const out: string[] = [`${selector} {`];

  out.push("  /* ink */");
  for (const c of PALETTE) out.push(line(c.tok, c.hex));
  for (const t of TINTS) out.push(line(t.tok, `rgb(${r} ${g} ${b} / ${t.a})`));
  out.push(line("--wave-paper", DITHER.palette[0]));
  out.push(line("--wave-ink", DITHER.palette[2]));
  out.push(line("--bg", "var(--sea)"));
  out.push(line("--fg", "var(--steel)"));
  out.push(line("--ink", "var(--steel)"));

  out.push("", "  /* type */");
  out.push(line("--head", faces.head));
  out.push(line("--body", faces.body));
  if (faces.script) out.push(line("--script", faces.script));
  for (const t of TYPE) {
    /* The slope is the two specified ends over the two specified widths —
       375 and 1280 — so the clamp passes through both rather than through a
       vw figure somebody guessed. */
    const slope = ((t.desk - t.phone) / (1280 - 375)) * 100;
    const base = t.phone - (slope * 375) / 100;
    out.push(
      line(
        t.tok,
        fluid && t.desk !== t.phone
          ? `clamp(${t.phone}px, ${base.toFixed(2)}px + ${slope.toFixed(3)}vw, ${t.desk}px)`
          : `${t.desk}px`,
      ),
    );
  }
  out.push(line("--track-head", "-1px"));

  out.push("", "  /* line */");
  for (const s of STROKES) out.push(line(s.tok, `${s.px}px`));
  for (const s of SEPARATORS)
    if (!STROKES.some((x) => x.tok === s.tok)) out.push(line(s.tok, `${s.px}px`));

  out.push("", "  /* radius */");
  for (const x of RADII) out.push(line(x.tok, `${x.px}px`));

  out.push("", "  /* space */");
  for (const s of SPACE) out.push(line(s.tok, `${s.px}px`));
  out.push(line("--shell-max", `${GRID.max}px`));

  out.push("", "  /* grid — the phone values; the queries below open them */");
  out.push(line("--grid-cols", GRID.cols.phone));
  out.push(line("--grid-gap", `${GRID.gapPx.phone}px`));
  out.push(line("--grid-margin", `${GRID.marginPx.phone}px`));

  out.push("", "  /* motion */");
  for (const m of MOTION) out.push(line(m.tok, m.v));

  out.push("}");

  /* The grid opens at the three breakpoints and nowhere else. */
  const bands = [
    ["tablet", 768],
    ["desktop", 1024],
    ["wide", 1280],
  ] as const;
  /* Widened on purpose: inferred from the phone column these are the literal
     types 4 / 16 / 24, and then every comparison with a tablet or desktop
     value below is a comparison of two disjoint literal types — which
     TypeScript reads as a mistake rather than as the test it is. */
  let prev: { cols: number; gap: number; margin: number } = {
    cols: GRID.cols.phone,
    gap: GRID.gapPx.phone,
    margin: GRID.marginPx.phone,
  };
  for (const [name, at] of bands) {
    const next = {
      cols: GRID.cols[name],
      gap: GRID.gapPx[name],
      margin: GRID.marginPx[name],
    };
    const changed: string[] = [];
    if (next.cols !== prev.cols) changed.push(line("--grid-cols", next.cols));
    if (next.gap !== prev.gap) changed.push(line("--grid-gap", `${next.gap}px`));
    if (next.margin !== prev.margin)
      changed.push(line("--grid-margin", `${next.margin}px`));
    if (changed.length)
      out.push("", `@media (min-width: ${at}px) {`, `  ${selector} {`, ...changed.map((c) => "  " + c), "  }", "}");
    prev = next;
  }

  return out.join("\n");
}

/**
 * The grid itself. Everything else a project writes itself.
 *
 * `box-sizing` IS PART OF IT, and is not a reset smuggled in. The rail is
 * `max-width` plus the band's margin as padding, which only lands on the
 * window's edge if the padding is inside the width. This build gets that from
 * a `*` rule in globals.css; a page that has only this file does not, and
 * without the line .shell comes out exactly 2 * --grid-margin too wide and
 * scrolls sideways — which breaks the fourth non-negotiable with the system's
 * own stylesheet. Found by serving tokens.css in a page with nothing else in
 * it, which is the only way that class of bug ever shows.
 */
export function gridCss(): string {
  return `.shell,
.shell * {
  box-sizing: border-box;
}
.shell {
  width: 100%;
  max-width: var(--shell-max);
  margin: 0 auto;
  padding-inline: var(--grid-margin);
}
.grid {
  display: grid;
  grid-template-columns: repeat(var(--grid-cols), minmax(0, 1fr));
  gap: var(--grid-gap);
}`;
}
