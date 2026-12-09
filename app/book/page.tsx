import type { Metadata } from "next";
import { TopBar } from "@/components/tcg/topbar";
import { Footer } from "@/components/tcg/footer";
import { Booking } from "@/components/tcg/booking";
import { Credentials } from "@/components/tcg/credentials";
import { Clients } from "@/components/tcg/clients";
import "../stage.css";
import "../sections.css";
import "../clients.css";
import "../footer.css";

export const metadata: Metadata = { title: "Book a Consultation — TCG" };

/**
 * /book — THE ASK, ON A PAGE OF ITS OWN.
 *
 * The topbar's one control points here from every screen in the build, and
 * until now it landed on components/tcg/stub.tsx: one honest line saying the
 * flow was not built. It is a real page now, and it is assembled out of the
 * same pieces the home page is made of — there is no second ask, no second
 * set of figures and no second list of what a reader gets.
 *
 * NOT ONE WORD ON IT IS NEW. Every string is already somewhere in this repo
 * and is reused rather than rewritten:
 *
 *   the heading and the lede   the client's own copy deck of 2026-12-08, the
 *                              07 band's ask (components/tcg/sections.tsx).
 *                              The deck gives one ask and this page IS that
 *                              ask, so it says what the deck says.
 *   the calendar               ./booking.tsx — drawn in this build's own
 *                              tokens, showing the agency's real availability
 *                              live. The provider's own widget it replaced is
 *                              still the fallback link under it.
 *   the figures                ./credentials.tsx, read from REVIEW and
 *                              GOOGLE in lib/bathurst/data.ts, each a link
 *                              to the profile it is quoted from.
 *   the quotes                 lib/testimonials.ts, through ./clients.tsx.
 *
 * IT BOOKS (client, 2026-12-08: "should be calendar booking"). The page
 * carried ./book-cta.tsx until then — three fields that lib/book.ts refuses
 * to send — so a page called "Book a Consultation" could not book one. The
 * calendar replaces that form HERE, and with it goes the line admitting
 * nothing was sent: there is no longer anything to admit, because picking a
 * time on this widget drops into the agency's real HighLevel calendar.
 *
 * THE AVAILABILITY IS THE PROVIDER'S, NOT OURS. Nothing on this page states
 * office hours, a response time or a lead time; the widget shows whatever
 * slots the agency's calendar actually offers, in the reader's own timezone,
 * and it shows them because they are true that minute. That is why a calendar
 * could be added where a hand-written availability line could not.
 *
 * STILL DELIBERATELY NOT HERE, and not to be added without the client: a
 * price, a phone number, an address, or any promise about what happens after
 * the call. None of those is in the repo and every one of them is a promise.
 *
 * THE OTHER ROUTE IS STILL DEAD (G23). Every in-page CTA elsewhere in the
 * build is ./book-cta.tsx and still opens the form lib/book.ts refuses — that
 * form tells the reader nothing was sent, and it must never say otherwise.
 * Whether those buttons should now lead here instead is the client's call,
 * because the morphing button is theirs (2026-12-06).
 *
 * TWO THINGS CAME OFF IT ON THE CLIENT'S WORD (2026-12-08).
 *
 *   "remove body text"    the lede under the heading is gone. It was the 07
 *                         band's sentence, and on a page whose whole content
 *                         is a calendar it was three lines of argument
 *                         standing between the ask and the way to answer it.
 *                         The heading still carries the claim.
 *   "remove back button"  the .sec--book-back band is gone. D06 wants a
 *                         visible way back out of every page, and this one
 *                         keeps it: the bar is on the page at every width and
 *                         its roundel and wordmark go home. The band was a
 *                         SECOND way back, under a footer that already links
 *                         everywhere.
 *
 * NO PINNED ASK HERE. app/page.tsx mounts ./pinned-cta.tsx so a phone always
 * has the ask within reach; on this page the ask IS the page, and a second
 * one fixed to the foot would be the same button twice on one screen. The
 * build's rule is one ask at a time.
 */
export default function Book() {
  return (
    <>
      {/* away: the wordmark becomes the link home and the section titles get
          a "/" in front of them. Removing the back button (client,
          2026-12-08) left this page with no route back at all — the bar's
          mark was not a link and the three anchors pointed at sections that
          are not in this document. See ./topbar.tsx. */}
      <TopBar away book={false} />

      {/* data-nohero: THE BAR STARTS COMPACT HERE. The morph in
          app/globals.css exists because the bar GROWS OUT OF the home page's
          hero — --hero-p runs 0 to 1 over the fold, and 0 means the open bar,
          clamp(132px, 17vw, 196px) of it. This page has no hero, so there is
          nothing for the bar to be the big version of, and left alone it
          opened to 236px and stood over the heading: measured at 1280x800,
          the h2 landed at y 150 under a bar that ran to 236. A band already
          reserves the COMPACT bar inside itself (main > .sec), so saying the
          bar is compact is the whole fix. */}
      <main data-nohero>
        {/* THE ASK. The band is the page's own first screen, so it carries
            the heading, the one button and the credentials under it — the
            same order the stage's hero puts them in. */}
        <section className="sec sec--book" aria-labelledby="book-h">
          <div className="sec-in">
            <h2 id="book-h">
              Your neighbourhood knows you. Let the rest of Toronto find you.
            </h2>
            {/* THE CALENDAR ITSELF. No .cta-inline and no pinned ask on this
                page: the thing a reader came for is on the screen, at every
                width, and there is no second copy of it anywhere. */}
            <Booking />

            <Credentials />
          </div>
        </section>

        {/* WHAT OTHER OWNERS SAID. Their own words and their own clips, the
            same band and the same records the home page reads.

            ask={false}: the band carries its own "Book a Consultation" on the
            home page, and that button opens the form lib/book.ts refuses to
            send. On this page the ask is the calendar above, so a second one
            that does not work would be the only broken control on a page
            whose whole job is to take a booking. */}
        <section className="sec sec--testimonials" aria-labelledby="testimonials-h">
          <div className="sec-in">
            <Clients ask={false} />
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
