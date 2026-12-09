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
 * THE BRONZE RAMP, for the assessment CARD's ground alone (client,
 * 2026-12-09: "make the dither here orange", said of `.as-card`, then "make
 * the orange more attractive, like bronze kinda").
 *
 * IT WAS --orange's OWN HUE FIRST, at exactly the blue ramp's lightnesses
 * (L* 44.8 / 31.2 / 15.6). That is the faithful translation and it read
 * BURNT: a 15.6 dark end in a warm hue is near-black brown, so the corners
 * of the wave went to mud and the whole card looked scorched rather than
 * warm. Bronze is not a hue, it is a LIGHTNESS RANGE and a HUE DRIFT.
 *
 * SO THE RAMP IS LIFTED AND IT TURNS. L* 63 / 43 / 24 — the light end nearly
 * twenty points up on the orange, the dark end eight — and the hue runs 72
 * degrees at the highlight to 48 at the shadow. That drift is the whole
 * trick: a metal's highlight goes yellower and its shadow redder, and a ramp
 * held at one hue reads as paint however warm it is. Chroma peaks in the
 * middle of the range, as a metal's does, and is backed off rather than
 * clipped where sRGB cannot hold it — a clipped step is a different hue,
 * which is what sends a ramp muddy in the first place.
 *
 * BOTH ENDS STAY ON ONE SIDE OF NEUTRAL, which is 309's one recorded rule
 * about this component: 72 and 48 degrees are both warm, so no third hue
 * turns up in the quantised middle steps.
 *
 * NOTHING ON THE CARD STANDS ON THIS GROUND — the heading, the lede, the ask
 * and the meta line are all on the paper Frame — so the lightest step is not
 * carrying type. It holds --ink at 5.22:1 if anything ever has to.
 *
 * IT SITS HERE, beside the blue, because "never give a dither its own
 * colours" is a rule about ONE SOURCE, and a second ramp written inline in
 * the component it is used by is exactly the thing that rule forbids.
 *
 * FLAGGED, and it is the client's call twice over: the build's standing rule
 * is that orange marks OPERABLE elements and nothing decorative is orange
 * (the postcard's airmail stripes were the one exception). A whole dithered
 * ground in bronze is a second, and it is further from --orange than the
 * first cut was. The modal board's dither is still the blue.
 */
export const ORANGE_DITHER = ["#BB9161", "#955626", "#5B2C19"];
