/* ============================================================================
   TCG Bathurst — the navbar mechanic, framework-free.
   A port of site/components/tcg/topbar.tsx.

     <script type="module">
       import { mountNav } from '/brand/nav.js';
       mountNav();
     </script>

   Expects:
     #mast-block        the masthead block the observer watches
     .topbar            the fixed bar (data-stuck is written here)
     .burger            the menu button (gets .is-open, aria-expanded)
     .megamenu          the panel (data-open)

   Options: { always: true } for a page that has no masthead, so the bar is the
   header from first paint; { compactAt: '(max-width: 900px)' } for the width
   below which the same is true.
   ========================================================================== */

export function mountNav({
  root = document,
  always = false,
  compactAt = '(max-width: 900px)',
} = {}) {
  const bar = root.querySelector('.topbar');
  if (!bar || bar.dataset.navMounted) return;
  bar.dataset.navMounted = '1';

  const burger = bar.querySelector('.burger');
  const menu = bar.querySelector('.megamenu');

  let stuck = false;
  let compact = false;
  let open = false;

  /* The bar is shown when it IS the header (phones, or a page with no
     masthead) or once the masthead has gone. Everything keys off `shown`,
     never off `stuck` alone. */
  const shown = () => stuck || compact || always;

  const setOpen = (v) => {
    open = v;
    if (burger) {
      burger.classList.toggle('is-open', v);
      burger.setAttribute('aria-expanded', v ? 'true' : 'false');
    }
    if (menu) menu.dataset.open = v ? 'true' : 'false';
  };

  const sync = () => {
    bar.dataset.stuck = shown() ? 'true' : 'false';
    /* Not inert on a phone: the burger behind it is the only navigation on the
       page. `inert` and `aria-hidden` are attributes, not styles, so CSS
       cannot reach them — this has to be done here. */
    if (shown()) bar.removeAttribute('inert');
    else bar.setAttribute('inert', '');
  };

  /* --- is it the header? ------------------------------------------------ */
  const mq = window.matchMedia(compactAt);
  const onMq = () => { compact = mq.matches; sync(); };
  mq.addEventListener('change', onMq);
  onMq();

  /* --- has the masthead gone? ------------------------------------------- */
  const mark = root.getElementById
    ? root.getElementById('mast-block')
    : document.getElementById('mast-block');

  if (mark) {
    const io = new IntersectionObserver(
      ([e]) => {
        /* Both halves matter. Without the bottom test the bar also appears
           when the page is scrolled ABOVE the masthead by a bounce. */
        const condensed = !e.isIntersecting && e.boundingClientRect.bottom <= 0;
        stuck = condensed;
        // Nothing may stay open behind a bar that has gone back off screen.
        if (!condensed) setOpen(false);
        sync();
      },
      { threshold: 0 },
    );
    io.observe(mark);
  } else {
    /* No masthead on the page: the bar is the header. */
    stuck = true;
    sync();
  }

  /* --- the menu --------------------------------------------------------- */
  if (burger) {
    burger.setAttribute('aria-expanded', 'false');
    burger.addEventListener('click', (e) => {
      e.preventDefault();
      setOpen(!open);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) setOpen(false);
  });
  document.addEventListener('pointerdown', (e) => {
    if (!open) return;
    if (bar.contains(e.target)) return;
    setOpen(false);
  });

  setOpen(false);
  sync();
  return { close: () => setOpen(false) };
}

export default mountNav;
