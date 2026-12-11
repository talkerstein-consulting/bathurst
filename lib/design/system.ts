/* ============================================================================
   THE SYSTEM, AS RULES.

   One file. Every number the design is allowed to use, and every rule that
   governs how it is used, written as DATA so a page can check the build
   against it instead of a person reading a PDF and hoping.

   REUSE: copy this file and app/style/* into the next project, change the
   values in PALETTE / TYPE / SPACE, and leave RULES and CHECKS alone. The
   rules are the process; the tokens are the brand.

   PROVENANCE
     · Grid, spacing, type scale, card ratios: newyorker.com, read off the
       served page on 2026-12-07 (its --grid-gap / --grid-margin / --spacing-*
       / --size-* custom properties). Numbers marked `ny` are theirs.
     · Every colour, face, stroke, radius and motion value: TCG, as already
       built in app/globals.css. Nothing here is invented.
   ========================================================================== */

/* ---------------------------------------------------------------- bands --- */
/* ONE breakpoint set, min-width, taken from the reference. Three numbers and
   no others; a fourth breakpoint is a new design, not a tweak. */
export const BANDS = [
  { name: "phone", from: 0, to: 767, note: "4 columns. One thing per row. The ask is pinned to the foot." },
  { name: "tablet", from: 768, to: 1023, note: "12 columns. Rows become sideways rails." },
  { name: "desktop", from: 1024, to: 1279, note: "12 columns. Split bands are allowed." },
  { name: "wide", from: 1280, to: null, note: "12 columns, the margin opens. The rail caps and centres." },
] as const;

export type BandName = (typeof BANDS)[number]["name"];

/* ------------------------------------------------------------ the grid --- */
/* The New Yorker's columnation, expressed in TCG's own spacing tokens. The
   mapping is EXACT — their 16/24/32 gap is --s2/--s3/--s4, and their 24/48/64
   margin is --s3/--s5/--s6 — which is the whole reason this grid can be
   adopted without inventing a value. */
export const GRID = {
  max: 1460, // TCG's rail (--shell-max). The reference runs 1600.
  cols: { phone: 4, tablet: 12, desktop: 12, wide: 12 },
  gapPx: { phone: 16, tablet: 24, desktop: 32, wide: 32 },
  gapTok: { phone: "--s2", tablet: "--s3", desktop: "--s4", wide: "--s4" },
  marginPx: { phone: 24, tablet: 48, desktop: 48, wide: 64 },
  marginTok: { phone: "--s3", tablet: "--s5", desktop: "--s5", wide: "--s6" },
  ny: {
    max: 1600,
    cols: "4, then 12 at 768",
    gap: "16, then 24 at 768, then 32 at 1024",
    margin: "24, then 48 at 768, then 64 at 1280",
  },
} as const;

/* How many of the twelve a thing may take. Any other span is off-system. */
export const SPANS = [
  { span: 12, use: "Full measure. Rails, maps, full-bleed art, a band's own heading." },
  { span: 8, use: "The reading column beside a 4-wide aside." },
  { span: 6, use: "A half. The split band — picture one side, copy the other." },
  { span: 4, use: "A third. The card grid's card; the aside." },
  { span: 3, use: "A quarter. Footer columns, stat tiles." },
];

/* ------------------------------------------------------------- spacing --- */
/* THE ONLY LEGAL SPACES. A value not on this list is a bug, not a decision. */
export const SPACE = [
  { tok: "--gap", px: 4, ny: 4, use: "Between the two strokes of a frame. Nothing else." },
  { tok: "--s1", px: 8, ny: 8, use: "Inside a control: icon to label. Title to dek." },
  { tok: "--s2", px: 16, ny: 16, use: "Phone grid gap. Inside small chrome." },
  { tok: "--s3", px: 24, ny: 24, use: "Tablet grid gap. Card padding. The default step." },
  { tok: "--s4", px: 32, ny: 32, use: "Desktop grid gap. Between a heading and its row." },
  { tok: "--s5", px: 48, ny: 48, use: "Tablet and desktop page margin. A band's top and foot step." },
  { tok: "--s6", px: 64, ny: 64, use: "Wide page margin. Between the columns of a split band." },
  {
    tok: "--s7",
    px: 104,
    ny: 96,
    use: "Between one band and the next.",
    flag: "104 is not on the reference scale (96 or 128 is). The one off-step in the build.",
  },
];
export const SPACE_SET = [4, 8, 16, 24, 32, 48, 64, 104];
/* The reference carries half-steps this build does not. Do not add one to
   solve a single layout; solve the layout. */
export const SPACE_REJECTED = [12, 20, 28, 40, 56, 128];

/* ---------------------------------------------------------------- type --- */
/* Two faces and one script. The heading face is the paper's voice; the body
   face is everything that is read rather than seen. */
export const FACES = [
  {
    tok: "--head",
    name: "Cheltenham Cond",
    weights: "300 / 400 / 700, roman and italic",
    use: "Every h1–h5, card titles, figures, the reel's captions.",
  },
  {
    tok: "--body",
    name: "Jost",
    weights: "300 / 400 / 500 / 600",
    use: "Every sentence, label, control and caption.",
  },
  {
    tok: "--script",
    name: "Slowly Signature",
    weights: "400",
    use: "The signature, and the SCRIBBLE written on a card (module 15). Never a heading, never a label, never anything a reader has to read.",
  },
];

/* THE SCALE. `desk` is what the token resolves to at 1280 and `phone` at 375;
   `lh` is the line height it must be set at; `role` is the reference's own
   name for the job, so a new page can be typeset by naming jobs, not sizes. */
