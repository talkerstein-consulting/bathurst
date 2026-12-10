/**
 * THE PAGE CHECKS — Owner's two biggest sections, built on app/api/grade.
 *
 * Owner's report scores Search listings out of 40 and Guest experience out of
 * 40, against Local listings out of 20. Those first two are the length of their
 * report, and both are read from the HTML of the business's own home page.
 * This module turns what the route handler found into the same two sections.
 *
 * THE KEYWORDS AND THE SERVICE AREA ARE THE LISTING'S OWN. Owner checks whether
 * a page's title "includes relevant keywords" and "includes the service area" —
 * and the only non-invented source for either is the Google record already in
 * hand: the category Google filed the business under, and the locality in the
 * address Google returned. Nothing is guessed about what the business sells or
 * where it thinks it trades.
 *
 * A CHECK THAT CANNOT BE READ IS STILL UNKNOWN. If the listing has no website
 * at all, or the page refused us, every row here is `unknown` and the section
 * is kept out of the score — exactly as a Google field that did not come back
 * is. The report says how many and why. The whole honesty of this grade is that
 * it never marks a reader down for a limit of its own request.
 *
 * WHAT IS DELIBERATELY NOT CHECKED, though Owner checks it: text contrast,
 * mobile-friendliness beyond the viewport tag, and real page speed. All three
 * need the page RENDERED — a browser doing layout, painting and running the
 * scripts — and this reads the HTML as it arrived. Guessing them from markup
 * would be the kind of claim this report exists not to make. The one timing
 * figure here is the server's own round trip and is labelled as that.
 */

import type { PageFacts, PageResult } from "@/app/api/grade/route";
import type { PlaceRecord } from "./assessment-place";

export type { PageFacts, PageResult };

/** Asks the route handler for the page. Never throws: a refusal is a result. */
export async function readPage(url: string | undefined, signal?: AbortSignal): Promise<PageResult> {
  if (!url) return { ok: false, reason: "no-website" };
  try {
    const r = await fetch(`/api/grade?url=${encodeURIComponent(url)}`, { signal });
    if (!r.ok && r.status !== 200) {
      const j = (await r.json().catch(() => null)) as PageResult | null;
      return j ?? { ok: false, reason: "unreachable" };
    }
    return (await r.json()) as PageResult;
  } catch {
    return { ok: false, reason: "unreachable" };
  }
}

/** Why a page could not be read, in the reader's words. Printed on every row
 *  of both sections when there is nothing to grade. */
export function pageReason(reason: string): string {
  switch (reason) {
    case "no-website": return "There is no website on the Google listing to read.";
    case "not-html": return "That address did not return a web page.";
    case "timeout": return "The page did not answer in time.";
    case "blocked": return "That address could not be opened.";
    case "too-many-redirects": return "The address redirected too many times.";
    default:
      return reason.startsWith("status-")
        ? `The page answered with an error (${reason.slice(7)}).`
        : "The page could not be reached.";
  }
}

/* ------------------------------------------------------ what we look for -- */

const STOP = new Set([
  "the", "and", "for", "your", "our", "with", "from", "that", "this", "shop",
  "store", "inc", "ltd", "co", "company", "services", "service", "best",
]);

/** The words Google's own category gives us, plus the distinctive words of the
 *  business name. Never invented: if Google filed it as "Bagel shop", "bagel"
 *  is the keyword. */
export function keywordsOf(place: PlaceRecord): string[] {
  const from = `${place.category ?? ""} ${place.name ?? ""}`.toLowerCase();
  const words = from.split(/[^a-z0-9]+/).filter((w) => w.length > 3 && !STOP.has(w));
  return [...new Set(words)].slice(0, 8);
}

/** The locality out of the address Google returned — "3030 Bathurst St,
 *  Toronto, ON" gives Toronto. The street is not an area and is skipped. */
