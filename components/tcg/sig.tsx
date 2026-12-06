/**
 * THE SIGNATURE WORD behind a headline (client, 2026-12-06).
 *
 * One oversized word per section, written in the brand's signature face
 * (--script, Slowly Signature) in brand orange, sitting BEHIND everything
 * else in its band. It is the one word the section is about — "Beyond",
 * "Discover", "Craft" — not a second heading and not a label: it is read
 * the way a watermark is read, after the words that carry the meaning.
 *
 * It is DECORATION, so:
 *   · aria-hidden, and never the accessible name of anything. The heading it
 *     sits behind already says what the section is.
 *   · absolutely positioned and pointer-events: none, so it cannot move,
 *     cover or catch anything. Adding one to a band changes no measurement.
 *   · placed by the host, not by itself — every host sets its own --sig-x,
 *     --sig-y, --sig-rot and --sig-size, which is what makes the placement
 *     look hand-done rather than nine words parked in nine identical spots.
 *
 * It is also the build's ONE decorative use of orange, against the standing
 * rule that orange marks operable elements only — at the client's call, with
 * the postcard's airmail stripes. Nothing else decorative may take it.
 *
 * The host needs `position: relative` and, where it has its own background or
 * siblings that must stay on top, a `z-index` on those: `.sig` sits on 0.
 */
export function Sig({ word, className }: { word: string; className?: string }) {
  return (
    <span className={className ? `sig ${className}` : "sig"} aria-hidden="true">
      {word}
    </span>
  );
}
