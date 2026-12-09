import { study, type CaseStudy } from "@/lib/bathurst/cases";
import { ProjectsGrid } from "./projects-grid";
import { Sig } from "./sig";
import { AssessCta } from "./assess-cta";

/**
 * The projects — the band before the map.
 *
 * NEWS BITES ON THE NEW YORKER'S GRID (client, 2026-12-08), built out of the
 * editorial set and nothing else: ./projects-grid.tsx is EdGrid three up,
 * EdItem for each project, and EdFold showing two rows with the third
 * glimpsed through a fade under a "See more".
 *
 * It replaces React Bits Pro's `VerticalReel` (components/vertical-reel.tsx
 * and ./projects-reel.tsx, both left in the tree): the reel showed ONE
 * project at a time in perspective and asked to be dragged, and a front page
 * lays the run out and lets the eye pick. The band is in the page's column
 * now rather than full bleed — a grid belongs on the rail; it is a ROW that
 * runs to the screen.
 *
 * ONE COVER PER PROJECT, and every cover is a RENDERING — a staged shot with
 * the project's real site composited onto the device — from 309
 * (F:\ARCHIVE WORK\04 SEAN\309 TCG Site Pro max max), exported to
 * public/projects/ at 1920 wide:
 *
 *   2026, in case-studies-2026's own order —
 *     Ohr        `01. Ohr/Hover_Ohr V2.mp4`, the frame at 1s (the 3D mark)
 *     Bubby's    `mockups/bubbys-bagels/bubbys-A2.png`, "Base to Lid"
 *     Kidicare   `04. Kidicare/Hover _ Kidicare V1.mp4`, the frame at 4s
 *   then the archive, the shot 309's own work row chose from each mockup set —
 *     Aria Noir       `mockups/aria-noir/round2/aria-R1.png`, "White Iris"
 *     Amazing Donuts  `mockups/amazing-donuts/donuts-A2.png`
 *     Brickstone      `mockups/brickstone/brickstone-A2.png`
 *     Sam's Menswear  `mockups/sams-menswear/sams-C1.png`
 *
 * Not here, because no landscape rendering of them exists yet: Liquidation
 * 1740 and Paper Goods Plus (their 2026 selects are 4:5 posts only). Left out
 * as 309 leaves them out: Carmel Transport (a redesign not live on the
 * client's domain), Ralph and the TCG sign portal.
 *
 * Name and industry come from lib/bathurst/data.ts, the record the map's pins
 * read, so a renamed client is renamed in both.
 *
 * `wheel` is OFF: with it on the reel eats the page's own scroll. No `href`:
 * a card that navigates away when a drag ends on it is a trap. It OPENS
 * instead — the case study (./case-modal.tsx), a full sheet assembled from
 * the records already in the repo (lib/bathurst/cases.ts) whose only ask is
 * the page's own.
 */
/* THE PUBLISHED CASE STUDIES COME FIRST (client, 2026-12-07: "add them").
 *
 * These five are the agency's own case studies, live on talkerstein.com/work
 * — the work it already stands behind in public. They lead the reel because
 * every one of them has the full record behind it: a published overview that
 * splits into what the business is and what we did, a Google rating and
 * review count, a customer's own words, and a capture set. The Bathurst
 * projects follow; three of those seven still have no overview at all.
 *
 * ALL NINE ARE HERE. The last four — Nova, Enzo's, Esther Saadia and The
 * Store Miami — have no Google listing, domain or capture in this repo, so
 * their sheet is built from the agency's OWN published case study instead:
 * lib/bathurst/published-cases.ts, copied out of the site that publishes
 * them (github.com/talkerstein-consulting/tcg-framer), pictures included.
 * Nothing about them is written here and nothing is a stand-in.
 */
const PROJECTS = [
  /* the published case studies, talkerstein.com/work.
     AMRITSARI CHATORE IS OUT (client, 2026-12-08: "remove AC"). Its record,
     its captures and its published case study all stay in the repo — this
     is the one line that puts it back. */
  "spectank", "paulas", "fringe", "hoh",
  "novarrisk", "enzos", "esthersaadia", "storemiami",
  /* 2026 */
  "ohr", "bubbys", "kidicare",
  /* the archive */
  "arianoir", "amazingdonuts", "brickstone", "sams",
];

/* The picture, the name, and the whole study behind it, assembled from the
   records that already exist: lib/bathurst/cases.ts. */
const CARDS: CaseStudy[] = PROJECTS.map(study).filter(
  (c): c is CaseStudy => c !== null,
);

export function Projects() {
  return (
    <section className="sec sec--projects" id="projects" aria-labelledby="projects-h">
      <div className="sec-in">
        <ProjectsGrid
          cards={CARDS}
          focus={
            /* THE HEAD OF THE PINNED COLUMN in ./projects-grid.tsx's
               split: the band's heading, its sentence and its one ask, with
               the two leading cases set under them and the rest of the run
               going past beside it.

               It is PASSED IN and no longer a .sec-in of its own above the
               grid. Standing in its own band it had nothing beside it to be
               held against, and the split was left with one child: the run
               took the 2fr column, the 1fr column stood empty, and because
               .sec-in STARTS its children the whole thing sized to
               fit-content — 768px of a 1460px rail, with the cards in a
               480px strip on the left and two thirds of the band blank.

               The .pj-focus box is the GRID's, not this band's: it is the
               split's column and only that file knows what else stands in
               it. */
            <>
              {/* BESIDE THE HEADLINE (client, 2026-12-06). */}
              <Sig text="Ideas Made Real" className="sig--projects" />
              <h2 id="projects-h">Good businesses. Greater reach.</h2>
              <p className="sec-lede">
                From local shops to growing companies, see what we&rsquo;ve built for businesses across Toronto and beyond.
              </p>
              <AssessCta className="cta-inline" />
            </>
          }
        />
      </div>
    </section>
  );
}
