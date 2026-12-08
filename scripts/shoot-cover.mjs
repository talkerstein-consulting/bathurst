/* SHOOT ONE CLEAN COVER per client, for the project reel.
 *
 * WHY THIS EXISTS. Fringe and House of Hair were kept out of the reel
 * because their capture sets in public/clients/<id>/ are unusable as a
 * cover: Fringe's cookie banner is sticky and sits over every one of its
 * four captures, and House of Hair's "find your perfect extension" modal
 * covers the middle of all of its. A cover is the ONE picture a reader
 * sees before they open anything, so a consent dialog in it reads as the
 * work we did.
 *
 * So the dismissal is the point of this script, not the screenshot: it
 * answers the banner, waits for it to actually leave the layout, and only
 * then shoots. It shoots the viewport, not the full page, at the same
 * 1280x800 as the existing site-*.webp captures, and writes
 * public/clients/<id>/cover.webp.
 *
 * Re-run it when a client's home page changes. If a site grows a NEW
 * interruption this does not know about, the shot will contain it -- so
 * look at what comes out, every time. The script prints the path and
 * whether it found something to dismiss.
 */
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdir, unlink } from "node:fs/promises";
import path from "node:path";

const OUT = (id) => path.join("public", "clients", id, "cover.webp");

/* The sites to shoot, and what stands in front of each one. Selectors are
   tried in order and the first that is visible is clicked; `null` means the
   page is expected to be clear. */
const SITES = [
  {
    id: "fringe",
    url: "https://fringeboutiqueto.com",
    /* Reject, never Accept: this is our browser answering a consent dialog
       on a reader's behalf, and the privacy-preserving answer is the only
       one we are entitled to give. */
    dismiss: ['button:has-text("Reject")'],
  },
  {
    id: "hoh",
    url: "https://houseofhairextensionz.ca",
    /* The quiz modal, then the promo bar's own close if it has one. */
    dismiss: ['[aria-label="Close"]', 'button:has-text("×")', ".needsclick [role=button]"],
  },
  {
    id: "amritsari",
    url: "https://amritsarichatore.ca",
    dismiss: null,
  },
  {
    id: "spectank",
    url: "https://www.spectank.com",
    dismiss: null,
  },
  {
    id: "paulas",
    url: "https://paulaswigs.com",
    dismiss: null,
  },
];

const W = 1280, H = 800;

async function shoot(browser, site) {
  const ctx = await browser.newContext({
    viewport: { width: W, height: H },
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();
  await page.goto(site.url, { waitUntil: "load", timeout: 60_000 });
  /* Let the interruption arrive. A modal that is injected on a timer is not
     in the DOM at load, and a shot taken before it appears is a shot the
     next reader will not see. */
  await page.waitForTimeout(6_000);

  let dismissed = null;
  for (const sel of site.dismiss ?? []) {
    const el = page.locator(sel).first();
    try {
      if (await el.isVisible({ timeout: 1_000 })) {
        await el.click({ timeout: 5_000 });
        dismissed = sel;
        break;
      }
    } catch { /* not there; try the next */ }
  }
  /* Let it animate out, and let any lazy hero image settle. */
  await page.waitForTimeout(2_500);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);

  const png = OUT(site.id).replace(/\.webp$/, ".png");
  await mkdir(path.dirname(png), { recursive: true });
  await page.screenshot({ path: png, clip: { x: 0, y: 0, width: W, height: H } });
  /* Same treatment as the rest of public/clients: webp, quality 82. */
  await sharp(png).webp({ quality: 82 }).toFile(OUT(site.id));
  await unlink(png);
  await ctx.close();
  console.log(`${site.id}: ${OUT(site.id)} — dismissed ${dismissed ?? "nothing"}`);
}

const only = process.argv.slice(2);
const browser = await chromium.launch();
for (const s of SITES) {
  if (only.length && !only.includes(s.id)) continue;
  await shoot(browser, s);
}
await browser.close();
