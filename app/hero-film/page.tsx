"use client";

/**
 * The hero film, plate plus interface layer, on its own page for review.
 * The video is the clock: the overlay is painted from `currentTime`, so the
 * two cannot drift. `window.__film` lets a renderer step it frame by frame.
 */

import { useEffect, useRef, useState } from "react";
import HeroOverlay, { RUNTIME } from "@/components/tcg/hero-overlay";

export default function HeroFilmPage() {
  // ?bare=1 strips the page to the frame itself, for a frame-by-frame render.
  // Read off location rather than useSearchParams: this page is client-only
  // and that hook would force a Suspense boundary on it for no gain.
  const [bare, setBare] = useState(false);
  useEffect(() => {
    setBare(new URLSearchParams(window.location.search).get("bare") === "1");
  }, []);
  const video = useRef<HTMLVideoElement>(null);
  const [t, setT] = useState(0);
  const [showUi, setShowUi] = useState(true);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const v = video.current;
      if (v) setT(v.currentTime);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    (window as unknown as { __film: unknown }).__film = {
      runtime: RUNTIME,
      seek: (s: number) => {
        const v = video.current;
        if (v) {
          v.pause();
          v.currentTime = s;
        }
        setT(s);
      },
      // Resolves once the plate is actually showing that frame.
      seekTo: (s: number) =>
        new Promise<void>((done) => {
          const v = video.current;
          setT(s);
          if (!v) return done();
          v.pause();
          const ready = () => {
            v.removeEventListener("seeked", ready);
            requestAnimationFrame(() => requestAnimationFrame(() => done()));
          };
          v.addEventListener("seeked", ready);
          v.currentTime = s;
        }),
      play: () => video.current?.play(),
    };
  }, []);

  if (bare) {
    return (
      <div id="film" className="relative h-screen w-screen overflow-hidden bg-black">
        <video ref={video} src="/video/hero-clean.mp4" className="size-full object-cover" muted playsInline />
        <HeroOverlay t={t} />
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-[1180px] px-6 py-14">
      <p className="text-xs uppercase tracking-[0.14em] text-neutral-500">320 Bathurst · hero</p>
      <h1 className="mt-2 text-3xl font-semibold text-neutral-900">
        Finding the best kosher bagels in Toronto
      </h1>
      <p className="mt-3 max-w-[64ch] text-neutral-500">
        Eleven seconds, 3:4, silent, looping. The footage is a clean plate — the interface is a
        separate layer, pinned to the lower-left safe box the shots were composed to leave empty.
      </p>

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <div>
          <div
            id="film"
            className="relative aspect-[3/4] overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100"
          >
            <video
              ref={video}
              src="/video/hero-clean.mp4"
              className="size-full object-cover"
              autoPlay
              muted
              loop
              playsInline
            />
            {showUi && <HeroOverlay t={t} />}
          </div>
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => setShowUi((s) => !s)}
              className="rounded-full border border-neutral-900 px-3.5 py-1.5 text-sm"
            >
              {showUi ? "Hide interface" : "Show interface"}
            </button>
          </div>
        </div>

        <ol className="space-y-3 text-sm text-neutral-600">
          {[
            ["00:00", "Kitchen. She reads, looks up, reaches for her coat. The search types itself."],
            ["02:04", "The full result: shopfront photo, 4.9 stars, open until 4, 3030 Bathurst St."],
            ["03:14", "Storefront. Hand to the handle, door swings open."],
            ["03:23", "Maps: arriving, Bubby's Bagels, 2 min, on the left."],
            ["06:12", "Counter. He holds the bag open. Order notification, then the payment under it."],
            ["08:12", "The one question: a 5-star review, with a reply ready to send."],
            ["10:05", "Everything clears. He folds the bag, hands it over, laughs. Clean loop."],
          ].map(([tc, line]) => (
            <li key={tc} className="flex gap-4 border-b border-neutral-200 pb-3">
              <span className="w-14 shrink-0 font-mono text-xs text-neutral-400">{tc}</span>
              <span>{line}</span>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
