"use client";

import Image from "next/image";
import { Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { Sig } from "./sig";
import { useEffect, useRef, useState } from "react";
import { TESTIMONIALS } from "@/lib/testimonials";
import { CardClip } from "./card-clip";
import { Cta } from "./cta";
import { AssessCta } from "./assess-cta";
import { EdArt, EdGrid, EdItem } from "./editorial";

type T = (typeof TESTIMONIALS)[number];

/* Who leads, and in what order the rest run. Keyed by id (G06). The lead is
   the one with a result in it ("grow our business by 200%"), which is what
   the reference leads with too. */
const LEAD = "mes";
const THREE = ["fringe", "novarrisk", "gemini"];
const pick = (id: string) => TESTIMONIALS.find((t) => t.id === id)!;

/**
 * THE TESTIMONIALS, AFTER LUXURY PRESENCE (client, 2026-12-12: "change the
 * testimonials rail with this style of testimonials", of luxurypresence.com's
 * "Hear why top agents choose us.").
 *
 * Read off their served page: a centred heading; ONE wide film playing
 * muted, with "Play with sound" on its foot and a pause control in its
 * corner, and the quote centred under it in the serif; then a THREE-UP of
 * landscape films with a play mark in the corner and the quote ranged left
 * under each; then a row of PORTRAIT films. Seven here: one, three, three.
 *
 * WHAT DID NOT COME ACROSS: their midnight band. A band here is paper
 * (2026-12-07), so the section is too. And the underline on their names —
 * here an underline at rest means a link, and a name is not one.
 *
 * EVERY CLIP IS 9:16, and the reference's lead and three-up are landscape.
 * A landscape crop of a standing speaker is a crop through their head, so a
 * landscape plate carries the clip WHOLE at its full height, centred, over
 * its own still blurred to fill the sides. The portrait row needs none.
 *
 * THE LEAD PLAYS ON THE PAGE, muted and only while it is on screen, which
 * the reference does and which the cards still do not (client, 2026-12-07):
 * the six under it are their poster and open the sheet, with sound. Reduced
 * motion gets the lead's still too, until "Play with sound" is pressed.
 */
export function Clients({ ask = true }: { ask?: boolean } = {}) {
  const [open, setOpen] = useState<string | null>(null);
  const shown = TESTIMONIALS.find((t) => t.id === open) ?? null;
  const lead = pick(LEAD);
  const three = THREE.map(pick);
  const rest = TESTIMONIALS.filter((t) => t.id !== LEAD && !THREE.includes(t.id));

  return (
    <section className="sec tm" id="testimonials" aria-labelledby="testimonials-h">
      <Sig text="Built On Trust" className="sig--trust" />

      <div className="sec-copy cl-head">
        <h2 id="testimonials-h">Trusted by business owners across Toronto and beyond.</h2>
        {/* Not on /book, where the page itself is the ask. */}
        {ask && <AssessCta className="cl-ask cta-inline" />}
      </div>

      <LeadFilm t={lead} />

      <div className="tm-three">
        <EdGrid cols={3} ruled={false} phone="rail" label="Three more clients">
          {three.map((t) => (
            <Said key={t.id} t={t} wide onOpen={() => setOpen(t.id)} />
          ))}
        </EdGrid>
      </div>

      <div className="tm-row">
        <EdGrid cols={3} ruled={false} phone="rail" label="And three more">
          {rest.map((t) => (
            <Said key={t.id} t={t} onOpen={() => setOpen(t.id)} />
          ))}
        </EdGrid>
      </div>

      {shown && <ClientModal key={shown.id} t={shown} onClose={() => setOpen(null)} />}
    </section>
  );
}

/* One client under the lead: the editorial item (module 03), so it opens the
   sheet the way every item that opens something does — the plate zooms, the
   cursor says "more", one stretched button. The QUOTE leads and the name
   follows it, as in the reference; that is `order` in app/clients.css, and
   the markup keeps the name first, which is the right order to hear it in. */
function Said({ t, wide, onOpen }: { t: T; wide?: boolean; onOpen: () => void }) {
  return (
    <EdItem
      className={`tm-item${wide ? " tm-item--wide" : ""}`}
      title={t.who}
      dek={t.quote}
      dekLines={wide ? 4 : 5}
      by={t.role}
      onActivate={onOpen}
      opensLabel={`Play the video from ${t.who}, with sound`}
      art={
        <EdArt kind={wide ? "wide" : "portrait"} className="tm-art">
          {/* eslint-disable-next-line @next/next/no-img-element -- the plate's own still, blurred */}
          {wide && <img className="tm-blur" src={t.poster} alt="" aria-hidden="true" />}
          <CardClip src={t.video} poster={t.poster} className="tm-poster" />
          <span className="cl-play tm-play" aria-hidden="true">
            <Play className="glyph" />
          </span>
        </EdArt>
      }
    />
  );
}

/* THE LEAD FILM. Its own player, because it is the one clip on the page that
   a reader controls IN PLACE: muted and looping while it is on screen,
   "Play with sound" to start it over with sound, and a pause in the corner
   (WCAG 2.2.2 — anything that moves on its own for more than five seconds
   can be stopped). No `src` until it is near the screen, as with every clip
   here; one observer, one listener, both released (G13). */
function LeadFilm({ t }: { t: T }) {
  const box = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [armed, setArmed] = useState(false);
  const [live, setLive] = useState(false);
  /* Paused until we know motion is welcome: reduced motion keeps the still. */
  const [paused, setPaused] = useState(true);
  const [sound, setSound] = useState(false);

  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the reader's setting after mount, so the first paint is the still
    if (!q.matches) setPaused(false);
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (e.isIntersecting) setArmed(true);
          setLive(e.intersectionRatio >= 0.5);
        }
      },
      { threshold: [0, 0.5], rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = vid.current;
    if (!v || !armed) return;
    v.muted = !sound;
    if (live && !paused) void v.play().catch(() => {});
    else v.pause();
  }, [armed, live, paused, sound]);

  /* Sound is started INSIDE the press: a browser only lets a video speak in
     answer to a gesture, so this cannot wait for the effect. */
  const withSound = () => {
    const v = vid.current;
    setArmed(true);
    if (sound) {
      setSound(false);
      return;
    }
    setSound(true);
    setPaused(false);
    if (v) {
      if (!v.src) v.src = t.video;
      v.muted = false;
      v.currentTime = 0;
      void v.play().catch(() => {});
    }
  };

  return (
    <figure className="tm-lead">
      <div ref={box} className="tm-lead-art">
        {/* eslint-disable-next-line @next/next/no-img-element -- the film's own still, blurred */}
        <img className="tm-blur" src={t.poster} alt="" aria-hidden="true" />
        <video
          ref={vid}
          className="tm-film"
          src={armed ? t.video : undefined}
          poster={t.poster}
          muted
          loop
          playsInline
          preload={armed ? "auto" : "none"}
          aria-label={`${t.who}, ${t.role}`}
        />
        <div className="tm-lead-sound">
          <Cta small label={sound ? "Mute" : "Play with sound"} onActivate={withSound}>
            {sound ? (
              <VolumeX className="glyph" aria-hidden="true" />
            ) : (
              <Volume2 className="glyph" aria-hidden="true" />
            )}
            {sound ? "Mute" : "Play with sound"}
          </Cta>
        </div>
        <div className="tm-lead-pause">
          <Cta
            variant="icon"
            label={paused ? "Play the film" : "Pause the film"}
            onActivate={() => setPaused((p) => !p)}
          >
            {paused ? (
              <Play className="glyph" aria-hidden="true" />
            ) : (
              <Pause className="glyph" aria-hidden="true" />
            )}
          </Cta>
        </div>
      </div>
      <figcaption className="tm-lead-said">
        <blockquote className="tm-lead-q">{t.quote}</blockquote>
        <p className="tm-lead-who">{t.who}</p>
        <p className="tm-lead-role">{t.role}</p>
      </figcaption>
    </figure>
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
  t: T;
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
