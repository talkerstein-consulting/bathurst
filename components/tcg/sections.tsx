import { BookCta } from "./book-cta";
import { Sig } from "./sig";
import { Row } from "./row";
import { Frame } from "./frame";
import { Clients } from "./clients";
import { Ground } from "./ground";
import { BathurstMap } from "@/components/bathurst/GoogleFootprint";
import { Projects } from "./projects";
import { IncUi, type IncId } from "./inc-ui";

/**
 * WIREFRAME — sections 03 to 07 of the outline.
 *
 * It is a wireframe in one respect only: every picture is a labelled empty
 * box (`.wf`) saying what belongs in it, because no art has been chosen. The
 * structure, the type, the spacing and the behaviour are the real ones — a
 * wireframe drawn in a different system than the one it is a wireframe for
 * tells you nothing about whether the page works.
 *
 * The headings and body copy are the outline's, verbatim. Where the outline
 * names a set without listing it — "Website design, domain, hosting, search
 * visibility, contact forms, analytics, and technical support" — the set is
 * broken into its cards and a line written for each, which is what "expound
 * on cards if necessary" asks for. Those lines are the only copy here that is
 * not from the outline, and they are flagged in the completion report.
 *
 * The client cards carry no client names. There are none on hand, and a
 * plausible-looking list of businesses we have "helped establish" would be a
 * fabrication of exactly the kind that is easiest to leave in by accident.
 */

/** 05 — the outline's list, one card each. The lines are written, not quoted. */
const INCLUDED: { id: IncId; title: string; body: string }[] = [
  { id: "design", title: "Website Design", body: "A custom website built around your business." },
  { id: "domain", title: "Domain", body: "Your own professional web address." },
  { id: "hosting", title: "Hosting", body: "Secure, backed-up, reliable hosting." },
  { id: "search", title: "Search Visibility", body: "Set up for Google, Maps, and AI search." },
  { id: "forms", title: "Contact Forms", body: "Get enquiries straight to your inbox." },
  { id: "analytics", title: "Analytics", body: "See who visits and what they do." },
  { id: "support", title: "Technical Support", body: "Help when you need updates or changes." },
];



export function Sections() {
  return (
    <>
      {/* 03 · digital storefront is no longer a band of its own: it is the
          stage's second claim, said by the heading and shown by the phone
          (components/tcg/stage.tsx). Repeating it here would be the same
          sentence twice in two screens. */}

      {/* 04 · "Turn online visitors into customers" is no longer a band.
          It is the stage's THIRD claim — "Make your website work for your
          business" — said by the morphing heading with the phone showing an
          order being taken under it, which is what its three cards (showcase,
          engage, convert) were describing in words. */}

      {/* ========================================= 05 · what's included === */}
      <section className="sec" id="included" aria-labelledby="inc-h">
        <div className="sec-in">
          <Row
            label="inclusions"
            count={INCLUDED.length}
            heading={
              <div className="sec-copy">
                <h2 id="inc-h">Everything to get your business online.</h2>
                <p className="sec-lede">
                  Design, domain, hosting, search setup, contact forms, analytics, and ongoing support. Ready from day one.
                </p>
                <BookCta className="cta-inline" />
              </div>
            }
          >
            {INCLUDED.map((i, n) => (
              <Frame as="article" className="slot card card--inc" key={i.id}>
                {/* The diagram ground, ported from 309 (./ground.tsx): six
                    explicit blue steps on a bayer screen, frozen, and a
                    different CROP of the one field per card. It replaces the
                    dashed "Diagram" placeholder. */}
                <div className="card-art card-art--fig">
                  <Ground seed={n} />
                  {/* The interface for this inclusion, overlaid on the
                      ground (./inc-ui.tsx). */}
                  <IncUi id={i.id} />
                </div>
                <div className="card-body">
                  <h3 className="card-title">{i.title}</h3>
                  <p className="card-dek">{i.body}</p>
                </div>
              </Frame>
            ))}
          </Row>
          {/* BELOW THE CARDS (client, 2026-12-06), so it reads after the row
              rather than against the heading. */}
          <Sig text="Everything Starts Somewhere" className="sig--inc" />
        </div>
      </section>

      {/* ============================================ project reel ======== */}
      {/* The renderings, before the map: what the work looks like, then
          where it is (./projects.tsx). */}
      <Projects />

      {/* ========================================= 06 · client showcase === */}
      {/* The real slider, ported from 319 (components/tcg/clients.tsx and the
          clients block of its globals.css, now app/clients.css). Seven named
          businesses, each with the words they gave and the video they sat
          for — see lib/testimonials.ts. The placeholder "Client 01-04" cards
          it replaces were the one fabrication this page was still carrying.

          NO PLATE under it. The band is the page's own paper: the cards are
          dark collectibles and a second ground behind them put a box inside a
          box. */}
      <section className="sec sec--map" id="clients" aria-labelledby="footprint-h">
        <Sig text="Rooted. Growing. Connected." className="sig--map" />
        <div className="sec-in">
          {/* The map opens the band: 319's Google Maps client map
              (components/bathurst/GoogleFootprint.tsx — BathurstMap, its section
              wrapper left behind because this band already has a heading).
              Google draws the ground; we draw our own pins, the industry rail,
              the docked sheet and the control column on top. Its CSS is
              app/google-footprint.css and the key is NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
              in .env.local. The three.js engine 319 also carries is NOT here. */}
          {/* The map's own heading. The band carries two now — this, and the
              slider's "Good work speaks for itself." below it — because they
              are two different claims: where the work is, and what it was
              like. Both use the house `.sec-copy` head. */}
          {/* The heading is the frame's LEGEND: it sits on the top line of the
              double border, which carries on round the map and comes back to
              the other side of the title. The hairline out of each end of the
              heading and the line round the map are one line — that is the
              whole point of setting it this way, and it is why the heading no
              longer draws rules of its own (.h-rule). */}
          {/* The heading comes FIRST in the markup: on a desktop it is placed
              on the frame's top line whatever its order, and on a phone it
              stands above the map, as a heading should — after it, it read as
              a caption under the map. */}
          <div className="map-block">
            <h2 className="map-legend" id="footprint-h">
              From Bathurst to Toronto and beyond.
            </h2>
            <Frame className="map-frame">
              <BathurstMap />
            </Frame>
          </div>
        </div>
      </section>

      {/* The testimonials are their own band now. Every band is one screen
          (app/sections.css, "one screen per band"), and the map and the
          slider together were two. */}
      <section className="sec sec--testimonials" aria-labelledby="testimonials-h">
        <div className="sec-in">
          <Clients />
        </div>
      </section>

      {/* ============================================== 07 · final CTA ==== */}
      {/* The ask is set on the postcard ported from 319 — an airmail border
          round an opaque sheet. It is the one band on the page that is a
          drawn object rather than a stretch of paper, which is what makes it
          read as the end. */}
      <section className="sec sec--ask" aria-labelledby="ask-h">
        <div className="sec-in">
          <div className="postcard">
            <div className="postcard-sheet">
              <h2 id="ask-h">Give your business room to grow.</h2>
              <p className="sec-lede">
                Build your digital storefront and make it easier for customers to find and choose you.
              </p>
              <BookCta />
              {/* BELOW THE CTA and CROPPED BY THE ENVELOPE (client,
                  2026-12-06): it lives inside the postcard's sheet, which
                  clips, so the phrase runs out under the airmail border and
                  is cut by it. */}
              <Sig text="Make Your Next Move" className="sig--ask" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
