# TCG Bathurst — the rules

Version 1.5.0 · 2026-12-04

These hold for **every build**, whatever the stack: Next, Vite, Astro, WordPress,
Shopify, Framer, a one-file HTML mockup, a PDF, an email, a poster. The stack is
an implementation detail. The rules are not.

A rule here outranks a convenience in any framework. If a component library,
template or AI-generated block breaks one of these, the block is wrong — change
the block, not the rule.

---

## 1. The five standing rules

1. **Orange belongs to operable elements only.** Links, buttons, focus, hover,
   the active state. Nothing decorative is orange — not a divider, not an icon
   that is only an icon, not a heading, not a flourish. If it cannot be clicked,
   tapped or focused, it is not orange.
2. **Every CTA is an outline.** No filled buttons. No underlines. The outline
   draws; the label turns orange on hover and focus.
3. **Every box has a radius.** Nothing in this system has a square corner. Use a
   radius token — never `0`, never a new number.
4. **The page is paper.** One scheme, light. Sea Breeze ground, Steel ink, a
   fixed grain overlay at 18%. No dark mode, and `color-scheme: light` is
   declared so a dark-set browser cannot auto-invert it.
5. **Green is confirmation only.** Accepted, booked, paid. Never a general
   "positive", never a chart colour, never a highlight.

## 2. Colour

| Token | Value | Only for |
|---|---|---|
| `--sea` | `#F3F7F3` | the paper |
| `--steel` | `#19254A` | ink: all text, all rules |
| `--orange` | `#B3530E` | operable elements |
| `--green` | `#1E7A4C` | confirmation |
| `--plate` | `#E7EAEE` | the plate imagery sits on |

Tints are the `--steel-xx` / `--sea-xx` / `--orange-xx` set. **Never mix a new
alpha, a new hue or a hex that is not in `tokens.css`.** Secondary text is
`--steel-70`, captions `--steel-55`, hairlines `--steel-20`.

Contrast: every text/icon/background pair meets WCAG AA in every state. White on
`--green` is 5.4:1. Steel on Sea is far past AA. Orange on Sea passes for body
size and above — do not set orange below `--t-caption`.

## 3. Type — the hierarchy in usage

Three faces and no fourth: **Cheltenham Condensed** (`--head`) for every
heading, **Jost** (`--body`) for all body copy, UI and labels, **Slowly
Signature** (`--script`) for signature lines only — never a heading, never a
label, never more than one line.

The scale lives in `tokens.css`. The *relationships* live in `type.css`, and
they are the part builds get wrong, because a size on its own tells you nothing.

### Leading follows size, inversely

| Level | Size | Leading | Weight |
|---|---|---|---|
| `.t-display` | `--t-display` | **.96** | 700 |
| `.t-h1` | `--t-h1` | **.96** | 700 |
| `.t-h2` | `--t-h2` | **1.0** | 700 |
| `.t-h3` | `--t-h3` | 1.05 | 400 |
| `.t-h4` / `.card-title` | `--t-h4` | 1.12 | 400 |
| `.t-h5` | `--t-h5` | 1.1 | 400 |
| `.lede` | 19px | 1.55 | 400 |
| `.t-body` | 17px | **1.6** | 400 |
| `.t-small` | 15px | 1.5 | 400 |
| `.t-caption` | 13px | 1.45 | 400 |
| `.kicker` | 11px | 1 | 500 |

The bigger the type, the tighter it is set. Never a heading at 1.4; never body
at 1.1. A heading that wraps should read as one block of texture; body breathes.

### Weight is Book by default, Bold by exception

700 is for the two places a page **announces itself** — the display and the
section head. Everything under that is 400 Book: card titles, panel titles,
capability titles. Setting every heading Bold is the fastest way to make this
page look like a different brand.

### Measure is capped, and tightens as type grows

| | Cap |
|---|---|
| `.t-h2` | 24ch — a headline is read in one go |
| `.lede` | 38em |
| `.t-body` | 36em |
| `.t-small` | 34em |
| card dek | none — the card's column *is* the measure |

### A heading and its lede are one object

`.t-pair` sets `--s2` between them and nothing else. Stacked with `.col`'s
`--col-gap`, that is the whole vertical rhythm of a page — it comes from one
gap, not from per-section margins.

### On phones

