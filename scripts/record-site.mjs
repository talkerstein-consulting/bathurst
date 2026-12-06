/**
 * RECORD the client's own site being USED, at phone width.
 *
 *   node scripts/record-site.mjs
 *
 * Writes public/video/site-home.mp4 and public/video/site-build.mp4.
 *
 * WHY. The stage's second and third faces claim the site is somewhere to
 * arrive and something that does work. Stills could not show either — a
 * photograph of a page is a photograph — and a live cross-origin frame could
 * be scrolled but never clicked, because no script of ours may reach inside
 * another origin's document. Playwright may: it drives a real browser on a
 * real page and films what it does. So the bagel really is built, by a real
 * pointer, on www.bubbysbagels.com, and the device on the stage plays the
 * recording of it.
 *
 * The pointer is drawn in, because a recorded browser has no cursor of its
 * own in the frame. Everything else in shot is the shop's.
 *
 * WHAT KEEPS THE CLIP CLEAN — the two things that used to leak into it were
 * the page loading and the consent banner, and both are handled at the source
 * rather than trimmed off by eye:
 *
 *   · CONSENT is answered once, in a throwaway pass, and the resulting cookies
 *     are handed to every recording context as storage state. The banner never
 *     appears in a filmed context, so it cannot be filmed.
 *   · THE LOAD happens behind a CURTAIN — an opaque sheet injected before the
 *     page's first paint and lifted only when the action is about to start.
 *     Nothing half-built, nothing lazy-loading and no scrollbar jump is ever
 *     in shot.
 *   · THE TRIM IS MEASURED, not guessed. The clock starts when the recorder
 *     does and is read again at the moment the curtain lifts; the difference
 *     is what ffmpeg cuts. The old fixed 0.6s was right only by luck, and on
 *     a slow fetch it left seconds of dead page at the head.
 *
 * So the clip begins ON the first movement and ends just after the last, and
 * it is the same clip whether the site answered in 400ms or four seconds.
 *
 * A one-off tool, not part of the build. Needs playwright, a local Chrome and
 * ffmpeg on PATH.
 */
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import path from "node:path";
import fs from "node:fs/promises";

const SITE = "https://www.bubbysbagels.com/";
const OUT = path.join(process.cwd(), "public/video");
const TMP = path.join(process.cwd(), ".rec");
const W = 390, H = 844;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* The drawn pointer. It follows the real mouse, so what it marks is where the
   real click lands — it cannot drift from the thing being pressed. */
const CURSOR = `
  const d = document.createElement("div");
  d.id = "__rec_cursor";
  d.style.cssText = "position:fixed;z-index:2147483647;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:99px;background:rgba(25,37,74,.22);border:2px solid rgba(25,37,74,.55);pointer-events:none;transition:transform .06s linear;opacity:0";
  const add = () => { if (document.body && !document.getElementById("__rec_cursor")) document.body.appendChild(d); };
  document.addEventListener("DOMContentLoaded", add); add();
  addEventListener("mousemove", (e) => { d.style.opacity = "1"; d.style.left = e.clientX + "px"; d.style.top = e.clientY + "px"; }, true);
  addEventListener("mousedown", () => { d.style.transform = "scale(.72)"; d.style.background = "rgba(25,37,74,.4)"; }, true);
  addEventListener("mouseup", () => { d.style.transform = "none"; d.style.background = "rgba(25,37,74,.22)"; }, true);
`;

/* THE CURTAIN. Injected before the page's first paint, so there is no frame in
   which the site is seen part-built. It is lifted — once, by the script — at
   the moment the action begins, and it fades rather than cuts because a hard
   swap from flat colour to a full page reads as a glitch in a looping clip. */