export const TYPE = [
  { tok: "--t-h1", face: "head", desk: 82, phone: 30, lh: 1.04, role: "discovery / hed-break-out", use: "One per page. The hero only." },
  { tok: "--t-h2", face: "head", desk: 44, phone: 30, lh: 1.06, role: "discovery / page-hed-section", use: "Every band's title. ONE size for all of them." },
  { tok: "--t-h3", face: "head", desk: 38, phone: 20, lh: 1.1, role: "consumption / subhed-break-primary", use: "A title inside a band. The ask's heading." },
  { tok: "--t-h4", face: "head", desk: 27, phone: 18, lh: 1.14, role: "discovery / hed-feature", use: "Reel captions. Numbered figures." },
  { tok: "--t-h5", face: "head", desk: 20, phone: 16, lh: 1.2, role: "discovery / hed-core-primary", use: "Card titles." },
  { tok: "--t-lede", face: "body", desk: 19, phone: 17, lh: 1.55, role: "discovery / description-feature", use: "The sentence under a band title. One per band." },
  { tok: "--t-body", face: "body", desk: 17, phone: 16, lh: 1.6, role: "discovery / description-core", use: "Running text." },
  { tok: "--t-small", face: "body", desk: 15, phone: 15, lh: 1.55, role: "foundation / title-primary", use: "Card deks. Secondary lines." },
  { tok: "--t-caption", face: "body", desk: 13, phone: 13, lh: 1.4, role: "global-editorial / context-secondary", use: "Sources, kickers, the reason under a disabled control." },
  { tok: "--t-pre", face: "body", desk: 13, phone: 13, lh: 1.4, role: "global-editorial / tags", use: "A card's foot line. NOT a preheader — this build has none." },
  { tok: "--t-micro", face: "body", desk: 11, phone: 11, lh: 1.27, role: "foundation / meta-secondary", use: "The smallest legal type. Overlay chrome only." },
];

/* LINE HEIGHT IS A FUNCTION OF SIZE, not a per-element choice. Banded off the
   reference's whole scale (63px at 1.0 … 10px at 1.2). */
export const LEADING = [
  { from: 42, to: 999, lh: "1.00 – 1.06", why: "Display. The line gap is the picture's gap." },
  { from: 28, to: 41, lh: "1.06 – 1.14", why: "Headings." },
  { from: 18, to: 27, lh: "1.14 – 1.27", why: "Sub-headings and card titles." },
  { from: 16, to: 21, lh: "1.40 – 1.60", why: "Anything read as prose." },
  { from: 0, to: 15, lh: "1.23 – 1.40", why: "Meta, labels, captions." },
];

/* MEASURE. A column of prose has a width in characters, not in pixels. */
export const MEASURE = [
  {
    tok: "--measure-head",
    value: "min(38rem, 100%)",
    use: "Every heading. In px, never in ch: ch is read in the element's OWN font, so 36ch set on a block means 36 characters of its body text, and the heading inside it breaks over four lines.",
  },
  { tok: "(lede)", value: "54ch", use: "The sentence under a band title." },
  { tok: "(hero lede)", value: "42ch", use: "The hero's sentence. Narrower, because it is centred." },
  { tok: "(hero h1)", value: "15ch", use: "The hero's headline — under half its column, per the reference." },
  { tok: "(centred band)", value: "20ch head, 46ch lede", use: "Centred type needs a shorter measure than ranged type." },
];

/* -------------------------------------------------------------- colour --- */
export const PALETTE = [
  { tok: "--sea", hex: "#F3F7F3", name: "Sea Breeze", role: "ground", use: "The paper. Every band, every card, every field." },
  { tok: "--steel", hex: "#19254A", name: "Steel Blue", role: "ink", use: "All type, all rules, all strokes. The only ink." },
  { tok: "--orange", hex: "#B3530E", name: "Burnt", role: "state", use: "OPERABLE ONLY. A control at rest, hover, focus, press. Never decoration." },
  { tok: "--green", hex: "#1E7A4C", name: "Field", role: "state", use: "Success, and only success." },
  { tok: "--maple", hex: "#C8102E", name: "Flag red", role: "mark", use: "The maple leaf. Never type, never a rule, never a state." },
  { tok: "--plate", hex: "#E7EAEE", name: "Plate", role: "retiring", use: "NOT A BACKGROUND (client, 2026-12-07: one background, paper). Still on the shipped fills listed in FLAT_EXCEPTIONS until they move to paper; nothing new takes it." },
];
export const TINTS = [
  { tok: "--steel-70", a: 0.7, use: "Prose that is not the heading. Ledes, deks." },
  { tok: "--steel-55", a: 0.55, use: "Meta: sources, captions, a card's small line." },
  { tok: "--steel-35", a: 0.35, use: "A disabled control. A dashed placeholder box." },
  { tok: "--steel-20", a: 0.2, use: "A hairline between two things." },
  { tok: "--steel-12", a: 0.12, use: "A track, a chip's edge." },
  { tok: "--steel-06", a: 0.06, use: "The faintest fill. A tile." },
];
/* The pairings the build actually ships, and what each must clear. */
export const CONTRAST: { fg: string; bg: string; need: number; what: string; note?: string; advisory?: boolean }[] = [
  { fg: "--steel", bg: "--sea", need: 4.5, what: "Body type on paper" },
  { fg: "--steel-70", bg: "--sea", need: 4.5, what: "Lede and dek on paper" },
  { fg: "--steel-55", bg: "--sea", need: 4.5, what: "Meta on paper", note: "Caption size. If this fails, meta goes up to --steel-70." },
  { fg: "--orange", bg: "--sea", need: 4.5, what: "A control's LABEL on paper" },
  { fg: "--orange", bg: "--sea", need: 3.0, what: "A control's BOUNDARY on paper (outline, focus ring)" },
  { fg: "--green", bg: "--sea", need: 4.5, what: "Success" },
  { fg: "--steel", bg: "--plate", need: 4.5, what: "Type in a field, on the plate" },
  { fg: "--steel-35", bg: "--sea", need: 3.0, advisory: true, what: "A disabled control", note: "WCAG exempts a disabled control, so a miss here is a FLAG, not a failure. The reason line under the press is what carries the meaning." },
  { fg: "--sea", bg: "--steel", need: 4.5, what: "Type on steel (the ask's panel, a stat tile)" },
  { fg: "--orange", bg: "--steel", need: 3.0, advisory: true, what: "A control's boundary ON STEEL", note: "Known and routed around: this is exactly why the ask's panel keeps its fields on paper, and why the one control that IS on the steel takes the orange walked up in value. Never put a bare orange boundary on steel." },
  { fg: "--maple", bg: "--sea", need: 3.0, what: "The leaf (a mark; carries no type)" },
];

