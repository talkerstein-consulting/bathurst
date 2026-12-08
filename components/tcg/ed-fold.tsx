"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Cta } from "./cta";
import "../../app/editorial.css";

/**
 * 16 · THE FOLD — a long run shown short.
 *
 * The first rows in full, the next one GLIMPSED through a fade into the
 * paper, and one outline control under it that opens the rest.
 *
 * ADDED TO THE SYSTEM DELIBERATELY (client, 2026-12-08: "have it on see more
 * faded"). The fifteen modules had no way to show part of a run: a grid is
 * all of itself or nothing. This is the sixteenth, written in the set's own
 * terms and recorded in lib/design/system.ts, rather than as a rule on the
 * one page that needed it.
 *
 * THE FADE IS A MASK, NEVER A SCRIM. A gradient panel laid over the foot of
 * the grid is a block of colour carrying the page, which this system does not
 * do; a mask takes the content's own opacity to nothing, so what is under it
 * is the paper itself, whatever the paper happens to be.
 *
 * WHERE THE CUT FALLS IS MEASURED, not guessed. A grid's row height depends
 * on its plate ratio, its column width and how far each dek runs, so the
 * closed height is read off the rows themselves — the top of the first row
 * that is not shown, plus a peek of it — and re-read whenever the box
 * resizes (G13: the observer comes off).
 *
 * UNMEASURED, IT IS OPEN. Before the effect runs, and in any browser where it
 * does not, the run is whole and there is no control: a reader never loses
 * content to a fold that failed to measure itself.
 */
export function EdFold({
  rows = 2,
  phoneRows,
  peek = 64,
  label = "See more",
  less = "See fewer",
  children,
}: {
  /** How many rows stand in full before the fade. */
  rows?: number;
  /** The same under 768, where a grid is one column or a list and two rows
   *  is two items. Omitted, `rows` is used at every width. */
  phoneRows?: number;
  /** How much of the next row is glimpsed, in px. --s6, the fade's own
   *  length, so the glimpsed row is exactly what the fade covers. */
  peek?: number;
  label?: string;
  less?: string;
  /** ONE child: the run being folded. Its own children are the rows. */
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  /** The closed height, or null when there is nothing to fold. */
  const [shut, setShut] = useState<number | null>(null);

  const measure = useCallback(() => {
    const run = box.current?.firstElementChild;
    if (!run) return;
    /* 767 is the set's own breakpoint (app/editorial.css), where a grid
       becomes one column, a list or a rail. Read here rather than kept in
       state: the measurement is already re-run on every resize. */
    const n =
      phoneRows != null && window.matchMedia("(max-width: 767px)").matches
        ? phoneRows
        : rows;
    const top = run.getBoundingClientRect().top;
    /* The distinct row offsets, in order. Two items on one row share a top,
       to within the rounding a sub-pixel grid leaves. */
    const tops: number[] = [];
    for (const kid of Array.from(run.children)) {
      const y = kid.getBoundingClientRect().top - top;
      if (!tops.length || y - tops[tops.length - 1] > 1) tops.push(y);
    }
    setShut(tops.length > n ? Math.round(tops[n]) + peek : null);
  }, [rows, phoneRows, peek]);

  useEffect(() => {
    const run = box.current?.firstElementChild;
    if (!run) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(run);
    /* A width change that does not change the run's own box — crossing 767
       with the grid already full-width — still changes how many rows stand. */
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const folded = shut !== null && !open;

  return (
    <div className={`ed-fold${open ? " is-open" : ""}`}>
      <div
        className="ed-fold-in"
        ref={box}
        style={folded ? { height: `${shut}px` } : undefined}
        data-folded={folded ? "" : undefined}
      >
        {children}
      </div>
      {shut !== null && (
        <p className="ed-fold-ask">
          <Cta
            label={open ? less : label}
            onActivate={() => setOpen((o) => !o)}
            aria-expanded={open}
          >
            {open ? less : label}
            {/* D03: a chevron, never an arrow. */}
            {open ? (
              <ChevronUp className="glyph" aria-hidden="true" />
            ) : (
              <ChevronDown className="glyph" aria-hidden="true" />
            )}
          </Cta>
        </p>
      )}
    </div>
  );
}
