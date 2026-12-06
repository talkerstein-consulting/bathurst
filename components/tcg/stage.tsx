"use client";

import { useEffect, useRef, useState } from "react";
import { BookCta } from "./book-cta";
import { Credentials } from "./credentials";
import { HeroFilm } from "./hero-film";
import { Sig } from "./sig";
import { DitherGround } from "./dither-ground";
import { AnswerPhone } from "./answer-phone";
import { SitePhone } from "./site-phone";
import { ToolsPhone } from "./tools-phone";
import { StatCards } from "./stat-cards";

/**
 * THE STAGE — the hero and the two claims after it, played as one move.
 *
 * One screen, held still while a band four times its height scrolls past, and
 * across that distance:
 *
 *   · the h1 and its copy rise and leave;
 *   · the film in the right half shrinks TO ITS OWN CENTRE;
 *   · a phone grows from that same centre, so the one becomes the other
 *     rather than being swapped for it;
 *   · the h2 morphs, in place, in the middle of the left half;
 *   · the phone changes what it is showing in step with the h2 — an
 *     assistant's answer under the first claim, the business's own site
 *     under the second.
 *
 * WHY THIS ONE IS DRIVEN IN JAVASCRIPT when the rest of the build uses a CSS
 * scroll timeline: the beats are a COUNT — which of three claims is up — and
 * a count is a thing a listener keeps and a stylesheet cannot. There is ONE
 * number here, read once per frame, and everything is a function of it.
 *
 * THE HEADINGS ARE PLAIN TEXT. They were React Bits' TextMorph, a WebGL
 * component that draws into a canvas it sizes to its own glyphs — so the
 * heading could not share a measure, a text-align or an edge with the body
 * and button beside it, and no amount of centring the canvas fixed that: it
 * is a picture of text in a box of its own. Three h2s, stacked and
 * cross-faded exactly as the bodies under them are, align because they are
 * the same kind of thing as everything else in the column.
 *
 * The listener is rAF-throttled and comes off on teardown (G13).
 *
 * REDUCED MOTION gets the stage settled: no sticky track, no shrink, no
 * morph — the hero and both claims as three ordinary blocks. Nothing is lost
 * but the move.
 */

/* The three claims: the outline's headings, with the long sentences they
   arrived with set underneath. (They were kept short because TextMorph cut
   silently past 64 glyphs. Nothing caps them now — they are text.) */
const CLAIMS = [
  {
    /* The signature phrase for this beat (./sig.tsx), on one line. */
    sig: "Be Where They Look",
    head: "Get found wherever customers search.",
    body: "Show up on Google, Maps, and AI search when customers look for what you offer.",
  },
  {
    sig: "Make Yourself Known",
    head: "Give your business a home online.",
    body: "A professional website where customers can explore your products, services, and business anytime.",
  },
  {
    /* The third beat. It carries what used to be section 04, "Turn online
       visitors into customers" — showcase, engage, convert — which was three
       cards saying what this one claim says while the phone shows it. */
    sig: "Make Things Happen",
    head: "Make your website work harder.",
    body: "Add custom tools, smart features, and online functions that save time, serve customers, and drive sales.",
  },
];

/** Where each thing happens, as a fraction of the track. One table, so the
 *  choreography can be read without picking through arithmetic. */
const CUE = {
  /* The claim starts arriving before the h1 has finished leaving. Leave a gap
     between them and the left half sits empty for most of a screen, which
     reads as a page that has lost its text rather than as a transition. */
  heroOut: [0.04, 0.17] as const,
  swap: [0.12, 0.32] as const,
  claimIn: [0.18, 0.29] as const,
  /* Where each claim takes over. Three beats now, so the run is divided in
     three rather than in two: the first holds from the swap to .47, the
     second to .74, the third to the end. A claim needs about a screen of
     stillness to be read, which is what sets these and what sets the track's
     own height in app/stage.css. */
  beats: [0.47, 0.74] as const,
  /* The last stretch of the first beat: a pointer travels to the answer's
     link to the shop and presses it, and the press finishes as the second
     beat begins — so the site face arrives as the page that link opened, not
     as a cut. Ends on beats[0] exactly; change one and change the other. */
  click: [0.38, 0.47] as const,
};

const span = (p: number, [a, b]: readonly [number, number]) =>
  Math.min(1, Math.max(0, (p - a) / (b - a)));

