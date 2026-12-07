"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { DITHER_PALETTE } from "./dither-palette";

/**
 * The diagram ground, ported verbatim from 309 (its components/tcg/figures.tsx
 * `Ground` and the `.scene-crop` / `.scene-ground` pair in its app/figures.css).
 *
 * It is NOT the stage's wave. components/tcg/dither-ground.tsx runs the same
 * React Bits Dither animated, two-ended, behind the handset; this one is the
 * CARD ground: six explicit steps, bayer screen, frozen, and cropped.
 *
 * THE PALETTE is passed as explicit steps rather than left to quantise toward
 * a wave colour, which is what put a green cast in the hero: Sea Breeze's green
 * channel is its highest, so the middle steps landed on the green side of
 * neutral. Every step below is on the BLUE side by construction — blue channel
 * highest, then green, then red, at all six.
 *
 * It starts at a mid blue rather than at paper: a ramp that reached near-white
 * left anything white on it with nothing to sit against, and the card stopped
 * floating and started looking like a hole.
 *
 * FOUR DIFFERENT FIELDS, ONE SET OF SETTINGS. Every card gets the same
 * pixelSize, scale, frequency and amplitude; they differ because each is a
 * different CROP of that one field. The canvas is rendered half as large again
 * as the slot and slid to a different corner per card, so the grain and the ink
 * are the same stock everywhere and only the weather in view changes. With
 * `disableAnimation` the shader's clock is frozen at zero, so the field is a
 * pure function of position and the crop is the only lever that varies the
 * picture without varying the settings.
 */

/**
 * Only the props these grounds set.
 *
 * Dither ships as plain JS, so TypeScript infers its props from the defaults,
 * which leaves the undefaulted ones looking required. One declaration is
 * cheaper than passing meaningless values to every ground.
 */
type DitherProps = {
  className?: string;
  palette?: string[];
  ditherMode?: string;
  pixelSize?: number;
  scale?: number;
  waveSpeed?: number;
  waveFrequency?: number;
  waveAmplitude?: number;
  contrast?: number;
  brightness?: number;
  disableAnimation?: boolean;
  intro?: boolean;
  enableMouseInteraction?: boolean;
  clickRipple?: boolean;
};

/**
 * Client only. Dither is WebGL: it has no server rendering to do, and imported
 * straight it resolves to nothing during prerender and takes the page down.
 *
 * D07: the fallback is the plate the slot already sits on, at the slot's own
 * size, rather than a gap that collapses when the canvas arrives.
 */
const Dither = dynamic(
  () =>
    import("@/components/Dither") as Promise<{ default: ComponentType<DitherProps> }>,
  { ssr: false, loading: () => <div className="scene-ground" aria-hidden="true" /> },
);

/** Six steps, blue side of neutral at every one (B > G > R all the way down). */
const PALETTE = DITHER_PALETTE;

const CROPS: Array<[string, string]> = [
  ["-4%", "-6%"],
  ["-38%", "-12%"],
  ["-10%", "-40%"],
  ["-42%", "-36%"],
  ["-24%", "-24%"],
];

/**
 * ONE GPU CONTEXT PER GROUND, AND THERE ARE SEVEN OF THESE ON THE PAGE.
 *
 * Measured on a 375px screen: eleven live WebGL contexts, seven of them these
 * card grounds, 1.14M shaded pixels in all — every one of them off screen at
 * the top of the page. They are not a CPU cost, because Dither's own observer
 * stops the loop when a canvas is not in view, and in any case these grounds
 * are FROZEN (`disableAnimation` below): the clock never advances and the
 * field is a pure function of position. They are a MEMORY cost. Mobile Safari
 * keeps a small ceiling on simultaneous WebGL contexts and drops the oldest
 * under pressure — a dropped context is a blank card, and it is the kind of
 * failure that only shows up on a real phone with other tabs open.
 *
 * So a ground holds a context only while it is within a screen of the
 * viewport. The row of cards scrolls sideways and shows about one card at a
 * time on a phone, so this is two or three contexts instead of seven.
 *
 * Unmounting is safe here precisely BECAUSE the ground is frozen: there is no
 * animation position to lose, the first frame is the whole picture, and the
 * placeholder it falls back to is the plate the slot already sits on, so
 * there is no gap and nothing moves.
 */
function useNear(ref: React.RefObject<HTMLElement | null>) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => setNear(es.some((e) => e.isIntersecting)),
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return near;
}

export function Ground({
  seed = 0,
  at,
}: {
  seed?: number;
  /** An explicit crop, overriding the seed's. */
  at?: [string, string];
}) {
  const [gx, gy] = at ?? CROPS[seed % CROPS.length];
  const crop = useRef<HTMLDivElement>(null);
  const near = useNear(crop);
  return (
    <div
      ref={crop}
      className="scene-crop"
      style={{ "--gx": gx, "--gy": gy } as React.CSSProperties}
      aria-hidden="true"
    >
      {!near ? (
        <div className="scene-ground" />
      ) : (
      <Dither
        className="scene-ground"
        palette={PALETTE}
        ditherMode="bayer"
        /* 309's grain, to the value: pixelSize 1, scale 1, frequency 0.7,
           amplitude 0.6, contrast and brightness flat. Identical on every
           card — the crop above is what differs. */
        pixelSize={1}
        scale={1}
        waveFrequency={0.7}
        waveAmplitude={0.6}
        contrast={1}
        brightness={0}
        disableAnimation
        intro={false}
        enableMouseInteraction={false}
        clickRipple={false}
      />
      )}
    </div>
  );
}
