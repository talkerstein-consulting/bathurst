"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import type { CaseStudy } from "@/lib/bathurst/cases";
import { EdArt, EdGrid, EdItem, EdSplit, EdStack } from "./editorial";
import { CardClip } from "./card-clip";
import { CaseModal } from "./case-modal";

/**
 * THE PROJECTS — a pinned focus, the run beside it, then the front page.
 *
 * The band reads in TWO MOVEMENTS (client, 2026-12-08, third pass: "put 2
 * cases below the heading, center the heading vertically, move it down. Make
 * it full 3 grid after a bit and scroll up the heading"):
 *
 *   1 · THE SPLIT. The band's heading, its sentence, its ask and the two
 *       leading cases stand in the left column, held on screen and centred in
 *       it, while four more go past in the narrow column on the right.
 *   2 · THE FRONT PAGE. The split ends, the focus scrolls away with it, and
 *       the rest of the run lays out THREE UP across the whole rail, two rows
 *       standing and the next glimpsed through the fold's fade.
 *
 * There is no script in any of that and nothing to tear down (G13): the pin
 * is `position: sticky` inside the split's own grid area, so it is held for
 * exactly as long as the column beside it is taller than the screen and then
 * leaves with the band. "After a bit" is the height of those four cards.
 *
 * Built out of the editorial set and NOTHING ELSE:
 *
 *   11 EdSplit  two uneven tracks with the hairline down the gutter. `ratio`
 *               is 2fr against the module's own 1fr — the two columns to one
 *               the client asked for — and the module already owns that rule,
 *               so the band draws no line of its own.
 *   09 EdGrid   two up under the heading, three up for the front page. The
 *               hairline between every two plates is the container's.
 *   12 EdStack  the run beside the focus, ONE column, ruled: the container
 *               owns the hairline between two cards, which a card can never
 *               know to draw.
 *   03 EdItem   the card — plate, name, teaser, domain.
 *   16 EdFold   two rows of the front page, then the cut and the fade, under
 *               the build's own outline CTA.
 *
 * It was a three-up grid of sixteen bites for one day, then a split with the
 * whole run in its narrow column. The grid gave every project the same small
 * plate; the split alone left two thirds of the band as blank paper beside a
 * column of cards. This is both: the ones that lead get the room, and the
 * rest get a front page.
 *
 * NOTHING HERE IS WRITTEN, exactly as the sheet behind it is not: every line
 * is a field of the record lib/bathurst/cases.ts assembles.
 *
 *   plate   THE FILM, where 309 rendered one, and the still otherwise. The
 *           still is a frame of that film, so the two are the same picture
 *           and the card is the same card either way — and it is the film's
 *           poster, so an unarmed card, a phone on reduced motion and a
 *           browser that refuses autoplay all land on it rather than on
 *           black.
 *   hed     the client's name
 *   dek     WHAT THE BUSINESS IS — the first half of the published overview,
 *           running the card's FULL WIDTH and not capped in length (client,
 *           2026-12-08: "teaser text is full span on case cards"). The set's
 *           own --ed-measure is a column of prose; a card this wide wants the
 *           sentence across it. The scope is the fallback and not the first
 *           choice, because every one of those opens on our own name: sixteen
 *           bites beginning "Talkerstein Consulting Group …" is a column
 *           about us, and the band is about the businesses.
 *   byline  the client's own domain, printed as a FACT and never as a link —
 *           the one ask on this page is ours.
 *
 * NO RUBRIC (client, 2026-12-08: "remove industry tabs"). The cards carried
 * the map's own industry chip so a project was labelled identically wherever
 * it was named. Sixteen of them down a front page read as a filter bar that
 * does not filter, and the chip is still on the sheet the card opens, where
 * it sits beside the other facts about the business. `chip` and `color` stay
 * on the record; nothing was taken out of lib/bathurst/cases.ts.
 *
 * A CARD OPENS ITS CASE STUDY. There is no URL for a case study, so the item
 * takes `onActivate` and gets the module's stretched button rather than an
 * <a> that goes nowhere.
 */

