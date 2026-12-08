/**
 * THE EDITORIAL MODULES — nine building blocks, as components.
 *
 * The categorisation they come from: eight screenshots of newyorker.com's
 * front page, and the finding that every item on it is the SAME FIVE PARTS in
 * a different arrangement — rubric, art plate, hed, dek, byline — with nothing
 * drawn as a box. What separates one item from the next is a hairline and the
 * gutter. So these are five parts and a handful of arrangements, not nine
 * components: `EdItem` is one component with four kinds, and the rest is
 * containers.
 *
 *   01 Display header   EdHead
 *   02 Rule header      EdHead kind="rule"
 *   03 Item, ranged     EdItem                (the default)
 *   04 Item, centred    EdItem kind="centred"
 *   05 Item, compact    EdItem kind="compact"
 *   06 Item, lede       EdItem kind="lede"
 *   07 Feature split    EdFeature              (the page's punctuation)
 *   08 Rail             EdRail
 *   09 Grid             EdGrid cols={2|3|4}
 *   10 Hero             EdHero side bleed      (the top story)
 *   11 Split            EdSplit                (a lede with a column beside it)
 *   12 Stack            EdStack                (a run in one column)
 *   13 Item, plate      EdItem kind="plate"    (the picture IS the content)
 *   14 Note             EdNote                 (one line pointing elsewhere)
 *   16 Fold             EdFold                 (a long run shown short)
 *
 * The CSS is imported HERE, not by the page, so the styles ship with the
 * component. app/style/guide.tsx already proves the other way round's failure
 * mode: a specimen that renders as unstyled markup and documents a component
 * nobody ships.
 *
 * WHAT IS NOT HERE, and why:
 *   · The flat-ground plate (the reference's illustration on a solid colour)
 *     and the feature's DARK variant. Both are a block of colour carrying
 *     type, retired on 2026-12-07 with the recessed band. A module that has to
 *     stand apart does it with a rule and with space.
 *   · An art plate's picture. Every module takes its art as a child, so the
 *     caller decides between <img>, <video> and the build's labelled empty
 *     box — this file invents no content.
 */

import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Row } from "./row";
import "../../app/editorial.css";

/* 16 · THE FOLD lives in its own file because it is the one module that
   keeps state — it measures its own rows and remembers whether it is open —
   and a "use client" on this file would make every module a client component,
   including the ones a server page renders. Re-exported here so there is
   still ONE import site for the set. */
export { EdFold } from "./ed-fold";

/* ------------------------------------------------------------- the parts --
   Small enough to be written inline, named so a module reads as its anatomy. */

export function EdArt({
  kind = "portrait",
  wf,
  label,
  children,
  className,
}: {
  /** The plate's SHAPE. Orthogonal to what is in it.
   *  land 4:3 — the default item plate (measured) · portrait 3:4 ·
   *  square 1:1 · wide 16:9, the hero's. */
  kind?: "portrait" | "land" | "wide" | "square";
  /**
   * The plate is the build's labelled empty box: dashed, never a card, and
   * never mistaken for one. A plate waiting on content says what is waiting;
   * it does not invent a picture.
   */
  wf?: boolean;
  /** The label a `wf` plate carries. */
  label?: string;
  children?: ReactNode;
  className?: string;
}) {
  const shape = ` ed-art--${kind}`;
  const empty = wf || (!children && label != null);
  return (
    <figure
      className={`ed-art${shape}${empty ? " ed-art--wf" : ""}${
        className ? ` ${className}` : ""
      }`}
    >
      {empty ? <span>{label ?? "Art"}</span> : children}
    </figure>
  );
}

/* ================================================ 01 + 02 · the two headers
   A display header is a centred hed with an italic dek under it and an
   optional ornament above. A rule header is the compact one: a hairline over,
   centred italic, no dek.

   Centred at EVERY width (client, 2026-12-06), which is why this module does
   not follow D10's left-align-on-phone. */
