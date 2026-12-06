"use client";

import { useEffect, useState } from "react";
import { VerticalReel, type VerticalReelItem } from "@/components/vertical-reel";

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

export function ProjectsReel({ items }: { items: VerticalReelItem[] }) {
  const [phone, setPhone] = useState(false);
  const [upright, setUpright] = useState(2 / 3);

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

  return (
    <VerticalReel
      className="reel"
      items={items}
      aspect={phone ? upright : 16 / 9}
      size={phone ? PHONE_SIZE : 0.9}
      radius={16}
      wheel={false}
      ariaLabel="Recent projects. Drag or swipe to move between them, or use the arrow keys."
    />
  );
}
