"use client";

import { useEffect, useState } from "react";
import { AssessCta } from "./assess-cta";

/**
 * THE PINNED ASK — phones only (app/globals.css, "the pinned ask").
 *
 * On a phone every band is one screen, and a "Get Started" in each of them
 * cost a button's height of every one. So the phone carries ONE, pinned to
 * the foot of the screen for the whole page, and the in-band ones
 * (`.cta-inline`) are hidden there (client, 2026-12-06). D04: a pinned
 * conversion CTA when no other is on screen — so it steps aside while the
 * postcard's own ask or the footer is in view, and two asks are never shown
 * at once.
 *
 * One IntersectionObserver, disconnected on teardown (G13).
 */
export function PinnedCta() {
  const [away, setAway] = useState(false);

  useEffect(() => {
    const targets = [
      document.querySelector(".sec--ask"),
      /* The assessment band carries the same ask in its own card. */
      document.querySelector(".as-card"),
      document.querySelector("footer"),
    ].filter((el): el is Element => !!el);
    if (!targets.length) return;
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) seen.add(e.target);
        else seen.delete(e.target);
      }
      setAway(seen.size > 0);
    });
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  return (
    <div className={`pin-cta${away ? " is-away" : ""}`} aria-hidden={away || undefined}>
      <AssessCta up tabIndex={away ? -1 : undefined} />
    </div>
  );
}