/* --------------------------------------------------------------- lines --- */
export const STROKES = [
  { tok: "--outer-stroke", px: 1.5, use: "A frame's outer line. A control's outline." },
  { tok: "--inner-stroke", px: 0.5, use: "A frame's inner line, --gap inside the outer." },
  { tok: "--hairline", px: 1, use: "A divider. The rule between two stacked items." },
  { tok: "--rule-mod", px: 2, use: "Over a module: the credentials block, a stat card." },
  { tok: "--rule-sec", px: 3, use: "Over a section. The heaviest line in the build." },
];
export const LINE_LAWS = [
  "A line is DRAWN, not bordered. Every rule and stroke is an SVG painted through url(#grunge) so it prints like ink. A CSS border cannot be filtered and reads as a different material.",
  "The double stroke IS the card: an outer line, a 4px gap, an inner hairline. Two lines with paper between them.",
  "A dashed box is a PLACEHOLDER, never a card. Nobody should have to ask which of the two they are looking at.",
  "A frame's strokes sit outside the padding box, so a frame holding a picture must never set overflow: hidden — it would clip the outer line.",
];

/* -------------------------------------------------------------- radius --- */
/* Nothing in this system has a square corner. */
export const RADII = [
  { tok: "--r-frame", px: 18, use: "A card, a framed map, the ask's panel." },
  { tok: "--r-card", px: 16, use: "A plate inside a card. A placeholder box." },
  { tok: "--r-btn", px: 10, use: "Every control." },
  { tok: "--r-art", px: 10, use: "A picture inside a card." },
  { tok: "--r-inner", px: 6, use: "Chrome inside an overlay: a tile, a swatch." },
  { tok: "--r-pill", px: 99, use: "A chip, a dot, a track." },
];
export const RADIUS_SET = [6, 10, 16, 18, 99];

/* ------------------------------------------------------------- surface --- */
export const SURFACES: { name: string; bg: string; fg: string; use: string; state: string; note?: string }[] = [
  {
    name: "Paper",
    bg: "--sea",
    fg: "--steel",
    use: "The ONE background. Every band, card, panel, field, sheet and tile sits on it and IS it: nothing in the system has a fill of its own.",
    state: "built",
  },
];
/* NOT CONSENTED (client, 2026-12-07): "I did not consent these — I just want
   same bg." The plate and steel surfaces are gone from the system. These are
   the shipped fills that still differ from the paper; each is OPEN until it
   is moved onto the paper and drawn with a line instead, and nothing new may
   join them. An earlier version of this file called them "client-approved":
   that was wrong, and it is not repeated. */
export const FLAT_EXCEPTIONS = [
  { what: "A field at rest", where: ".float-field input", fill: "--plate" },
  { what: "The postcard's inner sheet", where: ".postcard-sheet", fill: "--plate" },
  { what: "Chrome inside a drawn illustration", where: ".iu-* overlay windows", fill: "--plate" },
  { what: "The ask's panel", where: ".book-layer", fill: "--steel" },
  { what: "A stat figure's tile", where: ".stat-fig", fill: "the dither's dark steps" },
];
export const SURFACE_LAWS = [
  "ONE BACKGROUND: PAPER (client, 2026-12-07). No band, card, panel, field, sheet or tile has a fill of its own. There is no plate surface and no steel inversion.",
  "What tells one thing from the next is a LINE and the space around it. One device per boundary, never both.",
  "An object that floats OVER the page — a panel, a sheet — is still paper. It is told from the page under it by its line and, because it floats, a shadow.",
  "A surface that sits ON the page carries a line. Only a surface that floats OVER it carries a shadow.",
  "No shadow on a card, a band, a field or a chip. Ever.",
  "The dither is NOT a background: it is a picture, and it keeps its three allowed places. Type is never set on it in a tile of its own colour.",
  "The paper has one texture, applied once over the whole document, never animated and never per-component.",
];
export const SHADOWS = [
  {
    name: "Lift",
    css: "0 6px 18px -8px rgb(25 37 74 / .35), 0 1px 3px rgb(25 37 74 / .12)",
    use: "A control fixed over the page (the pinned ask). The only shadow allowed on a control.",
  },
  {
    name: "Float",
    css: "0 1px 2px rgb(25 37 74 / .10), 0 10px 24px -8px rgb(25 37 74 / .35)",
    use: "A drawn window floating over an illustration. Chrome only, never a real surface.",
  },
];

/* -------------------------------------------------------------- motion --- */
export const MOTION = [
  { tok: "--cta-draw", v: "450ms", use: "A control's outline sprouting closed." },
  { tok: "--tumble", v: "380ms", use: "A label tumbling to its twin. The bar sliding away." },
  { tok: "--ease", v: "cubic-bezier(.65, 0, .35, 1)", use: "In and out. Anything that moves and settles." },
  { tok: "--ease-out", v: "cubic-bezier(.22, 1, .36, 1)", use: "Arriving only. Something entering the screen." },
];
export const MOTION_LAWS = [
  "ONE motion style per build. If one thing slides, everything slides. This build slides and tumbles; it does not fade things in.",
  "Scroll-driven motion runs on a CSS scroll timeline off ONE registered custom property — never a scroll listener that writes styles every frame.",
  "Never two clocks on one thing. A looping clip beside a scrubbed element drifts, because the reader works one of them and not the other.",
  "prefers-reduced-motion gets the SETTLED state — the finished layout, the poster frame — not a faster animation.",
];

/* --------------------------------------------------------------- cards --- */
export const CARD_ANATOMY = [
  { part: "Frame", rule: "The double stroke. radius --r-frame (18), padding --s3 (24)." },
  { part: "Plate", rule: "The picture. radius --r-art (10). A fixed HEIGHT (--card-art-h, 190) when the row mixes widths; a RATIO when the row is one width throughout." },
  { part: "Body", rule: "Its own grid, gap --s1, so the dek sits a fixed step under the title whatever the title runs to." },
  { part: "Title", rule: "--t-h5, heading face, 700, line-height 1.2, letter-spacing 0, text-wrap: balance." },
  { part: "Dek", face: "--head 300 (Light Cond), --t-body / 1.41, --steel-70", note: "The serif, LIGHT: the Book cut read as bold beside a Bold Condensed hed (client, 2026-12-07). The display header's italic dek is Light italic." },
];
export const CARD_RATIOS = [
  { r: "1 / 1", use: "A feature card's plate, where the row is one width throughout." },
  { r: "4 / 3", use: "A placeholder box; a client shot." },
  { r: "3 / 4", use: "Upright: the phone reel's card. The reference's own card ratio." },
  { r: "16 / 9", use: "The desktop reel's card; any video." },
];
export const CARD_WIDTHS = [
  { w: "320px", when: "Desktop. Every row." },
  { w: "78vw", when: "Phone. The next card peeks in — that peek IS the affordance." },
  { w: "88vw", when: "Phone, feature row. More card, peek still clear of the gutter." },
];
/* TWO CARDS, and the only difference is whether a box is drawn round them.
   Same grid, same body, same plate, same type, so a row can hold either
   without anything else being touched. */
