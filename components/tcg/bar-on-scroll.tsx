"use client";

import { useEffect } from "react";

/**
 * THE BAR ON A PHONE shows only on the way UP (client, 2026-12-06): scrolling
 * down it slides away, any scroll back up brings it back, and it is always
 * there within the first screen's top. This only writes `data-bar="hidden"`
 * on <html>; app/sections.css ("the bar on a phone") does the rest, and only
 * under 900px, so on a desktop the attribute changes nothing.
 *
 * rAF-throttled, passive, and removed on teardown (G13).
 */
const NUDGE = 6; // px of travel before a direction counts, so a jitter does not flicker it
const TOP = 80; // always shown this close to the top of the page

export function BarOnScroll() {
  useEffect(() => {
    const root = document.documentElement;
    let last = window.scrollY;
    let raf = 0;
    let queued = false;

    const read = () => {
      queued = false;
      const y = window.scrollY;
      const d = y - last;
      if (y < TOP) root.removeAttribute("data-bar");
      else if (d > NUDGE) root.setAttribute("data-bar", "hidden");
      else if (d < -NUDGE) root.removeAttribute("data-bar");
      else return; // too small to count: keep `last` so slow drifts add up
      last = y;
    };
    const tick = () => {
      if (queued) return;
      queued = true;
      raf = requestAnimationFrame(read);
    };

    window.addEventListener("scroll", tick, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", tick);
      root.removeAttribute("data-bar");
    };
  }, []);

  return null;
}
