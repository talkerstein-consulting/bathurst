"use client";

import Image from "next/image";
import { Star, X } from "lucide-react";
import { useEffect, useId, type CSSProperties, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { AssessCta } from "./assess-cta";
import { Cta } from "./cta";
import { DitherGround } from "./dither-ground";
import { DITHER_PALETTE } from "./dither-palette";
import { Frame } from "./frame";
import type { CaseStudy } from "@/lib/bathurst/cases";
import { CardClip } from "./card-clip";

/**
 * THE CASE STUDY — the sheet a reel card opens.
 *
 * AFTER STRIPE'S BENTO DIALOG (stripe.com, the "Flexible solutions" cards —
 * client, 2026-12-07). What was taken from it is the SHAPE OF THE EVENT, not
 * its look: a pale press on a card, the page dims, and a wide sheet RISES
 * 200px into place over 0.8s on an ease-out, carrying a whole page of
 * material — head and ask across the top, a bento of pictures under it, then
 * the detail, with the sheet itself scrolling inside the dimmed window.
 * Stripe's own transition is `transform .8s cubic-bezier(.22,1,.36,1)`, which
 * is this build's `--ease-out` to the digit, so the motion is literal; the
 * paper, the hairlines, the double stroke and the dither are ours.
 *
 * THE RISE IS CSS AND ONLY CSS (app/sections.css, `@starting-style`). It was
 * a class flipped on after mount, which is three wrong things at once: a
 * piece of state that means nothing, a forced reflow to make the browser
 * notice it, and a rAF that a hidden tab throttles — which would leave a
 * sheet opened in a background tab lying 200px low. `@starting-style` states
 * the value an entering element starts from, which is the whole of what was
 * being faked. A browser without it shows the sheet already landed, the same
 * bargain this build takes on its scroll timelines.
 *
 * It replaced a 420px card that held a kicker, a name, one sentence and a
 * button. That card was honest and useless: everything a reader might want
 * after stopping on a project — what the business is, what we built, how the
 * finished site looks on a desktop and on a phone, what Google says about
 * them, what a customer said — was already in the repo and none of it was on
 * screen. lib/bathurst/cases.ts assembles it; this draws it.
 *
 * ONE ASK, TWICE. The sheet is several screens tall, so the ask stands at the
 * head (where Stripe puts its two) and again at the foot. Nothing else on it
 * leads anywhere: the client's own domain is printed as a FACT, not linked.
 *
 * THE OVERLAY IS THE SCROLLER, not the sheet — so the sheet never sets
 * `overflow`, which it cannot: `Frame` draws its outer stroke OUTSIDE the
 * padding box and any clip would cut it.
 *
 * PORTALLED TO THE BODY, z-index 145 (app/sections.css): above the bar's 140,
 * because a dialog the header punches through is not a dialog, and below the
 * ask's own layer at 150, because the ask on this sheet opens over the page
 * on a desktop and must not be cut by the thing that opened it.
 */

/* The rating tile's ground: THE palette's dark end, exactly as the stage's
   stat tiles take it (./stat-cards.tsx). Never a dither of its own. */
const TILE_PALETTE = DITHER_PALETTE.slice(2);

export function CaseModal({ c, onClose }: { c: CaseStudy; onClose: () => void }) {
  const id = useId();
  useEffect(() => {
    /* THE ASK ANSWERS ESCAPE FIRST. ./book-cta.tsx folds its fields on
       Escape from a `window` listener, which runs after this one on the same
       press. Without the guard one press both folded the form and took the
       case study out from under it. */
    const asking = () => !!document.querySelector(".book-fields.is-open, .as-modal");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !asking()) onClose();
    };
    document.addEventListener("keydown", onKey);

    /* The page behind must not scroll under the sheet, and the phone's pinned
       ask steps aside while it is open (app/sections.css, [data-modal]): one
       ask at a time (D04), and the one on the sheet is nearer. */
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.dataset.modal = "case";

    /* Looked up rather than held in a ref: ./frame.tsx puts its OWN ref on
       the element it measures the stroke from, and a second one passed in
       would replace it and leave the sheet with no lines. One sheet is open
       at a time, so the class is the handle. preventScroll, because the
       overlay is the scroller and focusing a child of it scrolls the sheet
       off its own top edge. */
    document
      .querySelector<HTMLElement>(".case-sheet")
      ?.focus({ preventScroll: true });

    /* AND THE OVERLAY STARTS AT THE TOP. A study always opens on its own
       head, whatever was done to the last one — and `preventScroll` is a
       request a browser may still decline when it moves focus into a
       scroller, which is how a sheet came up 500px down its own middle. */
    const over = document.querySelector<HTMLElement>(".case-modal");
    if (over) over.scrollTop = 0;

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      delete document.documentElement.dataset.modal;
    };
  }, [onClose]);

  const facts: [string, string][] = [];
  if (c.gcat) facts.push(["On Google", c.gcat]);
  facts.push(["Where", c.addr]);
  if (c.domain) facts.push(["Online at", c.domain]);

  return createPortal(
    <div
      className="case-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${id}-h`}
      /* A press on the ground closes; a press on the sheet must not, so the
         sheet stops it rather than the ground testing what was hit. The ask's
         own layer is portalled OUTSIDE this sheet and covers the screen with
         `pointer-events: none`, so a press meant for it would otherwise fall
         through to this ground and close the study under the open form. */
      onPointerDown={() => {
        if (!document.querySelector(".book-fields.is-open, .as-modal")) onClose();
      }}
    >
      {/* D06: a visible, working close — FIXED to the window, not to the
          sheet, so it is still there four screens into a long study. */}
      <Cta className="case-close" variant="icon" label="Close" onActivate={onClose}>
        <X className="glyph" aria-hidden="true" />
      </Cta>

      <Frame
        className="case-sheet"
        tabIndex={-1}
        onPointerDown={(e: PointerEvent) => e.stopPropagation()}
      >
        <div className="case-head">
          <div className="case-intro">
            {/* THE MAP'S OWN INDUSTRY CHIP (client, 2026-12-07) — `.bchip`
                from app/google-footprint.css, the same wording and the same
                industry colour the rail over the map uses, so a trade is
                labelled once for the whole page. It is a SPAN here, not the
                rail's button: on this sheet it states what the business is
                and filters nothing, and a chip must never look operable
                (D05), so .case-chip takes the hover and the pointer back off.
                It stands where a kicker would, and replaces it — two labels
                for one fact is one too many. */}
            <span
              className="bchip case-chip"
              style={{ "--ind": c.color } as CSSProperties}
            >
              <span className="bchip-dot" aria-hidden="true" />
              {c.chip}
            </span>
            <h2 className="case-h" id={`${id}-h`}>{c.name}</h2>
            {c.scope ? (
              <p className="case-lede">{c.scope}</p>
            ) : (
              /* Waiting on content, never invented (lib/bathurst/cases.ts). */
              <p className="wf case-wf">
                What we built for {c.name} — case notes to come
              </p>
            )}
            <AssessCta className="case-ask" />
          </div>

          <dl className="case-facts">
            {facts.map(([k, v]) => (
              <div className="case-fact" key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {c.home ? (
          /* THE BENTO, in Stripe's own arrangement: the TALL picture on the
             left, and on the right a short wide band over the second
             picture. Ours are the other way up from theirs — our tall one is
             the phone and our wide one the desktop — which is why the phone
             is on the left. Laid the obvious way round (desktop left, phone
             right) the two columns could not be made the same height: a 16:10
             capture beside a 9:16 one leaves either half a screen of bare
             paper under the desktop or a phone squashed to a letterbox. */
          <div className="case-work">
            {c.phone && (
              <figure className="case-tile case-tile--tall">
                <span className="case-shot">
                  <Image src={c.phone} alt={`${c.name}'s site on a phone`} fill sizes="(max-width: 900px) 46vw, 340px" />
                </span>
                <figcaption>And on a phone</figcaption>
              </figure>
            )}

            <div className="case-side">
              {c.rating != null && (
                /* The figure, as the stage draws its stats: the number on THE
                   dither, white on the palette's dark end. Real, and
                   Google's, not ours — the source is on it. */
                <div className="case-fig">
                  <span className="case-crop">
                    <DitherGround
                      palette={TILE_PALETTE}
                      pixelSize={1}
                      colorNum={4}
                      waveFrequency={0.35}
                    />
                  </span>
                  <b>{c.rating}</b>
                  <span className="case-fig-by">
                    <Star className="glyph sm" aria-hidden="true" />
                    out of 5{c.count != null && ` · ${c.count} Google reviews`}
                  </span>
                </div>
              )}

              <figure className="case-tile case-tile--wide">
                <span className="case-shot">
                  <Image src={c.home} alt={`${c.name}'s home page`} fill sizes="(max-width: 900px) 92vw, 680px" />
                </span>
                <figcaption>The home page, as it is today</figcaption>
              </figure>
            </div>
          </div>
        ) : (
          /* No captures yet: the rendering, full width. */
          <figure className="case-tile case-tile--wide case-tile--only">
            <span className="case-shot">
              <Image src={c.cover} alt={c.coverAlt} fill sizes="(max-width: 900px) 92vw, 1000px" priority />
            </span>
          </figure>
        )}

        {c.about && (
          <section className="case-block">
            <h3>About {c.name}</h3>
            <p className="case-body">{c.about}</p>
          </section>
        )}

        {c.review && (
          <figure className="case-say">
            <blockquote>{c.review.quote}</blockquote>
            <figcaption>
              <span className="case-who">{c.review.who}</span>
              <span className="case-src">{c.review.source}</span>
            </figcaption>
          </figure>
        )}

        {c.more.length > 0 && (
          <section className="case-block">
            {/* SAY WHAT THE PICTURES ARE. For most clients they are further
                pages of the site we built. For the four assembled from the
                agency's own published case study (lib/bathurst/published-cases.ts)
                they are that page's pictures — brand work, photography,
                mockups — and calling them pages of a site would be a claim
                about a capture that was never taken. */}
            <h3>More of the site</h3>
            <ul className="case-more">
              {c.more.map((src, i) => (
                <li key={src}>
                  <span className="case-shot">
                    <Image
                      src={src}
                      alt={`${c.name}'s site, page ${i + 2}`}
                      fill
                      sizes="(max-width: 900px) 46vw, 320px"
                    />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {((c.study?.length ?? 0) > 0 || (c.studyFilms?.length ?? 0) > 0) && (
          <section className="case-block">
            {/* THE CASE STUDY'S OWN PAGE, WHOLE. Every picture and film
                talkerstein.com lays out for this project, in that page's own
                order (lib/bathurst/case-media.ts, generated). It is a
                SEPARATE block from the captures above it for the same reason
                the renderings are: those are pages of the site somebody
                captured, these are the photography and the brand work the
                published study shows, and a sheet may honestly carry both.
                Nine of the fifteen projects have one; the rest show nothing
                here rather than something invented. */}
            <h3>From the case study</h3>
            <ul className="case-more case-more--many">
              {c.studyFilms?.map((f, i) => (
                /* THE FILM'S OWN RATIO, HELD OPEN. CardClip gives the <video>
                   no `src` until it is near the screen, and an empty video
                   has no intrinsic size — without this the tile is 233x0 and
                   the run has a hole in it. */
                <li
                  key={f.src}
                  className="case-pic"
                  style={{ aspectRatio: `${f.w} / ${f.h}` }}
                >
                  <CardClip
                    src={f.src}
                    poster={f.poster}
                    className="case-film"
                    play
                  />
                  <span className="u-sr-only">
                    {`${c.name} — case study film ${i + 1}`}
                  </span>
                </li>
              ))}
              {c.study?.map((p, i) => (
                /* EVERY PICTURE WHOLE, at its own ratio. `fill` needs a plate
                   of a fixed shape to fill, and this set has no one shape:
                   cropping a 191x1600 phone screen to 16:10 is not a crop,
                   it is a deletion. */
                <li key={p.src} className="case-pic">
                  <Image
                    src={p.src}
                    alt={`${c.name} — case study image ${i + 1}`}
                    width={p.w}
                    height={p.h}
                    sizes="(max-width: 900px) 46vw, 320px"
                  />
                </li>
              ))}
            </ul>
          </section>
        )}

        {c.deck && c.deck.length > 0 && (
          <section className="case-block">
            {/* A SEPARATE BLOCK FROM THE CAPTURES, and its heading says why.
                These are 309's renderings: a staged scene with the client's
                real site composited onto the device in it, not a photograph
                of the shop and not a page anybody captured. "Renderings" is
                the word the card's own alt text uses for the same files, so
                the sheet and the card make the same claim. */}
            <h3>Renderings</h3>
            <ul className="case-more">
              {c.deck.map((src, i) => (
                <li key={src}>
                  <span className="case-shot">
                    <Image
                      src={src}
                      alt={`${c.name} — rendering ${i + 1}`}
                      fill
                      sizes="(max-width: 900px) 46vw, 320px"
                    />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="case-foot">
          <p>Your business, built the same way.</p>
          <AssessCta className="case-ask" />
        </div>
      </Frame>
    </div>,
    document.body,
  );
}
