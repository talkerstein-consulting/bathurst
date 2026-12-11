"use client";

import { useEffect } from "react";

/**
 * THE PAPER ARRIVES (client, 2026-12-11: "REA the intro flow of
 * niccolomiranda.com, make the current bathurst like a newspaper").
 *
 * Read off that site on 2026-12-11, cold-loaded and sampled every 500ms: the
 * sheet rises from below onto a near-black desk, HOLDS there to be read whole,
 * tilts as if picked up, and flies to 1:1. No storage of any kind — it plays
 * on every load.
 *
 * WHAT IS BUILT HERE IS THE OTHER NEWSPAPER MOVE (client, 2026-12-11: "it
 * should be spinning like newspaper spin"): the old montage cut, the paper
 * hurtling at the camera end over end and slamming flat into frame. The
 * reference's HOLD is gone with it — a beat where the sheet stands still to be
 * read belongs to a site whose front page is one broadsheet, and a spin that
 * pauses halfway is a turntable.
 *
 * THE PREMISE COULD NOT BE COPIED EITHER WAY. Their front page is a
 * broadsheet: one screen, so scaling the document down shows the whole of it.
 * This home page is ~14,000px tall, and at 2% it would be a 14,000px ribbon
 * spinning. So for the length of the intro only, the sheet is held to ONE
 * SCREEN (`height: 100svh; overflow: hidden`), which is what makes it a sheet
 * of paper rather than a scroll. Both come off when the intro ends.
 *
 * WHY THIS COMPONENT EXISTS AT ALL, when the motion is pure CSS: the attribute
 * has to come OFF. A transform on an ancestor makes it the containing block for
 * every `position: fixed` descendant — the bar, the pinned ask, the book panel
 * — which this project has already been bitten by once (`.stage-hero`, see
 * CLAUDE.md). While the paper flies, the bar travelling with it is right; once
 * it has landed the transform must be gone, not merely finished at `none`.
 * It also locks the scroll for those three seconds, because a reader who
 * scrolls mid-flight is scrolling a sheet that is still 30% of its size.
 *
 * REDUCED MOTION NEVER SEES IT: the attribute is never set, so there is no
 * animation, no scroll lock and no held height — the page is simply there.
 */
const RUN = 2400;

export function PaperIntro() {
  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) return;

    const root = document.documentElement;
    root.setAttribute("data-intro", "");
    /* Start at the top whatever the browser restored, or the paper flies in
       with the reader already three screens down it. */
    window.scrollTo(0, 0);

    const done = window.setTimeout(() => root.removeAttribute("data-intro"), RUN);
    return () => {
      window.clearTimeout(done);
      root.removeAttribute("data-intro");
    };
  }, []);

  return null;
}
