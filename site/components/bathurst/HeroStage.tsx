"use client";

import { useEffect, useRef } from "react";

/**
 * The hero's scroll stage, and the one thing about it that CSS cannot work out for itself:
 * how tall the copy is.
 *
 * On desktop the split is side by side, so the map's closed box is pure geometry — columns
 * and gutters, all of it in `calc` (app/hero.css). Stacked, the map's closed box starts
 * BELOW the copy, and the copy's height is whatever the headline wraps to at that width.
 * A fixed fraction of the viewport would be a guess that is wrong on two phones out of
 * three: 56svh leaves the copy 311px on a 812px screen and 229px on a 667px one, and the
 * copy needs about 300.
 *
 * So it is measured once, here, and published as --copy-h for the stylesheet to position
 * against. A ResizeObserver rather than a one-off read, because the number changes with the
 * width, with the font once it loads, and with the text if the copy is ever edited.
 *
 * There is no loop to worry about: the copy's height depends on its width, and nothing the
 * stage does with --copy-h changes that width.
 */
export function HeroStage({ children }: { children: React.ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stage.current;
    const copy = el?.querySelector<HTMLElement>(".hero-copy");
    if (!el || !copy) return;

    const ro = new ResizeObserver(() => {
      // offsetHeight, not getBoundingClientRect: the copy is translated while the map
      // opens, and a transformed box is the wrong number to position the map against.
      el.style.setProperty("--copy-h", `${copy.offsetHeight}px`);
    });
    ro.observe(copy);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="hero-stage" ref={stage}>
      {children}
    </div>
  );
}
