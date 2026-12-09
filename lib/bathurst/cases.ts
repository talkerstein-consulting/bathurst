import { CONTENT } from "./client-content";
import { PUBLISHED } from "./published-cases";
import { ARCHIVE } from "./archive-cases";
import { CLIENTS, ELSEWHERE, INDUSTRIES } from "./data";
import { STUDY_PIX, STUDY_FILMS, type Pic, type Film } from "./case-media";

/**
 * THE CASE STUDY — one record per card in the project reel
 * (components/tcg/projects.tsx), opened as a full sheet by
 * components/tcg/case-modal.tsx.
 *
 * NOTHING HERE IS WRITTEN. Every line of it is already in the repo and is
 * assembled, not authored:
 *
 *   name, industry, address              lib/bathurst/data.ts (the same record
 *                                       the map's pins read, down to the
 *                                       industry's chip label and colour)
 *   what the business is / what we did  the published overview in
 *                                       ./client-content.ts, SPLIT at the
 *                                       sentence that names us
 *   Google category, rating, reviews    ./client-content.ts, read off each
 *                                       listing on the dates noted there
 *   the quote                           that client's first published review
 *   the captures                        public/clients/<id>/, the same files
 *                                       the map's sheet shows
 *
 * So a client renamed, re-rated or re-shot in one place is renamed, re-rated
 * and re-shot here. The one thing this file decides is WHICH of it the sheet
 * gets, and in what order.
 *
 * FOUR OF THE SEVEN HAVE A CASE. Ohr, KidiCare and Aria Noir have no record
 * in client-content.ts and no captures on disk, so their sheet is the head,
 * the rendering, and the build's labelled empty box — waiting on content,
 * never invented. TODO(content): a published overview and a capture set for
 * those three, and they fill out like the rest with no code change.
 */

export type Review = { quote: string; who: string; source: string };

export type CaseStudy = {
  id: string;
  name: string;
  /** The industry's display name — the reel's caption under the card. */
  ind: string;
  /** The same industry as the MAP's rail labels and colours it (client,
   *  2026-12-07): one chip, one wording, one colour per industry, wherever a
   *  project is named. */
  chip: string;
  color: string;
  addr: string;
  /** The reel's rendering, and the sheet's picture when there are no captures. */
  cover: string;
  coverAlt: string;
  /** THE SAME RENDERING, MOVING, where 309 delivered one (see FILMED below).
   *  The card leads with it and `cover` becomes its poster, so a project that
   *  has a film and one that has not are the same card either way. */
  video?: string;
  /** The published overview, split at the sentence that names us. */
  about?: string;
  scope?: string;
  gcat?: string;
  rating?: number;
  count?: number;
  /** The client's own domain, shown as a FACT and never as a link: the one ask
   *  on this sheet is ours, and nothing else leads off it. */
  domain?: string;
  /** The desktop home page, the same page on a phone, and the rest of the set. */
  home?: string;
  phone?: string;
  more: string[];
  /** THE CASE STUDY'S OWN PICTURES AND FILMS on talkerstein.com, in the order
   *  that page lays them out (./case-media.ts, GENERATED, never curated).
   *  Its own block in the sheet, under the captures: `more` is pages of the
   *  site somebody captured, these are the photography and the brand work the
   *  published study shows, and a sheet may honestly carry both. */
  study?: Pic[];
  studyFilms?: Film[];
  review?: Review;
  /** 309'S RENDERINGS of this project: the site composited onto a device in
   *  a staged scene, plus the brand shown in use. A SEPARATE BLOCK from
   *  `more`, never a fallback for it — `more` is captures of pages that exist
   *  and these are pictures of the work, and a sheet may honestly carry both
   *  (Bubby's does). See DECK below. */
  deck?: string[];
  /** Set when the sheet is built from the agency's own published case study
   *  (./published-cases.ts) rather than from a Google listing and captures of
   *  the site. It changes what the pictures are CALLED — they are the case
   *  study's images, not more pages of the site — and it carries the headline
   *  figure that page leads with. */
  published?: { slug: string; result: string };
};

