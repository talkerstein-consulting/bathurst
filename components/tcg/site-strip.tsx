/* eslint-disable @next/next/no-img-element */

/**
 * THE CLIENT'S SITE, SCROLLED BY THE READER.
 *
 * One tall capture of www.bubbysbagels.com at phone width — four screens of
 * it, taken by scripts/record-site.mjs — slid up behind the handset's screen
 * by the stage's own progress through this beat (--face-p, written in
 * components/tcg/stage.tsx).
 *
 * WHY NOT A CLIP, which is what this was. A clip is a second clock: it loops
 * at its own pace while the reader works the stage at theirs, so the page
 * scrolled while the reader was still and sat still while they scrolled. The
 * claim of this face is that the site is somewhere you MOVE THROUGH, and the
 * only honest way to show that is to let the reader move it. On the same
 * number as everything else on the stage, it cannot drift from the heading or
 * from the handset growing in; it scrubs both ways; and it costs one 287kB
 * still instead of a third video decoder on a page that already runs a WebGL
 * wave and the builder's recording.
 *
 * There is no JavaScript here at all. The slide is a transform on a custom
 * property, so with no script, no stage and no scroll timeline it simply
 * shows the top of the home page — which is the right still to be left with.
 *
 * ./tools-phone.tsx is still a RECORDING, and should be: a pointer travelling
 * to a control and the shop's page answering is a sequence of events, not a
 * position, and there is nothing in it to scrub.
 *
 * aria-hidden, like every face: the prose beside the stage carries the claim.
 */
export function SiteStrip({
  src,
  alt = "",
}: {
  src: string;
  alt?: string;
}) {
  return (
    <div className="site-strip" aria-hidden="true">
      <img className="site-strip-img" src={src} alt={alt} decoding="async" />
    </div>
  );
}
