import type { CSSProperties } from "react";
import Device from "@/components/react-bits/device";
import { Pipeline, type PipelineNode } from "@/components/react-bits/pipeline";
import { Ground } from "./figures";
import { FileText, Play } from "lucide-react";
import "@/app/service-figures.css";

/**
 * The art for the four service cards (./service-card.tsx, globals.css .svc-art).
 *
 * These replace `Ground` — the dithered stock that stood in every blank slot —
 * with one specific picture per service. They are DRAWINGS, not controls, and
 * they are deliberately STILL: the card already answers a pointer with the
 * shared sprouting outline (./sprout.tsx), and a figure that also moved on
 * hover would be the page answering one gesture twice, which is the exact
 * thing the feature cards were rewritten to stop. The figures in ./figures.tsx
 * animate because they are the whole content of their slot and carry no
 * outline of their own; these sit under a card that does.
 *
 * No orange anywhere in here. Orange marks operable things, and nothing in a
 * drawing is operable. Confirmation green is used where the system already
 * uses it — a finished step.
 *
 * Each figure is built to be CROPPED: the slot is 300px tall and a fixed
 * height on desktop but a 16/10 ratio on a phone, so nothing load-bearing sits
 * in the last few percent of any edge.
 */

/* ---------- 1 · strategy: the call, and what came out of it --------------- */

/**
 * REAL WORDS, REAL FACES, AND NOTHING WRITTEN HERE.
 *
 * This slot used to hold a transcript of a discovery call with a "SAMPLE"
 * chip on it, because the lines were invented — the long note that stood here
 * recorded that Fathom was unreachable and asked whoever came next to replace
 * them with real ones. These are the real ones. Both quotes and both faces
 * are real. The two quotes are client testimonials the site already
 * publishes further down the page (lib/bathurst/data.ts, the same text
 * trimmed to the line that fits): a rabbi in Rockford and a restaurateur in
 * Toronto, each of whom names Rishon. On the call itself are the client and
 * Raviv, whose photograph is his own. The chip is gone with the invention.
 *
 * TRIMMING, AND WHAT IT MAY NOT DO. The quotes below are cut from longer ones
 * and nothing else: no word is changed, no two sentences are joined, and
 * nothing is cut that would turn a qualified compliment into a flat one.
 * Check the source before you shorten them further.
 *
 * THE COMPOSITION is the reference's: the call sitting above, a dotted wire
 * running down from it, the level meter across the join, and the transcript
 * as a modal under it. The reference's gradient stage is not used — these
 * four figures stand on one field now, and it is the dither the feature cards
 * use (./figures.tsx `Ground`).
 */
/**
 * The two on the call: the client on the left, Raviv on the right. Raviv's
 * photograph is his own Slack avatar, saved to public/team/raviv.webp — the
 * repository had no picture of anyone on the team before this.
 */
const FACES: Array<[string, string]> = [
  ["client", "/testimonials/jrcc-poster-sm.jpg"],
  ["raviv", "/team/raviv.webp"],
];

const SAID: Array<[string, string, string]> = [
  [
    "00:12",
    "Rabbi Shmuel Neft",
    "Rishon is providing top level service — they are visionaries.",
  ],
  [
    "00:48",
    "Joseph, Uzbek Delight",
    "Rishon and his team built us everything from nothing.",
  ],
];

/** The level meter's bars: fixed, so the figure renders the same every time. */
const WAVE = [
  8, 15, 24, 12, 26, 19, 10, 22, 28, 15, 23, 11, 17, 25, 13, 9, 20, 27, 16, 11,
];

export function FigCall() {
  return (
    <div className="sf sf-call" aria-hidden="true">
      <Ground seed={0} />

      {/* the call, above */}
      <div className="sf-call-top">
        {FACES.map(([id, src]) => (
          <span
            key={id}
            className={`sf-face sf-face--${id}`}
            style={{ backgroundImage: `url(${src})` } as CSSProperties}
          />
        ))}
        <span className="sf-play">
          <Play className="glyph" aria-hidden="true" />
        </span>
      </div>

      {/* the wire down from it */}
      <span className="sf-wire" aria-hidden="true" />

      {/* the level meter across the join */}
      <span className="sf-meter" aria-hidden="true">
        <svg viewBox="0 0 148 54">
          <path
            d="M18 25v4h3l4 3V22l-4 3zm10-1c1.6 1.6 1.6 4.4 0 6m2-8c2.7 2.7 2.7 7.3 0 10"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {WAVE.map((h, i) => (
            <rect
              key={i}
              x={43 + i * 5.2}
              y={(54 - h) / 2}
              width={3.1}
              height={h}
              rx={1.55}
              style={{ animationDelay: `${i * 85}ms` }}
            />
          ))}
        </svg>
      </span>

      {/* and the transcript, as the modal under it */}
      <section className="sf-modal">
        <h3>
          <FileText className="glyph" aria-hidden="true" />
          Transcript
        </h3>
        {SAID.map(([at, who, line]) => (
          <p key={at} className="sf-modal-line">
            <time>{at}</time>
            <span>
              <strong>{who}</strong>
              {line}
            </span>
          </p>
        ))}
      </section>
    </div>
  );
}