Big type stops scaling and takes a fixed size (display 40, h1/h2 32, h3 26,
h4 22): a clamp that keeps shrinking past 375px leaves a headline too small to
be the headline. **Headings go left-aligned** whatever they do on desktop, and
the measure caps are released. Flag any heading that wraps past three lines.

### Tracking — flagged

`--track-head` is a flat **−1px**. A flat pixel value is not a tracking value:
it is −0.018em on a 56px heading but −0.053em on a 19px one, so the smaller a
heading gets the tighter it is set, and at 700 on the condensed cut it closes up
between round letters. The build answers this on its section head with
**−0.01em**, which holds the intent and stays proportional. Applied here to
`.t-h2` and below; `--track-head` stands above that. This is a real
inconsistency in the brand, not a bug in the build — it wants a decision.

## 4. The line system

**Nothing in this system is a CSS border.** Every line is drawn: an SVG shape
through `filter: url(#grunge)`, so it reads as printed rather than vector-clean.
A `border: 1px solid` anywhere in a build is the single most reliable sign that
a component was written from a screenshot instead of from the system.

The element reserves the space with `border: var(--outer-stroke) solid
transparent` and the SVG paints over it.

### The double border

A framed box is drawn with **two concentric lines**, not one:

| | Stroke | Inset from the box |
|---|---|---|
| outer `.o` | `--outer-stroke` 1.5px | `so / 2` = 0.75px |
| inner `.i` | `--inner-stroke` 0.5px | `so + gap + si / 2` = 5.75px |

`--gap` (4px) of air sits between them. Nested radii are **computed, not
guessed**: each rect's `rx` is `R − inset`, so the pair stays concentric at the
corners instead of drifting apart as the radius tightens.

| Class | Lines |
|---|---|
| `.frame` | the double line — the default |
| `.single` | one line at `--outer-stroke` |
| `.single.hair` | that one line at `--hairline` |
| `.accent` | flips `--ink` to orange. **Operable things only** |
| `.pad` | `--s3` of padding, for a frame holding copy |

### Three rules that bite

1. **A frame holding an image must never set `overflow: hidden`.** The outer
   stroke sits 1.5px *outside* the padding box; hiding overflow clips it. Clip
   the `<img>` instead.
2. **Draw at the measured box exactly.** The measured box is already the border
   box and `.lines` spans that same box. Inflating by the outer stroke draws
   every rect 1.5px past the right and bottom edges while the top and left stay
   correct — which puts a hover sprout out of register with the resting line on
   two sides.
3. **Lift content above the lines with a child selector**, `.frame > :not(.lines)`,
   never a descendant one: a descendant selector reaches into nested components
   and sets their position and stacking too.

A framed box that is also operable hands its resting outer line to the sprout
(`stroke: transparent`), so the hover draws *in register* rather than on top of
a line that is already there.

### Drawn outlines vs. printed rules

Two different things, kept apart:

- **Drawn outlines** — `--outer-stroke` 1.5px, `--inner-stroke` 0.5px,
  `--hairline` 1px. The strokes of frames, buttons and cards.
- **Printed rules** — `--rule-sec` 3px for a section rule, `--rule-mod` 2px for
  a module rule. Typographic furniture, not borders. They are filled bands run
  through the same grunge filter.

A rule leads with `--s2` and trails with `--s3`. The masthead's two rules sit
`--rule-gap` (46px) apart and the band below opens on the same measure.

## 5. Radius

`--r-frame` 18 · `--r-card` 16 · `--r-btn` 10 · `--r-art` 10 · `--r-inner` 6 ·
`--r-pill` 99. An element nested inside another steps *down* one token; it never
matches or exceeds its parent.

## 6. Space and layout

The scale is `--s1` 8 through `--s7` 104, and nothing between. Page gutter is
`--gut` 28px with safe-area insets. The column is `--shell-max` 1460px centred.
Sections are separated by `--col-gap` (64px) and by that alone — the rhythm down
a page comes from one gap, not from per-section margins.

Every photo slot in a row is `--card-art-h` (260px), so rows stay level by
construction. Full-width imagery is `--stage-h` (300px).

No horizontal page scroll at any viewport. Intentional sideways rows
(sub-navigation, category strips) are the only exception, and they scroll in one
row — they never stack.

## 7. CTAs

