"use client";

import { RailChevrons } from "./rail-chevrons";
import { createElement, useCallback, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * A sideways row of cards and its chevrons — the clients row's pattern
 * (./clients.tsx), so the page drives its two sideways rows the same way.
 *
 * The cards keep their full size; the row runs out to the screen edges and
 * the chevrons move it one card at a time. D03: chevrons, not arrows. D04: an
 * end chevron is aria-disabled, not removed or natively disabled, so the press
 * is still felt there. G13: the scroll listener and observer are released.
 *
 * It began as the services row alone, hence the name. The geometry lives in
 * app/globals.css on `.rail-wrap > .card-row`, so every row this component
 * wraps is driven by the one block; what changes per row is the row's own
 * class (framed cards or the plain Monocle hairline), its tag, and the
 * chevrons' labels, which name what is being stepped through.
 */
export function FeatureRail({
  heading,
  children,
  headClass = "sec-head cl-head fr-head",
  rowClass = "card-row--framed",
  rowTag: Row = "div",
  prev = "Previous services",
  next = "More services",
}: {
  /** The section's h2, set on the chevrons' row like the clients heading. */
  heading: ReactNode;
  children: ReactNode;
  /** The heading row. Default is the clients/services head: centred, with a
   *  hairline either side and no section rule over it. A page whose other
   *  sections wear the 3px section rule passes `sec-head sec-head--rail`
   *  instead, so one page does not end up with two section-head treatments. */
  headClass?: string;
  /** The row's modifier. Default is the framed services row. */
  rowClass?: string;
  /** `ul` or `ol` where the cards are a list or a sequence, so the order is
   *  carried by the markup and not only by the numbers printed on them. */
  rowTag?: "div" | "ul" | "ol";
  /** D04/a11y: the chevrons are named for what they step through. */
  prev?: string;
  next?: string;
}) {
  const row = useRef<HTMLElement | null>(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  const readEnds = useCallback(() => {
    const el = row.current;
    if (!el) return;
    setEnds({
      start: el.scrollLeft <= 2,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2,
    });
  }, []);

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    readEnds();
    el.addEventListener("scroll", readEnds, { passive: true });
    const ro = new ResizeObserver(readEnds);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", readEnds);
      ro.disconnect();
    };
  }, [readEnds]);

  const nudge = (dir: -1 | 1) => {
    const el = row.current;
    if (!el) return;
    /* The distance between the first two cards' left edges: one card plus the
       gap, measured, so it holds whatever the gap computes to ("normal" on
       the phone tray would otherwise make the step NaN). */
    const [a, b] = Array.from(el.children) as HTMLElement[];
    const by =
      a && b
        ? b.getBoundingClientRect().left - a.getBoundingClientRect().left
        : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * by, behavior: "smooth" });
  };

  return (
    <>
      <div className={headClass}>
      {heading}
      {/* Both ends at once means the row fits: there is nothing to step, and a
          pair of permanently greyed chevrons is a control that never works.
          It goes, rather than sitting there dead. D04 still holds at a real
          end, where ONE of the two is aria-disabled and the press is felt. */}
      {!(ends.start && ends.end) && (
        <RailChevrons place="head" ends={ends} onStep={nudge} prev={prev} next={next} />
      )}
      </div>
      <div className="rail-wrap">
        {createElement(Row, { className: `card-row ${rowClass}`, ref: row }, children)}
      </div>
    </>
  );
}