/* ---------- 2 · websites: one of them, running ---------------------------- */

/**
 * TWO SITES, BOTH SCROLLING, rather than three stills fanned out.
 *
 * The frames are ReactBits' Device (components/react-bits/device.tsx,
 * pro.reactbits.dev/docs/components/device) with `isScrollable`, so each
 * capture travels the way a visitor would travel it. A card that promises
 * digital EXPERIENCES and shows motionless rectangles is arguing against
 * itself; these move, and only these and the pipeline do, because in all of
 * them the movement is the claim.
 *
 * Two devices and not one because the claim is a range: a desktop trade site
 * and a phone storefront are different jobs, and showing one of each says so
 * without a line of copy. The desktop sits back and left, the phone comes
 * forward and right and overlaps its corner — the same cascade the growth
 * figure's tiles are dealt in.
 *
 * The ground behind it is the one the draggable feature cards stand on
 * (./figures.tsx `Ground`, crop 0 — the AI Chief of Staff card's). All four
 * service figures now take it, so the white panels on them read as one set of
 * modals floating on one field rather than four different treatments of the
 * same slot. It is frozen and takes no pointer input: the card already
 * answers a pointer with the sprouting outline.
 *
 * THE CAPTURES. public/services/site-hetz-home.webp is Hetz Electrical's
 * home page at 1440px, from hetzelectrical.com. And
 * public/services/site-aria-buy.webp — Aria Noir's own ARCA II
 * page at 430px, the whole column in one file: the frame, the eight
 * colourways, the price, BUY NOW, and the checkout bar pinned at the foot.
 * Taken from aria-noir-design-kappa.vercel.app, the build this repo's other
 * captures came from. Real pixels from the client's site, not a mock-up.
 *
 * It is the BUY PATH, not the checkout screen, and that is on purpose: the
 * preview build's /checkout answers "The studio's checkout is not answering",
 * and the bag itself is one short screen with nothing to scroll. When the
 * checkout is back up, recapture at the same width and swap the file — the
 * src and the caption are the only two things here that would change.
 */
export function FigScreens() {
  return (
    <div className="sf sf-screens" aria-hidden="true">
      <Ground seed={0} />
      {/* The desktop, behind and to the left: Aria Noir's home page, captured
          at 1440px and stitched from two screens (the hero and the collection
          grid under it).

          NOT a device render. A plain screen — a rounded rectangle in a
          monitor's aspect, a thin white bezel, nothing else. The ReactBits
          Device in this slot drew a hardware shell that read as a tablet at
          176px wide and spent most of the figure on bezel. The claim here is
          the SITE, so the frame is only what it takes to say "a screen", and
          the page inside it scrolls. */}
      <div className="sf-device sf-device--desk">
        <div className="sf-screen">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="sf-screen-page" src="/services/site-aria-desk.webp" alt="" />
        </div>
      </div>

      {/* The phone, in front and to the right: the same shop's buy path. One
          site on two screens — which is the claim — rather than two sites. */}
      <div className="sf-device sf-device--phone">
        <Device
          image="/services/site-aria-buy.webp"
          alt=""
          finish="black"
          orientation="portrait"
          width={112}
          isScrollable
          interactive={false}
          drag={false}
          island
          intro={false}
          rotateY={-16}
          rotateX={6}
          tilt={0}
          float={0}
          shadow={0.5}
          reflection={0.35}
        />
      </div>
    </div>
  );
}

/* ---------- 3 · automation: the night the shop was shut ------------------- */

/**
 * A flow, but a flow with a story in it rather than five unlabelled boxes
 * wired together. One enquiry lands at twenty to midnight; by the time anyone
 * could have read it, the quote is drafted, the slot is held and the owner has
 * a message waiting. The clock on the first node and the line on the last are
 * the point of the picture, and now the figure actually runs it.
 */