export const CARD_VARIANTS = [
  {
    cls: "card",
    name: "Framed",
    rule: "The build's double stroke: outer line, 4px gap, inner hairline. radius --r-frame, padding --s3.",
    when: "A card that stands on its own, in a grid of unlike things, over a picture, or anywhere the page has no rule to divide it from its neighbour.",
  },
  {
    cls: "card card--bare",
    name: "Unboxed",
    rule: "NO frame and no padding. A --rule-mod rule over the top, then the plate, the kicker, the hed and the dek. That rule and the gutter are the whole separation.",
    when: "A run of like things read one after another, which is the reference's own front page. This is the default for a row or a grid of the same kind of item.",
  },
];
export const CARD_LAWS = [
  "ONE card. A variant changes its width, its plate ratio and its title size — never its frame, its radius or its padding.",
  "A card has no hover lift and no shadow. It is printed, not stacked.",
  "A card's plate never clips the frame: overflow stays visible.",
];

/* --------------------------------------------------------- the ground ---- */
/* THE DITHER IS THE SYSTEM'S ONE PATTERNED SURFACE, and it is fixed. Six blue
   steps, light to dark, the last of them the ink itself, so the pattern is
   made of the brand and never of a second hue.

   ONE SOURCE: components/tcg/dither-palette.ts. The wave behind the phone, the
   stat tiles and every card ground read that array. --wave-paper and
   --wave-ink in app/globals.css mirror its lightest and middle steps for the
   loading state, which cannot read a TS file. Retune the two together. */
export const DITHER = {
  palette: ["#C7D4E2", "#9DB2C9", "#7190B0", "#4C6C94", "#2F4A72", "#19254A"],
  source: "components/tcg/dither-palette.ts",
  mirror: ["--wave-paper", "--wave-ink"],
  settings: [
    { k: "mode", v: "bayer", why: "An ordered matrix. Error diffusion gives a different texture on every resize." },
    { k: "pixelSize", v: "1", why: "One device pixel per cell. The grain is the palette's, not a block size." },
    { k: "colorNum", v: "5", why: "Five quantisation levels across the six steps." },
    { k: "waveFrequency", v: "0.7", why: "309's value, to the number. The field reads as cloth, not as a ripple." },
    { k: "waveAmplitude", v: "0.6", why: "As above." },
    { k: "contrast / brightness", v: "1 / 0", why: "Flat. The palette already carries the range." },
  ],
  uses: [
    { where: "A card's art plate with no photograph", how: "components/tcg/ground.tsx, frozen, one crop per card." },
    { where: "The wave behind the phone in the stage", how: "components/tcg/dither-ground.tsx, the one animated instance." },
    { where: "A stat tile's square", how: "components/tcg/stat-cards.tsx, its own patch of the same wave." },
  ],
};
export const DITHER_LAWS = [
  "ONE palette. Never give a dither its own colours: every instance reads dither-palette.ts.",
  "Both ends of the field stay on the same side of neutral. A pair that straddles it puts a third hue in the middle steps and the pattern goes muddy.",
  "A card ground is FROZEN. The first frame is the whole picture, so there is no clock to drift and nothing to lose when it unmounts.",
  "ONE GPU CONTEXT PER GROUND, held only while the ground is within a screen of the viewport. Mobile Safari caps simultaneous WebGL contexts and drops the oldest, and a dropped context is a blank card.",
  "It is WebGL, so it is client-only, and it always has a loading state the size of the box it will fill: the plate the slot already sits on, so nothing moves when the canvas arrives.",
  "The dither is a GROUND, never a fill behind type. Type over it goes in a tile, in --sea, on the palette's dark end.",
  "It is never decoration on a control, and it is never orange.",
];

/* ---------------------------------------------------------------- rows --- */
export const ROW_LAWS = [
  "A row runs to the EDGE OF THE SCREEN, not to the rail. Whatever card the edge lands in the middle of is cut by it, and that cut is the only thing on the page that says there are more.",
  "The first card still starts on the heading's own left margin: the left padding grows by as much as the margin pulled.",
  "The trailing padding is a GUTTER, not the bleed paid back. Padded by the full bleed, the last card parks a third of a screen short of the edge.",
  "Desktop pages the row with a disabled-at-the-ends chevron pair, drawn over the cards ONLY while the reader is at the row (hover, or keyboard focus inside it) and centred on the cards' plates. Hidden, the pair is inert. Phone swipes it and reads its position off dots. Only ever one of the two is shown — on every row, the editorial rail included.",
  "The scrollbar is hidden, not styled: the dots are the read-out, and a second indicator only some platforms draw is not a second indicator.",
  "The band clips with overflow-x: clip, never hidden — hidden makes the section a scroll container and breaks every pinned stage and in-page anchor.",
];

/* ------------------------------------------------------- editorial --------
   THE EDITORIAL MODULES. Reverse-engineered from newyorker.com's front page
   (read 2026-12-07, then MEASURED in a second pass the same day) and
   translated into TCG's tokens. Nine from the first pass, four more from
   rebuilding a whole front page with them (lib/design/gaps.ts says why each
   one exists).

   The finding that produced them, and the reason there are nine and not
   thirty: every item on that page is THE SAME FIVE PARTS in a different
   arrangement — rubric, art plate, hed, dek, byline — and nothing is a box.
   What separates one item from the next is a hairline and the gutter.

   Built as app/editorial.css + components/tcg/editorial.tsx. */
