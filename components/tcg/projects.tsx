import type { VerticalReelItem } from "@/components/vertical-reel";
import { CLIENTS, ELSEWHERE, INDUSTRIES } from "@/lib/bathurst/data";
import { ProjectsReel } from "./projects-reel";
import { Sig } from "./sig";
import { BookCta } from "./book-cta";

/**
 * The project reel — the band before the map.
 *
 * React Bits Pro's `VerticalReel` (components/vertical-reel.tsx), FULL BLEED:
 * the reel sits outside `.sec-in`, so it runs the window's whole width and the
 * cards are sized off that, not off the 1460px rail. Cards are 16:9 on a
 * desktop and 2:3 on a phone (./projects-reel.tsx). The heading over it is
 * centred, as the reel is; on a phone it goes back to the left (D10).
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
 * `wheel` is OFF: with it on the reel eats the page's own scroll. No `href`: a
 * card that navigates away when a drag ends on it is a trap.
 */
const PROJECTS = [
  /* 2026 */
  "ohr", "bubbys", "kidicare",
  /* the archive */
  "arianoir", "amazingdonuts", "brickstone", "sams",
];

const ITEMS: VerticalReelItem[] = PROJECTS.flatMap((id) => {
  /* Ohr and Aria Noir are kept in ELSEWHERE (no confirmed address, so no
     pin); they are clients all the same. */
  const c = [...CLIENTS, ...ELSEWHERE].find((x) => x.id === id);
  if (!c) return [];
  return [{
    src: `/projects/${id}.webp`,
    alt: `${c.name} — project rendering`,
    title: c.name,
    subtitle: INDUSTRIES[c.ind].name,
  }];
});

export function Projects() {
  return (
    <section className="sec sec--projects" id="projects" aria-labelledby="projects-h">
      <div className="sec-in sec-in--centre">
        {/* BESIDE THE HEADLINE (client, 2026-12-06). */}
        <Sig text="Ideas Made Real" className="sig--projects" />
        <h2 id="projects-h">Work we&rsquo;ve brought online.</h2>
        <p className="sec-lede">
          A few businesses we&rsquo;ve helped build their digital presence.
        </p>
        <BookCta className="cta-inline" />
      </div>
      <ProjectsReel items={ITEMS} />
    </section>
  );
}
