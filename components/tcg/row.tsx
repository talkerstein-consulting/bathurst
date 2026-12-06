"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Cta } from "./cta";

/**
 * A sideways row of cards, ported from 319 (its components/bathurst/RowArrows
 * and RowDots, and the `.rv-swipe` / `.rv-slot` pair in its
 * app/bathurst-map.css). One convention for every row in the build, which is
 * the point of porting it rather than writing a second one: a reader learns
 * the row once.
 *
 * HOW IT BEHAVES, at both ends of the range:
 *   · Phone — the row is swiped. Cards are 78vw, so the next one always peeks
 *     in at the right edge; that peek is the only affordance that works on a
 *     touch screen, and it is why the cards are not full width. The row bleeds
 *     into the gutter, so the first card starts on the text's left margin and
 *     the last can be pulled past the right edge of the sheet.
 *   · Desktop — the ‹ › pair pages it, each arrow disabled at its end of the
 *     row. The pair is OVERLAID ON THE CARDS, one at each side, and fades in
 *     on hover or keyboard focus; it is hidden on phones, where it would be a
 *     control for something the thumb already does.
 *
 * The dots under the row are the position read back: one per card, the current
 * one drawn as a bar, each a button that brings its card to the front. They
 * read the row's own scrollLeft, so they stay right however the row was
 * moved — arrows, swipe or trackpad.
 */

/* ------------------------------------------------------------- the row --- */
export function Row({
  label,
  heading,
  children,
  count,
}: {
  label: string;
  heading: ReactNode;
  children: ReactNode;
  count: number;
}) {
  const row = useRef<HTMLDivElement>(null);

  return (
    <>
      <div className="row-head">{heading}</div>
      {/* THE ARROWS SIT OVER THE CARDS, not on the heading's line (client,
          2026-12-06). On that line they were a third thing beside the title
          and had to be cleared with a negative margin, which left the h2
          centred on the band while the lede and the ask under it stayed
          left: three elements of one block on two alignments. Out of the
          flow, the whole block takes one alignment and the row keeps its
          desktop control.

          .row-stage is only here to be the arrows' positioned ancestor, so
          it wraps the row ALONE — not the head or the dots, which would
          make "centred on the row" mean something else. */}
      <div className="row-stage">
        <div className="row" ref={row} aria-label={label}>
          {children}
        </div>
        <RowArrows row={row} what={label} />
      </div>
      <RowDots row={row} count={count} what={label} />
    </>
  );
}

/* ---------------------------------------------------------- the arrows --- */
function RowArrows({
  row,
  what,
}: {
  row: RefObject<HTMLDivElement | null>;
  what: string;
}) {
  const [ends, setEnds] = useState({ start: true, end: false });

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const sync = () =>
      setEnds({
        start: el.scrollLeft <= 4,
        end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
      });
    sync();
    el.addEventListener("scroll", sync, { passive: true });
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    /* G13: both come off together. */
    return () => {
      el.removeEventListener("scroll", sync);
      ro.disconnect();
    };
  }, [row]);

  /* Four fifths of a screenful, not a whole one: a page that moves exactly the
     visible width leaves nothing in common between before and after, and the
     row reads as a cut rather than a move. */
  const page = (d: number) =>
    row.current?.scrollBy({
      left: d * row.current.clientWidth * 0.8,
      behavior: "smooth",
    });

  return (
    <div className="row-arrows">
      <Cta
        variant="icon"
        label={`Previous ${what}`}
        disabled={ends.start}
        /* D04: aria-disabled, not the native attribute, so the press is still
           detected and can be answered. The Cta handles that. */
        reason="You are at the start of the row."
        onActivate={() => page(-1)}
      >
        <ChevronLeft className="glyph" aria-hidden="true" />
      </Cta>
      <Cta
        variant="icon"
        label={`Next ${what}`}
        disabled={ends.end}
        reason="You are at the end of the row."
        onActivate={() => page(1)}
      >
        <ChevronRight className="glyph" aria-hidden="true" />
      </Cta>
    </div>
  );
}

/* ------------------------------------------------------------ the dots --- */
function RowDots({
  row,
  count,
  what,
}: {
  row: RefObject<HTMLDivElement | null>;
  count: number;
  what: string;
}) {
  const [at, setAt] = useState(0);

  useEffect(() => {
    const el = row.current;
    if (!el || count < 2) return;
    const sync = () => {
      const span = el.scrollWidth - el.clientWidth;
      const p = span > 0 ? el.scrollLeft / span : 0;
      setAt(Math.round(p * (count - 1)));
    };
    sync();
    el.addEventListener("scroll", sync, { passive: true });
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", sync);
      ro.disconnect();
    };
  }, [row, count]);

  if (count < 2) return null;

  const go = (i: number) => {
    const el = row.current;
    if (!el) return;
    const span = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: (span * i) / (count - 1), behavior: "smooth" });
  };

  return (
    <div className="row-dots" role="tablist" aria-label={`${what} position`}>
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          aria-selected={i === at}
          aria-label={`${what} ${i + 1} of ${count}`}
          className={`row-dot${i === at ? " on" : ""}`}
          onClick={() => go(i)}
        />
      ))}
    </div>
  );
}
