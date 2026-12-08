"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import type { VerticalReelItem } from "@/components/vertical-reel";
import type { CaseStudy } from "@/lib/bathurst/cases";
import { CaseModal } from "./case-modal";

/**
 * THE REEL IS THE PAGE'S THREE.JS, AND IT IS THE ONLY THREE.JS.
 *
 * components/vertical-reel.tsx does `import * as THREE from "three"`, and it
 * was imported straight into this file — a static import, so three.js landed
 * in the home page's first-load bundle: 755KB decoded, 34% of all the
 * JavaScript the page shipped, for a reel that sits four screens down and
 * that a reader may never reach. (The only other `three` importer,
 * components/text-morph.tsx, is not used by anything.)
 *
 * Now it is fetched when the band comes within a screen of the viewport, the
 * same bargain ./ground.tsx already makes for Dither. `ssr: false` because
 * WebGL has nothing to render on a server.
 *
 * THE PLACEHOLDER KEEPS THE BOX. It carries the reel's own sizing classes —
 * `h-full min-h-[420px] w-full` — so the space is identical before and after
 * and nothing shifts when the real reel arrives. It also keeps the `reel`
 * class, because the fitting effect below measures `#projects .reel`.
 */
const ReelBox = () => (
  <div className="relative h-full min-h-[420px] w-full reel" aria-hidden="true" />
);

const VerticalReel = dynamic(
  () => import("@/components/vertical-reel").then((m) => m.VerticalReel),
  { ssr: false, loading: ReelBox },
);

/**
 * The reel's one client-side decision: the card's SHAPE. 16:9 on a desktop.
 * On a phone it is as UPRIGHT AS THE BOX ALLOWS (client, 2026-12-06): the
 * reel caps a card's width at 58% of the box and its height at `size` of the
 * box less the caption's 70px, so the shape that fills both is
 * 0.58·w / (size·(h − 82)). Read off the box itself (ResizeObserver), never
 * wider than 2:3 and never narrower than the reel's own floor of 0.4. The
 * reel re-reads its settings every frame and crops each
 * picture to the card with its own cover fit, so one source image serves both
 * shapes — the renders keep their subject in the middle of the frame (309's
 * MOCKUP-DIRECTIONS: "the device and hero product sit inside the middle 60%"),
 * which is what a tall cut of a 3:2 picture keeps.
 *
 * The breakpoint is the one app/sections.css sizes the reel's box at.
 */
const PHONE = "(max-width: 767px)";
/* the reel's caption room (CAPTION_GAP + CAPTION_HEIGHT in vertical-reel.tsx) */
const CAPTION = 82;
const PHONE_SIZE = 0.96;

/**
 * A CARD OPENS ITS CASE STUDY (./case-modal.tsx). `onSelect` is the reel's own
 * verdict on whether the press was meant: it fires only for the card that is
 * CENTRED, and only when the press did not end a drag — which is why these
 * cards still carry no `href`. Enter on the focused reel selects the centred
 * card too, so the panel is reachable from the keyboard.
 *
 * The reel owns the cards, not just the pictures: `items` is derived here, so
 * the picture under a name and the panel behind it can never come apart.
 */
export function ProjectsReel({ cards }: { cards: CaseStudy[] }) {
  const [phone, setPhone] = useState(false);
  const [upright, setUpright] = useState(2 / 3);
  const [near, setNear] = useState(false);
  const [open, setOpen] = useState<number | null>(null);

  const items: VerticalReelItem[] = useMemo(
    () =>
      cards.map((c) => ({
        src: c.cover,
        alt: c.coverAlt,
        title: c.name,
        subtitle: c.ind,
      })),
    [cards],
  );

  /* A SCREEN'S WARNING. `dynamic` alone would still fetch three.js as soon as
     this component mounted, which is at the top of the page — the import
     would be deferred by a tick and nothing more. The band has to be coming
     up before the 755KB is worth spending, and a screen of margin is enough
     for it to arrive before it is looked at. Once near, it stays near: the
     chunk is cached and re-arming would only churn. */
  useEffect(() => {
    const sec = document.getElementById("projects");
    if (!sec) return;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(sec);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const q = window.matchMedia(PHONE);
    const read = () => setPhone(q.matches);
    read();
    q.addEventListener("change", read);
    return () => q.removeEventListener("change", read);
  }, []);

  /* The phone's shape, fitted to the box (G13: the observer comes off). */
  useEffect(() => {
    if (!phone) return;
    const box = document.querySelector<HTMLElement>("#projects .reel");
    if (!box) return;
    const fit = () => {
      const { width: w, height: h } = box.getBoundingClientRect();
      const room = PHONE_SIZE * (h - CAPTION);
      if (w > 0 && room > 0) setUpright(Math.min(2 / 3, Math.max(0.4, (0.58 * w) / room)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [phone]);

  if (!near) return <ReelBox />;

  return (
    <>
      <VerticalReel
        className="reel"
        items={items}
        aspect={phone ? upright : 16 / 9}
        size={phone ? PHONE_SIZE : 0.9}
        radius={16}
        wheel={false}
        onSelect={(_item, i) => setOpen(i)}
        ariaLabel="Recent projects. Drag or swipe to move between them, or use the arrow keys. Press the card in front to open it."
      />
      {open !== null && cards[open] && (
        <CaseModal c={cards[open]} onClose={() => setOpen(null)} />
      )}
    </>
  );
}