/* The sentence that divides the overview. Every record in client-content.ts
   is written the same way — what the business is, then what we did — and the
   second half always opens on our name. Split rather than copied, so there is
   one source for the words and this cannot drift from it. */
const US = "Talkerstein Consulting Group";

function split(overview: string): { about?: string; scope?: string } {
  const i = overview.indexOf(US);
  /* No such sentence: the whole thing is about the business, and the sheet
     simply has no scope line. Never guess one. */
  if (i < 0) return { about: overview.trim() || undefined };
  return {
    about: overview.slice(0, i).trim() || undefined,
    scope: overview.slice(i).trim() || undefined,
  };
}

/* THE BUSINESS'S OWN ADDRESS, or none. "Online at" tells a reader where to
   find the business, so a build host is not an answer to it: two of the four
   records still carry a *.vercel.app preview URL in place of a domain
   (client-content.ts), and printing one on a client-facing case study says
   the site was never launched. The sheet simply leaves the line out until
   there is a real domain.
   TODO(content): the live domains for Amazing Donuts and Brickstone. */
function host(url?: string): string | undefined {
  if (!url) return undefined;
  try {
    const h = new URL(url).hostname.replace(/^www\./, "");
    return /\.vercel\.app$/i.test(h) ? undefined : h;
  } catch {
    return undefined;
  }
}

/* THE COVER, FOR THE PROJECTS THAT HAVE NO 309 RENDERING.
 *
 * The seven Bathurst-corridor projects each have a rendering in
 * public/projects/. The nine published case studies on talkerstein.com/work
 * do not — they were never rendered — so their cover is a CAPTURE of the
 * client's own live home page, shot by scripts/shoot-cover.mjs at the same
 * 1280x800 as the rest of public/clients/<id>/.
 *
 * It is a separate file from site-1.webp on purpose. site-1 is whatever the
 * recorder caught, interruptions included; cover.webp is shot with the
 * consent dialog answered and the promo modal closed, because a cover is the
 * one picture a reader sees before they open anything and a cookie banner in
 * it reads as the work we did. */
const SHOT = new Set(["amritsari", "spectank", "paulas", "fringe", "hoh"]);

/* THE CARD LEADS WITH A LIFESTYLE SHOT (client, 2026-12-08: "for all — use
 * lifestyle shots please. go back to talkerstein.com and get media there").
 *
 * The agency's own Work collection carries a Cover per case study, and that
 * Cover is a photograph of the trade, not a picture of a website: Spectank's
 * is a commercial kitchen at full tilt, Paula's a fitting in the chair,
 * Fringe a shopper in the window, House of Hair three clients in front of
 * the wall. Copied out of github.com/talkerstein-consulting/tcg-framer
 * (assets/cms/<hash>.webp, named per the Cover field of framer-content.json)
 * to public/clients/<id>/lifestyle.webp on 2026-12-08.
 *
 * It is a SEPARATE FILE from cover.webp, which for these four is the capture
 * of the home page we built: that capture is still what the sheet shows as
 * the site, and only the CARD leads with the photograph. The four clients
 * whose record is the published case study already lead with that study's
 * own cover, which comes from the same place.
 *
 * SEVEN PROJECTS HAVE NONE, and nothing is invented for them: Ohr, Bubby's,
 * KidiCare, Aria Noir, Amazing Donuts, Brickstone and Sam's are not on
 * talkerstein.com/work at all. (KidiCare has a page there, but it is a DRAFT
 * whose every field reads "[DRAFT — pending real project facts]".) They keep
 * 309's rendering. TODO(content): a lifestyle shot for each, or a published
 * case study to take one from. */
const LIFESTYLE = new Set([
  "spectank",
  "paulas",
  "fringe",
  "hoh",
  /* Not on the page — the client took it off on 2026-12-08 — but its Cover is
     on talkerstein.com like the other four, and its film below is cut from
     that Cover's own footage. Carried so that putting "amritsari" back in
     components/tcg/projects.tsx is still the one line it is advertised to be,
     with the card consistent when it lands. */
  "amritsari",
]);

