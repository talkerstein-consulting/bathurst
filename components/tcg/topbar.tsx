import Image from "next/image";
import { CalendarDays } from "lucide-react";
import { Cta } from "./cta";
import { MapleLeaf } from "./maple";
import { NAV } from "./nav-data";
import { HeroProgress } from "./hero-progress";

/**
 * The header. There is only one, at every width: the bar itself, opening large
 * over the hero and shrinking into its compact self as the page is scrolled.
 *
 * Ported from the 319 campaign's home page (its app/hero.css drives the shrink
 * and its components/tcg/topbar.tsx holds the markup). Three things that build
 * carries are deliberately NOT here:
 *
 *  · No burger and no megamenu. This is one page with no routes to reach, and
 *    the titles row under the bar already names every section on it.
 *  · No sign-in. There is nothing to sign in to; one conversion, the
 *    appointment, and a second quieter control beside it is a second thing to
 *    decide about.
 *  · No separate masthead below. The thing that grows IS the bar's own logo,
 *    so there is no second header for it to hand off to — which is what made
 *    the campaign page's version a morph rather than a swap.
 *
 * The roundel and the wordmark are inert: the paper's name, not controls.
 *
 * The shrink is a CSS scroll timeline (app/globals.css, `--hero-p`), so it
 * costs no main-thread work. HeroProgress below is the fallback for browsers
 * that have no scroll timeline; everywhere else it does nothing.
 */
export function TopBar({
  bookHref = "/book",
}: {
  /** Where the appointment control goes. A page that holds the booking itself
   *  points this at its own stage instead of the /book route. */
  bookHref?: string;
}) {
  return (
    <header className="topbar">
      <HeroProgress />

      <div className="topbar-in">
        <div className="topbar-l">
          <Image
            className="topbar-icon"
            src="/brand/tcg-icon.svg"
            alt=""
            width={235}
            height={235}
            aria-hidden="true"
            priority
          />
        </div>

        <Image
          className="topbar-word"
          src="/brand/tcg-text.svg"
          alt="TCG"
          width={1032}
          height={232}
          priority
        />

        <div className="topbar-r">
          <Cta
            as="a"
            href={bookHref}
            label="Book a Consultation"
            className="topbar-book"
          >
            <CalendarDays className="glyph topbar-book-icon" aria-hidden="true" />
            <span className="topbar-book-label">Book a Consultation</span>
          </Cta>
        </div>
      </div>

      {/* The section titles stay on screen, the Monocle way: the row is the
          point of a sticky header, so it does not fold away behind a menu. */}
      <nav className="topbar-pages" aria-label="Sections">
        <ul>
          {/* First in the row and not a link: a claim about the business, not a
              destination. D05 — it must not look clickable, so it takes no
              hover, no pointer and no orange; only the leaf's own red. */}
          <li className="pages-flag">
            <MapleLeaf />
            <span>Proudly Canadian Owned</span>
          </li>
          {NAV.map((s) => (
            <li key={s.label}>
              <a href={s.href}>{s.label}</a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
