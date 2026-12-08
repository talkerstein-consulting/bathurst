/**
 * THE SKILL, BUILT FROM THE SYSTEM.
 *
 *   node scripts/build-skill.mjs
 *
 * Writes ~/.claude/skills/tcg-design-system/ so that any Claude session, in
 * any project, can load the TCG design system and build to it.
 *
 * NOTHING IN THE SKILL IS WRITTEN BY HAND except SKILL.md and the checklist.
 * The rules reference is the generated markdown, the three source files are
 * copies of the real ones this site is built from, and tokens.css is produced
 * by calling tokensCss() with TCG's real faces. So refreshing the skill after
 * a change to the system is one command, and a skill that has drifted is a
 * skill nobody re-ran — never a skill somebody mistyped.
 *
 * Run scripts/export-system.mjs first (this calls it for you if the markdown
 * is older than system.ts).
 */

import { cp, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { homedir } from "node:os";
import { execFileSync } from "node:child_process";
import { registerHooks } from "node:module";

const here = dirname(fileURLToPath(import.meta.url));
const SITE = resolve(here, "..");
const REPO = resolve(SITE, "..");
const MD = join(REPO, "TCG-DESIGN-SYSTEM.md");
const SKILL = join(homedir(), ".claude", "skills", "tcg-design-system");

/* THE FONT FILES SHIP WITH THE SKILL. Cheltenham Cond and Slowly Signature
   are 5 + 1 woff2 in public/fonts, 123 KiB the lot, and without them a TCG
   page renders in Georgia and Futura — which is not the system, it is the
   system failing to load. A project that gets the skill copies them into its
   own public/fonts and self-hosts, exactly as this build does.

   Jost is NOT copied: it is a Google face, and next/font or a stylesheet link
   fetches it. */
const FONTS = [
  "CheltenhamStdLightCond",
  "CheltenhamStdLightCondIt",
  "CheltenhamStdBookCond",
  "CheltenhamStdBookCondIt",
  "CheltenhamStdBoldCond",
  "SlowlySignature",
].map((n) => `${n}.woff2`);

/* THE LOGOS SHIP TOO, every form in LOGOS. Two of them (the L horizontal and
   the XS horizontal) are not in this build at all — nothing on this site is
   the right shape for them — but a skill whose rules say "pick the form that
   fits the space" and then ships four of the six forms is a skill that will be
   ignored the first time somebody needs the fifth. They come from the official
   library beside the repo; the roundel, the wordmark and the favicon are the
   cuts this build already serves. */
const LIB = resolve(REPO, "../165 TCG assets");
const LOGO_FILES = [
  [join(LIB, "TCG - Logo - L Horizontal.svg"), "tcg-logo-h-l.svg"],
  [join(LIB, "TCG - Logo - S - Horizontal.svg"), "tcg-logo-h-s.svg"],
  [join(LIB, "TCG - Logo - XS - Horizontal.svg"), "tcg-logo-h-xs.svg"],
  [join(LIB, "TCG - Logo - L Vertical.svg"), "tcg-logo-v.svg"],
  [join(LIB, "white/TCG - Logo - S - Horizontal.svg"), "tcg-logo-h-s-white.svg"],
  [join(SITE, "public/brand/tcg-icon.svg"), "tcg-icon.svg"],
  [join(SITE, "public/brand/tcg-text.svg"), "tcg-text.svg"],
  [join(SITE, "public/brand/tcg-favicon.svg"), "tcg-favicon.svg"],
  [join(SITE, "public/brand/tcg-mark-full.svg"), "tcg-mark-full.svg"],
];

/* ------------------------------------------------- keep the markdown fresh */
const newer = async (a, b) => {
  try {
    return (await stat(a)).mtimeMs > (await stat(b)).mtimeMs;
  } catch {
    return true;
  }
};
if (await newer(join(SITE, "lib/design/system.ts"), MD)) {
  console.log("system.ts is newer than the markdown — regenerating it first");
  execFileSync(process.execPath, [join(here, "export-system.mjs")], {
    stdio: "inherit",
    cwd: SITE,
  });
}

/* -------------------------------------------------------------- the files */
await mkdir(join(SKILL, "references"), { recursive: true });
await mkdir(join(SKILL, "assets/fonts"), { recursive: true });
await mkdir(join(SKILL, "assets/brand"), { recursive: true });

const copies = [
  [MD, "references/SYSTEM.md"],
  [join(SITE, "lib/design/system.ts"), "assets/system.ts"],
  [join(SITE, "lib/design/tokens.ts"), "assets/tokens.ts"],
  [join(SITE, "lib/design/SystemVisualizer.tsx"), "assets/SystemVisualizer.tsx"],
  [join(SITE, "scripts/export-system.mjs"), "assets/export-system.mjs"],
];
for (const [from, to] of copies) await cp(from, join(SKILL, to));
for (const f of FONTS)
  await cp(join(SITE, "public/fonts", f), join(SKILL, "assets/fonts", f));

let logos = 0;
for (const [from, to] of LOGO_FILES) {
  try {
    await cp(from, join(SKILL, "assets/brand", to));
    logos++;
  } catch {
    console.warn(`  ! logo not found, skipped: ${from}`);
  }
}

/* tokens.css — the stylesheet a project that is not React can still use.

   tokens.ts imports "./system" the way the app writes imports: no extension,
   which TypeScript and the bundler resolve and Node's ESM loader does not.
   The app's source is not going to grow a .ts extension to suit a script, so
   the script teaches Node the one rule it is missing. */
registerHooks({
  resolve(specifier, context, next) {
    try {
      return next(specifier, context);
    } catch (err) {
      if (err?.code !== "ERR_MODULE_NOT_FOUND" || !specifier.startsWith(".")) throw err;
      return next(`${specifier}.ts`, context);
    }
  },
});
const { tokensCss, gridCss, fontsCss } = await import("../lib/design/tokens.ts");

const today = new Date().toISOString().slice(0, 10);
await writeFile(
  join(SKILL, "assets/tokens.css"),
  `/* The TCG design system, as faces and tokens.
   Generated ${today} from lib/design/system.ts by tokensCss(). Do not edit by
   hand — change system.ts and re-run scripts/build-skill.mjs.

   THE FACES ARE HERE. Copy assets/fonts/*.woff2 into whatever this project
   serves at /fonts and the @font-face block below finds them; serve them
   somewhere else and change the five urls. Jost is the one exception — it is
   a Google face, so load it yourself: next/font/google in a Next app
   (weights 300/400/500/600, roman and italic), a stylesheet link anywhere
   else. Georgia and Futura are in the stacks as substitutes, nothing more; a
   TCG page showing them is a page whose fonts did not load.

   THE TYPE SCALE IS ONE FLUID CLAMP per size, with its slope set so the line
   passes through both specified ends — the phone value at 375 and the desktop
   value at 1280. The 320 Bathurst build reaches the same two ends a different
   way: a clamp written against vw, which bottoms out well above 375, plus a
   max-width:560 block that snaps the whole scale down. That block is a
   breakpoint off the adopted set (768/1024/1280), so this file does not
   reproduce it. Between about 560 and 656px the two therefore disagree: this
   one interpolates where the build steps. Only the two ends were ever
   specified; everything between them is this file's reading of them. */

${fontsCss()}

${tokensCss()}

${gridCss()}
`,
  "utf8",
);

const md = await readFile(MD, "utf8");
console.log(`wrote ${SKILL}`);
for (const [, to] of copies) console.log(`  ${to}`);
console.log(`  assets/tokens.css`);
console.log(`  assets/fonts/ (${FONTS.length} woff2)`);
console.log(`  assets/brand/ (${logos} of ${LOGO_FILES.length} logo svg)`);
console.log(`  (SYSTEM.md is ${md.length} bytes)`);
console.log(`SKILL.md and references/CHECKLIST.md are hand-written and were left alone.`);
