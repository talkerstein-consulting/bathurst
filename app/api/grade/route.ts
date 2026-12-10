/**
 * THE PAGE READER — the one server in this build, and the reason the report
 * can be as long as owner.com's (client, 2026-12-11: "the owner results is
 * much more lengthy, I want that").
 *
 * WHY THIS EXISTS AT ALL. Owner's report has four scored sections. Three of
 * them — Search listings, Guest experience, and the critical-issues list drawn
 * out of both — are read from the HTML of the business's own home page. NO
 * BROWSER MAY READ ANOTHER ORIGIN'S DOCUMENT, so for as long as the grade ran
 * entirely in the reader's tab those three sections could not exist and the
 * report came out at a third of Owner's length. That was the honest answer to
 * the question as it was then framed, and it is recorded as such.
 *
 * It is not a backend. It is a Next route handler, which ships with this same
 * frontend deploy and runs on the same Vercel project — nothing is added to
 * what Dev is building (client, 2026-12-08), no key is introduced, no state is
 * kept and nothing is written down. It fetches ONE public page, reads it, and
 * returns what it found.
 *
 * WHAT IT STILL CANNOT DO, and no amount of server fixes: Owner's local-ranking
 * leaderboard and its keyword grid are GOOGLE SEARCH RESULT POSITIONS. There is
 * no free or public way to ask Google where a business ranks for a phrase; the
 * data is sold per query. Those two blocks are absent rather than estimated.
 *
 * FETCHING A URL THE READER SUPPLIED IS THE RISK HERE, so the guards below are
 * load-bearing, not ceremony:
 *   - http/https only, so no file:, data:, gopher:, ftp:
 *   - the host is resolved and every address it answers with is checked against
 *     the private ranges, which is what stops this being an open door onto
 *     Vercel's own network (SSRF). A name that resolves to 169.254.169.254 is
 *     the cloud metadata endpoint, and that is the whole attack.
 *   - redirects are followed BY HAND, one hop at a time, each hop re-checked,
 *     because a public host is free to redirect to a private one
 *   - 8s ceiling, 2 MiB ceiling, text/html only
 *   - no cookies, no auth, a generic client name. Nothing about the user or
 *     this project goes out in the request.
 *
 * The URL it is given comes from the Google listing, not from a form, so in the
 * ordinary case it is a business's own home page. The guards are for the case
 * where it is not.
 */

import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { NextResponse } from "next/server";

/* NO SEGMENT CONFIG. This project runs Next's cacheComponents, which refuses
   BOTH `export const runtime` and `export const dynamic` outright ("not
   compatible with nextConfig.cacheComponents"). Neither is needed: the Node
   runtime is already the default for a route handler, which is what the
   node:dns guard below requires, and a route that reads the request's own
   search params and fetches live is already uncached. */

const TIMEOUT_MS = 8000;
const MAX_BYTES = 2 * 1024 * 1024;
const MAX_HOPS = 4;

/* ------------------------------------------------------------------ guards */

/** Private, loopback, link-local and carrier ranges — every address family a
 *  host might answer with. An address in any of these is refused. */
