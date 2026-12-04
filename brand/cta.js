/* ============================================================================
   TCG Bathurst — the sprouting outline, framework-free.

   A straight port of site/components/tcg/{sprout,frame,use-box,grunge}.tsx:
   same geometry, same seeds, same tokens, same grunge filter. The React app
   keeps using its own components; this is for every other build — a WordPress
   theme, a Shopify section, an Astro island, a one-file mockup.

     <script type="module">
       import { mountCtas } from '/brand/cta.js';
       mountCtas();
     </script>

   mountCtas() is idempotent and re-runnable: call it again after injecting
   markup, or pass a root. It observes each control's border box, so a CTA that
   changes size redraws itself.
   ========================================================================== */

/** The three stroke tokens the line system draws with. */
export const TOK = { so: 1.5, si: 0.5, gap: 4 };

const NS = 'http://www.w3.org/2000/svg';

/** A rounded rect as a path, inset from the box by `inset`. */
export function rrect(W, H, R, inset) {
  const r = Math.max(0, Math.min(R, H / 2, W / 2) - inset);
  const k = inset;
  const cx = W / 2;
  return `M${cx} ${k}H${W - k - r}A${r} ${r} 0 0 1 ${W - k} ${k + r}V${H - k - r}A${r} ${r} 0 0 1 ${W - k - r} ${H - k}H${k + r}A${r} ${r} 0 0 1 ${k} ${H - k - r}V${k + r}A${r} ${r} 0 0 1 ${k + r} ${k}Z`;
}

/**
 * One seed per ~70px of perimeter, 3–7 of them, evenly spaced from a random
 * start and jittered ±30% of the spacing, so no two outlines sprout alike.
 */
export function makeSeeds(w, h, r, underline) {
  if (!w || !h) return { inner: '', outer: '', seeds: [] };
  const { so, si, gap } = TOK;
  /* The underline is one straight run along the bottom edge in place of the
     rounded rect. The seed maths is path-agnostic — it works on a normalised
     pathLength — so the line grows from the same several points and closes the
     same way the outline does. There is no resting line. */
  const inner = underline ? '' : rrect(w, h, r, so + gap + si / 2);
  const outer = underline
    ? `M${so / 2} ${h - so / 2}H${w - so / 2}`
    : rrect(w, h, r, so / 2);
  const R = Math.max(0, Math.min(r, h / 2, w / 2) - so / 2);
  const per = underline
    ? w - so
    : 2 * (w - so - 2 * R) + 2 * (h - so - 2 * R) + 2 * Math.PI * R;
  const n = Math.max(3, Math.min(7, Math.round(per / 70)));
  const step = 1 / n;
  const start = Math.random();
  const pts = Array.from(
    { length: n },
    (_, k) => start + k * step + (Math.random() - 0.5) * 0.6 * step,
  );
  const seeds = pts.map((sd, k) => {
    const prev = k ? pts[k - 1] : pts[n - 1] - 1;
    const next = k < n - 1 ? pts[k + 1] : pts[0] + 1;
    const from = (prev + sd) / 2;
    const to = (sd + next) / 2;
    const len = Math.min(1, to - from + 0.002);
    const seed = ((sd % 1) + 1) % 1;
    return { seed, from: seed - (sd - from), len, rest: 1 - len, delay: Math.round(Math.random() * 90) };
  });
  return { inner, outer, seeds };
}

/**
 * The grunge filter, referenced by every drawn line as filter: url(#grunge).
 * It must exist exactly once per document.
 */
export function ensureGrunge(doc = document) {
  if (doc.getElementById('grunge')) return;
  const svg = doc.createElementNS(NS, 'svg');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.style.position = 'absolute';
  svg.innerHTML =
    '<filter id="grunge" x="-5%" y="-20%" width="110%" height="140%">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="4" result="warp"/>' +
    '<feDisplacementMap in="SourceGraphic" in2="warp" scale="1.8" xChannelSelector="R" yChannelSelector="G" result="rough"/>' +
    '<feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="11" result="grain"/>' +
    '<feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.4 0 0 0 -0.4" result="speckle"/>' +
    '<feComposite in="rough" in2="speckle" operator="in"/>' +
    '</filter>';
  doc.body.appendChild(svg);
}

function draw(el, svg, underline, withInner) {
  /* Whole pixels on purpose: the seeds are regenerated whenever the box
     changes, so a sub-pixel measurement reshuffles the dashes and the outline
     visibly jumps — which is what made buttons flicker inside an animating
     sticky bar. */
  const w = Math.round(el.offsetWidth) + 2 * TOK.so;
  const h = Math.round(el.offsetHeight) + 2 * TOK.so;
  const r = Math.round(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0) + TOK.so;
  if (!w || !h) return;

  const geom = makeSeeds(w, h, r, underline);
  const g = svg.firstChild;
  g.textContent = '';

  if (withInner && geom.inner) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('class', 'inner');
    p.setAttribute('d', geom.inner);
    g.appendChild(p);
  }
  for (const s of geom.seeds) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('class', 'outer');
    p.setAttribute('pathLength', '1');
    p.setAttribute('d', geom.outer);
    p.style.setProperty('--seed', s.seed);
    p.style.setProperty('--from', s.from);
    p.style.setProperty('--len', s.len);
    p.style.setProperty('--rest', s.rest);
    p.style.setProperty('--delay', `${s.delay}ms`);
    g.appendChild(p);
  }
}

/**
 * Mount every .sprout under `root` that is not mounted already.
 * Opt a control out of the resting hairline with data-inner="false"
 * (the underline variant has none by definition).
 */
export function mountCtas(root = document) {
  ensureGrunge(root.ownerDocument || document);

  for (const el of root.querySelectorAll('.sprout')) {
    if (el.dataset.sprouted) continue;
    el.dataset.sprouted = '1';

    const underline = el.classList.contains('underlined');
    const withInner = !underline && el.dataset.inner !== 'false';

    let svg = el.querySelector(':scope > svg.stroke');
    if (!svg) {
      svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'stroke');
      svg.setAttribute('aria-hidden', 'true');
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('filter', 'url(#grunge)');
      svg.appendChild(g);
      el.prepend(svg);
    }

    const on = () => el.classList.add('on');
    const off = () => el.classList.remove('on');
    el.addEventListener('pointerenter', on);
    el.addEventListener('pointerleave', off);
    el.addEventListener('focus', on);
    el.addEventListener('blur', off);

    /* A disabled control answers the press with a reason rather than swallowing
       it — which is the whole point of aria-disabled over the native attribute. */
    el.addEventListener('click', (e) => {
      if (el.getAttribute('aria-disabled') !== 'true') return;
      e.preventDefault();
      const why = el.parentElement && el.parentElement.querySelector('.why');
      if (why) why.hidden = false;
    });

    const ro = new ResizeObserver(() => draw(el, svg, underline, withInner));
    ro.observe(el);
    draw(el, svg, underline, withInner);
  }
}

export default mountCtas;