export function areaOf(place: PlaceRecord): string[] {
  const parts = (place.address ?? "").split(",").map((p) => p.trim()).filter(Boolean);
  const out: string[] = [];
  for (const p of parts.slice(1)) {
    const clean = p.replace(/\b[A-Z]\d[A-Z]\s*\d[A-Z]\d\b/gi, "").replace(/\b\d{5}(-\d{4})?\b/g, "").trim();
    if (!clean || clean.length < 3) continue;
    if (/^(canada|usa|united states|us|uk)$/i.test(clean)) continue;
    for (const piece of clean.split(/\s+-\s+|\//)) {
      const c = piece.trim();
      if (c.length >= 3 && !/^[A-Z]{2}$/.test(c)) out.push(c.toLowerCase());
    }
  }
  return [...new Set(out)].slice(0, 4);
}

const hits = (haystack: string | undefined, needles: string[]) =>
  !!haystack && needles.some((n) => haystack.toLowerCase().includes(n));

const SOCIAL = ["facebook.com", "instagram.com", "x.com", "twitter.com", "tiktok.com", "youtube.com", "linkedin.com"];
const ORDERING = [
  "doordash.com", "ubereats.com", "skipthedishes.com", "grubhub.com", "opentable.com",
  "resy.com", "toasttab.com", "square.site", "clover.com", "chownow.com",
];

/* ------------------------------------------------------------ the sections */

/** A row before it is weighed. assessment-grade.ts turns these into Checks, so
 *  the two sources share one shape and one scoring rule. */
export type Row = {
  id: string;
  /** Owner's own sub-heading inside a section — Domain / Headline / Metadata,
   *  Content / Appearance / Usability. A section of twenty flat rows is a
   *  list; the same twenty under four headings is a report. */
  group: string;
  label: string;
  note: string;
  /** undefined → the field could not be read at all. */
  yes: boolean | undefined;
  evidence?: string;
  weight?: number;
  /** Owner surfaces its worst rows in a "critical issues" list at the top.
   *  A failing row marked critical goes there. */
  critical?: boolean;
};

const unreadable = (rows: Omit<Row, "yes">[]): Row[] => rows.map((r) => ({ ...r, yes: undefined }));

/** SEARCH LISTINGS — what Google reads off the page. Owner's largest section. */
export function searchRows(page: PageResult, place: PlaceRecord): Row[] {
  const spec: Omit<Row, "yes" | "evidence">[] = [
    { id: "s-title", group: "Headline", label: "Page title exists", note: "The title is the line Google prints as your search result.", weight: 2, critical: true },
    { id: "s-title-area", group: "Headline", label: "Page title includes your area", note: "Naming the area in the title is how a page competes in local searches.", critical: true },
    { id: "s-title-kw", group: "Headline", label: "Page title includes relevant keywords", note: "A title that says what you sell can rank for people searching for it.", critical: true },
    { id: "s-title-match", group: "Headline", label: "Page title matches your Google listing", note: "The same name in both places keeps you recognisable across them." },
    { id: "s-desc", group: "Metadata", label: "Meta description exists", note: "The description is the paragraph under your result; without one Google writes its own.", weight: 2, critical: true },
    { id: "s-desc-len", group: "Metadata", label: "Description is a usable length", note: "Under 50 characters says too little; over 160 is cut off mid-sentence." },
    { id: "s-desc-area", group: "Metadata", label: "Description includes your area", note: "The area in the description tells a searcher you are near them." },
    { id: "s-desc-kw", group: "Metadata", label: "Description includes relevant keywords", note: "Keywords in the description improve how often a result is clicked." },
    { id: "s-h1", group: "Headline", label: "Page has a headline", note: "The headline is the strongest signal on a page about what it is for.", weight: 2, critical: true },
    { id: "s-h1-one", group: "Headline", label: "Only one headline", note: "Several competing headlines leave the page's subject ambiguous." },
    { id: "s-h1-area", group: "Headline", label: "Headline mentions your area", note: "Naming the area in the headline helps with local search.", critical: true },
    { id: "s-h1-kw", group: "Headline", label: "Headline includes relevant keywords", note: "A headline naming what you sell improves search visibility.", critical: true },
    { id: "s-alt", group: "Metadata", label: "Images have alt text", note: "Google reads alt text to understand what a picture shows.", critical: true },
    { id: "s-og-title", group: "Metadata", label: "Open Graph title", note: "Without it, a link shared to social shows a bare address." },
    { id: "s-og-desc", group: "Metadata", label: "Open Graph description", note: "The line that appears under a shared link." },
    { id: "s-og-img", group: "Metadata", label: "Open Graph image", note: "A shared link with no picture is passed over far more often." },
    { id: "s-twitter", group: "Metadata", label: "Twitter card", note: "Enables a rich preview when the page is shared on X." },
    { id: "s-canonical", group: "Indexing", label: "Canonical address set", note: "Tells Google which address is the real one when several reach the page." },
    { id: "s-index", group: "Indexing", label: "Page is open to Google", note: "A noindex tag asks search engines to leave the page out entirely.", weight: 2, critical: true },
    { id: "s-schema", group: "Indexing", label: "Structured data present", note: "Structured data is how hours, ratings and prices get into a result." },
    { id: "s-lang", group: "Indexing", label: "Page language declared", note: "Tells a browser and a search engine which language to read it as." },
  ];

  if (!page.ok) return unreadable(spec);
  const p: PageFacts = page;
  const kw = keywordsOf(place);
  const area = areaOf(place);
  const desc = p.description ?? "";
  const altRatio = p.images ? p.imagesWithAlt / p.images : 1;

  const by: Record<string, { yes: boolean | undefined; evidence?: string }> = {
    "s-title": { yes: !!p.title, evidence: p.title },
    "s-title-area": { yes: area.length ? hits(p.title, area) : undefined, evidence: area.join(", ") || undefined },
    "s-title-kw": { yes: kw.length ? hits(p.title, kw) : undefined, evidence: kw.slice(0, 4).join(", ") || undefined },
    "s-title-match": {
      yes: p.title && place.name ? p.title.toLowerCase().includes(place.name.toLowerCase().split(/\s+/)[0]) : undefined,
      evidence: place.name,
    },
    "s-desc": { yes: !!desc, evidence: desc ? `${desc.length} characters` : undefined },
    "s-desc-len": { yes: desc ? desc.length >= 50 && desc.length <= 160 : undefined, evidence: desc ? `${desc.length} characters` : undefined },
    "s-desc-area": { yes: desc && area.length ? hits(desc, area) : undefined },
    "s-desc-kw": { yes: desc && kw.length ? hits(desc, kw) : undefined },
    "s-h1": { yes: p.h1Count > 0, evidence: p.h1 },
    "s-h1-one": { yes: p.h1Count > 0 ? p.h1Count === 1 : undefined, evidence: `${p.h1Count} found` },
    "s-h1-area": { yes: p.h1 && area.length ? hits(p.h1, area) : undefined },
    "s-h1-kw": { yes: p.h1 && kw.length ? hits(p.h1, kw) : undefined },
    "s-alt": {
      yes: p.images ? altRatio >= 0.8 : undefined,
      evidence: p.images ? `${p.imagesWithAlt} of ${p.images} images` : undefined,
    },
    "s-og-title": { yes: !!p.ogTitle, evidence: p.ogTitle },
    "s-og-desc": { yes: !!p.ogDescription },
    "s-og-img": { yes: !!p.ogImage },
    "s-twitter": { yes: !!p.twitterCard, evidence: p.twitterCard },
    "s-canonical": { yes: !!p.canonical },
    "s-index": { yes: !p.robotsNoindex, evidence: p.robotsNoindex ? "noindex is set" : undefined },
    "s-schema": { yes: p.jsonLd.length > 0, evidence: p.jsonLd.slice(0, 3).join(", ") || undefined },
    "s-lang": { yes: !!p.lang, evidence: p.lang },
  };

  return spec.map((r) => ({ ...r, ...(by[r.id] ?? { yes: undefined }) }));
}

/** GUEST EXPERIENCE — what a visitor needs once the page is open. */
export function guestRows(page: PageResult, place: PlaceRecord): Row[] {
  const spec: Omit<Row, "yes" | "evidence">[] = [
    { id: "g-https", group: "Usability", label: "Served securely", note: "A page without HTTPS is marked Not secure in the address bar.", weight: 2, critical: true },
    { id: "g-phone", group: "Content", label: "Phone number on the page", note: "A number a visitor can press is the shortest route to an order.", weight: 2, critical: true },
    { id: "g-address", group: "Content", label: "Address on the page", note: "A visitor deciding where to go needs to see where you are.", weight: 2 },
    { id: "g-hours", group: "Content", label: "Opening hours on the page", note: "Hours on the page answer the question that otherwise becomes a phone call." },
    { id: "g-contact", group: "Content", label: "A way to get in touch", note: "A form or an email address, for anyone who will not call." },
    { id: "g-order", group: "Content", label: "A clear way to order or book", note: "Interest turns into revenue only where there is something to press.", weight: 2, critical: true },
    { id: "g-social", group: "Content", label: "Social accounts linked", note: "Links to your accounts give a visitor a second way to follow you." },
    { id: "g-favicon", group: "Appearance", label: "Site icon set", note: "The small mark on a browser tab; without it the tab shows a blank sheet." },
    { id: "g-content", group: "Content", label: "Enough written content", note: "A page with almost no words gives neither a visitor nor Google much to read.", weight: 2 },
    { id: "g-content-kw", group: "Content", label: "Content says what you sell", note: "The words on the page are how a search engine understands the business." },
    { id: "g-about", group: "Appearance", label: "Something about the business", note: "A visitor choosing between two places reads the one that says who it is." },
    { id: "g-faq", group: "Appearance", label: "Questions answered on the page", note: "Common questions answered on the page can also appear in search results." },
    { id: "g-images", group: "Appearance", label: "Pictures of what you offer", note: "Pages with pictures hold a visitor far longer than pages without.", weight: 2 },
    { id: "g-viewport", group: "Usability", label: "Built for a phone", note: "Without a viewport tag a phone renders the desktop page shrunk to fit.", weight: 2, critical: true },
    { id: "g-weight", group: "Usability", label: "Page is a reasonable size", note: "A heavy page is slow on a phone on mobile data, which is most visitors." },
    { id: "g-answered", group: "Usability", label: "Page answered quickly", note: "Measured from our own server, so it is a rough guide and not your visitor's experience." },
  ];

  if (!page.ok) return unreadable(spec);
  const p: PageFacts = page;
  const kw = keywordsOf(place);
  const text = `${p.title ?? ""} ${p.description ?? ""}`.toLowerCase();
  const out = p.outHosts;

  const by: Record<string, { yes: boolean | undefined; evidence?: string }> = {
    "g-https": { yes: p.https },
    "g-phone": { yes: p.tel },
    "g-address": { yes: p.words > 0 ? /\b\d{1,5}\s+\w+\s+(st|street|ave|avenue|rd|road|blvd|dr|drive|way|lane|ln|hwy)\b/i.test(text) || p.jsonLd.length > 0 : undefined },
    "g-hours": { yes: p.words > 0 ? /\b(mon|tue|wed|thu|fri|sat|sun)[a-z]*\b/i.test(text) || /\bhours\b/i.test(text) : undefined },
    "g-contact": { yes: p.forms > 0 || p.mailto, evidence: p.forms ? `${p.forms} form${p.forms > 1 ? "s" : ""}` : p.mailto ? "email link" : undefined },
    "g-order": {
      yes: p.forms > 0 || out.some((h) => ORDERING.some((o) => h === o || h.endsWith(`.${o}`))) || /\b(order|book|reserve|shop|buy|checkout)\b/i.test(text),
      evidence: out.filter((h) => ORDERING.some((o) => h === o || h.endsWith(`.${o}`))).join(", ") || undefined,
    },
    "g-social": {
      yes: out.some((h) => SOCIAL.some((s) => h === s || h.endsWith(`.${s}`))),
      evidence: out.filter((h) => SOCIAL.some((s) => h === s || h.endsWith(`.${s}`))).join(", ") || undefined,
    },
    "g-favicon": { yes: p.favicon },
    "g-content": { yes: p.words >= 250, evidence: `${p.words} words` },
    "g-content-kw": { yes: kw.length ? kw.some((k) => text.includes(k)) : undefined, evidence: kw.slice(0, 4).join(", ") || undefined },
    "g-about": { yes: p.words >= 120 ? /\babout\b|\bour story\b|\bwho we are\b/i.test(text) || p.words >= 400 : undefined },
    "g-faq": { yes: /\bfaq\b|frequently asked|\bquestions\b/i.test(text) },
    "g-images": { yes: p.images >= 3, evidence: `${p.images} on the page` },
    "g-viewport": { yes: p.viewport },
    "g-weight": { yes: p.bytes <= 900_000, evidence: `${Math.round(p.bytes / 1024)} kB of HTML` },
    "g-answered": { yes: p.ms <= 2500, evidence: `${(p.ms / 1000).toFixed(1)}s from our server` },
  };

  return spec.map((r) => ({ ...r, ...(by[r.id] ?? { yes: undefined }) }));
}
