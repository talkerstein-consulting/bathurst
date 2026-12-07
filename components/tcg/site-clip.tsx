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
export function SiteClip({
  src,
  poster,
  live = true,
}: {
  src: string;
  poster: string;
  /** Whether the face this clip is on is the one showing. */
  live?: boolean;
}) {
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
  /* IT PLAYS WHEN ITS FACE IS UP, and not before (client, 2026-12-07:
     "autoplay videos on the secondary claims").

     All three stage faces are mounted at once and cross-faded, so an
     unconditional `autoPlay` started this clip the moment the page loaded —
     behind two opaque faces, a screen and a half before anyone could see it.
     By the time the third claim arrived the recording was some arbitrary way
     into its third or fourth loop, so the one face on the stage that is a
     SEQUENCE — a pointer travelling to a control and the page answering —
     was always joined halfway through. It autoplayed; it just never played
     the beginning to anybody.

     Now it rewinds and starts when its claim takes over, and pauses when the
     claim leaves. The reader sees the sequence from its first frame, and a
     phone decodes one clip while a claim is up instead of one continuously
     from load. */
  useEffect(() => {
    const v = vid.current;
    if (!v) return;
    if (!moving || !live) {
      v.pause();
      return;
    }
    v.currentTime = 0;
    const go = () => void v.play().catch(() => {});
    go();
    document.addEventListener("visibilitychange", go);
    return () => document.removeEventListener("visibilitychange", go);
  }, [moving, live]);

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