/** The two that stand under the heading, in the pinned column. */
const LEAD = 2;
/** The run beside it. Four cards is what keeps the column taller than the
 *  screen at 1280x800, which is what the pin is held by. */
const RUN = 4;

export function ProjectsGrid({
  cards,
  focus,
}: {
  cards: CaseStudy[];
  /** The band's heading, sentence and ask — the head of the pinned column. */
  focus: ReactNode;
}) {
  const [open, setOpen] = useState<CaseStudy | null>(null);

  /* One card, wherever it stands: the three runs differ in how many columns
     they are laid in, never in what a card is.

     EVERY TEASER IS CAPPED AT THREE LINES (client, 2026-12-08: "truncate
     the intro text to 3 lines only"). It is a cap on LINES and not on the
     measure — the sentence still spans the card's full width, which is the
     call from earlier the same day.

     It does two things at once. The pinned column has to fit a screen or
     the pin holds the bottom of it off the bottom of the window for the
     whole split; uncapped that column ran 770px of content against 698px of
     room at 1280x800. And a three-up of bites whose deks run anywhere from
     three lines to ten is a grid with no rhythm — Esther Saadia's ran to
     ten while Fringe's ran to two.

     It is also what D10 asks for: body past four lines is truncated and the
     press opens the whole thing, which here is the case study itself. */
  const DEK_LINES = 3;

  const card = (c: CaseStudy) => (
    <EdItem
      key={c.id}
      className="pj-card"
      title={c.name}
      dek={c.about ?? c.scope}
      dekLines={DEK_LINES}
      by={c.domain}
      onActivate={() => setOpen(c)}
      opensLabel={`Open the case study for ${c.name}`}
      art={
        <EdArt kind="wide" className="pj-plate">
          {c.video ? (
            <CardClip src={c.video} poster={c.cover} className="pj-film" play />
          ) : (
            <Image
              src={c.cover}
              alt={c.coverAlt}
              width={1280}
              height={800}
              sizes="(max-width: 1023px) 92vw, 440px"
            />
          )}
        </EdArt>
      }
    />
  );

  const lead = cards.slice(0, LEAD);
  const run = cards.slice(LEAD, LEAD + RUN);
  const rest = cards.slice(LEAD + RUN);

  return (
    <>
      <EdSplit ratio="2fr">
        {/* THE PINNED COLUMN. The heading block is passed in by the band
            (./projects.tsx) and the two leading cases are set under it. */}
        <div className="pj-focus">
          {/* THE COPY TAKES WHATEVER THE PAIR LEAVES and centres itself in
              it (client, 2026-12-08: "Anchor the AC and Spectank at the
              bottom, and center the good business section at the remaining
              space"). It needs a box of its own: the heading, the sentence
              and the ask are three children of .pj-focus, and three rows
              cannot be centred against a fourth that is pinned to the foot
              unless they are one row. */}
          <div className="pj-focus-copy">{focus}</div>
          <EdGrid cols={2} label="Featured projects">
            {lead.map((c) => card(c))}
          </EdGrid>
        </div>
        <EdStack ruled label="Recent projects">
          {run.map((c) => card(c))}
        </EdStack>
      </EdSplit>

      {/* THE FRONT PAGE, once the pin has let go. NO FOLD (client,
          2026-12-08: "do not have see more"). Module 16 is still in the set
          and still right for a run of thirty; nine cards in three rows is
          not a run that needs cutting, and a control that hides three of
          them asks the reader to work for a page that is already short. */}
      {rest.length > 0 && (
        <EdGrid cols={3} phone="list" label="More projects">
          {rest.map((c) => card(c))}
        </EdGrid>
      )}

      {open && <CaseModal c={open} onClose={() => setOpen(null)} />}
    </>
  );
}
