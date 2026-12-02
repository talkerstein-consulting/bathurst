import { NextResponse } from "next/server";
import { toSiteUrl } from "@/lib/domain";

/**
 * THE FIRST READING: what real visitors to the site actually experienced.
 *
 * The slow part of this page is the Lighthouse run behind /api/pagespeed — twenty to
 * forty-five seconds of a browser on Google's servers loading the site under a throttle.
 * For most of that time the instrument has nothing to show, which is why 02 exists at all.
 *
 * This route answers in about a second, because it measures nothing. It reads the Chrome
 * UX Report: the loading times Chrome has already collected from real people visiting the
 * site over the last 28 days. No page is loaded, no audit is run, it is a lookup.
 *
 * So the two run together. This one puts a real number on screen almost at once; the
 * Lighthouse scores land into the same dials when they arrive.
 *
 * NOT EVERY SITE HAS THIS. CrUX only reports a site once enough Chrome users have visited
 * it to be anonymous — roughly a few hundred visits a month. A small business site, which
 * is most of who this campaign reaches, will often have no record at all. That is a plain
 * "no data" here, never an estimate and never a zero: a made-up first number under a
 * security advisory would be worse than a slower page. The instrument simply waits for
 * Lighthouse in that case, exactly as it does today.
 *
 * G02/SSRF: the address is rebuilt by toSiteUrl before it is used, and the only host this
 * route ever fetches is googleapis.com. Nothing is stored.
 */

const CRUX = "https://chromeuxreport.googleapis.com/v1/records:queryRecord";

/* A lookup, not an audit. If it has not answered in four seconds it is not the fast path
   any more, and the instrument is better off waiting for the real scores. */
const TIMEOUT_MS = 4_000;

type Metric = { percentiles?: { p75?: number | string } };
type Crux = { record?: { metrics?: Record<string, Metric> } };

/** CrUX gives p75 in milliseconds; the page says seconds, as Lighthouse does. */
const seconds = (ms: number) => `${(Math.round(ms / 100) / 10).toFixed(1)} s`;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a website address." }, { status: 400 });
  }

  const site = toSiteUrl(typeof (body as { url?: unknown })?.url === "string" ? (body as { url: string }).url : "");
  if (!site) {
    return NextResponse.json({ error: "That doesn’t look like a website address." }, { status: 400 });
  }

  const key = process.env.PAGESPEED_API_KEY;
  /* CrUX, unlike PageSpeed, has no keyless tier. Without a key there is no fast path —
     which is not an error worth showing anyone, just the slower road. */
  if (!key) return NextResponse.json({ field: null }, { headers: { "cache-control": "no-store" } });

  let answer: Response;
  try {
    answer = await fetch(`${CRUX}?key=${encodeURIComponent(key)}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      /* `origin` rather than `url`: the whole site, which is far likelier to have enough
         traffic to be reported than any single page of it. */
      body: JSON.stringify({ origin: new URL(site).origin, formFactor: "PHONE" }),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    return NextResponse.json({ field: null }, { headers: { "cache-control": "no-store" } });
  }

  /* 404 is CrUX's ordinary answer for a site too small to report, and every other
     failure here is equally not worth a message: the real reading is still coming. */
  if (!answer.ok) {
    return NextResponse.json({ field: null }, { headers: { "cache-control": "no-store" } });
  }

  const data = (await answer.json().catch(() => null)) as Crux | null;
  const metrics = data?.record?.metrics ?? {};
  const p75 = (name: string) => {
    const raw = metrics[name]?.percentiles?.p75;
    const n = typeof raw === "string" ? Number(raw) : raw;
    return typeof n === "number" && Number.isFinite(n) ? n : null;
  };

  const lcp = p75("largest_contentful_paint");
  const fcp = p75("first_contentful_paint");
  if (lcp === null && fcp === null) {
    return NextResponse.json({ field: null }, { headers: { "cache-control": "no-store" } });
  }

  return NextResponse.json(
    {
      field: {
        /* Google's own thresholds for these two, so the word matches what any other
           tool would say about the same number. */
        usable: lcp === null ? null : seconds(lcp),
        usableVerdict: lcp === null ? null : lcp <= 2500 ? "good" : lcp <= 4000 ? "fair" : "poor",
        paint: fcp === null ? null : seconds(fcp),
      },
    },
    { headers: { "cache-control": "no-store" } },
  );
}
