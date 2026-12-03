import { ServiceCard } from "./service-card";
import { Collectible } from "./collectible";
import { SERVICE_ART } from "./service-figures";
import { WorkReel } from "./work-reel";

/**
 * Sections 5 to 8, laid out to the brief.
 *
 * Every section heading is the client's own, taken verbatim from the brief.
 *
 * The final CTA section was removed at the client's request; the intake at
 * the top of the page is the conversion surface. The numbered approach steps
 * (01–04) were removed outright at the client's request — the section is gone,
 * not hidden.
 *
 * BLANK SLOTS BY INSTRUCTION: every figure is an empty slot. No project
 * imagery, no client logos and no testimonial portraits have been chosen.
 */

/**
 * 05 — the four capabilities, in the brief's order.
 *
 * The titles AND the paragraphs under them are the client's own, supplied
 * verbatim. They replaced the one-line deks that used to sit here (each of
 * which is now the opening sentence of its paragraph). Do not reword them.
 *
 * The row was re-laid out to the client's reference at the same time: two
 * wide cards to a row instead of four narrow ones, the art moved from the top
 * of the card to the bottom, and each card given its own link. See
 * ./service-card.tsx.
 */
const CAPABILITIES: Array<[string, string]> = [
  [
    "Strategy & Consulting",
    "See the move before you make it. We help you identify the right opportunities, make smarter decisions, and turn your biggest ambitions into a clear plan of action.",
  ],
  [
    "Websites & Digital Experiences",
    "Give your business a bigger stage. We build digital experiences that bring your best ideas to life, make a lasting impression, and give your business room to grow.",
  ],
  [
    "Automation & AI",
    "Put your operation on autopilot. Connect your tools, simplify the work behind the scenes, and give your team more time to focus on what moves your business forward.",
  ],
  [
    "Marketing & Growth",
    "Become the name they remember. Reach the right people, give them a reason to choose you, and build the momentum that turns attention into lasting business.",
  ],
];

/**
 * 06 — the portfolio: five projects, run as a strip of film. The frames and
 * the gesture are in ./work-reel.tsx; what follows is where the art came from.
 *
 * The art is the chosen shot from each project's mockup set (MOCKUP-DIRECTIONS.md
 * in the repo root, renders in mockups/<project>/), converted to webp at 1600px
 * and kept in public/work. One direction per project, as that brief asks:
 *
 *   Aria Noir        round 2, R1 — direction A, "White Iris", the 11.8s loop
 *   Amazing Donuts   A2 — "Six AM, Harbour Blue"
 *   Bubby's Bagels   A2 — "Base to Lid"
 *   Brickstone       A2 — "Occupied Building", the site report
 *   Sam's Menswear   C1 — "Oxblood Hour"
 *
 * Aria Noir's set includes an 11.8s loop of the real home page scrolling in a
 * close-up laptop (./shot-loop.tsx, still used elsewhere). The reel is a WebGL
 * strip of textures and takes the still instead — its poster frame.
 *
 * WHAT IS REAL IN THESE IMAGES. Every device screen is the project's own site,
 * captured and composited in; the set, the light and the props around it are
 * generated. That is the whole of the disclosure the brief requires, and it is
 * printed under the reel rather than left in a file nobody reads.
 *
 * Two of the briefs carry honesty rules the captions keep: Brickstone's crew
 * imagery is illustrative and is never described as their completed work, and
 * the only suit in the Sam's shot is on screen. Neither line claims either way.
 *
 * Three projects in that set are not here — Carmel Transport, Ralph and the TCG
 * sign portal. Carmel is a proposed redesign that is not live on the client's
 * domain, so it would need a caption the reel has no room for.
 *
 * There are still no per-project pages, which is why the reel carries no CTA:
 * all five are clients on the map further down the page (#footprint), and
 * their case studies open there.
 */
type Project = { id: string; name: string; line: string };

const LEAD: Project = {
  id: "aria-noir",
  name: "Aria Noir",
  line: "Eyewear, carved not assembled — and a black site that gives a frame the room a vitrine would. A hero film, the collection stories, and a turntable you drag to change colourway before the bag ever opens.",
};

const WORK: Project[] = [
  {
    id: "amazing-donuts",
    name: "Amazing Donuts",
    line: "A kosher bakery since '97, with a Donut Lab that builds the box a layer at a time.",
  },
  {
    id: "bubbys-bagels",
    name: "Bubby's New York Bagels",
    line: "Bagels on Bathurst, and a builder that stacks base to lid so nothing lands upside down.",
  },
  {
    id: "brickstone",
    name: "Brickstone Construction",
    line: "GTA restoration for buildings people still live in. A still, light site that books an assessment.",
  },
  {
    id: "sams-menswear",
    name: "Sam's Menswear",
    line: "Measured. Made. Refined. A Vaughan tailor's site, where you draw the suit before you book.",
  },
];

