# `brand/` — the style guide every build follows

One folder, stack-agnostic. Whatever gets built next — a Next app, a Vite page,
a WordPress theme, a Shopify section, a Framer block, a single HTML mockup, a
poster, a PDF, an email — it starts here and does not restate any value.

## Files

| File | For |
|---|---|
| `fonts.css` | The five Cheltenham cuts + Slowly Signature, pointed at `fonts/`. Import first. |
| `fonts/` | The licensed `.woff2` files themselves. |
| `tokens.json` | **Source of truth.** Every other file follows it. |
| `tokens.css` | Plain CSS custom properties. Works in any build, no tooling. |
| `type.css` | The heading hierarchy **in usage** — weight, leading, measure, phone sizes. |
| `base.css` | Optional element defaults + primitives (`.shell`, `.chip`, `.card`, `.frame`, rules). |
| `cta.css` | The CTA. Not a border — a drawn, sprouting outline. |
| `cta.js` | The geometry behind it, framework-free. Ported from the React components. |
| `frame.css` | The line system — the **double border**, `.single`, `.hair`, `.accent`. |
| `grid.css` | The **colonnade** (equal columns, drawn dividers) and article formatting. |
| `nav.css` | The **navbar mechanic** — masthead, condensed bar, megamenu, burger. |
| `hero.css` | The hero: large and centred, shrinking on scroll. **New, not ported.** |
| `hero.js` | Fallback for browsers without scroll-driven animations. No-op elsewhere. |
| `logo/` | The roundel and wordmark SVGs. |
| `nav.js` | The observer that reveals the bar, and the menu's open/close. |
| `frame.js` | Draws those lines. Shares the stroke tokens and grunge filter with `cta.js`. |
| `tailwind.theme.css` | Tailwind v4 `@theme` bridge — utilities from the same tokens. No config file. |
| `tokens.js` | ESM export for CSS-in-JS, canvas/WebGL, charts, PDF/email renderers. |
| `RULES.md` | The rules. Non-negotiable, whatever the stack. |
| `index.html` | The visual guide. **Serve it** (see below) — `cta.js` is an ES module, so `file://` won't load it. |

## Using it

**Plain CSS / HTML / WordPress / anything**

```html
<link rel="stylesheet" href="/brand/fonts.css">
<link rel="stylesheet" href="/brand/tokens.css">
<link rel="stylesheet" href="/brand/type.css">
<link rel="stylesheet" href="/brand/base.css">
<link rel="stylesheet" href="/brand/cta.css">
<link rel="stylesheet" href="/brand/frame.css">
<link rel="stylesheet" href="/brand/grid.css">
<link rel="stylesheet" href="/brand/nav.css">
<script type="module">
  import { mountCtas } from '/brand/cta.js';
  import { mountFrames } from '/brand/frame.js';
  import { mountNav } from '/brand/nav.js';
  import { mountHero } from '/brand/hero.js';
  mountCtas();
  mountFrames();
  mountNav();          // only on a page that has a .topbar
  mountHero();         // no-op where scroll-driven animations are supported
</script>
```

Write a CTA as the element, the two label spans, and nothing else —
`mountCtas()` builds the SVG and wires the states:

```html
<button class="sprout btn primary">
  <span class="label" aria-hidden="true">
    <span>Book an assessment</span>
    <span>Book an assessment</span>
  </span>
</button>
```

**Next / Vite / Astro, Tailwind v4**

```css
@import "../../brand/fonts.css";
@import "tailwindcss";
@import "../../brand/tokens.css";
@import "../../brand/tailwind.theme.css";
@import "../../brand/cta.css";
@import "../../brand/frame.css";
@import "../../brand/grid.css";
@import "../../brand/nav.css";
@import "../../brand/type.css";
@import "../../brand/hero.css";
```

The Next app already has its own React CTA at
`site/components/tcg/cta.tsx` — same classes, same tokens, same geometry.
It doesn't need `cta.js` or `frame.js`.

**JS / TS**

```js
import tokens, { color, type, space } from '../../brand/tokens.js';
```

## The one condition

Write against the variables, never against the values. If a build needs a colour,
a size, a radius, a duration or a spacing step that is not in `tokens.json`, that
is a brand decision, not a build decision: it gets added here first, version
bumped, and then used. A literal in a component is a bug.

## Fonts

The licensed faces live here, in `fonts/`, and `fonts.css` declares them with
paths relative to itself — so the folder renders on-brand wherever it is
dropped, including opened straight off disk. **Import `fonts.css` before
`tokens.css`.**

- **Cheltenham Condensed** — Light, Light Italic, Book, Book Italic, Bold. Licensed; bundled.
- **Slowly Signature** — signature lines only. Licensed; bundled.
- **Jost** — body. A Google face, deliberately *not* bundled. Take it from a
  framework loader (`next/font/google`, as `site/app/layout.tsx` does), self-host
  it, or uncomment the CDN import at the foot of `fonts.css`. Weights 300/400/500/600,
  each with its italic.

The licence covers this project. Don't serve these files from a public path for
anything outside it.

## Viewing the guide

```
python -m http.server 3180 --directory brand
```

then open `http://localhost:3180`. There's a `brand-guide` entry in
`.claude/launch.json` that does the same thing. It needs a server only because
the CTA script is an ES module; everything else in the folder works off disk.

## Changing it

1. Edit `tokens.json`.
2. Mirror the change into `tokens.css`, `tailwind.theme.css`, `tokens.js`.
3. Bump `$version` in `tokens.json` and the version line in `RULES.md`.
4. Note what moved and why in the commit.

Removing a rule is a decision taken deliberately, with a reason — never to make
a failing check pass.