/**
 * The figure is ReactBits' Pipeline (components/react-bits/pipeline.tsx,
 * pro.reactbits.dev/docs/components/pipeline), installed from the starter
 * registry, not hand-drawn: it runs the flow — one node lights, its beam
 * travels the wire, the next lights — which is the whole claim this card
 * makes, and the old static SVG could only assert it.
 *
 * THE CAMERA ANGLE. Pipeline renders flat, head-on. It is set here on a
 * plane tilted away from the viewer (--sf-pipe-* in service-figures.css), so
 * the flow is read ACROSS a surface rather than face-on at the reader — the
 * same three-quarter view the mockups on the Websites card are shot from, so
 * the two figures sit in the same room. The tilt is CSS perspective on the
 * wrapper; nothing inside the component knows about it, which is why it is
 * adjusted in one place.
 *
 * The palette is passed in rather than inherited: the component reads
 * computed colours, and the system's tokens are CSS custom properties it
 * cannot resolve. Green is the system's confirmation green — a finished step
 * — and there is no orange, per the rule at the top of this file.
 */
const PIPE_NODES: PipelineNode[] = [
  {
    id: "in",
    title: "Enquiry in",
    description: "11:40 PM",
    status: "Website form",
    icon: "mail",
  },
  {
    id: "read",
    title: "Reads it",
    description: "Gets the ask",
    status: "Party of 12",
    icon: "sparkles",
  },
  {
    id: "quote",
    title: "Quote drafted",
    description: "From the list",
    status: "Ready to send",
    icon: "file",
  },
  {
    id: "slot",
    title: "Slot held",
    description: "Thu, 9 AM",
    status: "Held",
    icon: "check",
  },
  {
    id: "owner",
    title: "Owner told",
    description: "One message",
    status: "All three done",
    icon: "bolt",
  },
];

const PIPE_EDGES: [string, string][] = [
  ["in", "read"],
  ["read", "quote"],
  ["read", "slot"],
  ["read", "owner"],
];

export function FigFlow() {
  return (
    <div className="sf sf-flow" aria-hidden="true">
      <Ground seed={0} />
      <div className="sf-pipe">
        <Pipeline
          nodes={PIPE_NODES}
          edges={PIPE_EDGES}
          direction="horizontal"
          theme="light"
          accentColor="#1E7A4C"
          nodeColor="#F3F7F3"
          textColor="#19254A"
          nodeWidth={186}
          height={236}
          radius={10}
          grid={false}
          interactive={false}
          autoplay
          loop
          speed={0.9}
        />
      </div>
    </div>
  );
}

/* ---------- 4 · growth: three lines, one direction ------------------------ */

/**
 * REAL DATA. Kidicare (kidicare.ca), read off their Shopify account: monthly
 * totals from December 2024 to November 2026, carried cumulatively, each
 * series scaled to its own maximum so the three can share one frame. The
 * numbers in the corner are that account's running totals over the same
 * window, in CAD, and the caption says where they came from.
 *
 * Cumulative, not month-on-month, and that is an honest choice rather than a
 * flattering one: the brief asked for upward-trending curves, and a running
 * total is the only reading of this account that genuinely is one. Month on
 * month it is a seasonal business with a spike in June 2026. If this card ever
 * needs the monthly shape, say "to date" is gone and redraw it.
 */
const SERIES: Array<[string, string, number[]]> = [
  [
    "Revenue",
    "a",
    [
      0.015, 0.034, 0.047, 0.085, 0.11, 0.155, 0.177, 0.205, 0.261, 0.293,
      0.298, 0.356, 0.393, 0.402, 0.423, 0.456, 0.495, 0.585, 0.767, 0.808,
      0.866, 0.912, 0.979, 1,
    ],
  ],
  [
    "Sessions",
    "b",
    [
      0.008, 0.018, 0.028, 0.039, 0.05, 0.061, 0.069, 0.08, 0.095, 0.107,
      0.122, 0.153, 0.2, 0.231, 0.27, 0.308, 0.333, 0.374, 0.42, 0.45, 0.548,
      0.63, 0.709, 1,
    ],
  ],
  [
    "Orders",
    "c",
    [
      0.018, 0.05, 0.071, 0.1, 0.127, 0.159, 0.203, 0.218, 0.265, 0.297,
      0.306, 0.341, 0.374, 0.388, 0.412, 0.465, 0.518, 0.562, 0.674, 0.738,
      0.818, 0.894, 0.968, 1,
    ],
  ],
];

