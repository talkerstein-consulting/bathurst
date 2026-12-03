"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import FlexCarousel from "@/components/FlexCarousel";

/**
 * 06 — the portfolio, run as a strip of film.
 *
 * WHY A REEL. The five projects used to sit as a lead card over a four-up row:
 * two formats, two reading orders, and on a phone a tray you had to know was
 * scrollable. One strip says the same thing in one gesture — the frames run
 * past, you pull them along, and the caption under the gate tells you which
 * project is in the gate.
 *
 * PINNED, AND ON A TOUCH AREA WORTH THE NAME. The module sticks to the top of
 * the viewport (under the condensed bar) for the length of its own track, so
 * the reel stays put while you work it instead of sliding away under your
 * thumb. The gate itself is the drag surface and it is deliberately tall —
 * `--reel-h` in globals.css, never less than 300px — because the gesture here
 * is a horizontal pull and a thin band is a gesture you miss. The strip keeps
 * `touch-action: pan-y` (the carousel's own rule), so a vertical swipe still
 * scrolls the page and never gets eaten by the reel.
 *
 * The wheel is NOT captured (`captureWheel={false}`). The carousel will happily
 * take over vertical wheel, which on a pinned section means a mouse user cannot
 * get past it. Horizontal wheel and trackpad swipes still move the reel.
 *
 * NOT EVERYONE DRAGS. The two chevrons are real buttons at 48px, and they work
 * the reel by handing its container the same arrow keys the carousel already
 * listens for — the registry component exposes no imperative handle, and
 * re-implementing its easing to get one would be a second source of truth for
 * where the strip is. The frame counter beside them is the position readout.
 *
 * THE ART. Each frame is the project's own mockup render from public/work, the
 * same shot the cards used. Aria Noir's animated loop does not come along: this
 * is a WebGL strip of textures, and the still is its poster frame.
 *
 * WHAT IS REAL IN THESE IMAGES: every device screen is the project's own site,
 * captured and composited in; the set, the light and the props around it are
 * generated. That disclosure stays printed under the reel, as it was under the
 * row.
 */
export type ReelProject = {
  id: string;
  name: string;
  line: string;
  results?: Array<[string, string]>;
};

export function WorkReel({ projects }: { projects: ReelProject[] }) {
  const host = useRef<HTMLDivElement | null>(null);
  const [at, setAt] = useState(0);

  const items = projects.map((p) => ({
    src: `/work/${p.id}.webp`,
    alt: `${p.name} — the project's site, shown in a mockup render.`,
    title: p.name,
  }));

  /* The carousel's keyboard handler is bound to its own container, so a
     synthetic key event on that element drives it exactly as a pressed arrow
     does — including its easing, its snap and its caption. */
  const nudge = useCallback((key: "ArrowLeft" | "ArrowRight") => {
    const el = host.current?.querySelector<HTMLElement>(".flex-carousel");
    if (!el) return;
    el.dispatchEvent(
      new KeyboardEvent("keydown", { key, bubbles: false, cancelable: true }),
    );
  }, []);

  /* Reduced motion: the strip's drift and its entrance are motion nobody asked
     for. The reel still works — it is a control — but it arrives in place. */
  const [calm, setCalm] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setCalm(q.matches);
    read();
    q.addEventListener("change", read);
    return () => q.removeEventListener("change", read);
  }, []);

  const now = projects[at] ?? projects[0];

  return (
    <div className="reel-pin">
      {/* The strip: two sprocket rails with the gate between them. The rails
            are drawn in CSS (globals.css, .reel-rail) rather than shipped as an
            image, so they stay crisp and cost nothing.

            data-fc-travel asks the carousel to publish its continuous scroll
            position here as --fc-travel (see the local change in
            components/FlexCarousel.jsx). The perforations are offset by it, so
            the sprockets run WITH the frames instead of standing still while
            the film slides past them — which is the difference between a film
            roll and a strip with a decorated edge. */}
      <div className="reel" ref={host} data-fc-travel="">
        <div className="reel-rail reel-rail--top" aria-hidden="true">
          <span className="reel-edge">TCG · SELECTED WORK · 2027</span>
        </div>

        <div className="reel-gate">
          <FlexCarousel
            items={items}
            preset="ribbon"
            /* FLAT. The preset's lens bends the strip and throws the frames
               past the stock — film is not a ribbon, it is a flat length of
               celluloid, so the bend, the reach, the dispersion and the squeeze
               are all taken to zero. What is left is a straight run of frames.
             */
            bend={0}
            reach={0}
            dispersion={0}
            squeeze={0}
            intro={calm ? "fade" : "rise"}
            /* The frame sits INSIDE the stock: under two thirds of the gate,
               so there is unexposed film above and below every frame and a
               clear margin between one and the next. */
            cardHeight={0.64}
            gap={22}
            radius={0}
            fit="landscape"
            captions={false}
            captureWheel={false}
            focusOnClick={false}
            onChange={(i) => setAt(i)}
            className="reel-film"
          />
        </div>

        <div className="reel-rail reel-rail--bot" aria-hidden="true">
          <span className="reel-edge">
            {projects.map((p, i) => (
              <span key={p.id} data-on={i === at ? "" : undefined}>
                {String(i + 1).padStart(2, "0")}
              </span>
            ))}
          </span>
        </div>
      </div>

      {/* The gate's caption: which project is in frame, and what it moved. */}
      <div className="reel-cap">
        <div className="reel-cap-copy">
          <h3 className="card-title" aria-live="polite">
            {now.name}
          </h3>
          <p className="card-dek">{now.line}</p>
          {now.results && (
            <ul className="reel-res">
              {now.results.map(([label, value]) => (
                <li key={label}>
                  <b>{value}</b>
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="reel-ctrl">
          <button
            type="button"
            className="reel-btn"
            onClick={() => nudge("ArrowLeft")}
            aria-label="Previous project"
          >
            ‹
          </button>
          <span className="reel-count">
            {String(at + 1).padStart(2, "0")}
            <i>/</i>
            {String(projects.length).padStart(2, "0")}
          </span>
          <button
            type="button"
            className="reel-btn"
            onClick={() => nudge("ArrowRight")}
            aria-label="Next project"
          >
            ›
          </button>
        </div>
      </div>
    </div>
  );
}
