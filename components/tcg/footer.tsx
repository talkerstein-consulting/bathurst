import { FootTabs, type FootSection } from "./foot-tabs";
import { NAV } from "./nav-data";
import { FootReveal } from "./foot-reveal";

/**
 * The footer: light, full bleed across the window.
 *
 * PORTED from the 309 build (its components/tcg/footer.tsx and the "footer"
 * and "foot accordion" blocks of its app/globals.css, which are app/footer.css
 * here). The shape is React Bits Pro's `footer-13` rebuilt on the brand's own
 * tokens: the lockup given the whole of its column, then the link columns,
 * then the line of record. Each band fades up once as it comes into view
 * (./foot-reveal.tsx).
 *
 * The lockup is the real one and assembles itself (./footer-lockup.tsx): the
 * globe turns, settles onto the logo's own graticule, then the wordmark grows
 * out of its centreline. It runs once, when the footer is scrolled to.
 *
 * WHAT 309'S FOOTER CARRIED AND THIS ONE DOES NOT:
 *  - The letter panel across the top. This build already has that card — it is
 *    .postcard (app/stage.css), the same envelope under another name, and it
 *    carries section 07's ask. Two envelopes on one page is one too many.
 *  - 309's four-deep column IA. This site is ONE page with three anchors
 *    (./nav-data.ts). Inventing sub-pages for the columns to point at is the
 *    easiest fabrication there is, so the columns carry what actually exists.
 *
 * PLACEHOLDER: the legal column points nowhere. Those pages do not exist, so
 * the entries are labels rather than links and answer a press with nothing.
 */
const LEGAL = ["Privacy Policy", "Terms & Conditions", "Cookie Policy"];

/**
 * The year of record, as a literal.
 *
 * new Date() here is an unstable value during prerender and Next refuses it.
 *
 * TODO(content): bump this each January.
 */
const YEAR = 2026;

/** The page's own sections, read from the one source the bar reads, plus the
 *  legal column. ./foot-tabs.tsx lays them out as columns on a wide screen and
 *  as tabs on a phone. */
const SECTIONS: FootSection[] = [
  { label: "Explore", items: NAV.map((s) => ({ href: s.href, label: s.label })) },
  { label: "Get in Touch", items: [{ href: "/book", label: "Book a Consultation" }] },
  { label: "Legal & Privacy", items: LEGAL.map((label) => ({ label })) },
];

export function Footer() {
  return (
    <footer className="foot foot--bleed" id="footer">
      <FootReveal className="foot-in">
        <div className="foot-brand">
          {/* THE VERTICAL LOGO, centred and large (client, 2026-12-06): the
              brand's own file, public/brand/tcg-logo-v.svg (from 165 TCG
              assets, "TCG - Logo - L Vertical", coordinates rounded to 0.1).
              Static: the turning globe (./footer-lockup.tsx, kept) is built
              in the horizontal logo's space. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="foot-lockup foot-lockup--v"
            src="/brand/tcg-logo-v.svg"
            alt="Talkerstein Consulting Group"
            width={919}
            height={1028}
            loading="lazy"
            decoding="async"
          />
        </div>

        <FootTabs sections={SECTIONS} />
      </FootReveal>

      <p className="foot-rule">
        <span>© {YEAR} Talkerstein Consulting Group</span>
      </p>
    </footer>
  );
}
