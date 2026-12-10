/**
 * THE LISTING GRADE — after owner.com's website grader (client, 2026-12-11).
 *
 * Owner's report is a score out of 100, four banded tiles under it, and a
 * checklist per section where every row is a thing their crawler either found
 * or did not. This is that report, built on the ONE source this build can
 * honestly read: the reader's own Google Business Profile, fetched live in
 * their browser (lib/assessment-place.ts).
 *
 * WHAT IS NOT HERE, AND WHY. Owner grades the SITE too — page title, meta
 * description, Open Graph, Twitter card, image alt tags, headline keywords,
 * text contrast, mobile-friendliness, page speed. Every one of those needs the
 * page's HTML, and no browser may read another origin's document. Owner does
 * it on a server; this build has none (client, 2026-12-11), so those checks
 * are absent rather than guessed. Nor is there a dollar figure: Owner's "it's
 * costing you $1,065 a month" is footnoted on their own page as a model
 * estimate, and from a listing alone the same line would be a made-up claim
 * about a real company.
 *
 * THREE STATES, NOT TWO, AND THAT IS THE WHOLE POINT. A crawler that cannot
 * see a thing reports it missing; here a field Google did not return is
 * UNKNOWN and is kept OUT of the denominator, so a reader is never marked down
 * for a limit of this request. Only `pass` and `fail` are scored, and the
 * report says how many rows it could not read.
 *
 * EVERY ROW NAMES THE FIELD IT READ. `evidence` is what Google actually
 * returned, printed next to the row, so a finding can always be walked back to
 * the record it came from.
 */

import { bandOf, type Band } from "./assessment-result";
import { siteLink, type PlaceRecord } from "./assessment-place";
import {
  guestRows,
  pageReason,
  searchRows,
  type PageResult,
  type Row,
} from "./assessment-page";

export type State = "pass" | "fail" | "unknown";

export type Check = {
  id: string;
  label: string;
  /** Why it matters. Said once, in the build's own voice, about the SIGNAL —
   *  never a claim about this reader's business. */
  note: string;
  state: State;
  /** What Google returned for it, where there is something to print. */
  evidence?: string;
  weight: number;
  /** A failing row worth naming at the top of the report, Owner's
   *  "critical issues". Set on the row, never decided by the renderer. */
  critical?: boolean;
  /** Owner's sub-heading inside a section. A section whose checks carry none
   *  renders flat, so this is additive and never required. */
  group?: string;
};

export type Section = {
  id: "search" | "guest" | "listing" | "found" | "trust" | "act";
  title: string;
  /** Owner's one line under each section heading, counting its own misses. */
  blurb: string;
  /** Which of the two readings this section came from — the page's HTML or the
   *  Google record. The report says so, because they are different claims. */
  source: "page" | "listing";
  checks: Check[];
  /** Scored rows only. */
  score: number;
  of: number;
  band: Band;
};

export type Grade = {
  place: PlaceRecord;
  overall: number;
  sections: Section[];
  /** Scored rows that failed — the report's "N issues". */
  gaps: number;
  /** Rows neither reading could carry, said plainly under the score. */
  unread: number;
  /** The worst failures, lifted to the top of the report. */
  critical: Check[];
  /** What happened when we asked for the page, so the report can say why two
   *  of its six sections are empty when they are. */
  page: PageResult;
  pageNote?: string;
};

const ok = (c: Omit<Check, "state" | "weight"> & { weight?: number; state: State }): Check => ({
  weight: 1,
  ...c,
});

/** pass when `yes` is true, fail when false, unknown when the field was not
 *  returned at all. */
function tri(
  yes: boolean | undefined,
  c: Omit<Check, "state" | "weight"> & { weight?: number },
): Check {
  return ok({ ...c, state: yes === undefined ? "unknown" : yes ? "pass" : "fail" });
}

/** A page Row becomes a Check by the same rule a listing field does: a thing
 *  that was not read is unknown, and unknown is never scored. */