export const ED_PARTS = [
  { part: "Rubric", face: "--body 400, --t-caption, UPPER CASE, .04em, --steel-70", note: "The reference's rubric face is a capitals cut. Its red is NOT orange here: orange marks operable elements only, so a rubric takes --orange only when it is genuinely a link." },
  { part: "Art plate", face: "radius --r-art · land 4:3 (item default) · portrait 3:4 · square 1:1 · wide 16:9 (hero)", note: "Measured per package. A portrait plate is inset: 200px in a centred item, 81% in a ranged one. The reference squares its corners; the ask was to lose the frame, not the radius." },
  { part: "Hed", face: "--head 700 (Bold Cond) at --ed-t-hed 22 · --ed-t-section 28 · --ed-t-display 36; section, display and lede heds in capitals", note: "Cheltenham BOLD CONDENSED (700) for every hed (client, 2026-12-07) — the reference sets them regular. The rule header alone stays italic 400: no bold italic cut is loaded." },
  { part: "Dek", face: "--body 400, --t-body, --steel-70", note: "Jost, NOT a serif. The editorial feel comes from the structure, the hairlines and the measure." },
  { part: "Credit", face: "--body 400, --t-micro, --steel-70", note: "The photograph's credit under a byline — who took it and who it was made for. A credit, never a caption, and never invented." },
  { part: "Byline", face: "--body 600, --t-small / 1.14, --steel", note: "The one BOLD thing in an item. The lede's byline is the exception: the heading face's capitals, regular, like a title page's author line." },
];
export const ED_MODULES = [
  { n: "01", name: "Display header", comp: "EdHead", what: "Centred hed, italic dek under it, optional ornament above.", built: true },
  { n: "02", name: "Rule header", comp: 'EdHead kind="rule"', what: "Hairline over, centred italic, compact, no dek.", built: true },
  { n: "03", name: "Item, ranged", comp: "EdItem", what: "Art over, then rubric, hed, dek, byline — all left. The default.", built: true },
  { n: "04", name: "Item, centred", comp: 'EdItem kind="centred"', what: "The same parts centred, art INSET narrower than its column.", built: true },
  { n: "05", name: "Item, compact", comp: 'EdItem kind="compact"', what: "No art above: text left, a small thumbnail right.", built: true },
  { n: "06", name: "Item, lede", comp: 'EdItem kind="lede"', what: "Left column CENTRED — rubric, display hed, portrait plate, byline, credit. Right column the prose, opening on a drop cap.", built: true, note: "Two columns of its own, and the only module that has any: a title page beside the piece beginning." },
  { n: "07", name: "Feature split", comp: "EdFeature", what: "Half centred copy at display size, half square plate, flush. The page's PUNCTUATION between packages; copy left, `flip` the exception.", built: true, note: "Measured in pass 2: pass 1 had built the punctuation as a centred item over a wide plate, and deleted it. The reference's DARK variant is not built: a block of colour carrying type, retired 2026-12-07 with the recessed band." },
  { n: "08", name: "Rail", comp: "EdRail", what: "One row, hairline between items, cut at the screen edge; chevrons on hover on a desktop, dots on a phone.", built: true, note: "Wraps the build's one row convention (components/tcg/row.tsx) and adds only where the chevron pair sits: centred on the editorial plate, not a site card's. A translation, not an addition: four of the reference's eleven packages are rails." },
  { n: "09", name: "Grid", comp: "EdGrid", what: "Two, three or four up, vertical hairline column rules between items.", built: true, note: "At 767px and down the rule TURNS: vertical becomes horizontal between the stacked items." },
  { n: "10", name: "Hero", comp: "EdHero side bleed", what: "The top story: a plate wider than the rail, copy over it — in one half (`side`) or along the foot.", built: true, note: "Under 768 the copy stands under the plate, in ink." },
  { n: "11", name: "Split", comp: "EdSplit", what: "Two uneven columns holding two DIFFERENT modules, one rule down the gutter owned by the container.", built: true },
  { n: "12", name: "Stack", comp: "EdStack", what: "A run of items in one column; the container owns the separators.", built: true },
  { n: "13", name: "Item, plate", comp: 'EdItem kind="plate"', what: "The picture IS the piece: plate, caption, credit, no hed.", built: true },
  { n: "14", name: "Note", comp: "EdNote", what: "One centred line between two blocks: a small picture and a sentence with a link in it.", built: true },
  { n: "15", name: "Scribble", comp: "EdItem scribble", what: "Two lines of the signature face, the second lower and indented right, absolutely positioned in the blank paper under the card. Never over the picture or the text; one per section.", built: true, note: "Its own rules: SCRIBBLE and SCRIBBLE_LAWS." },
  { n: "16", name: "Fold", comp: "EdFold", what: "A long run shown short: the first rows in full, the next one glimpsed through a fade into the paper, and one outline control that opens the rest.", built: true, note: "Added 2026-12-08 (client: \"have it on see more faded\"). The fade is a MASK, never a scrim — a gradient panel over the foot would be a block of colour carrying the page. The closed height is MEASURED off the rows (components/tcg/ed-fold.tsx), because a row's height depends on the plate ratio, the column width and the dek; unmeasured, the run is whole and there is no control." },
  { n: "—", name: "Flat-ground plate", comp: "—", what: "Illustration on a solid colour.", built: false, note: "CUT. No block of colour is a surface, a ground or a separator (client, 2026-12-07)." },
];
export const ED_LAWS = [
  "Nothing in a module is a box. A module is type on paper, a plate, and a line.",
  "A module owns no colour. The rubric is --steel-70, never the reference's red and never orange unless it is genuinely a link.",
  "The hed is Cheltenham; the dek and the byline are Jost. Do not make the dek serif to chase the reference.",
  "Every plate keeps its radius, and a plate waiting on content is the build's dashed empty box, never a flat fill.",
  "PSEUDO-ELEMENTS: ::before is the SEPARATOR, owned by the container; ::after is a module's own rule. A module that takes ::before loses its separator the moment it is dropped in a grid.",
  "A grid's column count is an explicit class (--2, --3, --4) with its suppression written per count. `* + *::before` is wrong for a wrapping grid: the first item of every wrapped row takes a rule it should not have.",
  "At 767px and down a grid is one column and the column rule TURNS horizontal. The separator turns; it never disappears.",
  "A band's title is centred at every width (client, 2026-12-06), so the display header does not follow D10's left-align-on-phone.",
];

