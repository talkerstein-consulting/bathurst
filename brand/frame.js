/* ============================================================================
   TCG Bathurst — the line system, framework-free.

   A port of site/components/tcg/frame.tsx (the `Lines` component), sharing the
   stroke tokens and the grunge filter with cta.js.

     <script type="module">
       import { mountFrames } from '/brand/frame.js';
       mountFrames();
     </script>

   Markup — you write the box, this draws its lines:

     <div class="frame pad">…</div>          double line
     <div class="single pad">…</div>         one line
     <div class="single hair pad">…</div>    one hairline
     <div class="frame accent pad">…</div>   orange; operable things only

   mountFrames() is idempotent and re-runnable. Each box is observed, so one
   that changes size redraws its lines.
   ========================================================================== */

import { TOK, ensureGrunge } from './cta.js';

const NS = 'http://www.w3.org/2000/svg';

/**
 * The two rects. `single` draws one line instead of the pair; `hair` makes that
 * single line a hairline.
 *
 * Drawn at the measured box EXACTLY — w, h and r as read. The measured box is
 * already the border box and .lines spans that same border box, so inflating
 * by the outer stroke here draws every rect 1.5px past the right and bottom
 * edges while the top and left sit correct, which is what puts a hover sprout
 * out of register with the resting line on two sides.
 */
export function drawLines(svg, w, h, r, single, hair) {
  const { so, si, gap } = TOK;
  const g = svg.firstChild;
  g.textContent = '';
  if (!w || !h) return;

  const R = Math.min(r, h / 2, w / 2);
  const rect = (cls, inset) => {
    const el = document.createElementNS(NS, 'rect');
    el.setAttribute('class', cls);
    el.setAttribute('x', inset);
    el.setAttribute('y', inset);
    el.setAttribute('width', Math.max(0, w - 2 * inset));
    el.setAttribute('height', Math.max(0, h - 2 * inset));
    el.setAttribute('rx', Math.max(0, R - inset));
    g.appendChild(el);
  };

  if (!single) rect('o', so / 2);
  rect('i', single ? (hair ? 1 : so) / 2 : so + gap + si / 2);
}

/** Mount every .frame and .single under `root` that is not mounted already. */
export function mountFrames(root = document) {
  ensureGrunge(root.ownerDocument || document);

  for (const el of root.querySelectorAll('.frame, .single')) {
    if (el.dataset.framed) continue;
    el.dataset.framed = '1';

    const single = el.classList.contains('single');
    const hair = el.classList.contains('hair');

    let svg = el.querySelector(':scope > svg.lines');
    if (!svg) {
      svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'lines');
      svg.setAttribute('aria-hidden', 'true');
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('filter', 'url(#grunge)');
      svg.appendChild(g);
      el.prepend(svg);
    }

    /* Whole pixels, for the same reason the CTA rounds: a sub-pixel measurement
       makes the geometry twitch on every frame of an animating ancestor. */
    const redraw = () => {
      const w = Math.round(el.offsetWidth) + (single ? 0 : 2 * TOK.so);
      const h = Math.round(el.offsetHeight) + (single ? 0 : 2 * TOK.so);
      const r =
        Math.round(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0) +
        (single ? 0 : TOK.so);
      drawLines(svg, w, h, r, single, hair);
    };

    new ResizeObserver(redraw).observe(el);
    redraw();
  }
}

export default mountFrames;
