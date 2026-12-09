/**
 * THE CASE STUDY'S OWN PICTURES AND FILMS, from talkerstein.com (client,
 * 2026-12-09: go through the cases and bring in what the .com has that this
 * build does not — "All of them").
 *
 * WHAT THIS IS. Nine of the fifteen projects have a case study published on
 * talkerstein.com/work. Until now this build took exactly two things off each
 * of those pages: the Work Cover (the card's lifestyle shot, or the published
 * four's cover) and the Cover Video (the card's hover film). Everything in the
 * BODY of the page — 76 pictures and 9 more films — was never read. Four of
 * the nine showed three pictures each; the other five showed none, and Fringe
 * and House of Hair showed ONE picture in the whole sheet, because their own
 * captures are obstructed by a cookie banner and a promo modal.
 *
 * NOTHING HERE IS WRITTEN OR CHOSEN. This file is GENERATED from the two
 * manifests in github.com/talkerstein-consulting/tcg-framer —
 * `work-media.json` (each page's pictures, in page order) and
 * `framer-content.json` (the Work collection, which is where the films are) —
 * by scripts/sync-case-media.mjs. The pictures are copied byte for byte to
 * `public/clients/<id>/work-N.webp`, numbered in the order the page lays them
 * out; the films are the page's own, re-encoded for this page the way every
 * clip here is (960 wide, 30fps, CRF 30, no audio, faststart).
 *
 * SO IT GOES STALE THE WAY THE REST OF THIS FOLDER DOES: re-run the script and
 * the sheet follows talkerstein.com. If a picture is withdrawn there it leaves
 * here in the same edit, which is the whole reason it is copied rather than
 * curated.
 *
 * THE COVER IS NOT IN THESE LISTS. It is already the card's own picture, and a
 * sheet that opened on a photograph and then showed it again four rows down
 * would be repeating itself.
 *
 * SPECTANK IS THIN ON PURPOSE, not by omission: its page is the one of the
 * nine that `work-media.json` does not catalogue, so the only pictures of it
 * this manifest knows are the two extra CMS fields. Its two films are there.
 * TODO(content): catalogue spectank's page body the way the other eight are.
 *
 * KIDICARE AND CRYSTAL BALL are Work items too and are NOT here: both are
 * DRAFTS sharing one placeholder Cover Video and a "[Location TBD]", so there
 * is nothing on either page to take. Crystal Ball is a client this build has
 * no record of at all — TODO(content).
 */

/** A picture with its OWN dimensions, read off the file. The set runs from
 *  16:9 to 191x1600 — a phone screen shown whole beside a landscape photograph
 *  — so there is no one plate ratio that does not destroy half of them, and
 *  every tile takes its own instead. */
export type Pic = { src: string; w: number; h: number };

