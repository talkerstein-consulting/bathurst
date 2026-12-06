/**
 * THE SIGNATURE PHRASE under a section's heading (client, 2026-12-06).
 *
 * A short phrase per section in the brand's signature face (--script, Slowly
 * Signature) in brand orange, set on ONE line, centred on the band and sitting
 * BELOW ITS MIDDLE AXIS, tilted so it rises to the right — the shape of
 * something signed across the page rather than typeset into it.
 *
 * It began as one oversized word per band, which read as a watermark; then as
 * a phrase broken over two indented lines, which read as a pull quote. One
 * centred line is the brand book's own treatment, and it is what the client
 * asked for. The hero carries none: its column is full to the fold.
 *
 * It is DECORATION, so:
 *   · aria-hidden, and never the accessible name of anything. The heading it
 *     belongs to already says what the section is.
 *   · absolutely positioned and pointer-events: none, so it cannot move,
 *     cover or catch anything. Adding one to a band changes no measurement.
 *   · placed by the host — every host sets its own --sig-x, --sig-y, --sig-rot
 *     and --sig-size, which is what keeps nine of them from looking stamped.
 *
 * It is also the build's ONE decorative use of orange, against the standing
 * rule that orange marks operable elements only — at the client's call, with
 * the postcard's airmail stripes. Nothing else decorative may take it.
 *
 * The host needs `position: relative` and, where it has its own background or
 * siblings that must stay on top, a `z-index` on those: `.sig` sits on 0.
 */
export function Sig({
  text,
  className,
}: {
  /** The phrase, on one line. */
  text: string;
  className?: string;
}) {
  return (
    <span className={className ? `sig ${className}` : "sig"} aria-hidden="true">
      {text}
    </span>
  );
}
