"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ConcaveCarousel,
  type ConcaveCarouselHandle,
} from "@/components/react-bits/concave-carousel";

/**
 * 06 — the portfolio, run as a carousel.
 *
 * WHY A CAROUSEL. The five projects used to sit as a lead card over a four-up
 * row: two formats, two reading orders, and on a phone a tray you had to know
 * was scrollable. One strip says the same thing in one gesture — the frames
 * run past, you pull them along, and the caption under them tells you which
 * project is in front.
 *
 * THE COMPONENT IS THE REGISTRY'S, UNMODIFIED. ReactBits' concave carousel
 * (@reactbits-starter/concave-carousel-tw), installed as shadcn ships it and
 * not patched. It replaced FlexCarousel's ribbon, whose lens bent the frames
 * either side of centre hard enough to smear the very screens these crops
 * exist to show. The wall is concave: the frames stand on an arc turned toward
 * you, so the one in front is flat-on and legible and its neighbours are only
 * turned, never warped.
 *
 * NO GROUND UNDER IT. The carousel draws on a transparent canvas and the box
 * around it carries no fill, so the frames stand on the page's own paper. The
 * steel plate that used to sit behind them was there to hold a strip of film
 * that no longer exists.
 *
 * PINNED, AND ON A TOUCH AREA WORTH THE NAME. The module sticks to the top of
 * the viewport (under the condensed bar) for the length of its own track, so
 * the reel stays put while you work it instead of sliding away under your
 * thumb. The wall itself is the drag surface, and the carousel measures its
 * own height rather than being held to a figure here — the gesture is a
 * horizontal pull and the frames need the room.
 *
 * THE SCROLL PINS ON THE TOUCH AREA, ON A POINTER. `wheel` is on above 760px,
 * so a wheel or a trackpad swipe over the carousel turns the wall and the page
 * underneath holds still — the component calls preventDefault on it. On a
 * phone the override is off outright: the page scrolls through the module as
 * it does everywhere else, and the wall is turned by dragging it.
 *
 * NOT EVERYONE DRAGS. The two chevrons are real buttons at 48px, one at each
 * side of the wall, surfacing on hover. This component exposes an imperative
 * handle, so they call next()/previous() on it rather than faking key presses
 * at its container.
 *
 * THE ART. Each frame is the project's own mockup render, cropped IN on the
 * screen (public/work/<id>-reel.webp, cut from the 1600px render beside it).
 * The renders are wide: a desk, a wall, a window, and the site itself small in
 * the middle of them. Framed full the carousel showed mostly room. The crop is
 * the same move the project cards make in CSS (.card-shot, globals.css) — this
 * is a WebGL strip of textures and CSS cannot reach inside it, so the crop is
 * baked into the file. Aria Noir's animated loop does not come along; the still
 * is its poster frame.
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

export function WorkReel({
  projects,
  heading,
  headingId,
}: {
  projects: ReelProject[];
  heading: string;
  headingId: string;
}) {
  const rig = useRef<ConcaveCarouselHandle | null>(null);
  const [at, setAt] = useState(0);

  const items = projects.map((p) => ({
    src: `/work/${p.id}-reel.webp`,
    alt: `${p.name} — the project's site, shown in a mockup render.`,
    title: p.name,
  }));

  const nudge = useCallback((dir: -1 | 1) => {
    if (dir < 0) rig.current?.previous();
    else rig.current?.next();
  }, []);

  /* Phone or not, watched rather than guessed: two of the carousel's props
     differ there — the frame's aspect and whether it takes the wheel. */
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(max-width: 760px)");
    const read = () => setPhone(q.matches);
    read();
    q.addEventListener("change", read);
    return () => q.removeEventListener("change", read);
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
      {/* The section's own heading, inside the panel. See the note on
          .reel-pin in globals.css: heading, wall and project info are one
          screen tall together, so the wall takes whatever the other two
          leave and all three are read without scrolling. */}
      <div className="sec-head">
        <h2 id={headingId}>{heading}</h2>
      </div>

      <div className="reel">
        <ConcaveCarousel
          ref={rig}
          items={items}
          /* The renders are 3:2. On a phone the frame stands up instead —
             3:4 — so one project fills a narrow screen rather than sitting as
             a letterbox band across it; the component crops the render to it. */
          aspect={phone ? 0.75 : 1.49}
          /* Larger than the component's own 0.46. The wall runs the full width
             of the screen now, and at the default size the frames read as a
             row of thumbnails in all that room. */
          size={phone ? 0.78 : 0.62}
          /* Its own captions and chevrons are off: the caption under the wall
             carries the project's name, its line and what it moved, which the
             component has nowhere to put, and the house chevrons are 48px. */
          captions={false}
          controls={false}
          /* The wheel is the pin on a pointer — see the note above. Off on a
             phone: there is no wheel there, and taking the scroll on a touch
             screen is how a module traps a thumb. */
          wheel={!phone}
          /* D11: nothing drifts on its own for someone who asked for stillness.
             The wall is still a control either way. */
          autoplay={calm ? "off" : "drift"}
          backgroundColor="transparent"
          ariaLabel="Selected work. Drag, scroll or use the arrow keys to turn the wall."
          onIndexChange={(i) => setAt(i)}
          className="reel-wall"
          /* Inline, because the component's root ships Tailwind's
             `h-full min-h-[420px]` and a class of ours is only level with it in
             the cascade. 420 fixed left a band of empty paper above the frames
             on a phone. */
          style={{ height: "var(--reel-h)", minHeight: 0 }}
        />

        {/* ON THE SIDES OF THE WALL, and only once you are on it. The counter
            that used to sit between them is gone — the wall says where it is
            by what is in front of it, and a readout of 03 / 05 was a number to
            read instead. They stay visible wherever there is no hover to wait
            for (a touch screen), because a control that only appears on an
            event that never fires is not a control. */}
        <button
          type="button"
          className="reel-btn reel-btn--prev"
          onClick={() => nudge(-1)}
          aria-label="Previous project"
        >
          ‹
        </button>
        <button
          type="button"
          className="reel-btn reel-btn--next"
          onClick={() => nudge(1)}
          aria-label="Next project"
        >
          ›
        </button>
      </div>

      {/* The caption: which project is in front, and what it moved. */}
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

      </div>
    </div>
  );
}
