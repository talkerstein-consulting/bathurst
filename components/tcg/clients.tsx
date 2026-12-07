"use client";

import Image from "next/image";
import { Play, X } from "lucide-react";
import { RailChevrons } from "./rail-chevrons";
import { Sig } from "./sig";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { TESTIMONIALS } from "@/lib/testimonials";
import { Collectible } from "./collectible";
import { CardClip } from "./card-clip";
import { Cta } from "./cta";
import { BookCta } from "./book-cta";
/**
 * The clients: their own logo, their own words, their own video.
 *
 * The content is real and already in the repo — TESTIMONIALS in
 * lib/bathurst/data.ts, the seven clients from the "What Our Partners Think"
 * slider on talkerstein.com/our-process, each with the quote they gave, who
 * said it, and the video they sat for. The logos and posters are in
 * public/testimonials; the videos were carried over from the Promax build.
 *
 * On the collectible card (components/tcg/collectible.tsx) without its series
 * line: the client and their role with their logo, in white, at the far right;
 * the poster; the opening of the quote; a foot line. The whole quote and the
 * logo in colour are in the modal.
 *
 * The row scrolls sideways (D06, and D01's one allowed exception) with a pair
 * of chevrons at the right of the heading rather than arrows (D03). A press
 * opens the modal, which is where the video plays: seven autoplaying clips in
 * a row would be seven video decoders on a phone, and none of them asked for.
 */

/**
 * The client logos for the card, white on transparent and trimmed to their
 * ink (public/testimonials/white). They are knockouts made from the colour
 * files, not a CSS filter: a filter turned the two logos that carry their own
 * ground (Maple Electric's badge, Uzbek Delight's blue outline) into solid
 * white shapes. Taglines too small to read at card size (Gemini, JRCC) are cut.
 * The pixel size is each file's own; it sets the ratio the CSS sizes by.
 */
const WHITE: Record<string, [src: string, w: number, h: number]> = {
  fringe: ["/testimonials/white/fringe.svg", 1137, 242],
  mes: ["/testimonials/white/mes.png", 463, 414],
  novarrisk: ["/testimonials/white/novarrisk.svg", 1526, 539],
  gemini: ["/testimonials/white/gemini.png", 844, 231],
  jrcc: ["/testimonials/white/jrcc.png", 263, 361],
  uzbek: ["/testimonials/white/uzbek.png", 147, 100],
  iconrocklear: ["/testimonials/white/iconrocklear.png", 1704, 547],
};

/**
 * One logo, sized by its shape so the seven carry the same weight: a wide
 * wordmark sits lower than a square badge (`--r`, its width over its height,
 * drives the height in app/globals.css).
 */
function WhiteLogo({ id, colour }: { id: string; colour?: string }) {
  const l = WHITE[id];
  if (!l) return null;
  const [white, w, h] = l;
  /* On a light card (the /check-2 frame) the white knockout disappears, so the
     client's own colour file is used; the white file's shape still sets the size. */
  const src = colour ?? white;
  return (
    <Image
      className="cl-mark"
      src={src}
      alt=""
      width={w}
      height={h}
      style={{ "--r": w / h } as CSSProperties}
    />
  );
}


/** How far one press of a chevron moves the row: one card and its gutter. */
const STEP = 1;

/**
 * `embedded`: the row alone, with its chevrons, for use inside another section
 * (the /check-2 final CTA frame). No section element and no heading of its own.
 */
