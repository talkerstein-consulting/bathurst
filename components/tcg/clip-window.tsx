"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import SHEET from "@/public/clippy/sprites.json";

/**
 * CLIP IN HIS ROUND WINDOW (client, 2026-12-10: "make him a circular window
 * that he can peek through"). One porthole, used twice: the pinned chatbot
 * (clippy-chat.tsx) and the assessment card. The window clips him, and he
 * stands low in it, so at rest only his brows and eyes show over the sill;
 * `.is-up` (hover, focus, or any animation but idle) raises him into view.
 *
 * The sprite is the sheet from scripts/clippy-sprites.mjs. A row plays from
 * frame 0 every time it changes, because the player is keyed by the row: a
 * fresh mount, rather than a reset written in an effect.
 */
export type Anim = keyof typeof SHEET.animations;

const ROWS = Object.keys(SHEET.animations).length;
const rm = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => { const q = window.matchMedia(rm); q.addEventListener("change", cb); return () => q.removeEventListener("change", cb); };
const useReduced = () => useSyncExternalStore(subscribe, () => window.matchMedia(rm).matches, () => false);

function Player({ anim, w, h, onEnd }: { anim: Anim; w: number; h: number; onEnd?: () => void }) {
  const { row, loop } = SHEET.animations[anim];
  const reduced = useReduced();
  const [frame, setFrame] = useState(0);
  const end = useRef(onEnd);
  useEffect(() => { end.current = onEnd; }, [onEnd]);

  useEffect(() => {
    if (reduced) { if (!loop) end.current?.(); return; }
    let i = 0;
    const id = window.setInterval(() => {
      i++;
      if (i >= SHEET.frames) {
        if (loop) i = 0;
        else { window.clearInterval(id); end.current?.(); return; }
      }
      setFrame(i);
    }, 1000 / SHEET.fps);
    return () => window.clearInterval(id); // G13
  }, [reduced, loop]);

  const f = reduced ? (loop ? 0 : SHEET.frames - 1) : frame;
  return (
    <span
      className="clip-sprite"
      aria-hidden="true"
      style={{
        width: w, height: h,
        backgroundImage: `url(${SHEET.image})`,
        backgroundSize: `${SHEET.frames * w}px ${ROWS * h}px`,
        backgroundPosition: `${-f * w}px ${-row * h}px`,
      }}
    />
  );
}

/** The sprite at `scale` of the sheet's cell. Restarts whenever `anim` changes. */
export function ClipSprite({ anim, scale = 0.5, onEnd }: { anim: Anim; scale?: number; onEnd?: () => void }) {
  return <Player key={anim} anim={anim} w={SHEET.frameWidth * scale} h={SHEET.frameHeight * scale} onEnd={onEnd} />;
}

/** The porthole. `up` raises him into view; otherwise he peeks. */
export function ClipWindow({ anim, up, size = "md", onEnd }: { anim: Anim; up?: boolean; size?: "md" | "lg"; onEnd?: () => void }) {
  return (
    <span className={`clip-window clip-window--${size}${up || anim !== "idle" ? " is-up" : ""}`} aria-hidden="true">
      <span className="clip-window-in">
        <ClipSprite anim={anim} scale={size === "lg" ? 0.75 : 0.55} onEnd={onEnd} />
      </span>
    </span>
  );
}
