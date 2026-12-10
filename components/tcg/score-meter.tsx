"use client";

import type { CSSProperties } from "react";
import type { Band } from "@/lib/assessment-result";

/**
 * THE METER — 309's designed dial, ported (client, 2026-12-11: "these should
 * be meters. the designed dials from the assessment build check-2").
 *
 * Taken from `309 TCG Site Pro max max/site/components/tcg/instrument.tsx`
 * (its `ScoreDial`) and the `.score-dial` block of that build's
 * `app/check-2.css`. The GEOMETRY is copied constant for constant — the same
 * 128×96 box, the same 240° sweep, the same three radii, the same tapered
 * needle, the same hub, ring and pin — because this is a drawn instrument and
 * redrawing it by eye would make it a different one.
 *
 * IT REPLACED TWO THINGS AT ONCE, and the build is simpler for it:
 *   · the overall score's dial, which was 309's OTHER instrument
 *     (`components/instrument-dial.tsx`, a generic tick-and-hand gauge from a
 *     component library). It worked, but it is not drawn in this system: its
 *     type, its proportions and its palette are its own, and it read as a
 *     widget sitting on a TCG page rather than part of one.
 *   · the six tiles' hairline meters, which were a bar and a ratio.
 * One instrument now, at two sizes — which is what D00 asks for and what the
 * client asked for in the same breath.
 *
 * WHAT WAS DELIBERATELY LEFT BEHIND: 309's `is-sweeping` state and its 32s
 * climb. That dial sweeps because PageSpeed reports nothing at all until it
 * finishes, so the instrument has to move while nothing is known. Here the
 * score exists the moment the report is drawn, so the needle has somewhere to
 * be and a sweep would be motion standing in for a wait that is already over.
 *
 * THE BAND IS A COLOUR AS WELL AS A WORD (client, 2026-12-11: "have red
 * orange green levels"). This REVERSES the call one message earlier, which
 * was that orange marks operable things in this build and so a score may not
 * be coloured — the band was a word alone. The client has now asked for the
 * levels twice over, in Owner's own terms, so the run and the word under it
 * both take the band.
 *
 * THE THREE COLOURS ARE 309's, NOT NEW ONES: --band-good / --band-fair /
 * --band-poor are #0E7A3A / #8C6500 / #C4271B, copied from that build's
 * check-2.css, where they are already darkened to hold on paper. Inventing a
 * red and a green here would be three new palette values decided by eye
 * (D00.2). FLAGGED in CLAUDE.md all the same: they are three colours this
 * system did not have, and "fair" reads amber rather than the build's own
 * --orange, which is deliberate — that orange means "press this".
 *
 * THE BAND IS THE REPORT'S, NOT THE DIAL'S. `bandOf` in assessment-result.ts
 * decides Good / Fair / Poor at 0.8 and 0.5, and the colour follows that same
 * verdict. 309 colours its run by THIRDS instead, which disagrees with its own
 * caption at the edges; that disagreement is not ported.
 */

/* --- the geometry, copied from 309's instrument.tsx ------------------- */
const D_CX = 64;
const D_CY = 62;
const D_SWEEP = 240;
const R_RUN = 52;   // the track and the run
const R_TICK = 46;  // outer edge of the scale
const R_FIG = 30;   // the figures

/** Fixed digits, so the server and the client draw the same path. */
const r2 = (n: number) => Math.round(n * 100) / 100;

/** A point on the dial: 0 sits at -120° from twelve, 100 at +120°, clockwise. */
const at = (v: number, r: number) => {
  const a = ((-D_SWEEP / 2 + (D_SWEEP * v) / 100) * Math.PI) / 180;
  return [r2(D_CX + r * Math.sin(a)), r2(D_CY - r * Math.cos(a))] as const;
};
const arc = (r: number, from = 0, to = 100) => {
  const [x0, y0] = at(from, r);
  const [x1, y1] = at(to, r);
  return `M ${x0} ${y0} A ${r} ${r} 0 ${(to - from) / 100 > 0.5 ? 1 : 0} 1 ${x1} ${y1}`;
};

const NOTCHES = Array.from({ length: 11 }, (_, i) => i * 10);

export function ScoreMeter({
  value,
  label,
  band,
  caption,
  big = false,
  delay = 0,
}: {
  /** 0–100. The needle's angle and the run's length are both this. */
  value: number;
  label: string;
  band?: Band;
  /** The raw mark under the figure — "23/25" — where there is one. */
  caption?: string;
  /** The overall score: the same dial, larger, with the figure set big. */
  big?: boolean;
  /** Staggers the settle across a row, so six do not arrive as one movement. */
  delay?: number;
}) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <figure
      className={big ? "meter meter--big" : "meter"}
      data-band={band ? band.toLowerCase() : undefined}
      style={{ "--v": v, "--delay": `${delay}ms` } as CSSProperties}
      aria-label={`${label}: ${caption ?? `${v} out of 100`}${band ? `, ${band}` : ""}`}
    >
      <svg viewBox="0 0 128 96" aria-hidden="true">
        <path className="meter-track" d={arc(R_RUN)} />
        <path className="meter-run" d={arc(R_RUN)} pathLength={100} />
        {NOTCHES.map((n) => {
          const major = n % 20 === 0;
          const [x0, y0] = at(n, R_TICK);
          const [x1, y1] = at(n, R_TICK - (major ? 9 : 5));
          return (
            <line
              key={n}
              className={major ? "meter-notch is-long" : "meter-notch"}
              x1={x0} y1={y0} x2={x1} y2={y1}
            />
          );
        })}
        {big && [0, 50, 100].map((n) => {
          const [x, y] = at(n, R_FIG);
          return <text key={n} className="meter-fig" x={x} y={y}>{n}</text>;
        })}
        {/* The tapered blade, without 309's spine, jewel or tail. */}
        <g className="meter-needle">
          <path d={`M ${D_CX - 2.6} ${D_CY} L ${D_CX - 1.6} ${D_CY - 28} L ${D_CX} ${D_CY - R_TICK + 3} L ${D_CX + 1.6} ${D_CY - 28} L ${D_CX + 2.6} ${D_CY} Z`} />
        </g>
        <circle className="meter-hub-ring" cx={D_CX} cy={D_CY} r={6.5} />
        <circle className="meter-hub" cx={D_CX} cy={D_CY} r={4.5} />
        <circle className="meter-pin" cx={D_CX} cy={D_CY} r={1.6} />
      </svg>
      <figcaption>
        <strong>{caption ?? v}</strong>
        <b>{label}</b>
        {band && <span>{band}</span>}
      </figcaption>
    </figure>
  );
}