export function Stage() {
  const track = useRef<HTMLDivElement>(null);
  const stick = useRef<HTMLDivElement>(null);
  const beat = useRef(0);

  const [still, setStill] = useState(false);
  const [at, setAt] = useState(0);

  /* ONE reason to play the stage settled instead of pinned: reduced motion.
     A phone plays the same pinned move, laid out as one column of two rows —
     the copy over the device, the device fixed at the foot of the screen
     (app/stage.css, "PHONES"). It used to be stacked blocks; the client asked
     for the interaction on a phone too (2026-12-06). */
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setStill(q.matches);
    read();
    q.addEventListener("change", read);
    return () => q.removeEventListener("change", read);
  }, []);

  useEffect(() => {
    if (still) return;
    const el = track.current;
    const box = stick.current;
    if (!el || !box) return;

    let raf = 0;

    const read = () => {
      const r = el.getBoundingClientRect();
      /* 0 when the track's top reaches the top of the screen, 1 when its
         bottom does — exactly the stretch the stage is stuck for. */
      const run = r.height - window.innerHeight;
      const p = run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0;

      box.style.setProperty("--stage-p", `${p}`);
      box.style.setProperty("--hero-out", `${span(p, CUE.heroOut)}`);
      box.style.setProperty("--swap", `${span(p, CUE.swap)}`);
      const claim = span(p, CUE.claimIn);
      box.style.setProperty("--claim", `${claim}`);
      /* WHO MAY BE CLICKED. The hero and the claim are stacked in ONE cell, so
         whichever is faded out still lies over the other and would swallow its
         button. Opacity cannot say that; this flag can — it flips at the
         half-way point of the claim's arrival, by which time the hero has
         been gone (CUE.heroOut ends at .17) since before the claim was
         readable. app/stage.css turns the pointer events round on it.

         Without it the one ask under all three claims took no clicks at all:
         .stage-claim carried `pointer-events: none` unconditionally so that
         the invisible claim could not block the hero. */
      const up = claim >= 0.5 ? "up" : "out";
      if (box.dataset.claim !== up) box.dataset.claim = up;
      box.style.setProperty("--click-p", `${span(p, CUE.click)}`);

      /* Which claim is showing: the number of thresholds already passed. */
      const b = CUE.beats.reduce((n, t) => (p >= t ? n + 1 : n), 0);

      /* HOW FAR THROUGH ITS OWN BEAT the face on show is, 0 to 1. A face that
         has something to be scrolled — the site strip — slides on this, so
         the reader's scroll IS the site's scroll, in both directions, and the
         two cannot drift the way a looping clip did. */
      const lo = b === 0 ? CUE.claimIn[1] : CUE.beats[b - 1];
      const hi = b < CUE.beats.length ? CUE.beats[b] : 1;
      box.style.setProperty("--face-p", `${span(p, [lo, hi])}`);
      if (b !== beat.current) {
        beat.current = b;
        setAt(b);
      }
    };

    /* CANCEL AND RE-REQUEST, never a `queued` flag. The flag was set before
       the frame and cleared inside it, so a frame that never came — a
       backgrounded tab, a hidden window, a browser throttling rAF — left it
       stuck true, and from then on EVERY scroll was swallowed. The stage
       froze on the first claim for the rest of the page's life: the reader
       scrolled the whole pinned stretch and sections 03 and 04 never
       arrived. Cancelling coalesces just as well and cannot latch. */
    const tick = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(read);
    };

    /* And read again when the page comes back to the front: if the scroll
       happened while frames were stopped, the pending one was cancelled with
       the tab, and nothing would move until the reader scrolled a second
       time. */
    const wake = () => {
      if (document.visibilityState === "visible") tick();
    };

    read();
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("pageshow", wake);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("pageshow", wake);
    };
  }, [still]);

  const film = (
    <HeroFilm
      /* The clean plate, with the cards drawn over it in the page, so the
         picture can be framed (app/stage.css) without moving the cards. */
      src="/video/hero-plate.mp4"
      poster="/photos/hero-plate.webp"
      overlay
      alt="A phone searching for bagels on Bathurst Street and ordering from Bubby&rsquo;s."
    />
  );

  const hero = (
    <>
      <h1 id="stage-h">Expand Beyond Your Storefront.</h1>
      <p className="stage-lede">
        Get your business online with a storefront that helps customers find you, explore your offer, and become customers.
      </p>
      <BookCta className="cta-inline" />
      <Credentials />
      {/* NO SIGNATURE HERE (client, 2026-12-06). Every other band carries
          one under its middle axis; the hero's column runs h1 → lede → ask
          → credentials and already clears the fold by a few pixels, so
          there is no axis under which to sign it. */}
    </>
  );

  /* Every claim ends on the ask. One button under all three, not one per
     claim: it says the same thing whichever claim is up, and three stacked
     copies of it would be three tab stops for one action. */
  const ask = (
    <BookCta className="stage-ask cta-inline" />
  );

  /* ---------------------------------------------------- reduced motion --- */
  if (still) {
    return (
      <section className="stage stage--still" aria-labelledby="stage-h">
        <div className="stage-grid">
          <div className="stage-copy">{hero}</div>
          <div className="stage-art">
            <div className="stage-film">{film}</div>
          </div>
        </div>
        {CLAIMS.map((c, i) => (
          <div className="stage-grid" key={c.head}>
            <div className="stage-copy">
              <h2>{c.head}</h2>
              <p className="stage-lede">{c.body}</p>
              {ask}
              <StatCards claim={i} />
            </div>
            <div className="stage-art">
              <div className="stage-dev">
                {i === 0 ? <AnswerPhone /> : i === 1 ? <SitePhone /> : <ToolsPhone />}
              </div>
            </div>
          </div>
        ))}
      </section>
    );
  }

  /* --------------------------------------------------------- the stage --- */
  return (
    <section className="stage" id="visibility" aria-labelledby="stage-h">
      <div className="stage-track" ref={track}>
        <div className="stage-stick" ref={stick}>
          <div className="stage-grid">
            {/* ------------------------------------------------ the copy -- */}
            <div className="stage-copy">
              {/* the hero, which leaves */}
              <div className="stage-hero">{hero}</div>

              {/* the claim, which arrives in its place — centred in the half,
                  which is what "from the middle of the 50vw" asks for */}
              <div className="stage-claim">
                {/* The heading, stacked and cross-faded — the same move the
                    bodies under it make, in the same column, on the same
                    measure. Only the one that is up is in the tree. */}
                {CLAIMS.map((c, i) => (
                  <h2
                    className={`stage-head${i === at ? " on" : ""}`}
                    key={c.head}
                    aria-hidden={i === at ? undefined : true}
                  >
                    <span className="stage-head-t">{c.head}</span>
                  </h2>
                ))}

                {CLAIMS.map((c, i) => (
                  <p
                    className={`stage-lede stage-body${i === at ? " on" : ""}`}
                    key={c.head}
                    aria-hidden={i === at ? undefined : true}
                  >
                    {c.body}
                  </p>
                ))}

                {ask}

                {/* Two figures under the ask, stacked and cross-faded with the
                    body above (./stat-cards.tsx). */}
                {CLAIMS.map((c, i) => (
                  <div
                    className={`stage-stats${i === at ? " on" : ""}`}
                    key={c.head}
                    aria-hidden={i === at ? undefined : true}
                  >
                    <StatCards claim={i} live={i === at} />
                    {/* UNDER THE STATS (client, 2026-12-06), not on the
                        heading: inside the cross-faded stats block, so each
                        beat's phrase still arrives and leaves with it. */}
                    <Sig text={c.sig} className="sig--claim" />
                  </div>
                ))}
              </div>
            </div>

            {/* ------------------------------------------------- the art -- */}
            {/* Film and phone share one centred cell, so the shrink and the
                growth happen about the SAME point and the move reads as one
                thing becoming another. */}
            <div className="stage-art">
              {/* ONE card, and everything happens inside it: the film, the
                  wave that replaces it, and the phone that stands on it. The
                  box is the film's — same width, same height, same place — so
                  the wave is not a different shape arriving where the video
                  was, and the phone is cut by the same foot the video had. */}
              <div className="stage-card">
                {/* The wave, ported from 309. It is under everything and comes
                    up as the film goes, so the phone is never standing on bare
                    paper. The one thing on the page that runs per frame. */}
                <div className="stage-wave" aria-hidden="true">
                  <DitherGround />
                </div>
                <div className="stage-film">{film}</div>
                {/* One face per claim, stacked and cross-faded. The order is
                    the CLAIMS' order: found, then a home, then that home at
                    work. */}
                <div className="stage-dev">
                  {[<AnswerPhone key="a" />, <SitePhone key="s" />, <ToolsPhone key="t" />].map(
                    (face, i) => (
                      <div className={`stage-face${i === at ? " on" : ""}`} key={i}>
                        {face}
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