export const STUDY_PIX: Record<string, Pic[]> = {
  amritsari: [
    { src: "/clients/amritsari/work-1.webp", w: 1600, h: 900 },
    { src: "/clients/amritsari/work-2.webp", w: 1600, h: 900 },
    { src: "/clients/amritsari/work-3.webp", w: 1600, h: 900 },
    { src: "/clients/amritsari/work-4.webp", w: 1600, h: 900 },
    { src: "/clients/amritsari/work-5.webp", w: 1600, h: 900 },
    { src: "/clients/amritsari/work-6.webp", w: 1600, h: 589 },
    { src: "/clients/amritsari/work-7.webp", w: 1600, h: 1200 },
    { src: "/clients/amritsari/work-8.webp", w: 1088, h: 960 },
    { src: "/clients/amritsari/work-9.webp", w: 1600, h: 1200 },
    { src: "/clients/amritsari/work-10.webp", w: 1600, h: 1200 },
  ],
  novarrisk: [
    { src: "/clients/novarrisk/work-1.webp", w: 1600, h: 900 },
    { src: "/clients/novarrisk/work-2.webp", w: 1131, h: 1600 },
    { src: "/clients/novarrisk/work-3.webp", w: 1131, h: 1600 },
    { src: "/clients/novarrisk/work-4.webp", w: 1131, h: 1600 },
    { src: "/clients/novarrisk/work-5.webp", w: 1131, h: 1600 },
    { src: "/clients/novarrisk/work-6.webp", w: 1131, h: 1600 },
    { src: "/clients/novarrisk/work-7.webp", w: 1131, h: 1600 },
    { src: "/clients/novarrisk/work-8.webp", w: 1131, h: 1600 },
  ],
  hoh: [
    { src: "/clients/hoh/work-1.webp", w: 570, h: 1600 },
    { src: "/clients/hoh/work-2.webp", w: 191, h: 1600 },
    { src: "/clients/hoh/work-3.webp", w: 335, h: 1600 },
    { src: "/clients/hoh/work-4.webp", w: 864, h: 1184 },
    { src: "/clients/hoh/work-5.webp", w: 928, h: 1232 },
    { src: "/clients/hoh/work-6.webp", w: 928, h: 1232 },
    { src: "/clients/hoh/work-7.webp", w: 864, h: 1184 },
    { src: "/clients/hoh/work-8.webp", w: 1024, h: 1024 },
    { src: "/clients/hoh/work-9.webp", w: 928, h: 1232 },
    { src: "/clients/hoh/work-10.webp", w: 1600, h: 533 },
  ],
  fringe: [
    { src: "/clients/fringe/work-1.webp", w: 900, h: 1600 },
    { src: "/clients/fringe/work-2.webp", w: 1198, h: 1198 },
    { src: "/clients/fringe/work-3.webp", w: 1080, h: 1350 },
    { src: "/clients/fringe/work-4.webp", w: 1080, h: 1350 },
    { src: "/clients/fringe/work-5.webp", w: 1080, h: 1350 },
    { src: "/clients/fringe/work-6.webp", w: 1080, h: 1350 },
    { src: "/clients/fringe/work-7.webp", w: 1080, h: 1350 },
    { src: "/clients/fringe/work-8.webp", w: 1080, h: 1350 },
    { src: "/clients/fringe/work-9.webp", w: 1080, h: 1350 },
    { src: "/clients/fringe/work-10.webp", w: 1080, h: 1350 },
    { src: "/clients/fringe/work-11.webp", w: 1080, h: 1350 },
    { src: "/clients/fringe/work-12.webp", w: 1600, h: 566 },
    { src: "/clients/fringe/work-13.webp", w: 1600, h: 1146 },
  ],
  paulas: [
    { src: "/clients/paulas/work-1.webp", w: 611, h: 791 },
    { src: "/clients/paulas/work-2.webp", w: 612, h: 792 },
    { src: "/clients/paulas/work-3.webp", w: 612, h: 792 },
    { src: "/clients/paulas/work-4.webp", w: 612, h: 792 },
    { src: "/clients/paulas/work-5.webp", w: 612, h: 792 },
    { src: "/clients/paulas/work-6.webp", w: 612, h: 792 },
    { src: "/clients/paulas/work-7.webp", w: 612, h: 792 },
    { src: "/clients/paulas/work-8.webp", w: 612, h: 792 },
    { src: "/clients/paulas/work-9.webp", w: 612, h: 792 },
    { src: "/clients/paulas/work-10.webp", w: 1600, h: 1294 },
    { src: "/clients/paulas/work-11.webp", w: 1600, h: 529 },
  ],
  spectank: [
    { src: "/clients/spectank/work-1.webp", w: 1600, h: 919 },
    { src: "/clients/spectank/work-2.webp", w: 1466, h: 1600 },
  ],
  enzos: [
    { src: "/clients/enzos/work-1.webp", w: 1536, h: 1536 },
    { src: "/clients/enzos/work-2.webp", w: 1536, h: 1536 },
    { src: "/clients/enzos/work-3.webp", w: 1536, h: 1536 },
    { src: "/clients/enzos/work-4.webp", w: 1536, h: 1157 },
    { src: "/clients/enzos/work-5.webp", w: 1600, h: 1016 },
    { src: "/clients/enzos/work-6.webp", w: 1600, h: 942 },
    { src: "/clients/enzos/work-7.webp", w: 1600, h: 1066 },
    { src: "/clients/enzos/work-8.webp", w: 1600, h: 1200 },
    { src: "/clients/enzos/work-9.webp", w: 1600, h: 1065 },
    { src: "/clients/enzos/work-10.webp", w: 1600, h: 1205 },
  ],
  esthersaadia: [
    { src: "/clients/esthersaadia/work-1.webp", w: 1600, h: 1014 },
    { src: "/clients/esthersaadia/work-2.webp", w: 1600, h: 853 },
    { src: "/clients/esthersaadia/work-3.webp", w: 1536, h: 1024 },
    { src: "/clients/esthersaadia/work-4.webp", w: 1600, h: 1067 },
    { src: "/clients/esthersaadia/work-5.webp", w: 1600, h: 1067 },
    { src: "/clients/esthersaadia/work-6.webp", w: 1600, h: 1067 },
    { src: "/clients/esthersaadia/work-7.webp", w: 1080, h: 1350 },
    { src: "/clients/esthersaadia/work-8.webp", w: 1600, h: 1204 },
    { src: "/clients/esthersaadia/work-9.webp", w: 1600, h: 1204 },
    { src: "/clients/esthersaadia/work-10.webp", w: 1600, h: 1204 },
    { src: "/clients/esthersaadia/work-11.webp", w: 832, h: 1248 },
    { src: "/clients/esthersaadia/work-12.webp", w: 832, h: 1248 },
    { src: "/clients/esthersaadia/work-13.webp", w: 1015, h: 1350 },
    { src: "/clients/esthersaadia/work-14.webp", w: 800, h: 1280 },
    { src: "/clients/esthersaadia/work-15.webp", w: 800, h: 1280 },
    { src: "/clients/esthersaadia/work-16.webp", w: 800, h: 1280 },
    { src: "/clients/esthersaadia/work-17.webp", w: 1600, h: 1067 },
    { src: "/clients/esthersaadia/work-18.webp", w: 1600, h: 1000 },
    { src: "/clients/esthersaadia/work-19.webp", w: 1600, h: 1204 },
  ],
  storemiami: [
    { src: "/clients/storemiami/work-1.webp", w: 1600, h: 1000 },
    { src: "/clients/storemiami/work-2.webp", w: 1600, h: 1200 },
    { src: "/clients/storemiami/work-3.webp", w: 623, h: 588 },
    { src: "/clients/storemiami/work-4.webp", w: 463, h: 463 },
    { src: "/clients/storemiami/work-5.webp", w: 463, h: 463 },
    { src: "/clients/storemiami/work-6.webp", w: 1600, h: 896 },
  ],
};

