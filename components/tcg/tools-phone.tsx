import { Handset } from "./handset";
import { SiteClip } from "./site-clip";

/**
 * The device's THIRD state: the site doing a job.
 *
 * Its pair are ./answer-phone.tsx (an assistant's answer) and ./site-phone.tsx
 * (the business's own site). Those two say you are FOUND and that there is
 * somewhere to ARRIVE; this one says the place you arrive at does work. It
 * carries what used to be section 04 of the outline, "Turn online visitors
 * into customers".
 *
 * IT IS THE ACTUAL BUILDER, LIVE (./site-frame.tsx): the shop's own "Build
 * Your Dream Bagel" page, loaded at its own anchor and worked down its length.
 * The configurator on screen is the shop's, running, not a picture of one.
 *
 * AND IT IS THE READER'S. The frame arrives on its own and then takes the
 * pointer (`hands`), so the bagel is built by whoever is reading — in the
 * shop's own configurator, on the shop's own page. We never click it for
 * them: it is cross-origin, no script of this build can reach inside it, and
 * that is exactly why nothing on this screen can be staged.
 *
 * So this one face is NOT aria-hidden, unlike its two neighbours: what is in
 * it is real, operable and reachable by keyboard.
 */

/** THE BUILD, step by step. Four real captures of the live builder on
 *  www.bubbysbagels.com, shot by scripts/shoot-builder-steps.mjs while it drove
 *  the shop's own controls through one real order — empty, then Everything,
 *  then Scallion Cheese, then Nova Lox. The taps land on the builder's own
 *  three tabs, left to right, which is where the picks were actually made. */

export function ToolsPhone({ live = true }: { live?: boolean }) {
  return (
    <Handset>
      <div className="phone-glass phone-glass--site">
        <div className="phone-status">
          <span className="phone-time">11:30</span>
          <span className="phone-meters">
            <svg viewBox="0 0 18 12" className="phone-meter"><path fill="currentColor" d="M1 9h2v3H1zm4-2h2v5H5zm4-3h2v8H9zm4-3h2v11h-2z"/></svg>
            <svg viewBox="0 0 16 12" className="phone-meter"><path fill="currentColor" d="M8 10.5 6 8.3a3 3 0 0 1 4 0zM8 6a5.6 5.6 0 0 0-4 1.6L2.6 6.2a7.6 7.6 0 0 1 10.8 0L12 7.6A5.6 5.6 0 0 0 8 6m0-4a9.6 9.6 0 0 0-6.8 2.8L0 3.6a11.2 11.2 0 0 1 16 0l-1.2 1.2A9.6 9.6 0 0 0 8 2"/></svg>
            <svg viewBox="0 0 26 12" className="phone-meter"><rect x="0.5" y="1.5" width="21" height="9" rx="2.5" fill="none" stroke="currentColor"/><rect x="2" y="3" width="18" height="6" rx="1.2" fill="currentColor"/><path fill="currentColor" d="M23 4.5a2.5 2.5 0 0 1 0 3z"/></svg>
          </span>
        </div>

        <div className="site-chrome">
          <span className="site-url">bubbysbagels.com</span>
        </div>

        <SiteClip src="/video/site-build.mp4" poster="/photos/bubbys/site-build-first.webp" live={live} />
      </div>
    </Handset>
  );
}