/* ------------------------------------------------------------ scribble --
   Module 15: the signature face written on a card as if by hand, ABSOLUTELY
   POSITIONED so it costs no layout. Every value here is the live CSS
   (app/editorial.css, "15 · scribble"); the guide renders it beside a real
   one. */
export const SCRIBBLE = [
  { prop: "Face", value: "--script (Slowly Signature) 400, through .sig", why: "It IS the signature, re-hosted; not a second style." },
  { prop: "Colour", value: "--orange", why: ".sig's — the build's one decorative orange. The scribble inherits that exception; it does not widen it." },
  { prop: "Size", value: "clamp(40px, 3.6vw, 56px) · phone clamp(34px, 9.6vw, 42px)", why: "Big enough to read as a hand, not a caption." },
  { prop: "Shape", value: "two lines, the second indented 1.7em, line-height .62", why: "A hand carrying on under what it just wrote. Close, not a paragraph." },
  { prop: "Lean", value: "rotate -7deg, skewX -12deg", why: "Rotate tilts the line, skew leans the letters. Kept in two properties so they compose." },
  { prop: "Position", value: "absolute · right --s1 · top 100% + --s2 (on a rail + --s5)", why: "Right-aligned in the paper UNDER the card; on a rail, past the phone's dots and its own tilt." },
  { prop: "Layer", value: "z-index 3, pointer-events none, aria-hidden", why: "Over the card and its separators; catches nothing; read by nobody." },
];
export const SCRIBBLE_LAWS = [
  "IT TAKES NO ROOM. Absolutely positioned, always: no margin, gap, row height or band height moves by a pixel whether a card carries one or not. A scribble in the flow is a bug.",
  "NEGATIVE SPACE ONLY. Never on a picture, never over a line of text, never on a control (a dot, a chevron). It lands in blank paper — under the card, right-aligned.",
  "So it goes on a card with paper under it: the LAST ROW of a wrapped grid, the LAST item of a phone list. A card with another card under it cannot take one.",
  "A SCROLLER CLIPS. Where the card sits in a rail (or a grid that becomes one on a phone), the scroller gets room to paint with padding-bottom and an EQUAL negative margin-bottom — room, at zero layout cost. Never by making it visible.",
  "A row scrolls sideways only (overflow-y: hidden). Without it a hanging scribble gives the rail a vertical scroll of its own.",
  "ONE PER SECTION, at most. A mark on every card is a pattern; the module cannot count, so the page that places them keeps the rule.",
  "TWO LINES, EXACTLY: the first, then the second lower and indented to the right. Short — a few words a line, an editor's note, never a sentence.",
  "Placement is MEASURED, not assumed: at 375 and 1280, every scribble's glyph boxes are checked against every picture, line of text and control on the page, and every band's height with and without them.",
];

/* ----------------------------------------------------------- separators --
   What replaced every block of colour. The blocks were retired on 2026-12-07
   and this is what now does their whole job, so it has to be complete. */
export const SEPARATORS = [
  { tok: "--rule-sec", px: 3, job: "OVER A SECTION. The heaviest line in the build, and the only one that may open a band.", where: "The footer's masthead, a section head." },
  { tok: "--rule-mod", px: 2, job: "OVER A MODULE. The convention the stat teasers, the credentials block and the unboxed card already use.", where: ".card--bare, .stats, .credentials, a specimen well." },
  { tok: "--hairline", px: 1, job: "BETWEEN two items. Vertical on a grid, horizontal when it stacks.", where: ".ed-grid, .ed-rail, a stacked list, a table's rows and columns." },
  { tok: "--outer-stroke", px: 1.5, job: "A frame's outer line, and a control's outline. Not a separator: it encloses.", where: "Frame, the CTA." },
  { tok: "--inner-stroke", px: 0.5, job: "A frame's inner line, --gap inside the outer. The double stroke IS the card.", where: "Frame." },
];
export const SEPARATOR_LAWS = [
  "A BOUNDARY GETS ONE DEVICE: a rule or space, never both. This is the rule that replaced the colour block, so it carries the whole weight of telling one thing from another.",
  "Between BANDS: space (--s7), and a rule only where a band genuinely opens a new run — then --rule-sec, over the heading.",
  "Between ITEMS: --hairline at --steel-20. Vertical down a grid's gutter, horizontal between the same items stacked.",
  "OVER a module: --rule-mod, full width of the module. BETWEEN items: --hairline, inset.",
  "A column rule STOPS SHORT at top and bottom (--s1 in, inset), so it never crosses a rule a module draws over itself. .stats::before in stage.css already does this.",
  "A TABLE is a framed card divided both ways: a horizontal --hairline between rows and a vertical --hairline between columns, both --steel-20. The column rule sits in the middle of the column gap and runs the table's full height, header row included, so the two sets of hairlines meet as one grid. This is the one column rule that does not stop short, because nothing is drawn over a table but its frame. Rule only between data columns: none before the first, none beside a trailing control column such as an expand chevron. When the table stacks on a phone, the column rules go and the row hairlines stay.",
  "Every separator is DRAWN — a painted element through url(#grunge) — never a CSS border. A border cannot be filtered and prints as a different material.",
  "A separator is --steel-20. It is never orange, never --maple, and never a fill standing in for a line.",
  "Weight says scope, not importance: 3 opens a section, 2 opens a module, 1 divides two items. Never reach for a heavier line to make something louder.",
];

/* --------------------------------------------------------------- bands --- */
export const BAND_LAWS = [
  "A band takes its CONTENT'S height. Only a band that cannot work short — a reel, a map — claims a screen of its own and sizes itself to it.",
  "Top padding clears the fixed bar at its COMPACT height plus one step; the foot takes the same step plus the pinned ask's height.",
  "Every band is PAPER. A band is never a block of colour: what tells one from the next is a line and the space around it.",
  "A band's title is centred at every width. Its body keeps its own alignment.",
  "One band in five breaks the pattern: five stacked heading-over-prose bands read as one long column.",
  "No eyebrows. A heading leads its own band.",
  "A band's inner rail must carry width: 100%. `margin: 0 auto` makes a grid item size to fit-content, and a band whose content has no intrinsic width collapses to nothing.",
];

