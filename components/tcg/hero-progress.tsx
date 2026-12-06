"use client";

import { useEffect } from "react";

/**
 * The fallback for `--hero-p`, and nothing else.
 *
 * The bar's shrink is a CSS scroll timeline (app/globals.css): the whole thing
 * runs off the compositor and this component never fires. But a browser without
 * `animation-timeline: scroll()` leaves --hero-p at its initial 0 — which is
 * the OPEN state — and the header would stand at its full hero height forever,
 * on every page, including the ones with no hero. That is the one case this
 * covers.
 *
 * It writes the same number the timeline would, from the same run, in a
 * passive scroll listener throttled to one write per frame.
 *
 * G13: the listener and any pending frame are released on teardown.
 */
export function HeroProgress() {
  useEffect(() => {
    /* The supported path is the whole point: do nothing at all there. */
    if (
      typeof CSS !== "undefined" &&
      CSS.supports?.("animation-timeline", "scroll()")
    ) {
      return;
    }

    const root = document.documentElement;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const write = () => {
      frame = 0;
      const run =
        parseFloat(
          getComputedStyle(root).getPropertyValue("--hero-run"),
        ) || 454;
      const raw = Math.min(1, Math.max(0, window.scrollY / run));
      /* Reduced motion gets the two states and no interpolation under the
         reader, exactly as the timeline's own keyframes give it. */
      root.style.setProperty("--hero-p", String(calm.matches ? (raw < 0.5 ? 0 : 1) : raw));
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(write);
    };

    write();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    calm.addEventListener("change", write);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      calm.removeEventListener("change", write);
      root.style.removeProperty("--hero-p");
    };
  }, []);

  return null;
}
