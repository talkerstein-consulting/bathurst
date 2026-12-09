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

/**
 * THE ORANGE RAMP, for the assessment CARD's ground alone (client,
 * 2026-12-09: "make the dither here orange", said of `.as-card`).
 *
 * IT IS DERIVED, NOT PICKED. Three steps at EXACTLY the lightness of the blue
 * ramp's darkest three — L* 44.8 / 31.2 / 15.6, measured off #4C6C94,
 * #2F4A72, #19254A — carrying the hue and chroma of the build's own --orange
 * (#B3530E, L* 46.7, hue 56 degrees). So the wave quantises over the same
 * lightness structure it always did and only the hue has moved; chroma comes
 * down with lightness, or the darkest step leaves sRGB and clips to brown.
 * The lightest step carries paper (#F3F7F3) at 4.99:1, which clears AA and is
 * better than --orange itself manages (4.67:1).
 *
 * IT SITS HERE, beside the blue, because "never give a dither its own
 * colours" is a rule about ONE SOURCE, and a second ramp written inline in
 * the component it is used by is exactly the thing that rule forbids.
 *
 * FLAGGED, and it is the client's call twice over: the build's standing rule
 * is that orange marks OPERABLE elements and nothing decorative is orange
 * (the postcard's airmail stripes were the one exception). A whole dithered
 * ground in orange is a second. The modal board's dither is still the blue.
 */
export const ORANGE_DITHER = ["#AB500F", "#753911", "#3C200D"];
