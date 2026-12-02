/**
 * The readings already taken, kept for a day.
 *
 * WHY THERE IS A CACHE AT ALL. A check is one Lighthouse run on Google's servers and
 * nothing else — see app/api/pagespeed/route.ts. It takes twenty to forty-five seconds,
 * during which a serverless function sits holding memory and doing nothing. That wait is
 * the whole cost of this page: PageSpeed itself is free within quota, the function is
 * not. Re-running it for a site we read an hour ago buys nothing — Lighthouse scores do
 * not move until the site does — so the second visitor, the shared link, the reload and
 * the rep demoing it at a kitchen table all answer from here, instantly and for nothing.
 *
 * WHAT IS STORED. Only the distilled reading the page shows: three scores, two timings,
 * the stack answer and up to eight audit titles. Not the PageSpeed response, which runs
 * to megabytes. Nothing identifying anyone — the key is a public website's hostname, and
 * the reading is of a public website. No email, no address, no visitor.
 *
 * WHAT THIS IS NOT. It is process memory, so each serverless instance keeps its own and
 * a deploy empties them all. That is the right trade here: it needs no store to provision
 * or pay for, it cannot go stale in a way that matters, and on campaign traffic — many
 * people arriving at once, a good share of them checking the same handful of sites — a
 * warm instance is the common case. If checks ever need to be shared across instances or
 * survive a deploy, this is the one file to change; the route only calls read and write.
 */

/** What the page shows, which is all that is worth keeping. */
export type Reading = {
  url: string;
  strategy: "mobile";
  scores: { performance: number | null; accessibility: number | null; practices: number | null };
  wordpress: "yes" | "no" | "unknown";
  timings: { paint: string | null; usable: string | null };
  fixes: { id: string; title: string; detail: string | null }[];
};

/** A day. Lighthouse scores track the site, and a site does not change hourly. */
const TTL_MS = 24 * 60 * 60 * 1000;

/** A ceiling, so a long-lived instance cannot grow without bound on bot traffic. */
const MAX_ENTRIES = 500;

type Entry = { reading: Reading; at: number };

const store = new Map<string, Entry>();

/**
 * The key: the hostname alone, lowercased, with any leading www dropped.
 *
 * example.com, www.example.com, https://example.com/ and EXAMPLE.COM are one site as far
 * as a visitor typing into the field is concerned, and reading them separately would miss
 * most of the repeats this cache exists for. The path is deliberately ignored: the field
 * takes a domain, and toSiteUrl has already refused anything with a path in it.
 */
export function keyFor(siteUrl: string) {
  try {
    return new URL(siteUrl).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

/** A reading taken within the last day, or null. Expired entries are dropped on sight. */
export function readCached(siteUrl: string): Reading | null {
  const key = keyFor(siteUrl);
  if (!key) return null;
  const hit = store.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > TTL_MS) {
    store.delete(key);
    return null;
  }
  /* Re-insert so the eviction below sheds the least recently *used*, not the oldest. */
  store.delete(key);
  store.set(key, hit);
  return hit.reading;
}

/** Keep a reading. Evicts the least recently used once the ceiling is reached. */
export function writeCached(siteUrl: string, reading: Reading) {
  const key = keyFor(siteUrl);
  if (!key) return;
  store.delete(key);
  store.set(key, { reading, at: Date.now() });
  while (store.size > MAX_ENTRIES) {
    const oldest = store.keys().next();
    if (oldest.done) break;
    store.delete(oldest.value);
  }
}