/* AND THE REST OF THEIR CAPTURE SET IS NOT CLEAN.
 *
 * Fringe's cookie banner is sticky and sits over all four of its site-*.webp
 * captures; House of Hair's "find your perfect extension" modal covers the
 * middle of all of its, phone captures included. Those two therefore show
 * their cover ALONE in the sheet rather than a bento of obstructed shots.
 * TODO(content): re-shoot both capture sets the way cover.webp is shot, and
 * take the id out of this set — nothing else has to change. */
const OBSTRUCTED = new Set(["fringe", "hoh"]);

/* THE PROJECTS THAT MOVE (client, 2026-12-08: "for all case studies, lead
 * with the video files if there is available, that should be the primary card
 * thumbnail", then "we have more hover images on the live site — put them all
 * here").
 *
 * TWELVE OF THE FIFTEEN, from two places, and in both the rule that lets a
 * film on a card at all is the same one: THE STILL THAT IS ALREADY THAT
 * CARD'S COVER IS A FRAME OF THE FILM, so the film and its poster are one
 * picture and the card does not change what it shows when the film arrives.
 *
 *   309, as a HOVER clip rendered beside the still — Ohr, Bubby's, KidiCare
 *   (309 TCG Site Pro max max / case-studies-2026,
 *   the three Hover_*.mp4 in it).
 *
 *   TALKERSTEIN.COM, where every /work/<slug> page opens on one: the
 *   <video class="work-film--hero"> at the top of the case study, and the
 *   same file again on the page before it as its "Next project" card — which
 *   is what makes it the hover film of the work row. Its poster attribute
 *   is the Work collection's Cover, and that Cover is the very file this
 *   repo already serves as the card's lifestyle shot or the published case's
 *   cover: all eight were checked BYTE FOR BYTE against public/clients/ on
 *   2026-12-08 and all eight matched. Aria Noir's is the ninth, from the
 *   home page's own work row (assets/home/aria-noir.mp4) rather than from a
 *   case study, and it is a scroll-through of the SAME 309 laptop rendering
 *   that public/projects/arianoir.webp is a still of — checked frame against
 *   file, not assumed.
 *
 * Encoded for the page the way every clip in this build is, never the raw
 * file: 960 wide, 30fps, CRF 30, no audio, faststart — 0.4-1.5MB each against
 * 0.6-6.6MB of source. Aria Noir's is 960x644 because its rendering is 3:2
 * and not 16:9; the plate crops either, and its poster has the same ratio, so
 * nothing moves. Only the cards near the screen ever fetch one
 * (components/tcg/card-clip.tsx), which is what makes twelve of them cost
 * what two do.
 *
 * THREE HAVE NONE. Amazing Donuts, Brickstone and Sam's Menswear are not on
 * talkerstein.com/work and 309 delivered them as stills alone. What 309 does
 * hold for some of them is SOCIAL posts — 1080x1350 feed elements and
 * 1080x1920 reels — and a cropped Instagram post is not a case-study card, so
 * they are left out rather than bent to fit. TODO(content): a hover rendering
 * for those three. */
const FILMED = new Set([
  /* 309 */
  "ohr",
  "bubbys",
  "kidicare",
  "arianoir",
  /* talkerstein.com/work */
  "spectank",
  "paulas",
  "fringe",
  "hoh",
  "novarrisk",
  "enzos",
  "esthersaadia",
  "storemiami",
  /* off the page, kept with its cover above */
  "amritsari",
]);