export function EdHead({
  kind = "display",
  ornament = false,
  title,
  dek,
  as: As = "h2",
  id,
}: {
  kind?: "display" | "rule";
  ornament?: boolean;
  title: ReactNode;
  dek?: ReactNode;
  as?: "h2" | "h3" | "h4" | "h5";
  id?: string;
}) {
  return (
    <header className={`ed-head${kind === "rule" ? " ed-head--rule" : ""}`} id={id}>
      {ornament && kind === "display" ? <i className="ed-orn" aria-hidden="true" /> : null}
      <As className="ed-hed">{title}</As>
      {dek && kind === "display" ? <p className="ed-dek">{dek}</p> : null}
    </header>
  );
}

/* ======================================== 03 – 06 · the item, in four kinds
   One component. The kind decides the arrangement and nothing else: the parts,
   their order in the markup and their type are the same in all four, which is
   the whole point of the categorisation. */
export function EdItem({
  kind = "ranged",
  rubric,
  rubricHref,
  title,
  dek,
  body,
  by,
  credit,
  caption,
  art,
  href,
  ruled = false,
  more,
  continueHref,
  scribble,
  onActivate,
  opensLabel,
  dekLines,
  className,
  as: As = "h3",
}: {
  /** 15 · SCRIBBLE: two lines of the signature face, the second lower and
   *  indented right, as if someone marked the card up by hand. Written in
   *  the card's own free paper under the byline — NEVER over the picture,
   *  never over its text (client, 2026-12-07). At most one per section. */
  scribble?: readonly [string, string];
  kind?: "ranged" | "centred" | "compact" | "lede" | "plate";
  /** THE ITEM OPENS SOMETHING IN THE PAGE — a sheet, a panel — rather than
   *  going anywhere, so it cannot be an <a>: there is no URL to put in one.
   *  It gets ONE real button, stretched over the whole item (.ed-open), which
   *  is keyboard-reachable and leaves nothing nested inside the headline. A
   *  <button> cannot WRAP the item, because a heading is not phrasing content
   *  and is invalid inside one. Ignored when `href` is given. */
  onActivate?: () => void;
  /** The accessible name of that stretched control, where the headline alone
   *  does not say what the press does — a person's name on a card that opens
   *  their video, say. Defaults to the headline. */
  opensLabel?: string;
  /** A use-class on the item itself, the way EdArt takes one: the module is
   *  unchanged and the page says what THIS run of items is. */
  className?: string;
  /** Cap the dek at this many lines, for a grid of bites of one length. The
   *  rest of the sentence is behind the item's own press (D10's "Read more",
   *  where the press opens the whole piece). */
  dekLines?: number;
  /** The lede's pieces about the piece, set at the foot of its prose column. */
  more?: ReactNode;
  /** The lede's "Continue reading", run on at the end of its prose. */
  continueHref?: string;
  rubric?: ReactNode;
  /** A rubric takes --orange ONLY when it is genuinely a link. */
  rubricHref?: string;
  /** The headline. A plate item has none — its caption carries the meaning —
   *  but it still takes one, for the link's accessible name. */
  title: ReactNode;
  dek?: ReactNode;
  /** The lede kind's running text, which carries the drop cap. */
  body?: ReactNode;
  by?: ReactNode;
  /** The photograph's credit, under the byline. Never invented. */
  credit?: ReactNode;
  /** The plate item's line under its picture. Not a hed: a caption. */
  caption?: ReactNode;
  art?: ReactNode;
  href?: string;
  /** A compact item draws its own rule only when asked. The reference's runs
   *  carry none: the gutter separates them. */
  ruled?: boolean;
  as?: "h2" | "h3" | "h4" | "h5";
}) {
  const mod = kind === "ranged" ? "" : ` ed-item--${kind}`;
  const opens = !!onActivate && !href;
  const cls =
    `ed-item${mod}` +
    `${ruled ? " is-ruled" : ""}` +
    `${opens ? " ed-item--opens" : ""}` +
    `${dekLines ? " ed-item--clamp" : ""}` +
    `${className ? ` ${className}` : ""}`;
  const clamp = dekLines
    ? ({ ["--ed-dek-lines"]: `${dekLines}` } as React.CSSProperties)
    : undefined;

  /* The art comes FIRST IN THE MARKUP for every kind, and every kind that
     wants it elsewhere moves it with `order` or `grid-area` — the compact
     kind to the right, the centred kind under its own headline. A plate read
     out after the headline it belongs to is the wrong order for a screen
     reader, and the visual order is a layout decision, not a DOM one. */
  const inner = (
    <>
      {art}
      {rubric ? (
        rubricHref ? (
          <a className="ed-rubric" href={rubricHref}>
            {rubric}
          </a>
        ) : (
          <p className="ed-rubric">{rubric}</p>
        )
      ) : null}
      {kind === "plate" ? null : <As className="ed-hed">{title}</As>}
      {kind === "plate" && caption ? <p className="ed-caption">{caption}</p> : null}
      {kind === "lede" && body ? (
        <p className="ed-body">
          {body}
          {continueHref ? (
            <>
              {" "}
              <a className="ed-continue" href={continueHref}>
                Continue reading
                <ChevronRight aria-hidden="true" strokeWidth={1.8} />
              </a>
            </>
          ) : null}
        </p>
      ) : null}
      {dek ? <p className="ed-dek">{dek}</p> : null}
      {by ? <p className="ed-by">{by}</p> : null}
      {credit ? <p className="ed-credit">{credit}</p> : null}
      {kind === "lede" && more ? <div className="ed-lede-more">{more}</div> : null}
      {scribble ? (
        <span className="sig ed-scribble" aria-hidden="true">
          <span>{scribble[0]}</span>
          <span>{scribble[1]}</span>
        </span>
      ) : null}
    </>
  );

  /* A whole-item link is an <a>, never a div with an onClick: it has to be
     reachable by keyboard and openable in a new tab. A linked item with a
     linked rubric inside it would nest two anchors, so the rubric's own href
     wins and the item stays a block. */
  if (href && !rubricHref) {
    return (
      <a className={cls} href={href} style={clamp}>
        {inner}
      </a>
    );
  }
  /* The stretched control. It is a SIBLING of the item's parts, not a wrapper
     round them, and it carries the headline as its accessible name. */
  if (opens) {
    return (
      <article className={cls} style={clamp}>
        {inner}
        <button type="button" className="ed-open" onClick={onActivate}>
          <span className="u-sr-only">{opensLabel ?? title}</span>
        </button>
      </article>
    );
  }
  return (
    <article className={cls} style={clamp}>
      {inner}
    </article>
  );
}

