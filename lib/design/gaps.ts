/* ============================================================================
   THE GAPS — what a real page could not say with the system.

   Kept out of system.ts because it is not a rule: it is the standing list of
   where the rules ran out, written by BUILDING something with them
   (app/style/front) rather than by reading them. system.ts says what the
   design is; this says what it cannot do yet, and the next module comes off
   this list.

   Two passes over newyorker.com's served front page, both 2026-12-07.
   Structure only — none of its words are in this build.

     PASS 1 read the page and rebuilt it out of the first nine modules.
     PASS 2 MEASURED it — every heading's size, face, alignment and box, top
            to bottom — and corrected two things pass 1 had read wrong:
              · the punctuation between packages is the FEATURE SPLIT at
                display size, not a centred item over a wide plate. The
                `.ed-item--display` that pass 1 built for it is deleted.
              · the reference DOES run sideways rails: four of its eleven
                packages (6, 11, 7 and 6 items) run off the right edge.
     PASS 3 measured what the client flagged from screenshots: the WEIGHTS
            and the PLATE SHAPES, package by package, plus the blocks pass 2
            had folded together (the pointer line, In Case You Missed It,
            and the fiction lede's foot).

   `state`
     invented  the page had to draw a style the system does not have. That is
               a bug in the SET, not in the page.
     built     a row an earlier pass found that is now a module. Kept on the
               list, so the record of why each module exists stays honest.
     open      the reference has it, the set does not yet, and the page stands
               in with the nearest module. The next module comes from here.
     held      the set refused it on purpose, or has no business with it, and
               the page did without.

   Never close a row by quietly adding a one-off to the page: add the module,
   or leave the row.
   ========================================================================== */

export type GapState = "invented" | "built" | "open" | "held";