/**
 * What each project moved once it was live.
 *
 * PLACEHOLDER FIGURES, by instruction: the client asked for the rows now and
 * the numbers later. Not one of these has been read off an analytics account,
 * a POS or a booking system -- they are here so the card has its shape. Every
 * value must be replaced with the project's own measured figure, over a stated
 * period, before this page is shown to anyone outside the studio.
 */
const RESULTS: Record<string, Array<[string, string]>> = {
  "aria-noir": [["Online bookings", "+00%"], ["Return visits", "+00%"]],
  "amazing-donuts": [["Online orders", "+00%"], ["Average basket", "+00%"]],
  "bubbys-bagels": [["Online orders", "+00%"], ["Catering enquiries", "+00%"]],
  brickstone: [["Assessments booked", "+00%"], ["Qualified leads", "+00%"]],
  "sams-menswear": [["Fittings booked", "+00%"], ["Average order", "+00%"]],
};

/** A section's opening: the house rule, then the headline. */
function Head({
  id,
  bare,
  children,
}: {
  id: string;
  /** Drop the thick section rule over the headline (globals.css,
   *  .sec-head--bare). */
  bare?: boolean;
  children: string;
}) {
  return (
    <div className={bare ? "sec-head sec-head--bare" : "sec-head"}>
      <h2 id={id}>{children}</h2>
    </div>
  );
}

export function WhatWeDo() {
  return (
    <section className="sec" id="what-we-do" aria-labelledby="what-we-do-h">
      {/* No rule over this one, at the client's request. */}
      <Head id="what-we-do-h" bare>
        Built for the business you’re becoming.
      </Head>

      {/* Two to a row, one on a phone (globals.css, .svc-grid). The art slot
          used to carry the dithered ground every blank slot on the page stands
          on — honest, but it said nothing about the service above it. Each card
          now carries its own picture (./service-figures.tsx, in this order):

            Strategy    the call transcribed, with what it produced. The lines
                        are WRITTEN and the panel says "Sample" on its face:
                        Fathom was not reachable from the session that built
                        this, so nothing here is passed off as a client quote.
            Websites    three REAL screens of two live client sites, captured
                        from aria-noir-design-kappa.vercel.app and
                        amazingdonuts.vercel.app (public/services/site-*.webp).
            Automation  one enquiry at 11:40 PM and the three things that
                        happened to it before anyone woke up.
            Growth      REAL Shopify figures from Kidicare, Dec 2024 to Nov
                        2026, carried cumulatively — three runs of the same two
                        years, each scaled to its own total.

          The figures are still: the card answers a pointer with the sprouting
          outline, and a drawing that also moved would be the page answering one
          gesture twice. */}
      <div className="svc-grid">
        {CAPABILITIES.map(([title, dek], i) => {
          const Art = SERVICE_ART[i];
          return (
            <ServiceCard key={title} title={title} dek={dek} at={i} art={<Art />} />
          );
        })}
      </div>
    </section>
  );
}

export function SelectedWork() {
  /* The lead leads the reel, then the four others in the order the brief sets.
     The results ride with each project so the caption under the gate can report
     them without a second lookup. */
  const reel = [LEAD, ...WORK].map((p) => ({ ...p, results: RESULTS[p.id] }));

  return (
    <section className="sec" id="work" aria-labelledby="work-h">
      <Head id="work-h">Ideas put into action.</Head>

      {/* One strip of film instead of a lead card over a four-up row. The module
          pins itself while you work it, and the gate is the drag surface — see
          ./work-reel.tsx for why the wheel is left alone and why the chevrons
          exist. */}
      <WorkReel projects={reel} />

      {/* The disclosure the brief requires, printed where the work is rather
          than left in a file nobody reads. */}
      <p className="reel-note">
        Every device screen in these frames is the project’s own site, captured
        and composited in. The set, the light and the props around it are
        generated.
      </p>
    </section>
  );
}

/** 07 — one collectible per client, numbered as a series. */
const COLLECTION: Array<[string, string, string]> = [
  ["Regional logistics group", "Transport", "01"],
  ["Specialty food importer", "Wholesale", "02"],
  ["Private clinic network", "Healthcare", "03"],
  ["Industrial manufacturer", "Manufacturing", "04"],
  ["Professional services firm", "Services", "05"],
];

export function Testimonials() {
  return (
    <section className="sec" id="testimonials" aria-labelledby="testimonials-h">
      <Head id="testimonials-h">Good work speaks for itself.</Head>

      {/* The collectible card from the guide — the one card in the system with
          a fill. D06: the row scrolls sideways rather than stacking. */}
      <ul className="tc-row">
        {COLLECTION.map(([title, sub, n]) => (
          <li key={n}>
            <Collectible series="Clients" title={title} sub={sub} />
          </li>
        ))}
      </ul>
    </section>
  );
}