const CURTAIN = `
  const c = document.createElement("div");
  c.id = "__rec_curtain";
  c.style.cssText = "position:fixed;inset:0;z-index:2147483646;background:#F3EDE6;pointer-events:none;transition:opacity .28s linear";
  const put = () => { if (document.documentElement && !document.getElementById("__rec_curtain")) document.documentElement.appendChild(c); };
  put();
  document.addEventListener("DOMContentLoaded", put);
  window.__recTint = (bg) => { c.style.background = bg; };
  window.__recLift = () => new Promise((done) => {
    c.style.opacity = "0";
    setTimeout(() => { done(); }, 320);
  });
  /* ...and back DOWN at the end, which is what makes the loop seamless: the
     clip's last frame is the same flat sheet as its first, so the turnover
     has no cut in it. The curtain is kept in the document rather than
     removed, so it is still there to drop. */
  /* The drawn cursor is deliberately ABOVE the curtain — it has to be, or it
     would vanish under a curtain that is only ever lifted. So the drop takes
     it down by hand. Left alone it stayed, and the clip's last frame was a
     solid dot on flat cream while its first frame had none: the one thing on
     the whole seam the eye could catch. */
  window.__recDrop = () => new Promise((done) => {
    const cur = document.getElementById("__rec_cursor");
    if (cur) { cur.style.transition = "opacity .2s linear"; cur.style.opacity = "0"; }
    c.style.opacity = "1";
    setTimeout(done, 380);
  });
  window.__recSeam = () => ({
    curtain: +getComputedStyle(c).opacity,
    cursor: +getComputedStyle(document.getElementById("__rec_cursor") || c).opacity,
  });
`;

const HIDE = `
  body > header, .site-header, [class*="sticky"], [class*="nudge"], [class*="toast"],
  [class*="popup"], [class*="bubble"], [role="dialog"], .cookie, [class*="cookie"],
  [class*="back-to-top"], [class*="floating"] { display: none !important; }
`;

await fs.rm(TMP, { recursive: true, force: true });
await fs.mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });

/* ------------------------------------------------------------- consent --
   Answered once, off camera, and the cookies it leaves are given to every
   recording context. Least-data option, never "accept all". */
const CONSENT = await (async () => {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, locale: "en-CA" });
  const page = await ctx.newPage();
  await page.goto(SITE, { waitUntil: "domcontentloaded", timeout: 90000 });
  for (const name of [/essential only/i, /reject/i, /decline/i, /necessary only/i]) {
    try {
      await page.getByRole("button", { name }).click({ timeout: 3500 });
      break;
    } catch {}
  }
  await wait(1200);
  const state = await ctx.storageState();
  await ctx.close();
  console.log(`consent: ${state.cookies.length} cookies carried into every take`);
  return state;
})();

/** Open a page that is being filmed. */
async function take(name, run) {
  const ctx = await browser.newContext({
    viewport: { width: W, height: H },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    locale: "en-CA",
    userAgent:
      "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36",
    storageState: CONSENT,
    recordVideo: { dir: path.join(TMP, name), size: { width: W, height: H } },
  });
  await ctx.addInitScript(CURTAIN);
  await ctx.addInitScript(CURSOR);

  /* The recorder starts with the context's first page, so this is the zero of
     the clip's own clock. Everything between here and the lift is cut. */
  const t0 = Date.now();
  const page = await ctx.newPage();

  await page.goto(SITE, { waitUntil: "networkidle", timeout: 90000 });
  await page.addStyleTag({ content: HIDE });
  /* walk it once so nothing is lazy-loading while the camera runs */
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 80));
    }
    window.scrollTo(0, 0);
  });
  /* The curtain takes the page's own background, so the lift is a dissolve
     into the site and not a flash of some other colour. */
  await page.evaluate(() => {
    const bg = getComputedStyle(document.body).backgroundColor;
    if (bg && bg !== "rgba(0, 0, 0, 0)") window.__recTint(bg);
  });
  await wait(900);

  /* ACTION. The clip is cut to begin here. */
  const t1 = Date.now();
  await page.evaluate(() => window.__recLift());
  await wait(120);

  await run(page);

  /* THE TAIL. The curtain comes back down over the finished state, and the
     clock is read when it is fully opaque. Everything after that — the
     context closing, whatever the browser does on its way out — is cut. */
  await wait(260);
  await page.evaluate(() => window.__recDrop());
  /* The clock is read AFTER the opaque curtain has had time to paint and be
     recorded, not the moment the transition's timer says it is done. Read at
     the promise, the last frame in the cut was the curtain at about 97% and
     the finished page ghosted faintly through it — which on a loop is a flash
     of the end state under the start. */
  await wait(240);
  const t2 = Date.now();
  /* Measured, not assumed: if the seam is ever broken again this says which
     of the two layers was still see-through when the cut was taken. */
  const seam = await page.evaluate(() => window.__recSeam());
  await wait(320);
  const video = page.video();
  await ctx.close();
  const raw = await video.path();

  /* mp4, because a WebM from Playwright is VP8 and Safari is not reliable on
     it. The head cut is MEASURED: everything from the recorder starting to the
     curtain lifting — the fetch, the lazy-load walk, the settle — goes. The
     0.32s put back is the dissolve itself, which belongs at the head of the
     clip because it is what makes a loop turn over without a jolt. */
  const head = Math.max(0, (t1 - t0) / 1000 - 0.32);
  /* IT LOOPS, and it loops because both ends are the SAME FRAME — the opaque
     curtain. The clip starts 0.32s before the lift (on the flat sheet, which
     then dissolves into the page) and ends 0.06s after the drop has finished
     (on that same flat sheet). Nothing is cross-faded, nothing is reversed,
     and no frames are matched by eye: the two ends are identical because the
     recorder PUT the same thing at both of them.
     `-g 15` so a looping player can seek the first frame cheaply. */
  const span = (t2 - t0) / 1000 - head;
  const out = path.join(OUT, `${name}.mp4`);
  execFileSync("ffmpeg", [
    "-y", "-ss", head.toFixed(2), "-t", span.toFixed(2), "-i", raw,
    "-an", "-vf", "fps=30,scale=586:-2",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "30",
    "-g", "15", "-keyint_min", "15", "-sc_threshold", "0",
    "-movflags", "+faststart",
    out,
  ], { stdio: ["ignore", "ignore", "inherit"] });
  const { size } = await fs.stat(out);
  const secs = execFileSync("ffprobe", [
    "-v", "error", "-show_entries", "format=duration",
    "-of", "default=nw=1:nk=1", out,
  ]).toString().trim();
  console.log(
    `${name}.mp4  ${Math.round(size / 1024)}kB  ${(+secs).toFixed(1)}s` +
      `  (cut ${head.toFixed(1)}s of load)  seam: curtain ${seam.curtain}, cursor ${seam.cursor}`,
  );
}