function isPrivateAddress(ip: string): boolean {
  const v = isIP(ip);
  if (v === 4) {
    const p = ip.split(".").map(Number);
    if (p.length !== 4 || p.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
    const [a, b] = p;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;           // link-local + metadata
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // carrier-grade NAT
    if (a === 192 && b === 0) return true;
    if (a >= 224) return true;                          // multicast + reserved
    return false;
  }
  if (v === 6) {
    const ip6 = ip.toLowerCase().replace(/^\[|\]$/g, "");
    if (ip6 === "::1" || ip6 === "::") return true;
    if (ip6.startsWith("fe80") || ip6.startsWith("fc") || ip6.startsWith("fd")) return true;
    // IPv4 written inside IPv6 — ::ffff:169.254.169.254 is the same attack.
    const tail = ip6.split(":").pop() ?? "";
    if (tail.includes(".")) return isPrivateAddress(tail);
    return false;
  }
  return true; // not an IP at all: refuse rather than guess
}

const BAD_HOST = /^(localhost|.*\.local|.*\.internal|.*\.localhost)$/i;

/** Every address this host answers with must be public. One private answer
 *  refuses the whole host: a name that resolves to both is the attack. */
async function hostIsPublic(host: string): Promise<boolean> {
  if (!host || BAD_HOST.test(host)) return false;
  if (isIP(host)) return !isPrivateAddress(host);
  try {
    const all = await lookup(host, { all: true });
    if (!all.length) return false;
    return all.every((a) => !isPrivateAddress(a.address));
  } catch {
    return false;
  }
}

/** Follows redirects by hand so every hop is checked, not just the first. */
async function safeFetch(start: string, signal: AbortSignal) {
  let url = new URL(start);
  for (let hop = 0; hop < MAX_HOPS; hop += 1) {
    if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("scheme");
    if (!(await hostIsPublic(url.hostname))) throw new Error("host");

    const res = await fetch(url.toString(), {
      signal,
      redirect: "manual",
      credentials: "omit",
      headers: {
        // Generic client name. Nothing identifying the user or this project.
        "user-agent": "Mozilla/5.0 (compatible; SiteGrader/1.0)",
        accept: "text/html,application/xhtml+xml",
        "accept-language": "en",
      },
    });

    if (res.status >= 300 && res.status < 400) {
      const next = res.headers.get("location");
      if (!next) return { res, url };
      url = new URL(next, url);
      continue;
    }
    return { res, url };
  }
  throw new Error("redirects");
}

/* ------------------------------------------------------------------ reading */

/** Reads at most MAX_BYTES, so a page that streams forever cannot hold the
 *  function open until its own ceiling. */
async function readCapped(res: Response): Promise<string> {
  const body = res.body;
  if (!body) return "";
  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    total += value.byteLength;
    chunks.push(value);
    if (total >= MAX_BYTES) {
      await reader.cancel().catch(() => {});
      break;
    }
  }
  const joined = new Uint8Array(total);
  let at = 0;
  for (const c of chunks) {
    joined.set(c.subarray(0, Math.min(c.byteLength, total - at)), at);
    at += c.byteLength;
    if (at >= total) break;
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(joined);
}

/* ------------------------------------------------------------- the extracts */

const strip = (s: string) =>
  s.replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"').replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ").trim();

/** `<meta name=x content=y>` and `<meta property=x content=y>`, either order of
 *  attributes, quoted either way. */
function meta(html: string, key: string): string | undefined {
  const k = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pats = [
    new RegExp(`<meta[^>]+(?:name|property)\\s*=\\s*["']${k}["'][^>]*?content\\s*=\\s*["']([^"']*)["']`, "i"),
    new RegExp(`<meta[^>]+content\\s*=\\s*["']([^"']*)["'][^>]*?(?:name|property)\\s*=\\s*["']${k}["']`, "i"),
  ];
  for (const p of pats) {
    const m = html.match(p);
    if (m) return strip(m[1]);
  }
  return undefined;
}

function tagText(html: string, tag: string): string | undefined {
  const m = html.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  if (!m) return undefined;
  const t = strip(m[1].replace(/<[^>]+>/g, " "));
  return t || undefined;
}

/** Everything the body says, tags and script/style gone. The basis of every
 *  "is it on the page" check below. */
function bodyText(html: string): string {
  const body = html.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? html;
  return strip(
    body
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  );
}

export type PageFacts = {
  ok: true;
  finalUrl: string;
  https: boolean;
  status: number;
  /** Server-side fetch, in ms. A PROXY for speed and labelled as one: it is
   *  this function's round trip, not the reader's, and it measures no render. */
  ms: number;
  bytes: number;
  truncated: boolean;
  lang?: string;
  title?: string;
  description?: string;
  canonical?: boolean;
  robotsNoindex: boolean;
  viewport: boolean;
  favicon: boolean;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  twitterCard?: string;
  jsonLd: string[];
  h1?: string;
  h1Count: number;
  headings: number;
  images: number;
  imagesWithAlt: number;
  words: number;
  links: number;
  /** Hosts linked out to, deduped — social links and ordering platforms are
   *  read off this. */
  outHosts: string[];
  tel: boolean;
  mailto: boolean;
  forms: number;
};

export type PageResult = PageFacts | { ok: false; reason: string };