/* ====================================================== 07 · feature split
   Half centred copy, half art, flush — no gutter between the two halves, which
   is what makes it read as one object. `flip` puts the art on the left.
   Under 768 it stacks: copy over a 16:9 plate, both full width.

   It is the page's PUNCTUATION: the reference stands one between every pair
   of packages, hed at display size, copy on the left — seven of eight on the
   page measured; `flip` is the exception, not an alternation. */
export function EdFeature({
  flip = false,
  rubric,
  title,
  dek,
  by,
  action,
  art,
  as: As = "h3",
}: {
  flip?: boolean;
  rubric?: ReactNode;
  title: ReactNode;
  dek?: ReactNode;
  by?: ReactNode;
  /** The one ask, if this feature carries one. Pass the build's CTA. */
  action?: ReactNode;
  art: ReactNode;
  as?: "h2" | "h3" | "h4" | "h5";
}) {
  return (
    <section className={`ed-feature${flip ? " ed-feature--flip" : ""}`}>
      <div className="ed-feature-copy">
        {rubric ? <p className="ed-rubric">{rubric}</p> : null}
        <As className="ed-hed">{title}</As>
        {dek ? <p className="ed-dek">{dek}</p> : null}
        {by ? <p className="ed-by">{by}</p> : null}
        {action}
      </div>
      {art}
    </section>
  );
}

/* ============================================================== 08 · rail
   One row, a hairline between items, cut at the right edge of the screen.
   The row itself is the build's ONE row convention (components/tcg/row.tsx) —
   chevrons on a desktop, swipe and dots on a phone — so this is a thin wrapper
   and not a second row. Each child must be a `.slot`, as the row's own cards
   are, which is where the separator is drawn. */
export function EdRail({
  label,
  heading,
  children,
  count,
  ruled = true,
}: {
  label: string;
  heading: ReactNode;
  children: ReactNode;
  count: number;
  /** A rule between items, the height of the plate, in the middle of the
   *  gap. ON for every row (client, 2026-12-07); pass false to drop it. */
  ruled?: boolean;
}) {
  return (
    <div className={`ed-rail${ruled ? " ed-rail--ruled" : ""}`}>
      <Row label={label} heading={heading} count={count}>
        {children}
      </Row>
    </div>
  );
}