/** A scroll with a hand in it, not a jump. */
const glide = async (page, to, ms = 1400) =>
  page.evaluate(
    ([to, ms]) =>
      new Promise((done) => {
        const from = window.scrollY;
        const t0 = performance.now();
        const step = (t) => {
          const k = Math.min(1, (t - t0) / ms);
          const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          window.scrollTo(0, from + (to - from) * e);
          if (k < 1) requestAnimationFrame(step);
          else done();
        };
        requestAnimationFrame(step);
      }),
    [to, ms],
  );

/* ------------------------------------------------------------- the strip --
   ONE TALL CAPTURE of the home page, for the face that is SCROLLED.

   That face used to be a clip, and a clip is a second clock: it loops at its
   own pace while the reader works the stage at theirs, so the page scrolled
   while the reader was still and sat still while they scrolled. The claim of
   that face is "this is a site you move through", and the only honest way to
   show it is to let the READER move it. So the page is captured once, tall,
   and app/stage.css slides it by the stage's own progress — the same number
   that grows the handset and turns the heading over.

   Four screens, not the whole page: past that the strip is megabytes of
   footer nobody scrolls to inside a device the size of a hand. */
async function strip(name, screens = 4) {
  const ctx = await browser.newContext({
    viewport: { width: W, height: H },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    locale: "en-CA",
    storageState: CONSENT,
  });
  const page = await ctx.newPage();
  await page.goto(SITE, { waitUntil: "networkidle", timeout: 90000 });
  await page.addStyleTag({ content: HIDE });
  /* walk it so nothing below the fold is still lazy-loading when the shutter
     goes; then back to the top, because the capture starts there */
  await page.evaluate(async (h) => {
    for (let y = 0; y < h; y += 400) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 90));
    }
    window.scrollTo(0, 0);
  }, H * screens);
  await wait(2000);

  const png = path.join(TMP, `${name}.png`);
  await fs.mkdir(TMP, { recursive: true });
  /* fullPage AND clip: clip on its own is read against the viewport, and the
     capture came back one screen tall. */
  await page.screenshot({
    path: png,
    fullPage: true,
    clip: { x: 0, y: 0, width: W, height: H * screens },
  });
  await ctx.close();

  const out = path.join(process.cwd(), "public/photos", `${name}.webp`);
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", png, "-q:v", "72", out], {
    stdio: ["ignore", "ignore", "inherit"],
  });
  const { size } = await fs.stat(out);
  console.log(`${name}.webp  ${Math.round(size / 1024)}kB  ${W}x${H * screens}`);
}

await strip("site-home");