function extract(html: string, finalUrl: string, ms: number, bytes: number, truncated: boolean, status: number): PageFacts {
  const head = html.slice(0, 200_000);
  const text = bodyText(html);
  const words = text ? text.split(/\s+/).filter(Boolean).length : 0;

  const imgs = html.match(/<img\b[^>]*>/gi) ?? [];
  const withAlt = imgs.filter((t) => /\balt\s*=\s*["'][^"']+["']/i.test(t)).length;

  const hrefs = [...html.matchAll(/<a\b[^>]*href\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]);
  const hosts = new Set<string>();
  for (const h of hrefs) {
    if (/^(tel:|mailto:|#|javascript:)/i.test(h)) continue;
    try {
      const u = new URL(h, finalUrl);
      if (u.hostname && u.hostname !== new URL(finalUrl).hostname) hosts.add(u.hostname.replace(/^www\./, ""));
    } catch { /* a relative or malformed href is not an outbound host */ }
  }

  const jsonLd = [...html.matchAll(/<script[^>]+type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)]
    .map((m) => {
      try {
        const v = JSON.parse(m[1].trim()) as unknown;
        const one = Array.isArray(v) ? v[0] : v;
        const t = (one as { "@type"?: unknown })?.["@type"];
        return typeof t === "string" ? t : Array.isArray(t) ? String(t[0]) : "";
      } catch { return ""; }
    })
    .filter(Boolean);

  const robots = meta(head, "robots") ?? "";

  return {
    ok: true,
    finalUrl,
    https: finalUrl.startsWith("https:"),
    status,
    ms,
    bytes,
    truncated,
    lang: html.match(/<html[^>]+lang\s*=\s*["']([^"']+)["']/i)?.[1],
    title: tagText(head, "title"),
    description: meta(head, "description"),
    canonical: /<link[^>]+rel\s*=\s*["']canonical["']/i.test(head),
    robotsNoindex: /noindex/i.test(robots),
    viewport: !!meta(head, "viewport"),
    favicon: /<link[^>]+rel\s*=\s*["'][^"']*icon[^"']*["']/i.test(head),
    ogTitle: meta(head, "og:title"),
    ogDescription: meta(head, "og:description"),
    /* RESOLVED TO AN ABSOLUTE ADDRESS. A page may nominate its sharing image
       as "/og.png", which is meaningless once it leaves that origin — and
       this one is shown in the report as the picture of the site. */
    ogImage: (() => {
      const raw = meta(head, "og:image");
      if (!raw) return undefined;
      try { return new URL(raw, finalUrl).toString(); } catch { return undefined; }
    })(),
    twitterCard: meta(head, "twitter:card"),
    jsonLd,
    h1: tagText(html, "h1"),
    h1Count: (html.match(/<h1\b/gi) ?? []).length,
    headings: (html.match(/<h[1-6]\b/gi) ?? []).length,
    images: imgs.length,
    imagesWithAlt: withAlt,
    words,
    links: hrefs.length,
    outHosts: [...hosts].slice(0, 60),
    tel: /href\s*=\s*["']tel:/i.test(html),
    mailto: /href\s*=\s*["']mailto:/i.test(html),
    forms: (html.match(/<form\b/gi) ?? []).length,
  };
}

/* -------------------------------------------------------------------- route */

export async function GET(req: Request) {
  const raw = new URL(req.url).searchParams.get("url");
  if (!raw) return NextResponse.json<PageResult>({ ok: false, reason: "no-url" }, { status: 400 });

  let target: URL;
  try {
    target = new URL(raw);
  } catch {
    return NextResponse.json<PageResult>({ ok: false, reason: "bad-url" }, { status: 400 });
  }

  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  const began = Date.now();
  try {
    const { res, url } = await safeFetch(target.toString(), ctl.signal);
    if (!res.ok) {
      return NextResponse.json<PageResult>({ ok: false, reason: `status-${res.status}` });
    }
    const type = res.headers.get("content-type") ?? "";
    if (!/text\/html|application\/xhtml/i.test(type)) {
      return NextResponse.json<PageResult>({ ok: false, reason: "not-html" });
    }
    const html = await readCapped(res);
    const bytes = new TextEncoder().encode(html).byteLength;
    const facts = extract(html, url.toString(), Date.now() - began, bytes, bytes >= MAX_BYTES, res.status);
    return NextResponse.json<PageResult>(facts);
  } catch (e) {
    const why = e instanceof Error ? e.message : "fetch";
    const reason =
      why === "host" ? "blocked" :
      why === "scheme" ? "blocked" :
      why === "redirects" ? "too-many-redirects" :
      ctl.signal.aborted ? "timeout" : "unreachable";
    return NextResponse.json<PageResult>({ ok: false, reason });
  } finally {
    clearTimeout(timer);
  }
}
