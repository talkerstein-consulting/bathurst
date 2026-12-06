/**
 * THE dither palette — one source for every dither in the build: the
 * section-05 card grounds (./ground.tsx), the wave behind the phone
 * (./dither-ground.tsx) and the stat tiles (./stat-cards.tsx). Six explicit
 * blue steps, light to dark, the last one --steel. Set by the "Everything you
 * need to get online" cards, which had the right hue (client, 2026-12-06).
 *
 * Mirrored as --wave-paper / --wave-ink (its lightest and middle steps) in
 * app/globals.css for the loading state, which cannot read this file.
 */
export const DITHER_PALETTE = ["#C7D4E2", "#9DB2C9", "#7190B0", "#4C6C94", "#2F4A72", "#19254A"];
