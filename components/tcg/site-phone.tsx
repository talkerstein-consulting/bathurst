import { Handset } from "./handset";
import { SiteStrip } from "./site-strip";

/**
 * The device's SECOND state: the business's own site, on a phone.
 *
 * Its pair are ./answer-phone.tsx (an assistant's answer) and ./tools-phone.tsx
 * (that site doing a job). Between them they are the three halves of the
 * stage's claim — you are found, there is somewhere to arrive, and the place
 * you arrive at works. They share a handset (./handset.tsx) so the move between
 * them is a change of CONTENTS and not of device.
 *
 * IT IS THE ACTUAL SITE, AND THE READER SCROLLS IT (./site-strip.tsx): one
 * tall capture of www.bubbysbagels.com at phone width, slid behind the
 * screen's mask by the stage's own progress through this beat. Not a drawing
 * of the page, and no longer a clip either — a clip loops at its own pace
 * while the reader works the stage at theirs, so the page scrolled while the
 * reader was still and sat still while they scrolled.
 *
 * Only the chrome around it is ours, and it is the DEVICE and the BROWSER
 * rather than the site: a status bar and an address field. Nothing inside
 * takes a pointer or a focus; the whole thing is aria-hidden, and the
 * surrounding prose carries the claim.
 *
 * The capture is public/photos/site-home.webp, four screens tall, taken by
 * `node scripts/record-site.mjs strip`. Re-run that when the shop's home
 * page changes.
 */

export function SitePhone() {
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

        {/* the address bar: this is a SITE, and the one thing that says so on a
            phone is the address at the top of it */}
        <div className="site-chrome">
          <span className="site-url">bubbysbagels.com</span>
        </div>

        <SiteStrip src="/photos/site-home.webp" />
      </div>
    </Handset>
  );
}