**The outline is a drawn line, not a CSS border.** This is the rule most often
got wrong, because `border: 1.5px solid` looks close enough in a screenshot and
is not the control at all. The real anatomy, in `cta.css` / `cta.js`:

- the element carries `border: var(--outer-stroke) solid transparent` — it
  reserves the stroke's space without painting it;
- an absolute `<svg class="stroke">` sits `--outer-stroke` outside the border
  box on all four sides, `overflow: visible`, `pointer-events: none`;
- one `.inner` path is the resting hairline at `--inner-stroke`, set `--gap`
  (4px) in from the outer line;
- 3–7 `.outer` paths at `--outer-stroke` are the heavy line — one seed per
  ~70px of perimeter, evenly spaced from a random start and jittered ±30% of
  the spacing, so no two controls sprout alike;
- on hover, focus or press the element gains `.on`; each dash grows from its
  seed over `--cta-draw` (450ms, `--ease`) with a 0–90ms stagger, and the ring
  closes;
- the label tumbles out and up while its twin tumbles in from below, over
  `--tumble` (380ms);
- every path draws through `filter: url(#grunge)` — the line is printed, not
  vector-clean. That filter exists exactly once per document.

Geometry is measured, never guessed: a ResizeObserver reads the border box and
the computed corner radius and rounds both to whole pixels, because a
sub-pixel change reshuffles the seeds and the outline visibly jumps.

**Variants**, and there are no others:

| Class | What it is |
|---|---|
| `.btn` | the box CTA. `500 16px/1` body face, `--cta-pad`, `--r-btn` |
| `.btn.primary` | orange at rest. One per view |
| `.btn.sm` | 14px, `--cta-pad-sm` |
| `.btn.icon` | `--icon-btn` (48px) square |
| `.btn.block` | full width |
| `.btn.underlined` | no box, no resting line — the line sprouts along the bottom edge only |
| `.cta--light` | the same control in `--steel-55`, for a card where the box must not compete |
| `.card-cta` | small caps, no box at all. The label is the whole control |

**States**, all seven, every time: default, hover, focus, active, disabled,
loading, success. On success the icon becomes a check. Hover and focus are the
same state — the ring draws for both, so a keyboard gets what a pointer gets,
and `:focus-visible { outline: none }` is only acceptable *because* the ring
is the indicator.

Disabled is `.is-off` plus `aria-disabled="true"` — never the native `disabled`
attribute, so the press still arrives and is answered with a `.why` line giving
the reason (D04).

Mobile: two CTAs side by side on desktop stay two columns on mobile. A single
CTA in its container goes full width. Rows use `.cta-row` at `--cta-out` (16px).
Button text never wraps — the control is `white-space: nowrap`, so a label too
long for its container is a copy problem, not a layout one. Flag it.

When no conversion button is on screen, a pinned one appears.

## 8. Chips and verifiers

**`.chip` is a taken name.** In this codebase it is the map's industry filter
(`site/app/bathurst-map.css`): a *pressable* control with `aria-pressed`, its
own height, type size and per-industry pin colour. Defining a second global
`.chip` reaches into that row and restyles it — it has happened once already,
and the warning is written into `globals.css:1250`. Don't.

Three different objects, three names:

| Name | What it is | Pressable |
|---|---|---|
| `.chip` | the map's industry filter | **yes** — `aria-pressed`, orange when on |
| `.brief-chip` | the visitor's own input in the intake box, each with a remove | **yes** — it carries a control |
| `.verifier` | a read-only verifier, feature, legitimiser or certification | **never** |

The D05 rule stands: a verifier must not look clickable — no button styling, no
hover effect, no pointer cursor. If you reach for one, you want a control, and a
control in this system sprouts.

> `.verifier` is the one thing in `brand/` that is **not** ported from the
> shipped build — nothing there implements a read-only verifier yet. Treat it as
> a proposal until it ships.

## 9. Cards

A card draws nothing. **No border, no fill, no padding, no radius** — it sits on
the page's own ground. The radius tokens are for boxes that draw themselves: a
frame, a button, an art slot. A card is not one of them.

Structure is `auto 1fr auto` at `--s3`, full height: art, a body that takes the
slack, an action pinned to the bottom edge — so every card in a row ends on the
same line by construction, not by matching paddings.

The art slot is a **fixed height** (`--card-art-h`), never a ratio: the columns
in a row are not all the same width, and a ratio turns the extra width of the
outer ones into extra height.

