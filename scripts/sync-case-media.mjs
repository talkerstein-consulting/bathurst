#!/usr/bin/env node
/**
 * SYNC THE CASE STUDIES' PICTURES AND FILMS FROM talkerstein.com.
 *
 *   node scripts/sync-case-media.mjs
 *
 * WHAT IT READS. The agency's site is a repo —
 * github.com/talkerstein-consulting/tcg-framer — and two files in it are the
 * whole manifest:
 *
 *   framer-content.json   the Work collection. Per page: Title, Teaser,
 *                         Cover, COVER VIDEO (the hover film this build
 *                         already serves) and the body's own films.
 *   work-media.json       the pictures each page lays out, IN PAGE ORDER.
 *
 * WHAT IT WRITES.
 *
 *   public/clients/<id>/work-N.webp   every picture, copied byte for byte and
 *                                     numbered in the page's own order
 *   public/video/projects/<id>-N.mp4  every film that is NOT the Cover Video,
 *                                     numbered from 2 because the cover film
 *                                     is 1 and is already on the card
 *   lib/bathurst/case-media.ts        the two lists, generated
 *
 * WHY A SCRIPT AND NOT A ONE-OFF. A hand-curated set goes stale the first time
 * talkerstein.com changes, and nobody finds out. Re-run this and the sheets
 * follow the .com: a picture withdrawn there leaves here in the same edit.
 *
 * THE COVER IS DELIBERATELY NOT COPIED. It is already the card's picture
 * (`lifestyle.webp` or `cover.webp`), and a sheet that opened on a photograph
 * and showed it again four rows down would be repeating itself.
 *
 * THE FILMS ARE RE-ENCODED, NEVER DROPPED IN RAW: 960 wide, 30fps, CRF 30, no
 * audio, faststart — the build's one encode for a clip on the page. Sources
 * run 4.8-6.6MB and come out 0.12-0.85MB. It needs `ffmpeg` on PATH.
 *
 * IT NEEDS `gh` AUTHENTICATED: tcg-framer is PRIVATE. The films are not in
 * that repo — they are on framerusercontent.com, and the manifest is where
 * their URLs come from.
 *
 * DRAFTS ARE SKIPPED. `kidicare` and `crystal-ball` are Work items whose every
 * field is a placeholder; there is nothing on either page to take.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, rmSync,
         existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPO = "talkerstein-consulting/tcg-framer";

/** The .com's slug → this build's client id. */
const SLUG2ID = {
  "amritsari-chatore": "amritsari",
  "nova-risk-insurance": "novarrisk",
  "house-of-hair-extensionz": "hoh",
  "fringe-boutique": "fringe",
  "paula-s-wig-boutique": "paulas",
  spectank: "spectank",
  "enzo-pizza": "enzos",
  "esther-saadia": "esthersaadia",
  storemiami: "storemiami",
};

const sh = (cmd, args, opts = {}) =>
  execFileSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 28, ...opts });

/* ---------------------------------------------------------- the clone --- */
/* A shallow clone, not 89 API calls: the pictures are in the repo and this is
   one request instead of one per file. */
const work = join(tmpdir(), "tcg-framer-sync");
rmSync(work, { recursive: true, force: true });
console.log("cloning", REPO, "…");
sh("git", ["clone", "--depth", "1", "-q", `https://github.com/${REPO}.git`, work]);

const read = (f) => JSON.parse(readFileSync(join(work, f), "utf8"));
const content = read("framer-content.json");
const media = read("work-media.json");

/* ------------------------------------------------------- the manifest --- */
const pix = {};
const films = {};