/* 309'S RENDERINGS — the block under the captures (client, 2026-12-08: "put
 * the assets from here too", then "I have more mockups for bubbys here" and
 * "Aria Noir had other mockups too. load them").
 *
 * A RENDERING IS NOT A CAPTURE, and the sheet now says which it is looking
 * at. `more` is further pages of a site somebody photographed with a
 * browser; these are staged scenes with the client's real site composited
 * onto the device in them — 309 generated the plate with the screen as flat
 * chroma green (the prompt is beside each file in `*-job.json`) and
 * composited the site in afterwards, which is what `-raw` versus the final
 * PNG is in those folders. So they are a second block with a heading of
 * their own, and a sheet may carry both: Bubby's does, four captures of the
 * site and three renderings under them.
 *
 * TWO FOLDERS IN 309 (F: ARCHIVE WORK / 04 SEAN / 309 TCG Site Pro max max):
 *
 *   mockups/<client>/        the device renderings, 2528x1696 at 3:2 —
 *                            bubbys-bagels (six) and aria-noir (six, plus
 *                            six more in round2/). Each client's COVER is
 *                            already one of these, so the deck takes others.
 *   case-studies-2026/       the delivered case-study sets, 1080x1350 feed
 *                            plates — Ohr and KidiCare, which have no record
 *                            in client-content.ts and no capture of their
 *                            site at all, so until this their sheet was the
 *                            cover full width and nothing under it.
 *
 * THREE EACH, which is the row .case-more lays and the same count the four
 * published cases show, so the foot of every sheet has one rhythm. The tile
 * is 16:10, so the three chosen from each set are the three whose subject
 * survives a landscape crop — which costs the 4:5 feed plates more than the
 * 3:2 renderings. Converted to webp at their native width: 1080 for the feed
 * plates, 1280 for the renderings.
 *
 * WHAT WAS LEFT WHERE IT IS. The case-study sets also hold films, carousels
 * and posts with the agency's own captions and badges on them; only the
 * plates that are the WORK were taken. 309 holds mockup sets for Amazing
 * Donuts, Brickstone, Sam's, Carmel, Cleverpays and Ralph Wigs too — not
 * taken yet, and nothing stands in their way but choosing three of each.
 * TODO(content): do that. It holds case-study sets for LIQUIDATION 1740 and
 * PAPER GOODS PLUS as well, and neither is on this page: Liquidation has no
 * client record at all and `papergoodsplus` is hidden in data.ts for want of
 * an address, so a card for either would have to be written rather than
 * assembled. TODO(content): an address and a listing for those two. */
const DECK: Record<string, string[]> = {
  /* case-studies-2026: the app in three pairs of hands, the donation flow,
     the reading site */
  ohr: [
    "/clients/ohr/deck-1.webp",
    "/clients/ohr/deck-2.webp",
    "/clients/ohr/deck-3.webp",
  ],
  /* case-studies-2026: the room, the site on a laptop, the brand rolled out */
  kidicare: [
    "/clients/kidicare/deck-1.webp",
    "/clients/kidicare/deck-2.webp",
    "/clients/kidicare/deck-3.webp",
  ],
  /* mockups/bubbys-bagels: the counter at five, the phone at the shop door,
     the laptop beside a box. A2 is the cover and is not repeated here. */
  bubbys: [
    "/clients/bubbys/deck-1.webp",
    "/clients/bubbys/deck-2.webp",
    "/clients/bubbys/deck-3.webp",
  ],
  /* mockups/aria-noir: the phone on the steps, the laptop in the colonnade,
     the tablet at the vitrine. R1 is the cover and is not repeated here. */
  arianoir: [
    "/clients/arianoir/deck-1.webp",
    "/clients/arianoir/deck-2.webp",
    "/clients/arianoir/deck-3.webp",
  ],
  /* mockups/amazing-donuts (client, 2026-12-09: "I had lots of assets for
     amazing donuts generated a while ago"). TWELVE were rendered, in two
     rounds, and A2 is ALREADY this card's cover — checked, not assumed:
     MSE 5.7 against public/projects/amazingdonuts.webp, the same picture
     re-encoded. So eleven were going unused and three are taken, which is
     the count every other deck shows and the row `.case-more` lays.

     THE THREE ARE THREE KINDS OF WORK, not three of one: the CATALOGUE on a
     laptop (R1), the shop's own claw machine with a product page on the
     phone in front of it (B1), and the CHANUKAH campaign (C1) — a different
     page of the site in each. The eight left are a second Purim set, more
     claw-machine angles and the bundle pages; they are in 309 and one line
     here puts any of them back.

     NOT TAKEN, and it is a content call: round2 also holds TWO FILMS,
     donuts-R7 and R8, each with its own poster. A film may lead a card here
     only when the card's existing still is a FRAME of it, and neither is —
     MSE 14724 and 14439 against this cover. Either could become the card's
     film, but only by also becoming its cover, which would swap the box of
     donuts for a laptop against the client's own "use lifestyle shots".
     TODO(client): whether that trade is worth it. */
  amazingdonuts: [
    "/clients/amazingdonuts/deck-1.webp",
    "/clients/amazingdonuts/deck-2.webp",
    "/clients/amazingdonuts/deck-3.webp",
  ],
};

