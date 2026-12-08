/**
 * TCG DESIGN SYSTEM -> Markdown.
 *
 *   node scripts/export-system.mjs
 *
 * Reads lib/design/system.ts — the real file the site is built from, imported
 * directly (Node 22+ strips the types) — and writes TCG-DESIGN-SYSTEM.md at
 * the repo root.
 *
 * NOTHING IS TRANSCRIBED. Every number, rule and law in the markdown is the
 * live export, and the prose above each section is the block comment that
 * already sits above that export in the source. A hand-written copy of a
 * design system is a copy that goes stale the first time someone changes a
 * token and forgets the document; this one cannot, because there is only one
 * file and this reads it.
 *
 * Re-run it after any edit to system.ts. It prints what it wrote.
 */

import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const SRC = resolve(here, "../lib/design/system.ts");
const OUT = resolve(here, "../../TCG-DESIGN-SYSTEM.md");

const S = await import("../lib/design/system.ts");
const source = await readFile(SRC, "utf8");

/* ---------------------------------------------------------------- order --
   The sections, in the order the design is DECIDED in, which is the order
   /style presents them and the order section 00 tells you to work in. An
   export not listed here is not in the document — add it deliberately. */
const SECTIONS = [
  ["00 · Process", ["PROCESS", "NON_NEGOTIABLE"]],
  ["01 · Grid and columnation", ["BANDS", "GRID", "SPANS"]],
  ["02 · Space", ["SPACE", "SPACE_SET", "SPACE_REJECTED"]],
  ["03 · Type", ["FACES", "TYPE", "LEADING", "MEASURE"]],
  ["04 · Colour", ["PALETTE", "TINTS", "CONTRAST"]],
  ["05 · Line and separator", ["STROKES", "LINE_LAWS", "SEPARATORS", "SEPARATOR_LAWS"]],
  ["06 · Radius", ["RADII", "RADIUS_SET"]],
  ["07 · Surface", ["SURFACES", "SURFACE_LAWS", "FLAT_EXCEPTIONS", "SHADOWS"]],
  ["08 · Ground", ["DITHER", "DITHER_LAWS"]],
  ["09 · Motion", ["MOTION", "MOTION_LAWS"]],
  ["10 · Card", ["CARD_ANATOMY", "CARD_VARIANTS", "CARD_RATIOS", "CARD_WIDTHS", "CARD_LAWS"]],
  ["11 · Editorial modules", ["ED_PARTS", "ED_MODULES", "ED_LAWS", "SCRIBBLE", "SCRIBBLE_LAWS"]],
  ["12 · Row", ["ROW_LAWS"]],
  ["13 · Band", ["BAND_LAWS"]],
  ["14 · Control", ["CONTROL_SPEC", "CONTROL_STATES", "CONTROL_LAWS", "ICON_LAWS"]],
  ["15 · Logo", ["LOGOS", "LOGO_LAWS"]],
  ["16 · The token manifest", ["MANIFEST"]],
];

/** What each export is called when it is read rather than imported. */
const TITLES = {
  PROCESS: "The order of work",
  NON_NEGOTIABLE: "Non-negotiable",
  BANDS: "The four bands",
  GRID: "The grid",
  SPANS: "Legal spans",
  SPACE: "The scale",
  SPACE_SET: "The only legal values, in px",
  SPACE_REJECTED: "Rejected, and not to be reintroduced",
  FACES: "The faces",
  TYPE: "The scale",
  LEADING: "Line height is a function of size",
  MEASURE: "Measure",
  PALETTE: "The palette",
  TINTS: "Tints of the ink",
  CONTRAST: "The contrast table",
  STROKES: "Stroke weights",
  LINE_LAWS: "Rules",
  SEPARATORS: "Separators",
  SEPARATOR_LAWS: "Rules",
  RADII: "The radii",
  RADIUS_SET: "The only legal values, in px",
  SURFACES: "The surfaces",
  SURFACE_LAWS: "Rules",
  FLAT_EXCEPTIONS: "Shipped fills still to move to paper",
  SHADOWS: "Shadows",
  DITHER: "The dither",
  DITHER_LAWS: "Rules",
  MOTION: "Durations and curves",
  MOTION_LAWS: "Rules",
  CARD_ANATOMY: "Anatomy",
  CARD_VARIANTS: "Variants",
  CARD_RATIOS: "Plate ratios — these and no others",
  CARD_WIDTHS: "Widths",
  CARD_LAWS: "Rules",
  ED_PARTS: "The parts every module is made of",
  ED_MODULES: "The modules",
  ED_LAWS: "Rules",
  SCRIBBLE: "The scribble",
  SCRIBBLE_LAWS: "Rules",
  ROW_LAWS: "Rules",
  BAND_LAWS: "Rules",
  CONTROL_SPEC: "Spec",
  CONTROL_STATES: "States — all of them are required",
  CONTROL_LAWS: "Rules",
  ICON_LAWS: "Icons",
  LOGOS: "Every form of the mark",
  LOGO_LAWS: "Rules",
  MANIFEST: "Every token the checker resolves",
};

/** Column headers, where the key is terse because code reads it. */
const HEADS = {
  tok: "Token", px: "px", ny: "Reference", use: "Use", what: "What", where: "Where",
  r: "Ratio", w: "Width", when: "When", cls: "Class", n: "#", lh: "Leading",
  v: "Value", k: "", s: "State", fg: "Ink", bg: "Ground", need: "Needs",
  do: "What it means", part: "Part", rule: "Rule", step: "Step", job: "Job",
  name: "Name", hex: "Hex", role: "Role", a: "Alpha", from: "From", to: "To",
  why: "Why", note: "Note", face: "Face", desk: "Desktop", phone: "Phone",
  comp: "Component", built: "Built", span: "Span", weights: "Weights",
  value: "Value", css: "CSS", kind: "Kind", group: "Group", state: "State",
  prop: "Property", fill: "Fill", form: "Form", file: "File", source: "Official source",
  min: "Minimum", id: "id", h: "h",
};

