import type { Metadata } from "next";
import { BathurstMap } from "@/components/bathurst/GoogleFootprint";
import { HeroStage } from "@/components/bathurst/HeroStage";
import { Cta } from "@/components/tcg/cta";
import { FeatureRail } from "@/components/tcg/feature-rail";
import { TopBar } from "@/components/tcg/topbar";
import "./hero.css";

/**
 * The Bathurst Street campaign landing page.
 *
 * The outline is the client's brief, section for section: hero, the problem, the solution,
 * who it is for, how it works, the local connection, pricing, and the closing ask. The copy
 * on the page is the brief's own.
 *
 * The one departure from that outline: the client map sits in the HERO, beside the
 * headline, rather than opening the local-connection section. It is the only evidence the
 * page has -- the businesses on this corridor we already work for -- and it earns its place
 * next to the claim it supports. See app/hero.css for the split, and
 * components/bathurst/GoogleFootprint.tsx for the map itself.
 *
 * It is built on the TCG Site Pro style guide (app/globals.css) and uses only what that
 * build already owns — `.shell` / `.col`, `.sec` / `.sec-head`, the Cta, the sticky TopBar
 * and the build's own sideways rail (components/tcg/feature-rail.tsx). Every list section
 * below the hero is that rail: the cards run off both screen edges, chevrons beside the
 * heading step them one card at a time on a desktop, and the phone gets the build's
 * one-card swipe tray, where the next card peeking in at the edge is the affordance. Two pieces carry styles of their
 * own: the hero (app/hero.css), which opens the bar's logo and the headline large and
 * shrinks them into the bar as the page scrolls, and the map (app/google-footprint.css),
 * which owns its chrome.
 *
 * The navigation is the build's: the condensed bar, shown from the first paint the way the
 * other campaign page shows it (app/check/page.tsx), reading components/tcg/nav-data.ts —
 * now pointed at this page's own anchors.
 *
 * PLACEHOLDER: no photography is placed yet. The brief asks for real Bathurst streetscape
 * and storefront pictures; until those are shot or licensed, every card's art slot is the
 * empty plate the build leaves for a picture that has not arrived. PLACEHOLDER
 * DESTINATIONS: the CTAs point at the closing section, not at a quote flow, because that
 * flow is not built. Pricing names the three packages and carries no figures — the brief
 * gives none, and a price on a page is a promise.
 */
export const metadata: Metadata = {
  title: "Websites for Bathurst Street businesses — TCG",
  description:
    "Professional websites for independent businesses along Bathurst Street. Get your business online, show what you do, and make it easier for customers to reach you.",
};

/** 03 — what the website does for the business. The art slots are empty: see the note above. */
const SOLUTION: Array<[string, string]> = [
  ["Professional design", "A polished website that represents your business."],
  ["Services & products", "Show customers what you sell and offer."],
  ["Customer inquiries", "Let customers call, email or send inquiries."],
  ["Local visibility", "Location, hours, directions and contact details."],
];

/** 04 — the four kinds of business the campaign is aimed at. */
const AUDIENCE: Array<[string, string]> = [
  ["Cafés & restaurants", "Menus, locations, reservations and inquiries."],
  ["Personal services", "Barbers, salons, spas and wellness providers."],
  ["Retail & specialty shops", "Product catalogues, opening hours and store information."],
  ["Local service businesses", "Contractors, repair shops and professional services."],
];

/** 04 — and the jobs they come with. */
const NEEDS = [
  "Restaurants that need an online menu.",
  "Shops that want to showcase their products.",
  "Salons that need service listings and booking links.",
  "Contractors who need a place to showcase their work.",
  "New businesses preparing to open their doors.",
];

/** 02 — what a customer finds today. */
const PROBLEMS = [
  "A Facebook page instead of a proper website.",
  "An outdated website that doesn’t reflect your business.",
  "No clear menu, service list or pricing information.",
  "Customers having to message just to ask basic questions.",
];

/** 05 — three steps, numbered, in the brief's own words. */
const STEPS: Array<[string, string]> = [
  ["Tell us about your business", "What you do, what you offer and what customers need to know."],
  ["We build your website", "We handle the design, development and setup."],
  ["Review and launch", "Check everything, approve the website and go live."],
];

/** 07 — the three packages. No figures: the brief gives none. */
const PACKAGES: Array<[string, string]> = [
  ["Starter", "One-page business website, contact details, services and map."],
  ["Business", "Multi-page website, service listings, galleries and inquiry forms."],
  ["Storefront", "Product catalogue, product pages and basic online selling."],
];