/* `node scripts/record-site.mjs strip` re-takes only the tall capture, which
   is the one that goes stale when the shop changes its home page. The clip
   below is a two-minute drive of a real browser; there is no reason to pay it
   to refresh a screenshot. */
if (process.argv[2] === "strip") {
  await browser.close();
  await fs.rm(TMP, { recursive: true, force: true });
  process.exit(0);
}

/* ------------------------------------------------------------- the builder --
   The home page is no longer filmed. Its face on the stage is a tall still
   that the READER scrolls (components/tcg/site-strip.tsx), so a clip of it
   would be a second clock running against the reader's own. The builder stays
   a recording, because a pointer travelling to a control and the shop's page
   answering is a sequence of EVENTS, not a position, and there is nothing in
   it to scrub.

   The same real build 319 shot as stills — Everything, Scallion Cheese, Nova
   Lox — except here it is MADE: the pointer goes to the shop's own tab,
   presses it, goes to the option, presses that, and the shop's page answers.
   Nothing is dispatched in script; these are real mouse events at real
   coordinates, which is why the drawn pointer can never be pointing somewhere
   other than where the press lands. */
const BUILD = [
  [0, "Everything"],
  [1, "Scallion Cheese"],
  [2, "Nova Lox"],
];

/* WHAT HAS TO BE IN FRAME. The clip is played inside a handset whose screen is
   a slightly wider shape than the phone this was shot on, and `object-fit:
   cover` pays for that by eating roughly 70px of the clip's height. Framed on
   the builder's top edge — which is what this did — the 70px came off the
   BOTTOM, which is exactly where the shop puts the options, so the thing the
   face is about was the thing cut off.

   So the frame is set from the SUBJECT instead: the top of the bagel art down
   to the bottom of the option dock, centred in the window. That span is about
   640px against a window of 844, so there is room either side for the
   handset's crop to take and still leave every chip legible. Measured live,
   never hardcoded — the shop may re-space its own page. */
async function frameOn(page, topSel, botSel) {
  const ok = await page.evaluate(
    ([topSel, botSel]) =>
      new Promise((done) => {
        const t = document.querySelector(topSel);
        const b = document.querySelector(botSel);
        /* LOUDLY, not silently. This returned `undefined` and carried on once,
           and the take that came out was seven seconds of the page's hero with
           a cursor twitching at the edge — a clip that looked deliberate and
           was nothing of the sort. */
        if (!t || !b) return done(false);
        const top = t.getBoundingClientRect().top + scrollY;
        const bot = b.getBoundingClientRect().bottom + scrollY;
        const to = Math.max(0, (top + bot) / 2 - innerHeight / 2);
        const from = scrollY;
        const t0 = performance.now();
        const step = (now) => {
          const k = Math.min(1, (now - t0) / 750);
          const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          scrollTo(0, from + (to - from) * e);
          k < 1 ? requestAnimationFrame(step) : done(true);
        };
        requestAnimationFrame(step);
      }),
    [topSel, botSel],
  );
  if (!ok) throw new Error(`frameOn: ${topSel} or ${botSel} is not on the page`);
}

