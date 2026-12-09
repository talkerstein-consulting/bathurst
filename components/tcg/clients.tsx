"use client";

import Image from "next/image";
import { Play, X } from "lucide-react";
import { Sig } from "./sig";
import { useEffect, useRef, useState } from "react";
import { TESTIMONIALS } from "@/lib/testimonials";
import { CardClip } from "./card-clip";
import { Cta } from "./cta";
import { AssessCta } from "./assess-cta";
import { EdRail } from "./editorial";
import { Collectible } from "./collectible";

/* The client's mark knocked out in white, for the card's dark stock. Keyed by
   id, never by name (G06). */
const WHITE: Record<string, string> = {
  fringe: "/testimonials/white/fringe.svg",
  mes: "/testimonials/white/mes.png",
  novarrisk: "/testimonials/white/novarrisk.svg",
  gemini: "/testimonials/white/gemini.png",
  jrcc: "/testimonials/white/jrcc.png",
  uzbek: "/testimonials/white/uzbek.png",
  iconrocklear: "/testimonials/white/iconrocklear.png",
};

/**
 * THE CLIENTS, AS EDITORIAL ITEMS (client, 2026-12-08: "revise the cards on
 * testimonials").
 *
 * They were the build's COLLECTIBLE card (./collectible.tsx): a dark panel
 * with the client's logo knocked out in white at the top, the poster inside
 * it, the opening of the quote and a foot line. Two things were wrong with it
 * once the system was written down. A collectible is a BOX, and nothing in
 * this system is a box — what separates one item from the next is a
 * hairline and the gutter. And the panel is a block of colour carrying type,
 * which the client retired across the build on 2026-12-07.
 *
 * So a testimonial is now the ranged item (module 03) in the shared rail
 * (module 08), like every other run of pieces on the page:
 *
 *   plate   the clip's poster, a 3:4 portrait — the stills are 9:16, and a
 *           landscape plate cut the speaker's head off
 *   rubric  their role at the business
 *   hed     who said it
 *   dek     their words, capped at four lines by the module; the whole quote
 *           is in the sheet the card opens
 *
 * WHAT WENT WITH THE CARD: the white logo knockouts
 * (public/testimonials/white). They were drawn for a dark panel and have
 * nowhere to sit on paper without becoming chrome on a photograph. The
 * client's logo is still in the sheet, in colour, which is where it is read.
 * FLAGGED: if the logos are wanted on the cards, they need a module.
 *
 * IMPROVED, SAME CARD (client, 2026-12-08: "retain and improve the
 * testimonial cards, I liked those"). Nothing about its shape moved. Three
 * things did:
 *
 *   - THE WORDS ARE SET AS A QUOTATION, not as a teaser about a piece: the
 *     marks are drawn by `.cl-quote` (app/clients.css) rather than typed into
 *     lib/testimonials.ts, because the strings are the client's and a
 *     quotation mark is punctuation the page adds, not copy.
 *   - THE QUOTE TAKES THE PAGE'S INK. A dek is --steel-70 because it is a
 *     line ABOUT something; here the dek IS the thing, and full ink also
 *     raises it from 4.9:1 to 12.6:1 on the paper (D02).
 *   - THE STRETCHED CONTROL SAYS WHAT IT OPENS. Its accessible name was the
 *     headline, which is a person's name and says nothing about the press.
 *
 * THE CARD STILL DOES NOT AUTOPLAY (client, 2026-12-07). ./card-clip.tsx
 * keeps everything that playing on the card cost behind its `play` prop, off
 * here; the clip plays in the modal, with controls and sound.
 */
export function Clients({ ask = true }: { ask?: boolean } = {}) {
  const [open, setOpen] = useState<string | null>(null);
  const shown = TESTIMONIALS.find((t) => t.id === open) ?? null;

  return (
    <section className="sec" id="testimonials" aria-labelledby="testimonials-h">
      {/* BELOW THE TESTIMONIAL CARDS (client, 2026-12-06). */}
      <Sig text="Built On Trust" className="sig--trust" />

      <EdRail
        ruled={false}
        label="client testimonials"
        count={TESTIMONIALS.length}
        heading={
          <div className="sec-copy cl-head">
            <h2 id="testimonials-h">
              Trusted by business owners across Toronto and beyond.
            </h2>
            {/* The band’s ask, under its heading — unless the page the band
                is standing in IS the ask. /book carries the real booking
                calendar (./booking-calendar.tsx), and this button opens the
                three fields lib/book.ts still refuses to send: two asks on
                one screen, one of which does not work. A prop rather than a
                rule in app/sections.css, because a page may not restyle a
                shared component (one source per style). */}
            {ask && <AssessCta className="cl-ask cta-inline" />}
          </div>
        }
      >
        {TESTIMONIALS.map((t, i) => (
          <div className="slot cl-slot" key={t.id}>
            <Collectible
              title={t.who}
              sub={t.role}
              n={`${String(i + 1).padStart(2, "0")}/${String(TESTIMONIALS.length).padStart(2, "0")}`}
              label={`Watch the testimonial from ${t.who}, ${t.role}`}
              onPress={() => setOpen(t.id)}
              logo={
                // eslint-disable-next-line @next/next/no-img-element -- a small static knockout
                <img className="cl-mark" src={WHITE[t.id]} alt="" loading="lazy" />
              }
              art={
                <>
                  <CardClip src={t.video} poster={t.poster} />
                  <span className="cl-play" aria-hidden="true">
                    <Play className="glyph" />
                  </span>
                </>
              }
              caption={<span className="cl-q">{t.quote}</span>}
              foot={
                <>
                  <Play className="glyph" aria-hidden="true" /> Watch the testimonial
                </>
              }
            />
          </div>
        ))}
      </EdRail>

      {shown && (
        <ClientModal key={shown.id} t={shown} onClose={() => setOpen(null)} />
      )}
    </section>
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
