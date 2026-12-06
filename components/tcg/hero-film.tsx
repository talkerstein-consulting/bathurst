"use client";

import { useEffect, useRef, useState } from "react";
import HeroOverlay from "./hero-overlay";

/**
 * The hero's picture, now moving.
 *
 * After jimdo.com, whose hero sets a short, quiet, looping clip of somebody at
 * work in the half of the screen this build puts its photograph in. The shape
 * is theirs; the footage is this project's own — their clip is their property
 * and shows their software, so it is neither ours to host nor true of us.
 *
 * THE STILL IS THE FLOOR, not a placeholder. `poster` is the same storefront
 * photograph the hero carried before, at the same crop, so the band is
 * complete before a byte of video has arrived and identical if none ever does:
 * on a metered connection, with media blocked, or where the file 404s. The
 * clip is the enhancement.
 *
 * REDUCED MOTION gets the still and nothing else. A looping clip is motion
 * nobody asked for and cannot stop — there are no controls on it by design —
 * so where the reader has said they want less of it, the video element is
 * never given a source at all rather than being started and then paused. The
 * check runs after mount, so the server and the first paint always render the
 * still: no hydration mismatch, and no flash of video for a reader who was
 * about to be given the still anyway.
 *
 * WITH `overlay`, the clip is the CLEAN PLATE and the interface cards are
 * drawn over it in the page (./hero-overlay.tsx), painted from the clip's own
 * currentTime so the two cannot drift. That is what lets the picture be
 * framed on its own: the stage moves the plate down to keep the faces in
 * shot (app/stage.css, `object-position`) while the cards stay pinned to the
 * foot of the frame. Baked into the footage, the cards moved with it.
 * Reduced motion gets the still plate with the cards at their full-result
 * moment.
 */
/** Where the cards are shown for the still: the full search result. */
const STILL_AT = 2.5;

export function HeroFilm({
  src,
  poster,
  alt,
  overlay = false,
}: {
  src: string;
  poster: string;
  alt: string;
  overlay?: boolean;
}) {
  const [moving, setMoving] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  const [t, setT] = useState(STILL_AT);

  /* The overlay's clock is the video's. One rAF loop while there is an
     overlay and a clip to read; G13: cancelled on teardown. */
  useEffect(() => {
    if (!overlay || !moving) return;
    let raf = 0;
    const tick = () => {
      const v = ref.current;
      if (v) setT(v.currentTime);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [overlay, moving]);

  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setMoving(!q.matches);
    read();
    q.addEventListener("change", read);
    /* G13: the listener comes off with the component. */
    return () => q.removeEventListener("change", read);
  }, []);

  if (!moving) {
    /* Plain <img>, not next/image: it is the poster frame of a video, already
       the right file at the right size, and routing it through the optimiser
       would hand the two states two different files. */
    return (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hero-film" src={poster} alt={alt} />
        {overlay && <HeroOverlay t={STILL_AT} />}
      </>
    );
  }

  return (
    <>
    <video
      ref={ref}
      className="hero-film"
      src={src}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      /* There is no sound and nothing to decide, so it is not a control and
         not in the accessible tree; the alt text rides on the poster path
         above, which is the state a screen-reader user with reduced motion
         actually gets. */
      aria-hidden="true"
      tabIndex={-1}
    />
    {overlay && <HeroOverlay t={t} />}
    </>
  );
}