for (const item of content.Work) {
  const id = SLUG2ID[item.slug];
  if (!id || item.draft) continue;

  const f = item.fields ?? {};
  const blob = JSON.stringify(f);
  const cover = f.Cover?.url ?? "";

  /* The page's own pictures first, in page order, then any CMS field that is
     not the Cover. A picture may appear in both lists — `seen` keeps it
     once. */
  const seen = new Set();
  const wanted = [];
  for (const key of Object.keys(media[item.slug] ?? {}).sort())
    for (const im of media[item.slug][key].images ?? []) {
      const p = im.src.replace(/^\//, "");
      if (!seen.has(p)) { seen.add(p); wanted.push(p); }
    }
  for (const u of [...new Set(blob.match(/\/assets\/cms\/[\w.-]+\.(?:webp|jpg|png)/g) ?? [])].sort()) {
    if (u === cover) continue;
    const p = u.replace(/^\//, "");
    if (!seen.has(p)) { seen.add(p); wanted.push(p); }
  }

  const dir = join(ROOT, "public", "clients", id);
  mkdirSync(dir, { recursive: true });
  /* Clear the old set first, so a picture withdrawn on the .com cannot linger
     here as a stale work-N. */
  for (const old of readdirSync(dir).filter((n) => /^work-\d+\.webp$/.test(n)))
    rmSync(join(dir, old));

  pix[id] = [];
  wanted.forEach((p, i) => {
    const src = join(work, p);
    if (!existsSync(src)) { console.log("  MISSING", p); return; }
    const name = `work-${i + 1}.webp`;
    copyFileSync(src, join(dir, name));
    /* The file's OWN dimensions, read from the file and never taken from the
       manifest: the sheet gives every picture its own plate, because this set
       runs from 16:9 to 191x1600 and no single ratio fits all of it. */
    const [w, h] = sh("ffprobe", ["-v", "error", "-select_streams", "v:0",
      "-show_entries", "stream=width,height", "-of", "csv=p=0:s=x",
      join(dir, name)]).trim().split("x").map(Number);
    pix[id].push({ src: `/clients/${id}/${name}`, w, h });
  });
  console.log(`${id.padEnd(14)} ${String(pix[id].length).padStart(3)} pictures`);

  /* Every film on the page except the one the card already plays. */
  const urls = [...new Set(blob.match(/https?:\/\/[\w./-]+\.mp4/g) ?? [])]
    .filter((u) => u !== (f["Cover Video"]?.url ?? ""))
    .sort();
  if (!urls.length) continue;

  films[id] = [];
  const vdir = join(ROOT, "public", "video", "projects");
  mkdirSync(vdir, { recursive: true });
  for (const [i, url] of urls.entries()) {
    const n = i + 2;                       // 1 is the cover film
    const raw = join(work, `${id}-${n}-raw.mp4`);
    /* curl, not fetch: the CDN resets a connection now and then and --retry
       handles it, where a half-written file would reach ffmpeg as a truncated
       one ("moov atom not found"). */
    sh("curl", ["-sSL", "--retry", "5", "--retry-all-errors",
                "--retry-delay", "3", "-o", raw, url]);
    const out = join(vdir, `${id}-${n}.mp4`);
    sh("ffmpeg", ["-y", "-loglevel", "error", "-i", raw,
                  "-vf", "scale=960:-2:flags=lanczos", "-r", "30",
                  "-c:v", "libx264", "-crf", "30", "-preset", "slow",
                  "-pix_fmt", "yuv420p", "-an", "-movflags", "+faststart", out]);

    /* A POSTER, AND IT IS A FRAME OF THE FILM. Reduced motion gets a still
       and no source at all (the bargain every clip here makes), so a film
       with no poster would be an empty box for that reader. It is taken a
       FIFTH of the way in, not at 0:00: several of these open on a solid
       colour, and frame 1 came out a 482-byte flat tile. */
    const dur = Number(sh("ffprobe", ["-v", "error", "-show_entries",
      "format=duration", "-of", "csv=p=0", out]).trim());
    sh("ffmpeg", ["-y", "-loglevel", "error", "-ss", String((dur * 0.2).toFixed(2)),
                  "-i", out, "-frames:v", "1", "-vf", "scale=640:-2",
                  "-q:v", "70", out.replace(/\.mp4$/, "-poster.webp")]);

    films[id].push(`/video/projects/${id}-${n}.mp4`);
    console.log(`${id.padEnd(14)} film ${n}`);
  }
}

/* ------------------------------------------------------- the TS module --- */
const list = (rec, fmt) =>
  Object.entries(rec)
    .map(([id, arr]) => `  ${id}: [\n${arr.map(fmt).join("\n")}\n  ],`)
    .join("\n");
const asPic = (p) => `    { src: "${p.src}", w: ${p.w}, h: ${p.h} },`;
const asStr = (v) => `    "${v}",`;

const out = `${readFileSync(join(ROOT, "scripts", "case-media.head.txt"), "utf8")}
/** A picture with its OWN dimensions, read off the file. The set runs from
 *  16:9 to 191x1600 — a phone screen shown whole beside a landscape photograph
 *  — so there is no one plate ratio that does not destroy half of them, and
 *  every tile takes its own instead. */
export type Pic = { src: string; w: number; h: number };

export const STUDY_PIX: Record<string, Pic[]> = {
${list(pix, asPic)}
};

/**
 * THE PAGE'S OWN FILMS — never the Cover Video, which is already the card's
 * hover film at \`/video/projects/<id>.mp4\`. These are the second and third
 * \`<video>\` on a case study, numbered from 2 for that reason.
 */
export const STUDY_FILMS: Record<string, string[]> = {
${list(films, asStr)}
};
`;
writeFileSync(join(ROOT, "lib", "bathurst", "case-media.ts"), out);

rmSync(work, { recursive: true, force: true });
console.log(
  `\nwrote lib/bathurst/case-media.ts — ` +
  `${Object.values(pix).flat().length} pictures, ` +
  `${Object.values(films).flat().length} films`);