const esc = (v) =>
  String(v).replace(/\|/g, "\\|").replace(/\n+/g, " ").trim();

const head = (k) => (HEADS[k] === undefined ? k : HEADS[k] || "Key");

/** The block comment sitting immediately above `export const NAME`. */
function prose(name) {
  const at = source.indexOf(`export const ${name}`);
  if (at < 0) return "";
  const before = source.slice(0, at);
  const close = before.lastIndexOf("*/");
  if (close < 0) return "";
  /* Only if the comment really is adjacent — one newline, nothing between. */
  if (before.slice(close + 2).replace(/\s/g, "") !== "") return "";
  const open = before.lastIndexOf("/*", close);
  if (open < 0) return "";
  return before
    .slice(open + 2, close)
    .split("\n")
    .map((l) => l.replace(/^\s*\*?\s?/, "").replace(/-{3,}\s*$/, "").trimEnd())
    /* The banner line of a block comment is decoration, not a sentence. */
    .filter((l, i) => !(i === 0 && /^[-=\s]*$/.test(l)))
    .join("\n")
    .replace(/^[\s\S]{0,3}?(?=\S)/, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/* -------------------------------------------------------------- render -- */
function table(rows) {
  const keys = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  const out = [
    `| ${keys.map(head).join(" | ")} |`,
    `|${keys.map(() => "---").join("|")}|`,
  ];
  for (const r of rows) {
    out.push(
      `| ${keys
        .map((k) => {
          const v = r[k];
          if (v === undefined || v === null) return "";
          if (k === "tok" || k === "cls" || k === "comp" || k === "fg" || k === "bg")
            return `\`${esc(v)}\``;
          if (typeof v === "boolean") return v ? "yes" : "no";
          return esc(v);
        })
        .join(" | ")} |`,
    );
  }
  return out.join("\n");
}

function render(name, value) {
  const lines = [];
  const title = TITLES[name] ?? name;
  lines.push(`### ${title}`);
  lines.push("");
  const p = prose(name);
  if (p) {
    lines.push(p);
    lines.push("");
  }

  if (Array.isArray(value)) {
    if (value.length === 0) lines.push("_Empty._");
    else if (typeof value[0] === "object" && value[0] !== null)
      lines.push(table(value));
    else if (typeof value[0] === "string")
      lines.push(value.map((v, i) => `${i + 1}. ${v}`).join("\n"));
    else lines.push(value.map((v) => `\`${v}\``).join(" · "));
  } else if (typeof value === "object" && value !== null) {
    /* An object of mixed members: render each by its own type, which is what
       GRID and DITHER need. */
    for (const [k, v] of Object.entries(value)) {
      lines.push(`**${head(k) === "Key" ? k : head(k)}**`, "");
      if (Array.isArray(v) && typeof v[0] === "object") lines.push(table(v));
      else if (Array.isArray(v)) lines.push(v.map((x) => `\`${x}\``).join(" · "));
      else if (typeof v === "object" && v !== null)
        lines.push(
          Object.entries(v)
            .map(([kk, vv]) => `${kk} \`${vv}\``)
            .join(" · "),
        );
      else lines.push(`\`${v}\``);
      lines.push("");
    }
  }
  lines.push("");
  return lines.join("\n");
}

/* ---------------------------------------------------------------- write -- */
const today = new Date().toISOString().slice(0, 10);
const used = new Set();
const body = SECTIONS.map(([title, names]) => {
  const anchor = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const parts = [`## ${title}`, ""];
  for (const n of names) {
    if (!(n in S)) {
      console.warn(`  ! ${n} is listed but not exported — skipped`);
      continue;
    }
    used.add(n);
    parts.push(render(n, S[n]));
  }
  return { title, anchor, text: parts.join("\n") };
});

const missing = Object.keys(S).filter(
  (k) => !used.has(k) && typeof S[k] !== "function" && !/^[a-z]/.test(k),
);

const md = `# The TCG design system

**Generated from \`site/lib/design/system.ts\` on ${today}. Do not edit this file by hand** —
re-run \`node scripts/export-system.mjs\` instead. Every number and rule below is
the live export the site is actually built from, so this document cannot drift
from the build.

The grid, spacing scale, type scale and card ratios are the New Yorker's, read
off its served page and mapped onto TCG's own tokens. Everything else — ink,
face, line, radius, surface, motion — is TCG.

**See it:** \`/style\` renders all of this beside the real components and checks
it against the running stylesheet. \`/style/front\` is a whole front page built
from nothing but the modules in section 11.

---

## Contents

${body.map((b) => `- [${b.title}](#${b.anchor})`).join("\n")}

---

${body.map((b) => b.text).join("\n---\n\n")}
---

## Nothing in this document is advice

If a value is not here, it does not exist. A page that needs a new spacing,
size, colour, radius or duration is a page that is wrong — fix the page, or
change this system deliberately and re-run the generator.

${missing.length ? `\n_Exported but not in this document: ${missing.map((m) => `\`${m}\``).join(", ")}._\n` : ""}`;

await writeFile(OUT, md, "utf8");
console.log(`wrote ${OUT}`);
console.log(`  ${body.length} sections · ${used.size} exports · ${md.length} bytes`);
if (missing.length) console.log(`  not included: ${missing.join(", ")}`);