await take("site-build", async (page) => {
  /* THE BUILDER IS AN ISLAND, and it is not there until it has been scrolled
     to: querying .db-layer or .db-dock from the top of the page finds nothing
     at all. So the approach is in two moves — a coarse glide to the section,
     whose wrapper IS always in the document, and then the fine frame once the
     thing has actually rendered. Skipping the first move is what made the
     previous take film the hero for seven seconds. */
  const top = await page
    .locator("#build-bagel")
    .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  await glide(page, top - 12, 900);
  await page.waitForSelector(".db-dock__tab", { timeout: 15000 });
  await wait(450);

  /* THE ANCHORS HAVE TO EXIST BEFORE THE BUILD DOES. The obvious top anchor
     is the bagel art, .db-layer — and there is no bagel art until a bagel has
     been picked, so framing on it threw.

     .dream-builder__app-preview is the card the bagel is drawn in, it is there
     from the first paint, and it starts BELOW the widget's own "Build Your
     Dream Bagel." heading — which is inside the app wrapper, not above it, and
     was eating the top third of the frame for a line of type the stage's own
     heading already says better.

     The dock needs no opening first: it grows UPWARD into the wrapper when a
     tab is picked, so its bottom edge — the one being framed to — does not
     move, and neither does the preview card's.

     Preview top to dock bottom is about 650px against the ~770px of clip the
     handset actually shows, so there is around 60px of margin at each end for
     `object-fit: cover` to take. */
  await frameOn(page, ".dream-builder__app-preview", ".db-dock");
  await wait(300);

  /** Move there like a hand, then press whatever is at that box. */
  const pressBox = async (b) => {
    if (!b) return false;
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 11 });
    await wait(80);
    await page.mouse.down();
    await wait(55);
    await page.mouse.up();
    return true;
  };
  /** The shop's own control, found by what it SAYS — the names must match the
   *  live lineup exactly; if the shop changes it, the summary printed at the
   *  end is empty and that is how it shows. */
  const boxOf = async (sel, text) => {
    /* The options are a sideways rail (D06's convention, and the shop's own):
       most of them are off the right edge at any moment, and a press at a
       coordinate outside the window lands on nothing. So the rail is brought
       to the one being picked FIRST, and the box is read after it settles. */
    const found = await page.evaluate(
      ([sel, text]) => {
        const all = [...document.querySelectorAll(sel)];
        const el = text
          ? all.find((x) => x.textContent.trim().toLowerCase() === text.toLowerCase())
          : all[0];
        if (!el) return false;
        el.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
        return true;
      },
      [sel, text ?? null],
    );
    if (!found) return null;
    await wait(230);
    return page.evaluate(
      ([sel, text]) => {
        const all = [...document.querySelectorAll(sel)];
        const el = text
          ? all.find((x) => x.textContent.trim().toLowerCase() === text.toLowerCase())
          : all[0];
        if (!el) return null;
        const r = el.getBoundingClientRect();
        if (r.x < 0 || r.x + r.width > innerWidth || r.y < 0 || r.y + r.height > innerHeight) return null;
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      },
      [sel, text ?? null],
    );
  };

  /* THE PACE. Every wait here started at roughly three times what it is now.
     A build that takes eighteen seconds is a clip nobody on the stage sees the
     end of, because the face is only up for one beat of the scroll — so the
     picks go at the speed of somebody who already knows what they want, which
     is also the speed the claim is making a case for. What is left is the
     minimum the shop's own transitions need to land: press, let the rail
     answer, move on. */
  for (const [tab, option] of BUILD) {
    const tabs = await page.evaluate((i) => {
      const t = [...document.querySelectorAll(".db-dock__tab")][i];
      if (!t) return null;
      const r = t.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    }, tab);
    if (await pressBox(tabs)) await wait(180);

    if (await pressBox(await boxOf(".db-dock__item", option))) await wait(240);

    const back = await boxOf(".db-dock__back", null);
    if (back) { await pressBox(back); await wait(200); }
  }

  /* TO THE END, AND THE END IS CAP IT. The take used to stop on the third
     pick, which is the middle of the story: the point of this face is not that
     options can be chosen but that the order comes out FINISHED. So the last
     thing the pointer does is press the shop's own completion button — the one
     that has changed from "Order Online" to "Nosh Complete — Cap It!" now that
     all three tabs are ticked — and the clip holds just long enough to show
     what the press did: the bagel capped, and the pair underneath turned into
     "Order Online" and "Start Over, Bubby!".

     Found by what it SAYS, like every other control here. If the shop renames
     it the press is skipped and the count printed below says so. */
  await wait(250);
  const cap = await page.evaluate(() => {
    const b = [...document.querySelectorAll("#build-bagel button, #build-bagel a")]
      .find((x) => /cap it/i.test(x.textContent));
    if (!b) return null;
    b.scrollIntoView({ block: "nearest", behavior: "smooth" });
    const r = b.getBoundingClientRect();
    if (r.y < 0 || r.y + r.height > innerHeight) return null;
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });
  const capped = await pressBox(cap);
  console.log(capped ? "capped it" : "NO CAP-IT BUTTON — the clip ends uncapped");
  /* The one wait here that is NOT trimmed. Everything before it is somebody
     who knows what they want; this is the payoff, and a payoff the reader
     cannot finish reading has not been paid. */
  await wait(1100);

  /* the check that the build actually took */
  const made = await page.locator(".dream-builder__summary").innerText().catch(() => "");
  console.log("built:", made.split(String.fromCharCode(10)).join(" | "));
  const done = await page
    .locator(".db-dock__tab.is-done")
    .count()
    .catch(() => 0);
  console.log(`ticked tabs: ${done} of ${BUILD.length}`);
});

await browser.close();
await fs.rm(TMP, { recursive: true, force: true });
