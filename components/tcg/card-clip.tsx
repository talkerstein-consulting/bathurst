"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The testimonial card's art: the poster still, or the clip playing on the
 * card itself.
 *
 * NOT AUTOPLAYING, as of 2026-12-07 (client): the cards are back to the still,
 * and the clip plays in the modal the card opens, with controls and sound,
 * because that is the one a reader asked for. `play` is the switch, and it is
 * the ONE thing that has to change to put them back — everything below is
 * what playing on the card costs, kept intact so turning it on again is a
 * word rather than a rebuild.
 *
 * The card carried a still poster and nothing else until earlier the same day,
 * because — in components/tcg/clients.tsx's own words — "seven autoplaying
 * clips in a row would be seven video decoders on a phone, and none of them
 * asked for."
 *
 * That original objection is right, and it is the whole reason this component
 * exists rather than an `autoPlay` attribute on seven <video> tags. The seven
 * files are 23MB together. Mounted eagerly, a phone on cellular would fetch
 * all 23MB and hand the compositor seven decoders for a row that shows barely
 * one card at a time. So:
 *
 *   ARMED   the <video> has no `src` at all until the card first comes near
 *           the viewport. Until then it is a poster and costs one image.
 *           Once armed it stays armed — scrubbing the row back and forth must
 *           not re-download the clip.
 *   LIVE    it plays only while the card is actually on screen, and pauses
 *           when it leaves. One or two decoders on a phone, never seven.
 *
 * Same bargain the rest of the build makes (./site-clip.tsx, ./hero-film.tsx):
 * `muted` is what makes autoplay legal — no browser starts a video with sound
 * unprompted — and REDUCED MOTION gets the poster and no source at all. The
 * media check runs after mount, so the first paint is always the still and
 * there is no hydration mismatch.
 *
 * The card is still a button that opens the modal. This clip is decoration on
 * top of it: muted, silent, and out of the accessible tree.
 */
export function CardClip({
  src,
  poster,
  className = "cl-poster",
  play = false,
}: {
  src: string;
  poster: string;
  className?: string;
  /** Play the clip on the card. Off: the card is the poster still, and the
   *  clip is the modal's (client, 2026-12-07). */
  play?: boolean;
}) {
  const [moving, setMoving] = useState(false);
  const [armed, setArmed] = useState(false);
  const [live, setLive] = useState(false);
  const vid = useRef<HTMLVideoElement>(null);
  const box = useRef<HTMLDivElement>(null);

  /* ONE GATE, not two: `play` off is the same thing to this component as
     reduced motion — the still, no source, no observer, no decoder. */
  useEffect(() => {
    if (!play) return;
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setMoving(!q.matches);
    read();
    q.addEventListener("change", read);
    return () => q.removeEventListener("change", read);
  }, [play]);

  /* TWO THRESHOLDS, ONE OBSERVER. The outer margin arms the clip a little
     before it is reached, so the first frame is ready rather than black; the
     half-visible test is what actually starts it. A row this narrow shows
     about one card, so that keeps the decoders down to the card being read
     and its neighbour. */
  useEffect(() => {
    const el = box.current;
    if (!el || !moving) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setArmed(true);
          setLive(e.intersectionRatio >= 0.5);
        }
      },
      { threshold: [0, 0.5], rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [moving]);

  /* Autoplay is a REQUEST, not a guarantee — a background tab, a battery
     saver or a per-site setting can refuse it and the promise rejects
     silently. Nudging on visibilitychange covers the tab that was hidden when
     the card came up. */
  useEffect(() => {
    const v = vid.current;
    if (!v || !armed) return;
    if (!live) {
      v.pause();
      return;
    }
    const go = () => void v.play().catch(() => {});
    go();
    document.addEventListener("visibilitychange", go);
    return () => document.removeEventListener("visibilitychange", go);
  }, [armed, live]);

  return (
    <div ref={box} className="cl-clip">
      {moving ? (
        <video
          ref={vid}
          className={className}
          /* No `src` until armed: an unarmed card costs its poster and
             nothing else, which is what keeps 23MB off a phone that never
             scrolls the row. */
          src={armed ? src : undefined}
          poster={poster}
          muted
          loop
          playsInline
          preload={armed ? "auto" : "none"}
          tabIndex={-1}
          aria-hidden="true"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img className={className} src={poster} alt="" decoding="async" />
      )}
    </div>
  );
}
