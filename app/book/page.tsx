import type { Metadata } from "next";
import { ChevronLeft } from "lucide-react";
import { TopBar } from "@/components/tcg/topbar";
import { Footer } from "@/components/tcg/footer";
import { BookCta } from "@/components/tcg/book-cta";
import { Credentials } from "@/components/tcg/credentials";
import { Clients } from "@/components/tcg/clients";
import { Cta } from "@/components/tcg/cta";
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
 *   the button                 ./book-cta.tsx, the build's one CTA.
 *   the figures                ./credentials.tsx, read from REVIEW and
 *                              GOOGLE in lib/bathurst/data.ts, each a link
 *                              to the profile it is quoted from.
 *   the quotes                 lib/testimonials.ts, through ./clients.tsx.
 *
 * WHAT IS DELIBERATELY NOT HERE, and must not be added without the client:
 * a response time, a price, an availability window, a calendar, office hours,
 * a phone number or an address. None of those is in the repo, every one of
 * them is a promise, and a booking page is the single worst place on a site
 * to invent one. TODO(content): if the client wants any of them, they come
 * from the client.
 *
 * SENDING IS STILL NOT CONNECTED (G23). lib/book.ts refuses, ./book-cta.tsx
 * reports that nothing was sent, and the line under the heading says so
 * before a reader types anything rather than after. Nothing on this page may
 * show success until there is somewhere real for a request to go.
 *
 * NO PINNED ASK HERE. app/page.tsx mounts ./pinned-cta.tsx so a phone always
 * has the ask within reach; on this page the ask IS the page, and a second
 * one fixed to the foot would be the same button twice on one screen. The
 * build's rule is one ask at a time.
 */
export default function Book() {
  return (
    <>
      <TopBar />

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
            <p className="sec-lede">
              Build a stronger digital presence, reach beyond your regular
              customers, and give more people a reason to choose your business.
            </p>

            {/* THE HONEST LINE, before the form rather than after it. It is
                the same fact components/tcg/stub.tsx carried on this route
                and lib/book.ts enforces; a reader should know it before they
                type, not when they press send. */}
            <p className="book-note">
              Requests are not connected to us yet, so nothing typed here is
              sent anywhere.
            </p>

            {/* NO .cta-inline HERE. That class means "the pinned ask takes
                over on a phone" and app/sections.css hides it under 900px.
                This page mounts no pinned ask (see above), so the button has
                to be the button at every width. */}
            <BookCta />

            <Credentials />
          </div>
        </section>

        {/* WHAT OTHER OWNERS SAID. Their own words and their own clips, the
            same band and the same records the home page reads. */}
        <section className="sec sec--testimonials" aria-labelledby="testimonials-h">
          <div className="sec-in">
            <Clients />
          </div>
        </section>

        {/* A VISIBLE WAY BACK (D06). Every page, modal and popup in this
            build has one; this is a page, so it has one too. */}
        <section className="sec sec--book-back">
          <div className="sec-in">
            <Cta as="a" href="/" label="Back to the home page">
              <ChevronLeft className="glyph sm" aria-hidden="true" />
              Back
            </Cta>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