The headline is `400` — Book, not Bold — at `--t-h4`/1.12. In a four-up row it
reserves two lines whether or not it uses them, or the row reads crooked across
the middle.

The whole card is the click target, but `.card-cta` stays the one real link and
its `::after` spans the card: one tab stop, one accessible name, no nested
interactives. The focus ring moves onto the card via `:has()`, so keyboard focus
shows the area that actually responds.

Rows are four-up, divided by a hairline in the gutter drawn through the grunge
filter. The outer columns bleed to the page gutter so the row aligns with
everything above it — except in a framed row, where each card draws its own box
and every edge has to agree.

## 10. The colonnade

The page's one repeating structure: **equal columns, no gap, a hairline drawn
in the gutter.** Used at 4-up, 3-up and 2-up without changing a rule — only
`--cols`.

**Why `gap: 0`.** The divider *is* the gap. A grid gap plus a border gives two
different measures of air on one page; here the column's own `--rule-x` (32px)
padding is the air and the line sits on the column edge, so the air either side
of a divider is equal by construction.

**Why the outer columns bleed.** The first drops its left padding and the last
its right, so the row's content aligns with the heading above it and with the
page gutter. Off in a **framed** row, where each cell draws its own box and
every edge has to agree.

**The stack.** Four becomes two at ≤1080px, where a real row gap appears
because two columns no longer read as a colonnade. One column at ≤760px, where
the divider **lies down**: a vertical line between stacked blocks is nonsense.

Dividers run through the grunge filter, like every other line.

## 11. Articles

A column of prose on the page's own ground — **no box, no fill, no border.**
The measure does the containing.

- capped at 36em; an image inside it clears the measure (`.article-bleed`) —
  the prose is 36em, the picture is the column;
- paragraphs sit `--s2` apart, closer than the `--s3` the grid uses, so a run
  of prose reads as one block rather than a stack of separate things;
- a heading inside prose opens on `--s5` and the paragraph under it closes to
  `--s2`, so the heading **belongs to what follows it** instead of floating
  between two blocks;
- lists are 15px/1.45, marked with a drawn 6px dash at `--steel-35`, not a
  bullet glyph;
- a blockquote is the heading face at lede size with a 2px **drawn band** at
  its left — not a `border-left`;
- body over four lines truncates with a Read more that expands the container
  (D10). The control is a `.card-cta`, not a box.

## 12. The navbar

**Two headers, one after the other.**

1. **The masthead**, at the top and not fixed: a centred wordmark between two
   corner blocks, closed by a titles row (`.pages`) with a 2px rule above and a
   hairline below. That band measures `--rule-gap` (46px) rule-to-hairline, and
   the hero opens the same distance below it, so three bands read as one rhythm.
2. **The condensed bar** (`.topbar`), fixed, sliding down once the masthead has
   gone by: roundel and burger left, wordmark centred, controls right, and the
   section titles on a second row **below** the controls. That row is the point
   of the thing — it never folds away behind the menu, because the titles *are*
   the navigation.

**The trigger is an observer, not a scroll offset.** An IntersectionObserver
watches the masthead and fires once per crossing; a scroll handler fires every
frame and has to be told the bar's height. Condensed means *not intersecting*
**and** its bottom is above the viewport top — without the second half the bar
also appears when you bounce-scroll above the masthead.

**On phones the bar is not a scrolled state at all.** It *is* the header, from
first paint, and the masthead is not drawn. So it must never be inert — the
burger is the only navigation on the page. `inert` and `aria-hidden` are
attributes, not styles, so this is handled in JS, not CSS.

**Dismissal:** anything open closes on Escape and on a pointer down outside the
bar, and nothing may stay open behind a bar that has gone back off screen.

**The megamenu** opens from `grid-template-rows: 0fr` to `1fr` — its own
content and no further. No measured height, no max-height guess that clips a
long column.

**The burger** is a CTA like every other control, so it inherits the outline
and the sprout; it only draws its own bars. Three bars fold into an X: the
outer two cross at ±6.5px and 45°, the middle fades (D06). Its tumble twin is
suppressed — a CTA in its `on` state lifts the label out and rotates the twin
in, so with no twin an open burger tumbled its bars away and left an empty
outline.

## 13. The hero, and the shrink