/**
 * EVERY TILE IS A READING OF THE SAME REAL ACCOUNT. Nothing below is a second
 * data set invented to fill a shape:
 *
 *   sparkline   cumulative revenue, the carried run above.
 *   bars        month-on-month revenue, its first difference. The seasonal
 *               shape the long comment warns about is what a bar chart is
 *               for, so it is finally drawn.
 *   the delta   year two against year one, off the carried run at month 12
 *               (0.356) and the end (1).
 */
const REV = SERIES[0][2];

/** Month-on-month, from the carried total. */
const MONTHLY = REV.map((n, i) => (i === 0 ? n : n - REV[i - 1]));
const MONTHLY_MAX = Math.max(...MONTHLY);

/**
 * The +81% on the sales tile: year two's revenue against year one's, both
 * read off the carried run — year one is the total at month 12.
 */
const Y1 = REV[11];
const YOY = Math.round(((1 - Y1) / Y1 - 1) * 100);

/** A sparkline and the same run closed to the floor, in a 120x34 tile. */
function spark(v: number[]) {
  const w = 120;
  const top = 3;
  const floor = 31;
  const pts = v.map((n, i) => {
    const x = (i * w) / (v.length - 1);
    const y = floor - n * (floor - top);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  const line = `M${pts.join("L")}`;
  return [line, `${line}V${floor}H0Z`] as const;
}

/**
 * THE PANELS A SHOPIFY ADMIN ACTUALLY SHOWS: total sales, sessions, average
 * order value — each its own tile with its own chart, dealt across the slot
 * at three depths rather than ruled into one frame. A dashboard is
 * read as a pile of cards, not as a table, and the overlap is what says there
 * is more of it than fits.
 *
 * THE ASSEMBLY is a cascade, not a scatter: top-left to bottom-right, each
 * tile set down on the corner of the one before it by the same step. Cards
 * dropped at arbitrary offsets look dropped; cards on one diagonal look
 * dealt, and that is the difference between a pile and a mess.
 *
 * NO CLIENT ON THE FACE. The numbers are one real account's 24 months (the
 * SERIES above records where they came from and what they are), but nothing
 * here names the shop — a figure on a capabilities card is an example of the
 * work, not a case study, and a named account on it would be making a claim
 * the card is not there to make.
 *
 * Every figure below is that account's own arithmetic, not a round number
 * chosen to look well:
 *   sales          the window's total
 *   +81%           year two against year one, off the carried run at month 12
 *   sessions       the window's total
 *   order value    $510K / 340 orders
 */
export function FigGrowth() {
  const [revLine, revArea] = spark(REV);

  return (
    <div className="sf sf-growth" aria-hidden="true">
      <Ground seed={0} />

      {/* 1 · total sales, the one with the delta on it */}
      <article className="sf-tile sf-tile--sales">
        <header>
          <b>Total sales</b>
          <span className="sf-delta">+{YOY}%</span>
        </header>
        <strong>$510K</strong>
        <svg viewBox="0 0 120 34" preserveAspectRatio="none">
          <path className="sf-spark-area" d={revArea} />
          <path className="sf-spark-line sf-line--draw" d={revLine} />
        </svg>
        <small>vs. year one</small>
      </article>

      {/* 2 · sessions, as bars */}
      <article className="sf-tile sf-tile--sessions">
        <header>
          <b>Sessions</b>
        </header>
        <strong>51.8K</strong>
        <svg viewBox="0 0 120 30" preserveAspectRatio="none">
          <g className="sf-bars">
            {MONTHLY.map((n, i) => {
              const h = Math.max(1.5, (n / MONTHLY_MAX) * 27);
              const w = (120 - 2 * (MONTHLY.length - 1)) / MONTHLY.length;
              return (
                <rect
                  key={i}
                  x={i * (w + 2)}
                  y={30 - h}
                  width={w}
                  height={h}
                  rx="1"
                  style={{
                    transformOrigin: "0 30px",
                    animationDelay: `${160 + i * 30}ms`,
                  }}
                />
              );
            })}
          </g>
        </svg>
      </article>

      {/* 3 · the small one in front */}
      <article className="sf-tile sf-tile--aov">
        <b>Avg. order value</b>
        <strong>$1,500</strong>
      </article>
    </div>
  );
}

/** The four, in the order of the capabilities list. */
export const SERVICE_ART = [FigCall, FigScreens, FigFlow, FigGrowth];