export default function Page() {
  return (
    <>
      {/* The condensed bar is this page's header at every width: a campaign page has no
          full masthead for it to replace, so it is shown from the first paint. */}
      <TopBar always bookHref="#final" />

      <div className="shell shell--bar shell--hero">
        <main className="col">
          {/* ------------------------------------------------------ 01 · hero -- */}
          <section className="sec sec--hero" aria-labelledby="hero-h">
            {/* The stage is the hero's SCROLL LENGTH, and nothing else. The sticky box
                inside it is what is actually seen: it holds the first screen still while
                the page scrolls past, and that scroll is what drives the opening. */}
            <HeroStage>
              <div className="hero-sticky">
                <div className="hero-copy">
                  <div className="sec-head sec-head--bare">
                    <h1 id="hero-h">Bathurst businesses deserve better websites.</h1>
                  </div>
                  {/* The lede's first sentence, promoted: it is the offer in one line, and
                      under a headline that is an opinion it is the thing that says what
                      this actually is. What follows it is the rest of the old lede. */}
                  <h2 className="hero-sub">
                    Professional websites for independent businesses along Bathurst Street.
                  </h2>
                  <p className="sec-lede">
                    Get your business online, showcase what you do, and make it easier for
                    customers to reach you.
                  </p>
                  <div className="cta-row">
                    <Cta primary href="#final" label="Get a Website" />
                    <Cta href="#solution" label="See What We Build" />
                  </div>
                </div>

                {/* The campaign's one piece of evidence, beside the claim rather than eight
                    sections below it: the businesses on this corridor that we already build
                    and run work for. It opens in the column beside the headline and takes
                    the whole screen as the page is scrolled -- the copy rides up and out,
                    the map pushes out to full bleed. It sizes its chrome from its own box,
                    so it is right at both ends and everywhere between
                    (app/hero.css, app/google-footprint.css). */}
                <div className="hero-map">
                  {/* `revealOnScroll`: as the stage is scrolled the camera walks in from
                      the opening fit to Bathurst Street, so the takeover arrives somewhere
                      instead of only getting bigger. It stops at the first real touch of
                      the map. */}
                  <BathurstMap revealOnScroll />
                </div>
              </div>
            </HeroStage>
          </section>

          {/* --------------------------------------------------- 02 · problem -- */}
          <section className="sec" id="problem" aria-labelledby="problem-h">
            <FeatureRail
              headClass="sec-head sec-head--rail"
              heading={
                <h2 id="problem-h">
                  Your customers are looking you up. What are they finding?
                </h2>
              }
              rowClass=""
              rowTag="ul"
              prev="Previous"
              next="More"
            >
              {PROBLEMS.map((line) => (
                <li className="cap" key={line}>
                  <p className="cap-title">{line}</p>
                </li>
              ))}
            </FeatureRail>
            <p className="sec-lede">
              Your business is already established. Your online presence should reflect that.
            </p>
          </section>

          {/* -------------------------------------------------- 03 · solution -- */}
          <section className="sec" id="solution" aria-labelledby="solution-h">
            {/* These were Cards, and they were wrong four ways over. Each one ran 435px
                tall with ~280px of it an EMPTY GREY PLATE -- the art slot, with no picture
                to put in it -- so a one-line feature statement sat squashed in the bottom
                third of a box that was mostly nothing. They wore `card--framed`, the double
                stroke this build reserves for boxes you OPERATE (see components/tcg/card.tsx);
                nothing here is operable. They were framed cards inside a plain .card-row, so
                they drew their own frame AND the row's hairline between them, which
                app/globals.css calls out by name as one divider too many. And all four
                carried the same CTA to the same anchor -- four identical buttons in a row.

                Four one-line capabilities are what .cap-grid is for, and it is what 04 and 07
                on this page already use. No art slot to leave empty, no frame, no CTA. */}
            <FeatureRail
              headClass="sec-head sec-head--rail"
              heading={<h2 id="solution-h">Everything your business needs to get online.</h2>}
              rowClass=""
              rowTag="ul"
              prev="Previous"
              next="More"
            >
              {SOLUTION.map(([title, dek]) => (
                <li className="cap" key={title}>
                  <h3 className="cap-title">{title}</h3>
                  <p className="card-dek">{dek}</p>
                </li>
              ))}
            </FeatureRail>
            <p className="sec-lede">
              A straightforward website built around how your customers actually interact
              with your business.
            </p>
          </section>

          {/* ------------------------------------------------------- 04 · who -- */}
          <section className="sec" id="who" aria-labelledby="who-h">
            <FeatureRail
              headClass="sec-head sec-head--rail"
              heading={<h2 id="who-h">Built for the way local businesses operate.</h2>}
              rowClass=""
              rowTag="ul"
              prev="Previous"
              next="More"
            >
              {AUDIENCE.map(([title, dek]) => (
                <li className="cap" key={title}>
                  <h3 className="cap-title">{title}</h3>
                  <p className="card-dek">{dek}</p>
                </li>
              ))}
            </FeatureRail>
            {/* These were in .work-grid -- the two-up SELECTED WORK grid -- as deks with
                no titles, which left five items in two columns and used the project
                component for a list of jobs. The capability row is the right shape for
                them, five across (app/globals.css, .cap-grid--5). */}
            {/* NOT a rail: five jobs under a four-card row, and the rail is driven by
                its section's chevrons -- this list has no heading of its own to hang
                them on. .cap-grid--5 holds all five across at once, and the phone
                stacks them. */}
            <ul className="cap-grid cap-grid--5">
              {NEEDS.map((line) => (
                <li className="cap" key={line}>
                  <p className="card-dek">{line}</p>
                </li>
              ))}
            </ul>
            <p className="sec-lede">
              No complicated systems. Just the right tools for your business.
            </p>
          </section>

          {/* ------------------------------------------------------- 05 · how -- */}
          <section className="sec" id="how" aria-labelledby="how-h">
            <FeatureRail
              headClass="sec-head sec-head--rail"
              heading={<h2 id="how-h">From idea to live website, without the headache.</h2>}
              rowClass="card-row--3"
              rowTag="ol"
              prev="Previous step"
              next="Next step"
            >
              {STEPS.map(([title, dek], i) => (
                <li className="cap" key={title}>
                  <h3 className="cap-title">
                    {String(i + 1).padStart(2, "0")} — {title}
                  </h3>
                  <p className="card-dek">{dek}</p>
                </li>
              ))}
            </FeatureRail>
          </section>

          {/* ----------------------------------------- 06 · local connection -- */}
          {/* The map that used to open this section is in the hero now (01). What is left
              here is the claim it was evidence for. */}
          <section className="sec" id="local" aria-labelledby="local-h">
            <div className="sec-head">
              <h2 id="local-h">Made for the neighbourhood. Built for your customers.</h2>
            </div>
            <p className="sec-lede">
              Bathurst Street is home to independent shops, cafés, restaurants and service
              businesses. From the Annex and Seaton Village to Kensington and King West,
              local businesses give Toronto its character. We want to help more of them have
              a proper place online.
            </p>
          </section>

          {/* --------------------------------------------------- 07 · pricing -- */}
          <section className="sec" id="pricing" aria-labelledby="pricing-h">
            <FeatureRail
              headClass="sec-head sec-head--rail"
              heading={<h2 id="pricing-h">A proper website. Without an agency-sized project.</h2>}
              rowClass="card-row--3"
              rowTag="ul"
              prev="Previous package"
              next="More packages"
            >
              {PACKAGES.map(([title, dek]) => (
                <li className="cap" key={title}>
                  <h3 className="cap-title">{title}</h3>
                  <p className="card-dek">{dek}</p>
                </li>
              ))}
            </FeatureRail>
            <p className="sec-lede">
              Straightforward website packages for businesses that don’t need a complicated
              build. Clear project scope, transparent pricing, no unnecessary features, and
              optional ongoing support.
            </p>
            <div className="cta-row">
              <Cta primary href="#final" label="Get a Website Quote" />
            </div>
          </section>

          {/* ------------------------------------------------- 08 · final ask -- */}
          <section className="sec sec--final" id="final" aria-labelledby="final-h">
            <div className="sec-head">
              <h2 id="final-h">Ready to give your business a proper online home?</h2>
            </div>
            <p className="sec-lede">
              Tell us what your business does. We’ll help you figure out what kind of website
              you actually need.
            </p>
            <div className="cta-row">
              <Cta primary href="/book" label="Let’s Get Your Website Online" />
            </div>
          </section>
        </main>
      </div>
    </>
  );
}