/* ------------------------------------------------------------ controls --- */
export const CONTROL_SPEC = [
  { k: "Shape", v: "Outline only. No fill, no underline at rest. radius --r-btn (10)." },
  { k: "Padding", v: "--cta-pad (16) on all four sides. --cta-pad-sm (12) for the small size." },
  { k: "Label", v: "Body face, 500, 16px / 1. 14px small. Never wraps." },
  { k: "Height", v: "51px standard — a 16px label, 16px either side, 1.5px of stroke. The icon button is a fixed 48px square." },
  { k: "Icon", v: "18px, stroke 1.8, round cap and join. Lucide only. 15px in the small size." },
  { k: "Gap", v: "--s1 (8) between icon and label." },
];
export const CONTROL_STATES = [
  { s: "Rest", v: "A hairline outline in the ink." },
  { s: "Hover", v: "The heavy outer line sprouts from several points and closes. Ink goes --orange." },
  { s: "Focus", v: "As hover, driven by :focus-visible. Never outline: none with nothing in its place." },
  { s: "Press", v: "The drawn state holds; the label tumbles to its twin." },
  { s: "Loading", v: "The label tumbles to the working twin. The outline stays drawn." },
  { s: "Success", v: "The icon becomes a check." },
  { s: "Disabled", v: "aria-disabled, NEVER the native attribute, so the press is still detectable — and the press answers with a reason in --t-caption, --orange. Ink --steel-35, cursor not-allowed." },
];
export const CONTROL_LAWS = [
  "ONE main CTA per view. It is the only one marked --orange at rest; secondaries carry the same outline in the ink.",
  "Orange marks operable elements only. If it is not pressable it is not orange.",
  "A single CTA in its own container spans full width on a phone. Two side by side on desktop stay two columns on a phone.",
  "When no ask is on screen, a pinned one is.",
  "A field's focus ring is the orange border plus a 3px ring, and the box holding it must reserve room for the ring or a fold will clip it.",
  "Never show a form as sent until it posts somewhere real.",
];

/* --------------------------------------------------------------- icons --- */
export const ICON_LAWS = [
  "Lucide. One set, and no exception that is not declared here.",
  "Chevrons, never arrows, for direction and navigation.",
  "18px at 1.8 stroke, round cap and join, fill none, stroke currentColor.",
  "DECLARED EXCEPTIONS in this build: the maple leaf, the ChatGPT and Google marks, and the third-party certification marks. Four, each named, each with a reason.",
];

/* ---------------------------------------------------------------- logo --- */
/* EVERY FORM OF THE MARK, AND THE ONE JOB EACH OF THEM HAS.

   Four lockups and two marks, all of them SVG, all of them from the official
   library (165 TCG assets). They are not interchangeable: each exists because
   a particular ratio fits a particular space, and reaching for the wrong one
   is the most visible way to get the brand wrong.

   `in` is where the file lives in a project; `source` is the official file it
   came from, so a mark can always be traced back and re-exported rather than
   redrawn. `w`/`h` are the viewBox, which is the ONLY ratio that form may be
   shown at. */
export const LOGOS = [
  {
    id: "roundel",
    form: "Mark — head",
    file: "brand/tcg-icon.svg",
    source: "the roundel of TCG - Logo - S / XS Horizontal",
    w: 235, h: 235, r: "1:1",
    use: "The mark on its own, where the name is already said or is not needed: the bar at every width, a collectible, an avatar, a stamp. THE HEAD roundel — the lion’s head on a graticule. It is the one the S and XS lockups carry, so it is the one to use beside them.",
    min: "34px, which is its size in the compact bar.",
  },
  {
    id: "roundel-full",
    form: "Mark — full lion",
    file: "brand/tcg-mark-full.svg",
    source: "CUT from TCG - Logo - L Horizontal by viewBox (the roundel measured x 57-577, y 0-521). Cut, never redrawn — and the lockup’s other paths are still in the file, outside the viewBox, which is why it is 500kB. Do not put it on a page that does not need it.",
    w: 521, h: 522, r: "1:1",
    use: "THE SECOND ROUNDEL: the whole lion standing on a rock on the globe, not the head. It is what the L horizontal and the vertical lockups carry. Use it where it has room to be read — large, and never beside an S or XS lockup, which carry the head.",
    min: "96px. Below that the lion’s legs and the rock close up and it reads as a smudge; use the head roundel instead.",
  },
  {
    id: "wordmark",
    form: "Wordmark",
    file: "brand/tcg-text.svg",
    source: "the lettering cut from TCG - Logo - L Horizontal",
    w: 1032, h: 232, r: "4.45:1",
    use: "The name without the mark, beside or under a roundel that is already carrying the mark. Centred in the bar.",
    min: "No fixed minimum: it is the element that gives way when a row runs out of room.",
  },
  {
    id: "h-s",
    form: "Lockup, horizontal",
    file: "brand/tcg-logo-h-static.svg",
    source: "TCG - Logo - S - Horizontal",
    w: 1337, h: 236, r: "5.66:1",
    use: "The default lockup. A wide, short space: a footer band, a letterhead, an email signature, a partner strip. The white cut of this one (brand/tcg-logo-h-s-white.svg) is the colourway for an ink or photographic ground — a colourway, not a seventh form.",
    min: "160px wide. Under that the lettering closes up and the roundel should be used instead.",
  },
  {
    id: "h-xs",
    form: "Lockup, horizontal XS",
    file: "brand/tcg-logo-h-xs.svg",
    source: "TCG - Logo - XS - Horizontal",
    w: 1866, h: 148, r: "12.61:1",
    use: "A very wide, very short space, where even the S lockup would have to be set too small to read. A rail, a strip, a banner edge.",
    min: "240px wide.",
  },
  {
    id: "h-l",
    form: "Lockup, horizontal L",
    file: "brand/tcg-logo-h-l.svg",
    source: "TCG - Logo - L Horizontal",
    w: 1630, h: 522, r: "3.12:1",
    use: "The full lockup, where there is room for it to be the thing on the page: a title card, a cover, a presentation opener.",
    min: "280px wide.",
  },
  {
    id: "v",
    form: "Lockup, vertical",
    file: "brand/tcg-logo-v.svg",
    source: "TCG - Logo - L Vertical",
    w: 919, h: 1028, r: "1:1.12",
    use: "A tall or square space, and anywhere the lockup is the centrepiece rather than a label: the foot of a page, a poster, a card back.",
    min: "200px wide.",
  },
  {
    id: "favicon",
    form: "Favicon",
    file: "brand/tcg-favicon.svg (and app/icon.svg)",
    source: "the roundel, simplified for 16px",
    w: 71, h: 71, r: "1:1",
    use: "The browser tab, a bookmark, an app icon. NEVER on a page: it is a simplified drawing and reads as a worse roundel at any size where the roundel would do.",
    min: "16px, which is what it was simplified for.",
  },
] as const;

