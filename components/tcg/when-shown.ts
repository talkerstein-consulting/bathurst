"use client";

import { useEffect, type RefObject } from "react";

/**
 * Run something ONCE, the first time this element is really being looked at.
 *
 * The stage keeps all three faces mounted at every beat and shows one of them
 * (components/tcg/stage.tsx, `.stage-face.on`), so "is it in the viewport" is
 * the wrong question: all three are, from the moment the page loads, and every
 * scripted sequence on them had run and finished long before the reader got to
 * the beat that shows it. By the time the phone appeared it had already been
 * typed into, answered and scrolled.
 *
 * So the cue is BOTH: the face is the one on show, and the stage is on screen.
 * A face that is never `.stage-face` at all — the settled phone layout, where
 * the three are simply stacked — falls back to the second test alone, which
 * there is the right one.
 */
export function useWhenShown(ref: RefObject<HTMLElement | null>, run: () => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const face = el.closest(".stage-face");
    /* The stage writes its progress as custom properties on .stage-stick
       (components/tcg/stage.tsx). --swap is the film leaving and the device
       arriving: below it the phone is scaled to a seventh of itself and fully
       transparent, so a sequence that started on `intersecting` alone played
       out behind the video and was over before anyone saw the handset. */
    const stick = el.closest(".stage-stick") as HTMLElement | null;
    const SHOWN = 0.6;

    let seen = false;
    let visible = false;

    const grown = () =>
      !stick ||
      parseFloat(getComputedStyle(stick).getPropertyValue("--swap") || "1") >= SHOWN;

    const check = () => {
      if (seen || !visible) return;
      if (face && !face.classList.contains("on")) return;
      if (!grown()) return;
      seen = true;
      io.disconnect();
      mo?.disconnect();
      sm?.disconnect();
      run();
    };

    const io = new IntersectionObserver(
      (es) => {
        visible = es.some((e) => e.isIntersecting);
        check();
      },
      { threshold: 0.35 },
    );
    io.observe(el);

    /* The class is written by the stage's own scroll reader, not by anything
       this element can hear, so it has to be watched. */
    const mo = face ? new MutationObserver(check) : null;
    mo?.observe(face as Element, { attributes: true, attributeFilter: ["class"] });

    /* ...and the properties above are written straight onto the element's
       style attribute, so they are watched the same way. */
    const sm = stick ? new MutationObserver(check) : null;
    sm?.observe(stick as Element, { attributes: true, attributeFilter: ["style"] });

    return () => {
      io.disconnect();
      mo?.disconnect();
      sm?.disconnect();
    };
  }, [ref, run]);
}
