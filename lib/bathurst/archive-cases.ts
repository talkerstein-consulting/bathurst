/**
 * THE PROJECTS WHOSE RECORD IS IN THE AGENCY'S OWN ARCHIVE
 * (client, 2026-12-08: "populate the texts please").
 *
 * Ohr, Aria Noir and KidiCare are the three cards that carried no words at
 * all. They have no entry in ./client-content.ts (no Google listing, so no
 * overview, no rating and no published review) and no case study on
 * talkerstein.com, so ./published-cases.ts has nothing for them either. Their
 * card showed a name and a picture, and their sheet showed the build's
 * labelled empty box where the scope line goes.
 *
 * NOTHING HERE IS WRITTEN FROM NOTHING. Every line is read off a document
 * that already exists — the project's own folder in the agency's archive, or
 * the client's own live site — and each record NAMES the file it came from in
 * `source`, so a reader of this file can go and check it. Where a fact was
 * not in one of those places it is not here: no figures, no results, no
 * launch dates, no claims about what the work achieved. The three briefs
 * these are drawn from carry no outcome data, and one of them
 * (Ohr's) says in as many words that every number in it is a placeholder and
 * must not be read as a statistic.
 *
 * IT IS A THIRD FALLBACK, under ./published-cases.ts, which is itself under
 * ./client-content.ts: a Google listing and a capture of the site we built is
 * the best source, the agency's published case study the next, and this the
 * last. ./cases.ts reads them in that order and never merges them.
 *
 * TODO(content): all three are `hidden` or incomplete in ./data.ts and the
 * notes there ask for what is still missing. Two of those notes can now be
 * answered in part, and are left for the client rather than changed here:
 *   - Ohr's note asks WHICH Ohr organisation. The archive folder is called
 *     "185 Ohr Case Study" and its brief is headed "Ohr Israel Case Study",
 *     with the brand mark beside it. That is good evidence for Ohr Israel and
 *     it is not an address, which is the other half of what the note wants.
 *   - Aria Noir's note asks for a listing or a website. The build is in the
 *     archive (200 Aria Noir - Full) and the house is real, but no live
 *     address for it is recorded anywhere in this repo.
 */

export type ArchiveCase = {
  /** What the business is. */
  about: string;
  /** What we built. Opens on our name, as every scope line in the build does
   *  (./cases.ts splits ./client-content.ts's overviews at exactly that). */
  scope: string;
  /** The document these words were read off, named so it can be checked. */
  source: string;
};

export const ARCHIVE: Record<string, ArchiveCase> = {
  ohr: {
    about:
      "Ohr Israel is a Torah learning platform built for an audience that reads in three languages: lessons, classes and daily Halacha in Hebrew, Russian and English, with video at the centre of it.",
    scope:
      "Talkerstein Consulting Group designed and built the platform: a first-run language choice that sets the whole interface, a search that indexes what is said inside a lesson rather than only its title and description, an events and Ohr+ membership flow, a donation flow, and the home page it all sits on.",
    source:
      "185 Ohr Case Study / DESIGN_BRIEF.md, with the shipped home page in its Homepage evolution/4.png",
  },

  arianoir: {
    about:
      "Aria Noir is a high-fashion eyewear and apparel house. Its collections are named ARCA I and ARCA II, and its line is Frame your mind.",
    scope:
      "Talkerstein Consulting Group designed and built the house's site: the home page, a story page for each collection, the shop, the SS26 lookbook, the house page, contact and bag, on a written copy standard that governs every customer-facing word on it.",
    source:
      "200 Aria Noir - Full / AGENTS.md (the eight routes in scope) and COPY.md (the house's master prompt, received 2026-09-04)",
  },

  kidicare: {
    about:
      "KidiCare supplies daycare furniture to CPEs, daycares and schools across Canada: tables, chairs, cribs, rest mats, storage and flooring, with layout plans, millwork and installation.",
    scope:
      "Talkerstein Consulting Group built the storefront it sells from, in English and French, and the brand it sells under.",
    source:
      "kidicare.ca's own description of itself, read 2026-12-08; the storefront and its two locales are the subject of 316 Kidicare / Kidicare-Product-Discovery-Audit.md, and the brand work is the delivered set in 309's case-studies-2026",
  },
};