/** Assemble one study, or null when there is no client by that id. */
export function study(id: string): CaseStudy | null {
  /* Ohr and Aria Noir are in ELSEWHERE (no confirmed address, so no pin);
     they are clients all the same. */
  const c = [...CLIENTS, ...ELSEWHERE].find((x) => x.id === id);
  if (!c) return null;
  const k = CONTENT[id];
  const { about, scope } = k ? split(k.overview) : {};
  const photos = k?.photos ?? [];
  const shot = SHOT.has(id);
  /* THE AGENCY'S OWN PUBLISHED CASE STUDY, for the four clients this repo has
     no listing, domain or capture for. It is a FALLBACK, never an override:
     where there is a Google record and a capture set, that is the better
     source and this never runs. */
  const pub = k ? undefined : PUBLISHED[id];
  /* AND THE AGENCY'S OWN ARCHIVE, under both of those (client, 2026-12-08:
     "populate the texts please"). Ohr, Aria Noir and KidiCare have no Google
     record and no published case study, so their card carried a name and a
     picture and nothing else. ./archive-cases.ts reads their words off the
     project folders in the archive and off the client's own site, and names
     the document each line came from. Last in the order, and only where the
     two better sources are both silent. */
  const arc = k || pub ? undefined : ARCHIVE[id];
  /* The capture of the home page we built — the sheet's picture of the site,
     and the card's only where there is no photograph to lead with. */
  const capture = `/clients/${id}/cover.webp`;
  const cover = LIFESTYLE.has(id)
    ? `/clients/${id}/lifestyle.webp`
    : pub
      ? pub.cover
      : shot
        ? capture
        : `/projects/${id}.webp`;
  /* A clean capture of the home page is the home page: when there is one it
     is what the sheet shows, in place of the recorder's own first frame. */
  const obstructed = OBSTRUCTED.has(id);

  return {
    id,
    name: c.name,
    ind: INDUSTRIES[c.ind].name,
    chip: INDUSTRIES[c.ind].chip,
    color: INDUSTRIES[c.ind].color,
    addr: c.addr,
    cover,
    video: FILMED.has(id) ? `/video/projects/${id}.mp4` : undefined,
    coverAlt:
      LIFESTYLE.has(id) || pub
        ? `${c.name} — from the published case study`
        : shot
          ? `${c.name} — the home page we built`
          : `${c.name} — project rendering`,
    about: about ?? arc?.about,
    scope: scope ?? pub?.scope ?? arc?.scope,
    gcat: k?.gcat,
    rating: k?.rating ?? undefined,
    count: k?.count ?? undefined,
    domain: host(k?.site ?? c.site),
    /* No capture of a published-case client's site exists, so the sheet falls
       back to its cover full width — which is that case study's own lead
       picture, and the right thing to be left with. */
    home: pub ? undefined : shot ? capture : photos[0],
    phone: obstructed ? undefined : k?.mphotos?.[0],
    /* The published four had `pub.more` here — three of their page's own
       pictures, chosen by hand. The WHOLE set is in `study` now, generated,
       so keeping the hand-picked three would print the same pictures twice. */
    more: pub ? [] : obstructed ? [] : photos.slice(1, 4),
    study: STUDY_PIX[id],
    studyFilms: STUDY_FILMS[id],
    /* Its own block, independent of the captures above it. */
    deck: DECK[id],
    review: k?.reviews?.[0],
    published: pub ? { slug: pub.slug, result: pub.result } : undefined,
  };
}
