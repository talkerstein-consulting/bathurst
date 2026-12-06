"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { DITHER_PALETTE } from "./dither-palette";

/** Only the props this build actually sets. */
type DitherProps = {
  className?: string;
  waveSpeed?: number;
  waveFrequency?: number;
  waveAmplitude?: number;
  palette?: string[];
  backgroundColor?: number[];
  colorNum?: number;
  ditherMode?: string;
  scale?: number;
  contrast?: number;
  brightness?: number;
  mouseEffect?: string;
  pixelSize?: number;
  enableMouseInteraction?: boolean;
  clickRipple?: boolean;
  mouseRadius?: number;
  mouseStrength?: number;
  trail?: number;
  intro?: boolean;
};

/**
 * The dither wave, ported from 309 (its components/tcg/hero-ground.tsx), which
 * installed it from `@react-bits/Dither-JS-CSS` — the same registry item this
 * project now holds at components/Dither.jsx.
 *
 * Dither ships as plain JS, so TypeScript infers its props from the defaults,
 * which leaves the undefaulted ones looking required and types the colours as
 * number[] though the component also parses CSS strings. One typed boundary
 * here is cheaper than editing a file the registry overwrites on reinstall.
 *
 * WebGL, so client-only: rendering it on the server buys nothing and costs a
 * hydration mismatch. D07 gives it a loading state inside its own box — the
 * paper it quantises down to, so nothing flashes when the canvas arrives.
 */
const Dither = dynamic(
  () =>
    import("@/components/Dither") as Promise<{
      default: ComponentType<DitherProps>;
    }>,
  {
    ssr: false,
    loading: () => <div className="dither-wait" aria-hidden="true" />,
  },
);


/* The pair the wave quantises BETWEEN, and the one rule 309 records about this
   component: both ends must sit on the same side of neutral, or a third hue
   turns up in the middle steps and the wave goes muddy. 309's pair led on
   GREEN, which is why the band read as a green cast and not as this build.

   The pair is now the brand's own: Steel Blue over Sea Breeze. INK is --steel
   walked UP in value at its own hue, so it is the page's own blue in light
   rather than a new colour in the system; PAPER is --sea given the same
   steel cast, which puts blue highest in both ends and keeps the rule. The
   wave is therefore made of two brand colours and no third one.

   FLAGGED, D00.3: the pair is carried as --wave-ink / --wave-paper in
   app/globals.css for the loading state to use, and duplicated here because
   this component reads them in JS and cannot see the stylesheet. Retune the
   two together. */
/* SUPERSEDED (2026-12-06): the wave now takes THE palette
   (./dither-palette.ts), the same six steps as every other dither, at the
   client's call. The two-colour pair above is history. */

export function DitherGround({
  palette = DITHER_PALETTE,
  pixelSize = 1,
  colorNum = 5,
  waveFrequency = 0.7,
}: {
  /* Steps of THE palette, light to dark. A tile with white type on it takes
     the dark end (./stat-cards.tsx); never a colour from outside the list. */
  palette?: string[];
  /* Coarser and fewer steps for a small tile (./stat-cards.tsx); the wave
     behind the phone keeps the defaults. */
  pixelSize?: number;
  colorNum?: number;
  waveFrequency?: number;
} = {}) {
  return (
    /* The canvas is WRAPPED rather than handed .dither-ground directly.
       Dither.css sets `.dither-container { position: relative; height: 100% }`
       on whatever element carries its className, and component CSS is injected
       after globals — so an absolutely positioned class on the same element
       loses the cascade and the canvas collapses to zero height. The wrapper
       is positioned; the container fills a real height inside it. */
    <div className="dither-ground" aria-hidden="true">
      <Dither
        palette={palette}
        colorNum={colorNum}
        ditherMode="bayer"
        pixelSize={pixelSize}
        scale={1}
        waveSpeed={0.04}
        waveFrequency={waveFrequency}
        waveAmplitude={0.6}
        contrast={1}
        brightness={0}
        mouseEffect="ripple"
        mouseRadius={0.24}
        mouseStrength={0.55}
        trail={0.5}
        enableMouseInteraction
        clickRipple
        intro={false}
      />
    </div>
  );
}
