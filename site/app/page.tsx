import type { Metadata } from "next";
import GoogleFootprint from "@/components/bathurst/GoogleFootprint";
import { Card } from "@/components/tcg/card";
import { Cta } from "@/components/tcg/cta";
import { TopBar } from "@/components/tcg/topbar";

/**
 * The Bathurst Street campaign landing page.
 *
 * The outline is the client's brief, section for section: hero, the problem, the solution,
 * who it is for, how it works, the local connection (which is where the client map lives),
 * pricing, and the closing ask. The copy on the page is the brief's own.
 *
 * It is built on the TCG Site Pro style guide (app/globals.css) and uses only what that
 * build already owns — `.shell` / `.col`, `.sec` / `.sec-head`, `.cap-grid`, `.work-grid`,
 * `.card-row`, the Card, the Cta and the sticky TopBar. No section here has styles of its
 * own; the map section (app/google-footprint.css) is the one piece that does, because it
 * owns its chrome.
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

      <div className="shell shell--bar">
        <main className="col">
          {/* ------------------------------------------------------ 01 · hero -- */}
          <section className="sec" aria-labelledby="hero-h">
            <div className="sec-head sec-head--bare">
              <h1 id="hero-h">Bathurst businesses deserve better websites.</h1>
            </div>
            <p className="sec-lede">
              Professional websites for independent businesses along Bathurst Street. Get
              your business online, showcase what you do, and make it easier for customers
              to reach you.
            </p>
            <div className="cta-row">
              <Cta primary href="#final" label="Get a Website" />
              <Cta href="#solution" label="See What We Build" />
            </div>
          </section>

          {/* --------------------------------------------------- 02 · problem -- */}
          <section className="sec" id="problem" aria-labelledby="problem-h">
            <div className="sec-head">
              <h2 id="problem-h">
                Your customers are looking you up. What are they finding?
              </h2>
            </div>
            <div className="cap-grid">
              {PROBLEMS.map((line) => (
                <div className="cap" key={line}>
                  <p className="cap-title">{line}</p>
                </div>
              ))}
            </div>
            <p className="sec-lede">
              Your business is already established. Your online presence should reflect that.
            </p>
          </section>

          {/* -------------------------------------------------- 03 · solution -- */}
          <section className="sec" id="solution" aria-labelledby="solution-h">
            <div className="sec-head">
              <h2 id="solution-h">Everything your business needs to get online.</h2>
            </div>
            <p className="sec-lede">
              A straightforward website built around how your customers actually interact
              with your business.
            </p>
            <div className="card-row">
              {SOLUTION.map(([title, dek]) => (
                <Card key={title} frame title={title} dek={dek} cta="See an example" href="#final" />
              ))}
            </div>
          </section>

          {/* ------------------------------------------------------- 04 · who -- */}
          <section className="sec" id="who" aria-labelledby="who-h">
            <div className="sec-head">
              <h2 id="who-h">Built for the way local businesses operate.</h2>
            </div>
            <div className="cap-grid">
              {AUDIENCE.map(([title, dek]) => (
                <div className="cap" key={title}>
                  <h3 className="cap-title">{title}</h3>
                  <p className="card-dek">{dek}</p>
                </div>
              ))}
            </div>
            <div className="work-grid">
              {NEEDS.map((line) => (
                <div className="work" key={line}>
                  <p className="work-dek">{line}</p>
                </div>
              ))}
            </div>
            <p className="sec-lede">
              No complicated systems. Just the right tools for your business.
            </p>
          </section>

          {/* ------------------------------------------------------- 05 · how -- */}
          <section className="sec" id="how" aria-labelledby="how-h">
            <div className="sec-head">
              <h2 id="how-h">From idea to live website, without the headache.</h2>
            </div>
            <ol className="cap-grid">
              {STEPS.map(([title, dek], i) => (
                <li className="cap" key={title}>
                  <h3 className="cap-title">
                    {String(i + 1).padStart(2, "0")} — {title}
                  </h3>
                  <p className="card-dek">{dek}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* ----------------------------------------- 06 · local connection -- */}
          {/* The map is this section's evidence: the businesses we already build and run
              work for, on the corridor the campaign is addressed to. */}
          <GoogleFootprint />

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
            <div className="sec-head">
              <h2 id="pricing-h">A proper website. Without an agency-sized project.</h2>
            </div>
            <p className="sec-lede">
              Straightforward website packages for businesses that don’t need a complicated
              build. Clear project scope, transparent pricing, no unnecessary features, and
              optional ongoing support.
            </p>
            <div className="cap-grid">
              {PACKAGES.map(([title, dek]) => (
                <div className="cap" key={title}>
                  <h3 className="cap-title">{title}</h3>
                  <p className="card-dek">{dek}</p>
                </div>
              ))}
            </div>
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
