"use client";

/* ============================================================================
   THE FRONT PAGE — the system used, not described.

   A whole front page assembled out of NOTHING but the editorial modules, in
   the arrangement the reference runs them in. Nothing here is a one-off: if a
   block needed a style this file had to invent, that is a FINDING, and it is
   written down at the foot of the page rather than quietly patched.

   NO REFERENCE CONTENT. The structure was read off newyorker.com; the words
   never are. Every headline and sentence here is written for this page, and
   every picture is the build's labelled empty box.
   ========================================================================== */

import { useEffect, useState, type ReactNode } from "react";
import {
  EdArt,
  EdFeature,
  EdGrid,
  EdHead,
  EdHero,
  EdItem,
  EdNote,
  EdRail,
} from "@/components/tcg/editorial";
import { Cta } from "@/components/tcg/cta";
import { Headphones } from "lucide-react";
import { Tabs } from "../tabs";
import { GAPS } from "@/lib/design/gaps";
import "../style.css";
/* The rail IS components/tcg/row.tsx, and `.row` / `.slot` live in
   sections.css — without it the rail stops at the sheet. */
import "../../sections.css";
import "./front.css";

/** The modules this page is assembled from: hero, both headers, three item
 *  kinds (ranged, centred, compact), lede, plate, feature, rail, grid, note. */
const MODULES_USED = 12;

