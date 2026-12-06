"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A RECORDING of the client's own site being used.
 *
 * Not a drawing of the page, not a slideshow of stills, and not a live frame
 * either: scripts/record-site.mjs drives a real browser over
 * www.bubbysbagels.com at phone width and FILMS it — the bagel actually built,
 * pick by pick, by a real pointer on the shop's own controls. Every pixel that
 * moves is the shop's; the one thing that is ours is the cursor drawn in,
 * because a recorded browser has none.
 *
 * A live cross-origin frame was the other way to be honest about it, and it
 * could never be CLICKED — no script of ours may reach into another origin's
 * document, so the configurator sat there unused, which is the one thing this
 * face cannot afford.
 *
 * IT AUTOPLAYS AND IT LOOPS. It used to play ONCE, gated on the device being
 * really on screen (./when-shown.ts), and hold its last frame — the reasoning
 * being that a loop in the corner of a pinned stage is a flicker. That was
 * true of a clip with a hard cut in it, and it is not true of this one: the
 * recorder now lands the last frame back on the first, so the turnover has
 * nothing in it to catch the eye. What the gate cost was worse — a reader who
 * arrived at the face a moment late, or scrubbed back up to it, got a frozen
 * last frame and no build at all.
 *
 * `muted` is not decoration: an unmuted video may not autoplay anywhere, and
 * there is no sound in this one to lose. REDUCED MOTION gets the poster and no
 * source at all, the same bargain ./hero-film.tsx makes — the check runs after
 * mount so the first paint is always the still and there is no hydration
 * mismatch.
 */
export function SiteClip({ src, poster }: { src: string; poster: string }) {
  const [moving, setMoving] = useState(false);
  const vid = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setMoving(!q.matches);
    read();
    q.addEventListener("change", read);
    /* G13: the listener comes off with the component. */
    return () => q.removeEventListener("change", read);
  }, []);

  /* Autoplay is a REQUEST, not a guarantee: a background tab, a battery-saver
     or a per-site setting can refuse it, and the promise rejects silently. The
     nudge costs nothing and covers the case where the element was mounted
     before it was ever on screen. */
  useEffect(() => {
    if (!moving) return;
    const v = vid.current;
    if (!v) return;
    const go = () => void v.play().catch(() => {});
    go();
    document.addEventListener("visibilitychange", go);
    return () => document.removeEventListener("visibilitychange", go);
  }, [moving]);

  return (
    <div className="site-shot">
      {moving ? (
        <video
          ref={vid}
          className="site-clip"
          src={src}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          tabIndex={-1}
          aria-hidden="true"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="site-clip" src={poster} alt="" decoding="async" />
      )}
    </div>
  );
}