> **NEW — not ported.** The shipped build swaps a masthead for a bar at a
> threshold (§12). This is a different mechanic: large and centred at the top,
> shrinking continuously as the page scrolls. It ships on the Bathurst landing
> page (`site/app/hero.css`); treat it as a proposal elsewhere.

**The hero opens large and centred.** The mark at `--mark-open`, the wordmark
at `--word-open`, the headline at `--t-display` on `.96` leading — the page
announcing itself. On a page whose header IS the bar (`.shell--bar`, no
masthead) it is the **bar's own logo** that opens large, because there is no
masthead to grow.

**One number drives everything.** `--hero-p`, 0 at the top and 1 once
`--hero-run` (= `--fold-peek`, 454px) has gone by. Every size is that number
interpolated between an open value and a shut one:

```
size = open − (open − shut) × p
```

**It is a scroll timeline, not a scroll listener.** `--hero-p` is a registered
`@property` of `<number>` syntax — a plain custom property is a string and
would jump from 0 to 1 — animated with `animation-timeline: scroll()` and
`animation-range: 0 var(--hero-run)`. No main-thread work, nothing measured in
JS. `hero.js` exists only for browsers without scroll-driven animations and is
a no-op where they are supported. It is driven on `:root`, not on `.hero`, so a
fixed bar can read it too.

**The shut values are the bar's values.** 34px roundel, 150px wordmark, 62px
bar, `--t-h2` headline — exactly what `.topbar-icon`, `.topbar-word`,
`--topbar-h` and every other section head carry. The hero settles *into* the
bar, not near it.

### Two things that bite

1. **Never drive anything that changes document height from `--hero-p`.** The
   page's top padding is the trap. Shrink it as `p` rises and the document gets
   shorter, the browser clamps `scrollY` down, `p` falls and the hero grows
   again — it settles at an equilibrium (measured: `p = 0.54`) and never
   reaches 1. A fixed bar costs the document nothing: reserve its tallest state
   once and leave it.
2. **A running animation outranks an inline custom property.** Setting
   `--hero-p` by hand to test does nothing until the animation is off.

### The one centred heading

`type.css` left-aligns every heading at ≤899px (D10). **The hero is the single
exception**, and it says so in both files. A centred mark over a left-aligned
headline reads as a mistake. Nothing else may claim this.

### Reduced motion

A shrink tied to scroll is movement the reader did not ask for. Under
`prefers-reduced-motion: reduce` the keyframes **snap** at the halfway point
instead of travelling, and the lede does not fade: the information (large at
the top, small once you are in) survives, the motion does not.

## 14. Icons

Lucide, one family, one weight. Chevrons for direction and navigation — never
arrows. An icon that is only decorative is `--steel-55`, not orange, and is
`aria-hidden`.

## 15. States and motion

Every data-driven component ships designed loading, empty, error, success and
disabled states that fit inside its own card — not as a replacement page.

One motion style for the whole build: if one thing slides, all slide; if one
fades, all fade. Durations are `--tumble` (380ms) for element state and
`--cta-draw` (450ms) for a stroke drawing in. Easing is `--ease` or
`--ease-out`, never a browser default and never a new curve.
`prefers-reduced-motion` is honoured everywhere.

## 16. Images

The same image never appears twice on one page. Imagery sits on `--plate`,
inset by `--art-inset`, cornered at `--r-art`.

## 17. Accessibility floor

AA contrast in every state · visible focus ring (`--outer-stroke` orange,
3px offset) · real semantics before ARIA · keyboard reachable in source order ·
every page, modal and popup has a visible, working back or close control,
checkout screens excepted.

---

## Checklist before any build is called done

- [ ] No hex, px font-size, radius or duration outside `tokens.css`
- [ ] No radius, border, fill or padding added to `.card` — it sits on the page's ground
- [ ] No new global `.chip`
- [ ] Headings are Book 400 unless they announce the page
- [ ] Colonnade has `gap: 0` and a drawn divider, never a border
- [ ] Nothing decorative is orange; nothing operable isn't
- [ ] No filled button, no square corner, and nothing faked with a CSS border
- [ ] Frames draw the double line; `overflow: hidden` is nowhere near one
- [ ] One main CTA per view; all seven states exist
- [ ] Checked at 375px and at desktop width
- [ ] No horizontal scroll at any viewport
- [ ] Reduced motion respected; AA contrast in every state
- [ ] Loading / empty / error states exist for anything data-driven