/**
 * THE PAGE'S OWN FILMS — never the Cover Video, which is already the card's
 * hover film and is served from `/video/projects/<id>.mp4`. These are the
 * second and third `<video>` on a case study, numbered from 2 for that reason.
 */
/** A film with ITS OWN dimensions and the poster cut from it. The size is
 *  not decoration: the clip carries no `src` until it is near the screen, so
 *  a <video> with nothing in it has no intrinsic ratio and its tile collapses
 *  to nothing. The ratio is what holds the tile open until the film arrives,
 *  and these run 16:9 and 960x628 both. */
export type Film = { src: string; poster: string; w: number; h: number };

export const STUDY_FILMS: Record<string, Film[]> = {
  amritsari: [
    { src: "/video/projects/amritsari-2.mp4",
      poster: "/video/projects/amritsari-2-poster.webp", w: 960, h: 540 },
  ],
  novarrisk: [
    { src: "/video/projects/novarrisk-2.mp4",
      poster: "/video/projects/novarrisk-2-poster.webp", w: 960, h: 540 },
  ],
  hoh: [
    { src: "/video/projects/hoh-2.mp4",
      poster: "/video/projects/hoh-2-poster.webp", w: 960, h: 628 },
  ],
  fringe: [
    { src: "/video/projects/fringe-2.mp4",
      poster: "/video/projects/fringe-2-poster.webp", w: 960, h: 540 },
  ],
  paulas: [
    { src: "/video/projects/paulas-2.mp4",
      poster: "/video/projects/paulas-2-poster.webp", w: 960, h: 540 },
  ],
  spectank: [
    { src: "/video/projects/spectank-2.mp4",
      poster: "/video/projects/spectank-2-poster.webp", w: 960, h: 540 },
    { src: "/video/projects/spectank-3.mp4",
      poster: "/video/projects/spectank-3-poster.webp", w: 960, h: 540 },
  ],
  esthersaadia: [
    { src: "/video/projects/esthersaadia-2.mp4",
      poster: "/video/projects/esthersaadia-2-poster.webp", w: 960, h: 540 },
  ],
  storemiami: [
    { src: "/video/projects/storemiami-2.mp4",
      poster: "/video/projects/storemiami-2-poster.webp", w: 960, h: 540 },
  ],
};