export function Clients({ embedded = false }: { embedded?: boolean } = {}) {
  const row = useRef<HTMLUListElement | null>(null);
  const stage = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  /** Which ends the row has reached, so a chevron that cannot move says so. */
  const [ends, setEnds] = useState({ start: true, end: false });

  const readEnds = useCallback(() => {
    const el = row.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setEnds({ start: el.scrollLeft <= 2, end: el.scrollLeft >= max - 2 });
  }, []);

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    readEnds();
    el.addEventListener("scroll", readEnds, { passive: true });
    /* The row's own width decides whether there is anywhere to scroll, so a
       resize can change the answer without the row being touched. G13. */
    const ro = new ResizeObserver(readEnds);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", readEnds);
      ro.disconnect();
    };
  }, [readEnds]);

  /* The row used to travel sideways as the page travelled down (a scroll-driven
     rail that handed itself back when the visitor touched it). Removed: the row
     is a plain scroller again, driven only by a swipe, a wheel or the chevrons.
     Nothing on this section moves on its own. */


  /* Embedded: the overlay chevrons line up with the play marks. The mark's centre
     depends on the card's width (a clamp) and its title block, so it is measured,
     on mount and whenever the row resizes. G13: the observer is released. */
  useEffect(() => {
    if (!embedded) return;
    const box = stage.current;
    const el = row.current;
    if (!box || !el) return;
    const place = () => {
      const play = el.querySelector<HTMLElement>(".cl-play");
      if (!play) return;
      const p = play.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      box.style.setProperty("--play-y", `${p.top + p.height / 2 - b.top}px`);
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => ro.disconnect();
  }, [embedded]);

  const nudge = (dir: -1 | 1) => {
    const el = row.current;
    if (!el) return;
    /* A chevron is the visitor driving, so the page lets go of the row. */
    el.dataset.rail = "hand";
    const card = el.querySelector<HTMLElement>("li");
    /* One card plus the row's gap. Measured rather than assumed, because the
       card width is a clamp and the gap is a token. */
    const by = card
      ? (card.getBoundingClientRect().width +
          parseFloat(getComputedStyle(el).columnGap || "0")) *
        STEP
      : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * by, behavior: "smooth" });
  };

  const Wrap = embedded ? "div" : "section";
  const shown = TESTIMONIALS.find((t) => t.id === open) ?? null;

  return (
    <Wrap
      className={embedded ? "cl-embed" : "sec"}
      {...(embedded ? { "aria-label": "Client testimonials" } : { id: "testimonials", "aria-labelledby": "testimonials-h" })}
    >
      {!embedded && (
      <div className="sec-head cl-head">
        <h2 id="testimonials-h">
          Trusted by businesses like yours.
        </h2>

        {/* The band's ask, under its heading and level with the chevrons. */}
        <BookCta className="cl-ask cta-inline" />

        {/* The chevrons are NOT here any more (client, 2026-12-06): they are
            over the row with everybody else's, below. On the heading's line
            they were a third element beside the title and the ask, and the
            three could not share an alignment. */}
      </div>
      )}

      {/* The collectible card, one per client: name and role with the
          client's logo at the far right, the poster with its play mark, the
          opening of the quote and a foot line. The card is the control; it
          opens the video. */}
      {/* BELOW THE TESTIMONIAL CARDS (client, 2026-12-06): a child of the
          rail's wrapper, placed under the row it belongs to. */}
      {!embedded && <Sig text="Built On Trust" className="sig--trust" />}
      <div className="rail-wrap" ref={stage}>
      {/* The chevrons sit over the row at each edge, level with the play
          marks — embedded in the map's sheet and standing on their own band
          alike, which is the build's ONE convention for a row. */}
      <RailChevrons place="overlay" ends={ends} onStep={nudge} prev="Previous clients" next="More clients" />
      <ul className="tc-row cl-row" ref={row}>
        {TESTIMONIALS.map((t) => (
          <li key={t.id}>
            <Collectible
              title={t.who}
              sub={t.role}
              label={`Watch ${t.who} — ${t.role}`}
              onPress={() => setOpen(t.id)}
              logo={<WhiteLogo id={t.id} colour={embedded ? t.logo : undefined} />}
              art={
                <>
                  {/* THE CLIP PLAYS ON THE CARD (client, 2026-12-07). It was
                      a still poster, and the note above about seven decoders
                      on a phone still holds — which is why this is CardClip
                      and not an `autoPlay` attribute. It carries no source
                      until the card nears the screen and plays only while the
                      card is on it, so the row costs one or two decoders
                      rather than seven and 23MB. ./card-clip.tsx. */}
                  <CardClip src={t.video} poster={t.poster} />
                  {/* Orange, because the whole card is operable. The mark
                      stays with the clip running: the card still opens the
                      modal, which is where the testimonial has sound. */}
                  <span className="cl-play">
                    <Play className="glyph" />
                  </span>
                </>
              }
              caption={t.quote}
              foot={
                <>
                  <Play className="glyph" aria-hidden="true" />
                  <span>Video testimonial</span>
                </>
              }
            />
          </li>
        ))}
      </ul>
      </div>

      {shown && (
        <ClientModal
          key={shown.id}
          t={shown}
          onClose={() => setOpen(null)}
        />
      )}
    </Wrap>
  );
}

/**
 * The video and the whole quote. The clip is the client's own, and it plays
 * only here — opened deliberately, with controls, never autoplaying behind a
 * card nobody pressed.
 */
function ClientModal({
  t,
  onClose,
}: {
  t: (typeof TESTIMONIALS)[number];
  onClose: () => void;
}) {
  const box = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    // The page behind must not scroll under the overlay.
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    /* Focus the dialog so the keyboard is inside it, not back up the page.
       preventScroll, because the panel is itself scrollable: focusing it
       scrolled it down by 29px and took the close control half out of view. */
    box.current?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      className="cl-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`${t.who} — ${t.role}`}
      /* A press on the ground closes; a press inside must not, so the panel
         stops it rather than the ground testing what was hit. */
      onPointerDown={onClose}
    >
      <div
        className={`cl-panel${t.tall ? " is-tall" : ""}`}
        ref={box}
        tabIndex={-1}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <div className="cl-panel-bar">
          <Image
            className="cl-logo"
            src={t.logo}
            alt={t.role}
            width={200}
            height={80}
          />
          {/* D06: every modal has a visible, working close. */}
          <Cta variant="icon" underline label="Close" onActivate={onClose}>
            <X className="glyph" aria-hidden="true" />
          </Cta>
        </div>

        <video
          className="cl-video"
          src={t.video}
          poster={t.poster}
          controls
          autoPlay
          /* muted is what makes the autoplay actually happen: no browser will
             start a video with sound unprompted, so without it the `autoPlay`
             above was a no-op and the sheet opened on a still. The controls
             are right there to turn the sound back on. */
          muted
          playsInline
          preload="auto"
        />

        <figure className="cl-said">
          <blockquote>{t.quote}</blockquote>
          <figcaption>
            <span className="cl-who">{t.who}</span>
            <span className="cl-role">{t.role}</span>
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