/* The rules for every one of them. */
export const LOGO_LAWS = [
  "THERE ARE TWO ROUNDELS AND THEY ARE NOT INTERCHANGEABLE. The HEAD is what the S and XS horizontal lockups carry; the FULL LION is what the L horizontal and the vertical lockup carry. Match the roundel to the lockup it stands beside, and never put both on one page.",
  "PICK BY THE SPACE, not by habit. A wide short space takes a horizontal lockup, a tall or square one the vertical, and a space too small for either takes the roundel. The ratio in the table is the only ratio that form may be shown at.",
  "NEVER REDRAW, never retype the name in Cheltenham and call it the wordmark, never rebuild a lockup out of the roundel plus text. Take the file. If a form is needed that does not exist, export it from the official library and add it here.",
  "ONE COLOURWAY PER GROUND. The ink mark on paper, the white mark on ink or on a photograph. There is no third version: never a tinted, outlined, or orange mark, and never the ink mark on a dark ground with a glow behind it to rescue it.",
  "THE ROUNDEL IS SQUARE AND STAYS SQUARE. It is the one element that never gives way: declare its aspect-ratio and let the track give instead. A squeezed roundel reads as a fault, where a wordmark set a little narrower just reads as the wordmark.",
  "CLEAR SPACE is the height of the roundel in the lockup, on all four sides. Nothing crosses it: no rule, no text, no edge of a card.",
  "NEVER ON A BUSY PART OF A PHOTOGRAPH. If the ground is not quiet, the mark needs its own paper, not a scrim over the picture.",
  "DO NOT ROTATE, SKEW, ARCH, SHADOW, OUTLINE, OR ANIMATE THE LETTERFORMS. The one sanctioned motion is the footer lockup's globe, which turns as a wireframe and settles onto its own graticule; it is built in the horizontal lockup's space and is a declared exception.",
  "THE LOGO IS NOT A BUTTON unless it links home, and the one in this build's bar does not: it is the paper's name, inert and aria-hidden, with the wordmark carrying the accessible name.",
  "SVG EVERYWHERE. A PNG of the logo is for somewhere that cannot take SVG (an email client, a third party's form), never for a page we build.",
  "ONE MARK PER VIEW. A page carries the logo once; a bar that already has it does not get it again in the footer of the same screen.",
];

/* ------------------------------------------------------------- process --- */
/* The order of work. Doing these out of order is what causes the redo. */
export const PROCESS = [
  { n: 1, step: "Fix the grid", do: "Rail, margin, gap, column count, at all four bands. Nothing is designed until a thing knows which columns it sits on." },
  { n: 2, step: "Fix the scale", do: "Space and type, as tokens, with the line-height law. Every later decision is a choice FROM these, never a new number." },
  { n: 3, step: "Fix the ink", do: "Palette, tints and the contrast table. Check it before anything is drawn, not after." },
  { n: 4, step: "Fix the line", do: "Stroke widths and the one way a line is drawn. This is what makes two components look like one system." },
  { n: 5, step: "Build the card", do: "One card, with its variants named. Most of a page is cards." },
  { n: 6, step: "Build the control", do: "One CTA, all seven states, before any page uses one." },
  { n: 7, step: "Set the band rhythm", do: "Clearance, step, the two surfaces, the title's alignment." },
  { n: 8, step: "Then lay out pages", do: "A page is an arrangement of the seven things above. If a page needs a new value, the page is wrong." },
];

export const NON_NEGOTIABLE = [
  "No new value. If a spacing, size, colour, radius or duration is not in this file, it does not exist.",
  "One source per style. Fix the shared component; never add a page-specific override.",
  "Reuse before you create. A new component is the last resort, not the first move.",
  "No horizontal scroll at any width. A sideways RAIL is the one declared exception.",
  "Every data-driven thing has a designed loading, empty, error and success state before it ships.",
  "Every page, modal and panel has a visible, working way out. Checkout screens excepted.",
  "An image appears once per page.",
  "Nothing decorative is orange.",
];

/* ------------------------------------------------- the token manifest ---- */
/* What the checker reads out of :root. `kind` decides how it is probed: a
   font size is measured on type, a length on a box, a colour is resolved, and
   `raw` is taken as written. */
export type TokKind = "len" | "font" | "raw" | "color";
const g = (toks: string[], kind: TokKind, group: string) =>
  toks.map((tok) => ({ tok, kind, group }));

export const MANIFEST: { tok: string; kind: TokKind; group: string }[] = [
  ...g(
    ["--sea", "--steel", "--orange", "--green", "--maple", "--plate", "--steel-70", "--steel-55", "--steel-35", "--steel-20", "--steel-12", "--steel-06", "--wave-ink", "--wave-paper"],
    "color",
    "colour",
  ),
  ...g(TYPE.map((t) => t.tok), "font", "type"),
  ...g(
    ["--gap", "--s1", "--s2", "--s3", "--s4", "--s5", "--s6", "--s7", "--gut", "--col-gap", "--shell-max", "--measure-head", "--card-art-h", "--topbar-h", "--topbar-pages-h", "--icon-btn", "--cta-pad", "--cta-pad-sm", "--band", "--pin-h"],
    "len",
    "space",
  ),
  ...g(STROKES.map((s) => s.tok), "len", "line"),
  ...g(RADII.map((r) => r.tok), "len", "radius"),
  ...g(["--head", "--body", "--script", "--track-head", "--grain", "--cta-draw", "--tumble", "--ease", "--ease-out"], "raw", "other"),
];

