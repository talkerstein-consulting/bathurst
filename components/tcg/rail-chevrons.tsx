"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Cta } from "./cta";

/**
 * The ‹ › pair for a sideways row. Two placements, one control:
 *
 *   "head"    beside the section heading (tablet and desktop)
 *   "overlay" over the row itself, centred on the cards' height and raised
 *             above them, one at each edge, the way a video site's shelf does
 *             it (phones)
 *
 * Each row renders both and CSS shows the one for the width. D03: chevrons.
 *
 * THE BUTTONS ARE THE BUILD'S OWN icon CTA — the same `Cta variant="icon"`
 * the card row pages with (components/tcg/row.tsx). They were 319's `.cl-chev`,
 * round steel-hairline circles, which put a second chevron button on the page
 * that matched nothing else in this build (D00: one source per style). The Cta
 * also carries D04's disabled behaviour: aria-disabled, and a press at an end
 * answered with the reason.
 */
export function RailChevrons({
  place,
  ends,
  onStep,
  prev,
  next,
}: {
  place: "head" | "overlay";
  ends: { start: boolean; end: boolean };
  onStep: (dir: -1 | 1) => void;
  prev: string;
  next: string;
}) {
  return (
    <div className={place === "head" ? "cl-nav rail-nav--head" : "rail-nav--over"}>
      <Cta
        variant="icon"
        label={prev}
        disabled={ends.start}
        reason="You are at the start of the row."
        onActivate={() => onStep(-1)}
      >
        <ChevronLeft className="glyph" aria-hidden="true" />
      </Cta>
      <Cta
        variant="icon"
        label={next}
        disabled={ends.end}
        reason="You are at the end of the row."
        onActivate={() => onStep(1)}
      >
        <ChevronRight className="glyph" aria-hidden="true" />
      </Cta>
    </div>
  );
}
