/**
 * The sprouting outline's geometry, ported from the 319 campaign build.
 *
 * A rounded-rect path, plus one seed per ~70px of perimeter (3–7 of them),
 * evenly spaced from a random start and jittered ±30% of the spacing, so no
 * two outlines sprout alike. Everything after this is CSS: ./cta.tsx hands
 * each seed to a path as custom properties and the dash animation does the rest.
 */
import { TOK } from "./use-box";

export type Seed = {
  seed: number;
  from: number;
  len: number;
  rest: number;
  delay: number;
};

/** A rounded rectangle, drawn from the top centre so the dashes run evenly. */
export function rrect(W: number, H: number, R: number, inset: number) {
  const r = Math.max(0, Math.min(R, H / 2, W / 2) - inset);
  const k = inset;
  const cx = W / 2;
  return `M${cx} ${k}H${W - k - r}A${r} ${r} 0 0 1 ${W - k} ${k + r}V${H - k - r}A${r} ${r} 0 0 1 ${W - k - r} ${H - k}H${k + r}A${r} ${r} 0 0 1 ${k} ${H - k - r}V${k + r}A${r} ${r} 0 0 1 ${k + r} ${k}Z`;
}

/**
 * THE LOZENGE — a long box whose two ends come to a point at mid-height,
 * after the quiz-show's answer panels (client, 2026-12-09: "make the shape of
 * the choices just like the reference, but retain the outline"). Every edge
 * of an inset copy stays PARALLEL to the outer one, so the double stroke reads
 * as one line doubled, as the rounded rect does. Joins are rounded in CSS
 * (`stroke-linejoin: round`), which is this shape's radius.
 *
 * `tip` is how far the point reaches in from the end, measured on the OUTER
 * edge; the slant is fixed by it, and every inset is cut on that slant.
 */
export const LOZENGE_TIP = 0.42; // of the box's height
export function lozenge(W: number, H: number, inset: number) {
  const tip = H * LOZENGE_TIP;
  const phi = Math.atan2(H / 2, tip); // the slant, to the horizontal
  const k = inset;
  const tx = k / Math.sin(phi); // the point, moved in by the inset
  const cx = tx + (H / 2 - k) / Math.tan(phi); // where the slant meets the top
  const m = W / 2;
  return `M${m} ${k}H${W - cx}L${W - tx} ${H / 2}L${W - cx} ${H - k}H${cx}L${tx} ${H / 2}L${cx} ${k}Z`;
}

export function makeSeeds(
  w: number,
  h: number,
  r: number,
  underline?: boolean,
  shape?: "lozenge",
) {
  if (!w || !h) return { inner: "", outer: "", fill: "", seeds: [] as Seed[] };
  const { so, si, gap } = TOK;
  /* The underline is one straight run along the bottom edge in place of the
     rounded rect. The seed maths is path-agnostic — it works on a normalised
     pathLength — so the line grows from the same several points and closes the
     same way the outline does. There is no resting line: an underline at rest
     would read as a link, and nothing here is underlined until it is hovered. */
  const loz = shape === "lozenge" && !underline;
  const inner = underline
    ? ""
    : loz
      ? lozenge(w, h, so + gap + si / 2)
      : rrect(w, h, r, so + gap + si / 2);
  const outer = underline
    ? `M${so / 2} ${h - so / 2}H${w - so / 2}`
    : loz
      ? lozenge(w, h, so / 2)
      : rrect(w, h, r, so / 2);
  /* A lozenge carries its own ground: the box is transparent and the shape is
     filled in the SVG, so a fill can never show square corners past the
     points. A rounded rect keeps using the box's background. */
  const fill = loz ? lozenge(w, h, so / 2) : "";
  const R = Math.max(0, Math.min(r, h / 2, w / 2) - so / 2);
  const slant = Math.hypot(h * LOZENGE_TIP, h / 2);
  const per = underline
    ? w - so
    : loz
      ? 2 * (w - 2 * h * LOZENGE_TIP) + 4 * slant
      : 2 * (w - so - 2 * R) + 2 * (h - so - 2 * R) + 2 * Math.PI * R;
  const n = Math.max(3, Math.min(7, Math.round(per / 70)));
  const step = 1 / n;
  const start = Math.random();
  const pts = Array.from(
    { length: n },
    (_, k) => start + k * step + (Math.random() - 0.5) * 0.6 * step,
  );
  const seeds: Seed[] = pts.map((sd, k) => {
    const prev = k ? pts[k - 1] : pts[n - 1] - 1;
    const next = k < n - 1 ? pts[k + 1] : pts[0] + 1;
    const from = (prev + sd) / 2;
    const to = (sd + next) / 2;
    const len = Math.min(1, to - from + 0.002);
    const seed = ((sd % 1) + 1) % 1;
    return {
      seed,
      from: seed - (sd - from),
      len,
      rest: 1 - len,
      delay: Math.round(Math.random() * 90),
    };
  });
  return { inner, outer, fill, seeds };
}