export const GAPS: {
  where: string;
  ref: string;
  here: string;
  state: GapState;
  fix?: string;
}[] = [
  {
    where: "The bolding",
    ref: "Measured on every hed: 22px item, 28px section, 36px display — all REGULAR weight. The byline is the bold thing in an item (sans, 600, near-black). Section, display and rubric faces are capitals cuts.",
    here: "The set had it backwards: Cheltenham Bold heds and a light grey byline. It also kept the dek in Jost on the grounds that Cheltenham had no regular weight — false; the Book cut is loaded.",
    state: "built",
    fix: "Section, display and lede heds and every rubric in capitals; dek in the serif; byline Jost 600 in --steel. The heds themselves are Cheltenham BOLD CONDENSED by the client's call (2026-12-07), not the reference's regular — a deliberate departure, not a gap.",
  },
  {
    where: "The plate shapes",
    ref: "Measured per package: ranged items 4:3 landscape (344 × 258); centred items a 3:4 portrait inset to 200px, ABOVE the hed; Talk of the Town 3:4 at 81% of its column; Shouts & Murmurs 1:1 full width; the punctuation's plate landscape.",
    here: "Every item plate was 16:9, and the centred item put its plate UNDER the hed — the lede's title-page order, borrowed where it does not belong.",
    state: "built",
    fix: "EdArt kind=\"land\" (4:3) is the item default; portrait plates inset by kind; the centred item keeps the ranged order. Each package on the front page names its plate, rubric and dek in a Spec.",
  },
  {
    where: "The pointer line",
    ref: "Under a feature, one centred line: a small drawing and a sentence with a link in it.",
    here: "Missed by pass 2.",
    state: "built",
    fix: "EdNote (14).",
  },
  {
    where: "In Case You Missed It",
    ref: "Its own package: the rule header (21 italic, a hairline across the rail) over a four-up of compacts — rubric, hed, byline, thumbnail right, no dek, no rules between.",
    here: "Pass 2 had hung that header over the fiction lede. It is a package of its own, before the fiction.",
    state: "built",
  },
  {
    where: "The fiction lede's foot",
    ref: "The prose runs on into \"Continue reading\", and the two pieces about the piece stand at the FOOT of the prose column, level with the byline, each ruled over.",
    here: "Pass 2 put the two pieces in a full-width grid under the whole lede, and had no continue link.",
    state: "built",
    fix: "EdItem lede takes `more` (placed at the foot of its right column) and `continueHref`. A chevron, not the reference's guillemets (D03).",
  },
  {
    where: "The fiction band's ground",
    ref: "The whole fiction block sits on a warm grey ground.",
    here: "Not drawn. A band on a ground is the colour block retired on 2026-12-07; the block is told apart by space.",
    state: "held",
  },
  {
    where: "The puzzle tile",
    ref: "Puzzles & Games: a centred hed and dek OVER a small inset plate (about 16:10), then a \"play\" line — the one item on the page whose plate comes after its words.",
    here: "Stood in with the centred item, plate first.",
    state: "open",
    fix: "A kind with the plate after the copy, if this site ever runs anything to play. It does not, so it stays open rather than built for nothing.",
  },
  {
    where: "The item that punctuates",
    ref: "Measured: between every pair of packages one piece stands on its own — copy centred in one half (hed 36/40, dek, byline), a plate filling the other half flush. Copy left in seven of eight; one is flipped. Every one the same height.",
    here: "Pass 1 built it as a centred item over a wide plate (`.ed-item--display`). That was a misreading, and it is deleted. It is the feature split (07) at display size, which the set already had.",
    state: "built",
    fix: "EdFeature's hed now takes --ed-t-display and its plate is square. The reference's plate is about 7:8; 1:1 is the nearest plate in the set and no new ratio was added.",
  },
  {
    where: "The top story",
    ref: "Measured: a full-bleed plate, 1009 × 720 at a 1009 window, with the copy in white CENTRED IN THE RIGHT HALF and in the middle of the plate's height.",
    here: "Built as EdHero (10) in pass 1, but with the copy along the foot and inside the rail.",
    state: "built",
    fix: "EdHero takes `side` (foot · start · end) and `bleed`, which reuses the row's bleed maths. Under 768 the copy stands under the plate in ink.",
  },
  {
    where: "Sideways rails",
    ref: "Measured: The Lede (6), For Your Consideration (11), Puzzles & Games (7) and Shouts & Murmurs (6) run off the right edge of the window, with a position read-out under the row.",
    here: "Pass 1 recorded \"there isn't one\" and called module 08 an addition. Wrong: the rail is a translation, and the build's convention (chevrons on a desktop, swipe and dots on a phone) matches it. The page now runs four rails where the reference does.",
    state: "built",
  },
  {
    where: "A lede with a column beside it",
    ref: "Pass 1 saw a lede with a column of shorts beside it and a hairline down the gutter. Pass 2's page does not run one — the top story is followed straight by a four-up.",
    here: "The only style pass 1 had to invent, now EdSplit (11), which owns its column rule. Off the front page because today's reference does not use it; still specified in /style.",
    state: "built",
  },
  {
    where: "A run of compacts in a column",
    ref: "Three or four short items stacked, a hairline between each.",
    here: "Each compact drew its own rule, so the first in a column carried a rule with nothing above it.",
    state: "built",
    fix: "EdStack (12): the container owns the separators.",
  },
  {
    where: "A cartoon",
    ref: "A square plate with a caption under it and no headline.",
    here: "Every item led with a hed, and an item whose picture IS the content had nothing to put in one.",
    state: "built",
    fix: "EdItem kind=\"plate\" (13): plate, caption, credit.",
  },
  {
    where: "The rule header in use",
    ref: "Measured: \"In Case You Missed It\" is set 21/28 italic serif, centred — smaller and lighter than every other package heading (28/32 roman).",
    here: "The rule header (02) already is that. Pass 1 used the display header there; pass 2 uses the rule header, which is the first time the front page has needed it.",
    state: "built",
  },
  {
    where: "Puzzles & games, the art",
    ref: "A rail of seven tiles: a centred hed OVER a small plate, an illustration per game.",
    here: "The centred item in a rail says it. The reference's plates are flat-colour illustrations, which this build does not draw; here they are labelled empty boxes.",
    state: "held",
  },
  {
    where: "The newsletter strip",
    ref: "A fielded sign-up across the page, on its own ground.",
    here: "Not run. The reference's version is a band with a ground, which 2026-12-07 retired, and this build's one ask is the consultation, not a list.",
    state: "held",
    fix: "None wanted. A strip that needs a ground to be seen should be a rule and space.",
  },
  {
    where: "A ranked or numbered run",
    ref: "A most-read list: a figure, then a headline, repeated.",
    here: "Not on the measured page, and not attempted. Nothing in the set carries an ordinal; a rubric faking one would read as a category, not a position.",
    state: "held",
    fix: "A module, if this site ever ranks anything. It does not.",
  },
  {
    where: "The page's masthead",
    ref: "A wordmark, a section nav and a rule across the top of everything.",
    here: "The guide's own bar stands in. The build has a topbar already; the editorial set has no page-level header and should not pretend to.",
    state: "held",
    fix: "None. That belongs to the shell.",
  },
];