const fromRow = (r: Row): Check => ({
  id: r.id,
  label: r.label,
  note: r.note,
  state: r.yes === undefined ? "unknown" : r.yes ? "pass" : "fail",
  evidence: r.evidence,
  weight: r.weight ?? 1,
  critical: r.critical,
  group: r.group,
});

/** Owner groups its listing rows too — "Google profile content" against
 *  "User-submitted content": what the owner wrote against what customers
 *  left. Same split here, across the four listing sections. */
const GROUP: Record<string, string> = {
  live: "Profile", category: "Profile", summary: "Profile", photos: "Profile",
  site: "Where it points", "first-party": "Where it points", address: "Where it points",
  "has-reviews": "What customers left", "review-count": "What customers left", rating: "What customers left",
  hours: "Ways to act", phone: "Ways to act", options: "Ways to act",
};

export function grade(
  place: PlaceRecord,
  page: PageResult = { ok: false, reason: "no-website" },
): Grade {
  const link = siteLink(place.website);

  /* ---------------------------------------------------- your listing -- */
  const listing: Check[] = [
    tri(place.status === undefined ? undefined : place.status === "OPERATIONAL", {
      id: "live",
      label: "Listing is live on Google",
      note: "A listing marked closed stops showing in local results.",
      evidence: place.status?.toLowerCase().replace(/_/g, " "),
      weight: 2,
      critical: true,
    }),
    tri(place.category === undefined ? undefined : !!place.category, {
      id: "category",
      label: "Primary category set",
      note: "The category decides which searches the listing can appear in.",
      evidence: place.category,
      weight: 2,
    }),
    tri(place.summary === undefined ? undefined : !!place.summary, {
      id: "summary",
      label: "Business description",
      note: "The description is what a customer reads before deciding to visit.",
      evidence: place.summary,
    }),
    ok({
      id: "photos",
      label: "Photos on the listing",
      note: "Listings with photos are opened more often than listings without.",
      state: place.photos.length >= 3 ? "pass" : "fail",
      evidence: `${place.photos.length} returned`,
    }),
  ];

  /* ------------------------------------------------------ being found -- */
  const found: Check[] = [
    ok({
      id: "site",
      label: "A website of your own",
      note: "A first-party site is the one place you control what customers see.",
      state: link.kind === "own" ? "pass" : "fail",
      evidence: link.kind === "none" ? "no website on the listing" : link.host,
      weight: 3,
      critical: true,
    }),
    ok({
      id: "first-party",
      label: "Your link is not somebody else's page",
      note:
        "A social or delivery page as the only link sends customers, and the "
        + "relationship, to a platform you do not own.",
      state: link.kind === "third-party" ? "fail" : link.kind === "own" ? "pass" : "unknown",
      evidence: link.kind === "third-party" ? link.host : undefined,
      weight: 2,
      critical: true,
    }),
    tri(place.address === undefined ? undefined : !!place.address, {
      id: "address",
      label: "Address on the listing",
      note: "The address is what puts a business on the map for nearby searches.",
      evidence: place.address,
    }),
  ];

  /* ------------------------------------------- what customers check -- */
  const trust: Check[] = [
    tri(place.reviews === undefined ? undefined : place.reviews > 0, {
      id: "has-reviews",
      label: "Customers have left reviews",
      note: "Reviews are the first thing most people read about a local business.",
      evidence: place.reviews === undefined ? undefined : `${place.reviews} reviews`,
      weight: 2,
      critical: true,
    }),
    ok({
      id: "review-count",
      label: "Enough reviews to be convincing",
      note: "A handful of reviews carries less weight than a steady run of them.",
      state: place.reviews === undefined ? "unknown" : place.reviews >= 20 ? "pass" : "fail",
      evidence: place.reviews === undefined ? undefined : `${place.reviews}`,
    }),
    ok({
      id: "rating",
      label: "Rating at 4.0 or better",
      note: "Below four stars, a listing is competing against its own reviews.",
      state: place.rating === undefined ? "unknown" : place.rating >= 4 ? "pass" : "fail",
      evidence: place.rating === undefined ? undefined : place.rating.toFixed(1),
      weight: 2,
    }),
  ];

  /* ----------------------------------------------------- ways to act -- */
  const act: Check[] = [
    tri(place.hours, {
      id: "hours",
      label: "Opening hours published",
      note: "Hours are checked before a visit; without them a customer guesses.",
      evidence: place.hours ? "published" : undefined,
      weight: 2,
      critical: true,
    }),
    tri(place.phone === undefined ? undefined : !!place.phone, {
      id: "phone",
      label: "Phone number on the listing",
      note: "A number on the listing is a call that never needs a website.",
      evidence: place.phone,
    }),
    ok({
      id: "options",
      label: "Service options declared",
      note: "Delivery, pickup or booking on the listing answers the next question.",
      state: place.options.length ? "pass" : "fail",
      evidence: place.options.join(", ") || undefined,
    }),
  ];

  /* --------------------------------------------- read off the page -- */
  const search = searchRows(page, place).map(fromRow);
  const guest = guestRows(page, place).map(fromRow);

  /* The listing rows take their group on the way into the section, so the
     renderer never decides one. */
  const grouped = (checks: Check[]) => checks.map((c) => ({ ...c, group: GROUP[c.id] }));

  const build = (
    id: Section["id"],
    title: string,
    source: Section["source"],
    noun: string,
    checks: Check[],
  ): Section => {
    const scored = checks.filter((c) => c.state !== "unknown");
    const of = scored.reduce((n, c) => n + c.weight, 0);
    const score = scored
      .filter((c) => c.state === "pass")
      .reduce((n, c) => n + c.weight, 0);
    const missing = checks.filter((c) => c.state === "fail").length;
    /* Owner's own line: the section says how many of its own rows it missed,
       so a reader knows what the band means before reading the rows. */
    const blurb = !scored.length
      ? source === "page"
        ? pageReason(page.ok ? "" : page.reason)
        : "Google did not return the fields this section reads."
      : missing === 0
        ? `Everything we can read here is in place.`
        : `${missing} ${missing === 1 ? "thing is" : "things are"} missing ${noun}.`;
    return { id, title, blurb, source, checks, score, of, band: bandOf(score, of) };
  };

  const sections: Section[] = [
    build("search", "Search listings", "page", "that Google looks for on your site", search),
    build("guest", "Guest experience", "page", "that visitors need once the page opens", guest),
    build("listing", "Your listing", "listing", "from your Google profile", grouped(listing)),
    build("found", "Being found", "listing", "from how your listing points at you", grouped(found)),
    build("trust", "What customers check", "listing", "from what customers see first", grouped(trust)),
    build("act", "Ways to act", "listing", "from the ways a customer can reach you", grouped(act)),
  ];

  const got = sections.reduce((n, s) => n + s.score, 0);
  const all = sections.reduce((n, s) => n + s.of, 0);
  const every = sections.flatMap((s) => s.checks);

  return {
    place,
    overall: all ? Math.round((got / all) * 100) : 0,
    sections,
    gaps: every.filter((c) => c.state === "fail").length,
    unread: every.filter((c) => c.state === "unknown").length,
    critical: every.filter((c) => c.state === "fail" && c.critical),
    page,
    pageNote: page.ok ? undefined : pageReason(page.reason),
  };
}

/** The report's one headline, Owner's shape — the business, then the count.
 *  NO MONEY IN IT. Owner prints "it's costing you C$3,277 every month" and
 *  footnotes it on their own page as a model-derived estimate; from a listing
 *  and one page read, the same line here would be an invented figure about a
 *  real company. The count is a count of things we actually looked at. */
export function headline(g: Grade): string {
  const who = g.place.name || "This business";
  if (!g.gaps) return `${who} is covering every signal we can read.`;
  const where = g.page.ok ? "its website and Google listing" : "its Google listing";
  return `${who} has ${g.gaps} ${g.gaps === 1 ? "issue" : "issues"} across ${where}.`;
}