/* ============================================================== 09 · grid
   Three or four up, with a vertical hairline column rule between items — and
   at 767px and down the grid collapses to one column and THE RULE TURNS: the
   vertical line becomes a horizontal one between the stacked items. The
   separator turns, it does not disappear.
   The count is an explicit class because a wrapping grid cannot be ruled with
   `* + *`: the first item of every wrapped row would take a rule it should
   not have. */
export function EdGrid({
  cols = 3,
  ruled = true,
  phone,
  children,
  label,
}: {
  cols?: 2 | 3 | 4;
  /** What the grid becomes under 768: a sideways `rail`, or a `list` with a
   *  thumbnail beside each dek. Omitted, it stacks. */
  phone?: "rail" | "list";
  /** A rule between items, the height of the plate — ON for every row
   *  (client, 2026-12-07). Pass false to drop it. */
  ruled?: boolean;
  children: ReactNode;
  label?: string;
}) {
  return (
    <div
      className={`ed-grid ed-grid--${cols}${ruled ? " ed-grid--ruled" : ""}${
        phone ? ` ed-grid--phone-${phone}` : ""
      }`}
      aria-label={label}
    >
      {children}
    </div>
  );
}

/* =============================================================== 10 · hero
   The top story: a plate the full width of the page with the copy over it.
   With a photograph the copy is paper on a scrim; on the build's labelled
   empty box it stays ink on paper, so a hero waiting on content is still
   readable. Under 768 the copy stands under the plate.

   `side` puts the copy in one half, vertically centred — the reference's top
   story sets it in the right half. `bleed` runs the plate out to the screen,
   which only the top story does. */
export function EdHero({
  rubric,
  title,
  dek,
  by,
  art,
  href,
  side = "foot",
  bleed = false,
  as: As = "h2",
}: {
  side?: "foot" | "start" | "end";
  bleed?: boolean;
  rubric?: ReactNode;
  title: ReactNode;
  dek?: ReactNode;
  by?: ReactNode;
  art: ReactNode;
  href?: string;
  as?: "h1" | "h2";
}) {
  const copy = (
    <div className="ed-hero-copy">
      {rubric ? <p className="ed-rubric">{rubric}</p> : null}
      <As className="ed-hed">{title}</As>
      {dek ? <p className="ed-dek">{dek}</p> : null}
      {by ? <p className="ed-by">{by}</p> : null}
    </div>
  );
  return (
    <section
      className={`ed-hero${side === "foot" ? "" : ` ed-hero--${side}`}${
        bleed ? " ed-hero--bleed" : ""
      }`}
    >
      {art}
      {href ? <a href={href}>{copy}</a> : copy}
    </section>
  );
}

/* ============================================================== 11 · split
   Two UNEVEN columns holding two DIFFERENT modules, with the one rule down
   the gutter owned by the container. `ratio` is the first column's track. */
export function EdSplit({
  children,
  ratio = "2.1fr",
  label,
}: {
  children: ReactNode;
  ratio?: string;
  label?: string;
}) {
  return (
    <div
      className="ed-split"
      style={{ ["--ed-split" as string]: ratio }}
      aria-label={label}
    >
      {children}
    </div>
  );
}

/* ============================================================== 12 · stack
   A run of items in one column. The CONTAINER owns the separators, because
   only the container knows which item is first. */
export function EdStack({
  children,
  ruled = false,
  label,
}: {
  children: ReactNode;
  ruled?: boolean;
  label?: string;
}) {
  return (
    <div className={`ed-stack${ruled ? " ed-stack--ruled" : ""}`} aria-label={label}>
      {children}
    </div>
  );
}

/* =============================================================== 14 · note
   One line between two blocks: a small picture and a sentence with a link in
   it, centred. A pointer elsewhere, not an item — no hed, no byline. */
export function EdNote({ art, children }: { art?: ReactNode; children: ReactNode }) {
  return (
    <aside className="ed-note">
      {art}
      <p>{children}</p>
    </aside>
  );
}
