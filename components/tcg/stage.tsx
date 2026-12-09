"use client";

import { useEffect, useRef, useState } from "react";
import { AssessCta } from "./assess-cta";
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
    head: "Be found across Toronto and beyond.",
    body: "When people search for a restaurant, shop, or service near them, make sure your business shows up on Google, Maps, and AI search.",
  },
  {
    sig: "Make Yourself Known",
    head: "Give your neighbourhood business a home online.",
    body: "Give customers one place to explore your products, services, hours, location, and everything they need before walking through your door.",
  },
  {
    /* The third beat. It carries what used to be section 04, "Turn online
       visitors into customers" — showcase, engage, convert — which was three
       cards saying what this one claim says while the phone shows it. */
    sig: "Make Things Happen",
    head: "Make it easier to do business with you.",
    body: "Take more than inquiries. Let customers book appointments, request quotes, place orders, and pay online, even when your doors are closed.",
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

/** How much of the track a beat change is faded over, each side of the
 *  boundary. 0.012 of a 3248px run is ~39px of scroll in and 39px out — fast
 *  enough that the column is never blank for long, wide enough that the swap
 *  is not a cut. */
const FADE = 0.012;

const span = (p: number, [a, b]: readonly [number, number]) =>
  Math.min(1, Math.max(0, (p - a) / (b - a)));

export function Stage() {
  const track = useRef<HTMLDivElement>(null);
  const stick = useRef<HTMLDivElement>(null);
  const beat = useRef(0);

  const [still, setStill] = useState(false);
  const [at, setAt] = useState(0);

  /* TWO reasons to play the stage settled instead of pinned: reduced motion,
     and A PHONE (client, 2026-12-07 — "remove the morph on mobile, make it as
     a scrolling site so that it will be stable as fuck").

     The pinned phone stage came in on 2026-12-06 and is gone again. On a
     desktop the morph has room to be read: the film shrinks to its own centre
     and the phone grows out of it while a column of copy holds still beside
     it. At 375px there is no beside — the card and the copy are stacked in one
     column, so the same move has to pin the screen, fold the hero away, shrink
     the handset against the card and keep the stats clear of the pinned ask,
     all inside 812px. That is a lot of machinery balanced on one number, and
     on a phone it is balanced against the browser chrome appearing and
     disappearing as the reader scrolls, which changes the viewport mid-move.

     Settled, it is four ordinary blocks that scroll: the hero, then one block
     per claim with its own heading, body, ask, stats and handset. Nothing is
     pinned, nothing is scrubbed, the height cannot be wrong, and there is no
     scroll handler running at all — the effect below returns early on `still`.

     900px is the build's own phone breakpoint (app/stage.css). */
  useEffect(() => {
    const q = window.matchMedia(
      "(prefers-reduced-motion: reduce), (max-width: 900px)",
    );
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

    /* THE HEIGHT THE RUN IS MEASURED AGAINST, held still on purpose.
       On a phone the address bar collapses as you scroll down and comes back
       as you scroll up, and `window.innerHeight` grows and shrinks with it —
       812 to 896 on a 15-class iPhone. Reading it live inside the scroll
       handler made the stage LURCH: at the half-way point the divisor fell
       from 3248 to 3164, so `p` snapped 0.500 → 0.513 without the reader
       moving a pixel — the same as being thrown ~43px down the track, in the
       middle of the pinned animation, every time the bar hid.

       So the height is cached, and refreshed only when the WIDTH changes —
       an orientation flip or a real resize. A height-only resize is the
       address bar and nothing else, and must not move the animation. */
    let vh = window.innerHeight;
    let lastW = window.innerWidth;

    const read = () => {
      const r = el.getBoundingClientRect();
      /* 0 when the track's top reaches the top of the screen, 1 when its
         bottom does — exactly the stretch the stage is stuck for. */
      const run = r.height - vh;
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

      /* THE BEAT'S OPACITY, READ FROM THE SCROLL rather than run as a
         transition (client, 2026-12-07: "the text transition on scroll is
         buggy").

         It used to be three headings stacked in one grid cell, each fading on
         a `transition` that started when `at` changed. Two faults, both worst
         on a phone:

           · DURING THE FADE BOTH HEADINGS ARE PAINTED, one over the other, in
             the same cell. On a desktop the headings are one line and the
             overlap reads as a cross-fade; at 375px they wrap to three lines
             that do not share baselines, so the overlap is two different
             sentences interleaved.
           · A TRANSITION IS A CLOCK, and the scroll is not. Scrub back over a
             boundary mid-fade and the old fade is still running: the heading
             you scrolled back to arrives by finishing someone else's
             animation. Flick-scrolling a phone crosses boundaries far faster
             than --tumble, so the fades queue and the column flickers.

         Now there is ONE heading, and its opacity is a function of position:
         full through the middle of a beat, down to 0 at the boundary, back up
         after it. The text swaps at the trough, where nothing is visible to
         swap. Scrubbing is exact and reversible because the only input is p —
         there is no clock to be caught mid-flight, and never two headings on
         screen at once. */
      const near = Math.min(...CUE.beats.map((e) => Math.abs(p - e)));
      box.style.setProperty("--beat-o", `${Math.min(1, near / FADE)}`);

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

    /* A resize that changed the WIDTH is a real one — rotation, a desktop
       window dragged — and the cached height has to catch up with it. A
       resize that changed only the height is the address bar, and the whole
       point of the cache is to ignore it. */
    const onResize = () => {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      vh = window.innerHeight;
      tick();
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
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("pageshow", wake);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", onResize);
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
        Bring your business online with a digital storefront that showcases what you offer, helps customers find you, and makes it easier to do business with you.
      </p>
      <AssessCta className="cta-inline" />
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
    <AssessCta className="stage-ask cta-inline" />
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
                {/* ONE heading, one body, one stats block — not three of each
                    stacked in a cell. Which claim they say is `at`; how
                    visible they are is --beat-o, set from the scroll above.
                    Swapping the text of one element at the fade's trough does
                    what stacking three and cross-fading them was trying to do,
                    without ever painting two claims at once. */}
                <h2 className="stage-head">
                  <span className="stage-head-t">{CLAIMS[at].head}</span>
                </h2>

                <p className="stage-lede stage-body">{CLAIMS[at].body}</p>

                {ask}

                {/* Two figures under the ask (./stat-cards.tsx). */}
                <div className="stage-stats">
                  <StatCards claim={at} live />
                  {/* UNDER THE STATS (client, 2026-12-06), not on the
                      heading. */}
                  <Sig text={CLAIMS[at].sig} className="sig--claim" />
                </div>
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
                  {[
                    <AnswerPhone key="a" />,
                    <SitePhone key="s" />,
                    /* The recording starts when this claim takes over, not at
                       page load behind the other two (./site-clip.tsx). */
                    <ToolsPhone key="t" live={at === 2} />,
                  ].map(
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
