/* ============================================================================
   TCG Bathurst — the hero shrink, fallback only.

   Browsers that support scroll-driven animations need NOTHING from this file:
   hero.css drives --hero-p on a scroll timeline, off the compositor. This is
   for the ones that don't (Safari ≤ 17, Firefox without the flag).

     <script type="module">
       import { mountHero } from '/brand/hero.js';
       mountHero();
     </script>

   Calling it on a supporting browser is a no-op, so it is safe to call always.
   ========================================================================== */

const SUPPORTED = CSS.supports('animation-timeline: scroll()');

export function mountHero({ root = document, selector = '.hero' } = {}) {
  if (SUPPORTED) return { supported: true, stop() {} };

  const hero = root.querySelector(selector);
  if (!hero || hero.dataset.heroMounted) return { supported: false, stop() {} };
  hero.dataset.heroMounted = '1';

  /* Tells hero.css to stand down, so the two paths can never both run. */
  document.documentElement.dataset.heroJs = '1';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  const run = () => {
    const v = getComputedStyle(hero).getPropertyValue('--hero-run').trim();
    /* --hero-run resolves to a length; read it off a probe so a clamp() or a
       var() chain is resolved by the browser rather than parsed here. */
    const probe = document.createElement('div');
    probe.style.cssText = `position:absolute;visibility:hidden;height:${v || '454px'}`;
    hero.appendChild(probe);
    const px = probe.offsetHeight || 454;
    probe.remove();
    return px;
  };

  let distance = run();
  let ticking = false;

  const write = () => {
    ticking = false;
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    let p = distance ? Math.min(1, Math.max(0, y / distance)) : 0;
    /* Same answer as the reduced-motion keyframes in hero.css: snap, don't
       travel. */
    if (reduced.matches) p = p < 0.5 ? 0 : 1;
    document.documentElement.style.setProperty('--hero-p', String(p));
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(write);
  };

  const onResize = () => { distance = run(); write(); };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  reduced.addEventListener('change', write);
  write();

  return {
    supported: false,
    stop() {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      reduced.removeEventListener('change', write);
      delete document.documentElement.dataset.heroJs;
    },
  };
}

export default mountHero;