export function Front() {
  const [w, setW] = useState(0);
  useEffect(() => {
    const on = () => setW(window.innerWidth);
    on();
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);

  return (
    <>
      <div className="sg-bar">
        <div className="sg-bar-in">
          <div className="sg-id">
            <b>TCG — Design System</b>
            <span>the modules, used</span>
          </div>
          <Tabs />
          <dl className="sg-readout">
            <div>
              <dt>Width</dt>
              <dd>{w || "—"}px</dd>
            </div>
            <div>
              <dt>Modules</dt>
              <dd>{MODULES_USED}</dd>
            </div>
            <div>
              <dt>New styles</dt>
              <dd>{GAPS.filter((g) => g.state === "invented").length}</dd>
            </div>
          </dl>
        </div>
      </div>

      <main className="sg fp">
        {/* THE RUN, measured off newyorker.com's served page — twice on
            2026-12-07, and the second pass is the one this follows. Top to
            bottom it is:

              top story · package · ( punctuation · package ) × 8 ·
              note · missed · fiction · talk · cartoon · rail

            THIRD PASS: the weights and the plates. Heds are REGULAR and the
            byline is the bold thing; each package's plate shape, rubric and
            dek were measured and live in its Spec below.

            A PACKAGE is a centred heading (28/32) over items at 22/28: a
            four-up, a wrapped grid of six or eight, or a RAIL that runs off
            the screen — four of the eleven packages are rails, which the
            first pass missed. A PUNCTUATION is the feature split at display
            size (36/40), copy left; one in eight is flipped. Package margins
            are --s6.

            None of the reference's words are here and every picture is the
            build's labelled empty box. */}

        {/* ------------------------------------------------- the top story */}
        <section className="fp-band fp-hero" aria-label="Top story">
          <EdHero
            side="end"
            bleed
            rubric="Onward and upward"
            title="The block, after the construction"
            dek="The page opens on one piece, wider than everything under it, its copy set in one half of the plate."
            by="By the writer"
            art={<EdArt kind="wide" label="Plate — full bleed" />}
          />
        </section>

        <Package
          title="Today’s mix"
          cols={4}
          n={4}
          spec={LAND}
          phone="rail"
          scribble={{ at: 1, lines: ["yes —", "run this one"] }}
        />
        <Punct rubric="Annals of the block" title="One piece, standing between two packages" />
        <RailPackage title="The lede" dek="A daily column, one item to a slot." n={6} spec={LAND} scribble={{ at: 2, lines: ["tighten", "the hed"] }} />
        <Punct rubric="A reporter at large" title="And the next, the same height and the same side" />
        <Package title="Gift guides" cols={4} n={8} spec={LAND} phone="list" scribble={{ at: 7, lines: ["ok —", "ship it"] }} />
        <Punct rubric="The year in review" title="A third, and still the copy on the left" />
        <Package title="The critics" cols={3} n={6} spec={{ ...CENTRED, rubric: true }} phone="list" scribble={{ at: 5, lines: ["she’ll", "love this"] }} />
        <Punct rubric="Onward and upward" title="The punctuation is a split, not a centred item" />
        <Package title="Our columnists" cols={4} n={4} spec={{ ...LAND, rubric: true }} phone="list" scribble={{ at: 3, lines: ["lead", "with this"] }} />
        <Punct rubric="Personal history" title="A fifth, at the same size as the first" />
        <RailPackage
          title="For your consideration"
          n={11}
          spec={{ ...LAND, dek: false }}
          scribble={{ at: 2, lines: ["love the", "light here"] }}
        />
        <Punct flip rubric="The year in review" title="The one that turns its plate to the left" />
        <Package title="Ideas" cols={4} n={4} spec={CENTRED} phone="list" scribble={{ at: 3, lines: ["good", "one!"] }} />
        <Punct rubric="Dept. of the block" title="And back to the copy on the left" />
        <RailPackage
          title="Puzzles & games"
          n={7}
          spec={{ kind: "centred", plate: "land", rubric: false, dek: true, by: false }}
          scribble={{ at: 3, lines: ["fun —", "keep it"] }}
        />
        <Punct listen rubric="Letter from the corridor" title="The last of the eight" />

        {/* ------------------------------------------------- the pointer */}
        <section className="fp-band fp-band--tight" aria-label="Pointer">
          <EdNote art={<EdArt kind="square" label="" />}>
            A line pointing elsewhere, with <a href="#">the link in it</a>
          </EdNote>
        </section>

        {/* ------------------------------- package · in case you missed it */}
        <section className="fp-band" aria-label="In case you missed it">
          <EdHead as="h2" kind="rule" title="In case you missed it" />
          <EdGrid cols={4} label="In case you missed it">
            {ORD.slice(0, 4).map((o) => (
              <EdItem
                key={o}
                kind="compact"
                as="h3"
                rubric="Rubric"
                title={`The ${o} short piece`}
                by="By the writer"
                art={<EdArt kind="square" label="" />}
              />
            ))}
          </EdGrid>
        </section>

        {/* ----------------------------------------------- package · fiction */}
        <section className="fp-band" aria-label="Fiction">
          <EdItem
            kind="lede"
            as="h2"
            rubric="Fiction"
            title="“The tourist, in translation”"
            body="The left column is a title page and the right is the piece beginning. The prose runs on into a link, and at the foot of the same column stand the two pieces about the piece, each ruled over and each with its thumbnail on the right."
            continueHref="#"
            by="By the writer"
            credit="Photograph waiting on content"
            art={<EdArt kind="portrait" label="Portrait plate — 3:4" />}
            more={
              <EdGrid cols={2} label="About the piece">
                <EdItem
                  kind="compact"
                  ruled
                  as="h3"
                  rubric="This week in fiction"
                  title="The writer on the piece"
                  art={<EdArt kind="square" label="" />}
                />
                <EdItem
                  kind="compact"
                  ruled
                  as="h3"
                  rubric="The writer’s voice"
                  title="The author reads it aloud"
                  art={<EdArt kind="square" label="" />}
                />
              </EdGrid>
            }
          />
        </section>

        <Package
          title="The talk of the corridor"
          cols={4}
          n={4}
          phone="rail"
          spec={{ kind: "ranged", plate: "portrait", rubric: true, dek: false, by: true }}
          scribble={{ at: 3, lines: ["swap the", "photo?"] }}
        />

        {/* ------------------------------------------- package · the cartoon */}
        <section className="fp-band" aria-label="Daily cartoon">
          <EdHead as="h2" title="Daily cartoon" />
          <EdGrid cols={2} label="Daily cartoon">
            {["The daily cartoon", "The second cartoon"].map((t) => (
              <EdItem
                key={t}
                kind="plate"
                as="h3"
                title={t}
                caption="The picture is the piece: a caption, then a credit, and no headline."
                credit="Drawing waiting on content"
                scribble={t === "The second cartoon" ? (["ha!", "print this"] as const) : undefined}
                art={<EdArt kind="square" label="Drawing — 1:1" />}
              />
            ))}
          </EdGrid>
        </section>

        <RailPackage
          title="Shouts & murmurs"
          n={6}
          spec={{ kind: "centred", plate: "square", rubric: false, dek: false, by: true }}
          scribble={{ at: 1, lines: ["more like", "this, please"] }}
        />

        {/* --------------------------------------------------- the findings */}
        <section className="fp-band fp-find" aria-label="What the set cannot say">
          <h2>What the set cannot say</h2>
          <p className="sg-lede">
            Every place the rebuild met something the modules could not do.{" "}
            <b>invented</b> means this page had to draw a style that is not in
            the system &mdash; a bug in the set. <b>built</b> means a row an
            earlier pass found has since become a module. <b>held</b> means the
            set refused it on purpose and the page did without.
          </p>
          <table className="sg-table">
            <thead>
              <tr>
                <th>Where</th>
                <th>What the reference does</th>
                <th>What happened here</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {GAPS.map((g) => (
                <tr key={g.where}>
                  <td>
                    <b>{g.where}</b>
                  </td>
                  <td>{g.ref}</td>
                  <td>
                    {g.here}
                    {g.fix ? <span className="sg-sub">{g.fix}</span> : null}
                  </td>
                  <td>
                    <span
                      className={
                        g.state === "invented"
                          ? "sg-v sg-v--fail"
                          : g.state === "built"
                            ? "sg-v sg-v--pass"
                            : "sg-v sg-v--flag"
                      }
                    >
                      {g.state}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </>
  );
}

/* ------------------------------------------------------------ the units --
   The page is a handful of units repeated, so they are written once. Each is
   nothing but modules: if one needed a style of its own, it would be a gap. */

const ORD = [
  "first", "second", "third", "fourth", "fifth", "sixth",
  "seventh", "eighth", "ninth", "tenth", "eleventh",
];

/* WHAT EACH PACKAGE'S ITEM CARRIES — measured per package (pass 3), because
   the reference does not run one item everywhere: the plate's shape, whether
   there is a rubric, a dek, a byline. A package names its spec; it never
   restyles an item. */
type Spec = {
  kind: "ranged" | "centred";
  plate: "land" | "portrait" | "square";
  rubric: boolean;
  dek: boolean;
  by: boolean;
};
/** Today's Mix, The Lede, Gift Guides, For Your Consideration: 4:3, no rubric. */
const LAND: Spec = { kind: "ranged", plate: "land", rubric: false, dek: true, by: true };
/** Critics, Ideas: centred, a 3:4 plate inset to 200px, ABOVE the hed. */
const CENTRED: Spec = { kind: "centred", plate: "portrait", rubric: false, dek: true, by: true };

const PLATE_LABEL = { land: "4:3", portrait: "3:4", square: "1:1" } as const;

/** One hand-written mark in a section: which card, the two lines, where. */
type Scribble = { at: number; lines: readonly [string, string] };

function items(n: number, spec: Spec, scribble?: Scribble): ReactNode[] {
  return Array.from({ length: n }, (_, i) => (
    <EdItem
      key={i}
      kind={spec.kind}
      as="h3"
      rubric={spec.rubric ? "Rubric" : undefined}
      title={`The ${ORD[i]} of ${n}`}
      dek={spec.dek ? "Nothing between it and its neighbour but the gutter." : undefined}
      by={spec.by ? "By the writer" : undefined}
      art={<EdArt kind={spec.plate} label={PLATE_LABEL[spec.plate]} />}
      scribble={scribble?.at === i ? scribble.lines : undefined}
    />
  ));
}

/** A package: a centred heading over a grid. Wraps when n > cols. */
function Package({
  title,
  cols,
  n,
  spec,
  phone,
  scribble,
}: {
  title: string;
  cols: 3 | 4;
  n: number;
  spec: Spec;
  /** At most one per section — a Scribble, not a list of them. */
  scribble?: Scribble;
  /** Measured per package at 375 on the reference. */
  phone?: "rail" | "list";
}) {
  return (
    <section className="fp-band" aria-label={title}>
      <EdHead as="h2" title={title} />
      <EdGrid cols={cols} phone={phone} label={title}>
        {items(n, spec, scribble)}
      </EdGrid>
    </section>
  );
}

/** A package whose items run off the screen instead of wrapping. */
function RailPackage({
  title,
  dek,
  n,
  spec,
  scribble,
}: {
  title: string;
  dek?: string;
  n: number;
  spec: Spec;
  scribble?: Scribble;
}) {
  return (
    <section className="fp-band" aria-label={title}>
      <EdRail label={title} count={n} heading={<EdHead as="h2" title={title} dek={dek} />}>
        {items(n, spec, scribble).map((it, i) => (
          <div className="slot" key={i}>
            {it}
          </div>
        ))}
      </EdRail>
    </section>
  );
}

/** The punctuation: the feature split at display size, copy on the left. */
function Punct({
  title,
  rubric,
  flip = false,
  listen = false,
}: {
  title: string;
  rubric: string;
  flip?: boolean;
  /** The audio control some features carry: the build's small outline CTA. */
  listen?: boolean;
}) {
  return (
    <section className="fp-band" aria-label="Between packages">
      <EdFeature
        flip={flip}
        as="h2"
        rubric={rubric}
        title={title}
        dek="One piece on its own between two packages, half copy and half plate, flush."
        by="By the writer"
        action={
          listen ? (
            <Cta small label="Listen">
              <Headphones aria-hidden="true" size={15} strokeWidth={1.8} />
              Listen
            </Cta>
          ) : undefined
        }
        art={<EdArt kind="land" label="Plate — flush, 4:3" />}
      />
    </section>
  );
}
