/**
 * Shoot the LIVE Bubby's bagel builder at each step of a real build.
 *
 *   node scripts/shoot-builder-steps.mjs
 *
 * Writes public/photos/bubbys/build-0…3.webp.
 *
 * WHY. The stage's third face claims the client's site is a TOOL, and a still
 * of a finished configurator configures nothing — the reader has to watch it
 * being used. 319 shot the builder once, in its finished state
 * (scripts/shoot-bubby-screens.mjs, which this is adapted from); this takes the
 * same real build and photographs it after every pick, so the face can be
 * clicked through:
 *
 *   build-0  empty, before anything is chosen
 *   build-1  Everything        (the bagel)
 *   build-2  Scallion Cheese   (the schmear)
 *   build-3  Nova Lox          (the topping), the built bagel
 *
 * Nothing here is drawn or staged. The script drives the shop's own controls
 * and photographs what the shop's own page does. The option names must match
 * the live lineup exactly; if the shop changes it the picks silently do
 * nothing, and the summary line printed at the end is how that shows.
 *
 * A one-off tool, not part of the build. Needs playwright and a local Chrome.
 */
import { chromium } from "playwright";
import sharp from "sharp";
import path from "node:path";
import fs from "node:fs/promises";

const OUT = path.join(process.cwd(), "public/photos/bubbys");
const BUILD = [
  [0, "Everything"],
  [1, "Scallion Cheese"],
  [2, "Nova Lox"],
];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

await fs.mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
  locale: "en-CA",
  userAgent:
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36",
});
const page = await ctx.newPage();
await page.goto("https://www.bubbysbagels.com/", { waitUntil: "networkidle", timeout: 90000 });
try {
  await page.getByRole("button", { name: /essential only/i }).click({ timeout: 5000 });
} catch {}
await wait(800);

/* walk the whole page once so nothing is still lazy-loading in frame */
await page.evaluate(async () => {
  for (let y = 0; y < document.body.scrollHeight; y += 350) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 110));
  }
  window.scrollTo(0, 0);
});
await wait(2000);

/* `body > header` and not `header`: the builder's own title sits in a <header>
   inside the section, and hiding that takes the heading out of the shot. */
const hideChrome = () =>
  page.addStyleTag({
    content: `
      body > header, .site-header, [class*="sticky"], [class*="nudge"],
      [class*="toast"], [class*="popup"], [class*="bubble"], [role="dialog"],
      .cookie, [class*="cookie"], [class*="back-to-top"], [class*="floating"]
        { display: none !important; }
      * { scroll-behavior: auto !important; }
    `,
  });

const write = async (locator, name) => {
  const png = await locator.screenshot();
  const meta = await sharp(png).metadata();
  const out = await sharp(png)
    .resize({ width: Math.round((meta.width * 2) / 3) })
    .webp({ quality: 88 })
    .toFile(path.join(OUT, `${name}.webp`));
  console.log(`${name}.webp  ${out.width}x${out.height}  ${Math.round(out.size / 1024)}kB`);
};

await hideChrome();
await wait(500);

const build = page.locator("#build-bagel");
await build.scrollIntoViewIfNeeded();
await wait(1200);
await write(build, "build-0");

let step = 0;
for (const [tab, option] of BUILD) {
  await page.evaluate((i) => {
    const t = [...document.querySelectorAll(".db-dock__tab")][i];
    if (t && !t.disabled) t.click();
  }, tab);
  await wait(900);
  await page.evaluate((n) => {
    const b = [...document.querySelectorAll(".db-dock__item")].find(
      (x) => x.textContent.trim() === n,
    );
    if (b) b.click();
  }, option);
  await wait(1400);

  /* back to the bagel itself for the picture, then on to the next pick */
  await page.evaluate(() => document.querySelector(".db-dock__back")?.click());
  await wait(1200);
  await hideChrome();
  await build.scrollIntoViewIfNeeded();
  await wait(700);
  await write(build, `build-${++step}`);
}

/* the check that the build actually took: an empty summary means the option
   names above no longer match the live lineup */
console.log("built:", (await page.locator(".dream-builder__summary").innerText()).replace(/\n/g, " · "));

await browser.close();
