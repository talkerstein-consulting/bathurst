/**
 * THE PUBLISHED CASE STUDIES, as talkerstein.com publishes them.
 *
 * WHERE THIS CAME FROM. The agency site is
 * github.com/talkerstein-consulting/tcg-framer; its `framer-content.json`
 * carries the Work collection and its `work-media.json` the pictures on each
 * case study page. The records below are TCG's own published fields, copied
 * out of that repo on 2026-12-07 — nothing here is written for this build.
 * `slug` is the page they came from: talkerstein.com/work/<slug>.
 *
 * WHY A SECOND SOURCE AND NOT client-content.ts. That file is a record of
 * each client's GOOGLE LISTING — category, rating, review count, the first
 * published review — read off the listing on the dates noted in it, plus the
 * captures of the site we built. These four clients have none of that in this
 * repo: no listing we could confirm, no domain to shoot, no captures. What
 * they do have is a case study the agency has already published, so that is
 * what their sheet shows, and it is marked as such rather than dressed up as
 * a site capture.
 *
 * WHAT IS DELIBERATELY ABSENT. No `about`. The Framer page's own "Case story"
 * opens on the engagement ("When Nova approached us…"), not on the business,
 * so it does not answer "About <name>" and is left out rather than bent to
 * fit. TODO(content): a sentence describing each business, and the Google
 * listing for any of them that has one.
 *
 * THE FIGURES IN `scope` ARE THE AGENCY'S OWN CLAIMS, published on its site
 * and reproduced verbatim — not measured by this build and not checked here.
 * Several are hedged on the source page ("an estimated 7×") and the hedge is
 * kept. If a figure is ever withdrawn from talkerstein.com it comes out of
 * here in the same edit.
 */

export type PublishedCase = {
  /** The page on talkerstein.com this record was copied from. */
  slug: string;
  /** The Teaser field, verbatim: what was done and what came of it. */
  scope: string;
  /** The Data field, verbatim — the headline figure on the /work card. */
  result: string;
  /** The Location 2 field, verbatim. */
  place: string;
  /** Cover, then the case study's own pictures, copied into public/clients/. */
  cover: string;
  more: string[];
};

export const PUBLISHED: Record<string, PublishedCase> = {
  novarrisk: {
    slug: "nova-risk-insurance",
    scope:
      "Through rapid execution, institutional branding, and high-stakes digital delivery, Nova Insurance Company completed a full brand and website deployment under extreme time constraints; after interviewing 13 agencies, they chose the best option - TCG. While simultaneously restructuring its corporate and tax architecture in the Cayman Islands. The result: a compliant, future-ready insurance entity positioned for international scale, operational efficiency, and long-term capital preservation across the entire business.",
    result: "+41% distributor inquiries and 3.2× product engagement",
    place: "Cayman Islands",
    cover: "/clients/novarrisk/cover.webp",
    more: [
      "/clients/novarrisk/work-1.webp",
      "/clients/novarrisk/work-2.webp",
      "/clients/novarrisk/work-3.webp",
    ],
  },

  enzos: {
    slug: "enzo-pizza",
    scope:
      "From launch to market challenger, Enzo’s achieved a 2.9× increase in first-month order traffic, 64% higher engagement across digital menus, and rapid brand recognition through premium AI-powered visual systems — establishing itself as a serious competitor in Québec’s fast-food landscape.",
    result: "2.9× order traffic | 64% engagement",
    place: "Repentigny, Quebec",
    cover: "/clients/enzos/cover.webp",
    more: [
      "/clients/enzos/work-1.webp",
      "/clients/enzos/work-2.webp",
      "/clients/enzos/work-3.webp",
    ],
  },

  esthersaadia: {
    slug: "esther-saadia",
    scope:
      "Through brand transformation, storytelling, and luxury-grade e-commerce, Esther Saadia achieved an estimated 7× engagement growth, 4,300+ recorded sales across campaign windows, and a 4.6× increase in international customer reach. The brand evolved from boutique fashion label to recognizable luxury house — while preserving the founder’s story at its core.",
    result: "7× engagement | 4,300+ sales",
    place: "Queens, New York",
    cover: "/clients/esthersaadia/cover.webp",
    more: [
      "/clients/esthersaadia/work-1.webp",
      "/clients/esthersaadia/work-2.webp",
      "/clients/esthersaadia/work-3.webp",
    ],
  },

  storemiami: {
    slug: "storemiami",
    scope:
      "Following TCG’s luxury re-platforming, The Store Miami saw a 2.4× increase in high-intent browsing behavior, a 35% uplift in inbound purchase inquiries, and stronger international buyer engagement — with a digital showroom that now mirrors the weight and rarity of its timepiece inventory.",
    result: "2.4× browsing intent | 35% inquiry lift",
    place: "Miami, Florida",
    cover: "/clients/storemiami/cover.webp",
    more: [
      "/clients/storemiami/work-1.webp",
      "/clients/storemiami/work-2.webp",
      "/clients/storemiami/work-3.webp",
    ],
  },
};
