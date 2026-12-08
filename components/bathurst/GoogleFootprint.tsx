"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CLIENTS,
  ELSEWHERE,
  INDUSTRIES,
  OFFICE,
  visible,
  type Client,
  type Industry,
} from "@/lib/bathurst/data";
import type { ClientPin } from "@/lib/bathurst/client-pin";
import { MAP_STYLE } from "@/lib/bathurst/map-style";
import { loadMaps } from "@/lib/bathurst/gmaps";
import ClientSheet from "./ClientSheet";
import "@/app/google-footprint.css";

/**
 * 02 · Client Map — the reference map's chrome, on Google's tiles.
 *
 * The look is the latest Bathurst build's (components/tcg/map-stage.tsx + app/map/map-only.css):
 * a cream plan of the city, the industry rail across the top, the place sheet docked inside the
 * map's own box, the operating buttons in a column on the right, the readout along the foot.
 * The pins are the reference's round icon chips, not Google's teardrops.
 *
 * What is different is underneath, and that is the point. The reference drew the ground itself —
 * a baked OSM region, a Natural Earth world, a paper-planet bend, 1,190 lines of three.js — and
 * all of it had to be kept in step with the world and with whatever device it ran on. Here Google
 * draws the ground and we draw only our own marks on top: no bake to go stale, no WebGL context
 * to lose, no projection of ours to get wrong, and the pan, zoom and Street View are the ones
 * every visitor already knows.
 *
 * CARRIED OVER FROM THE REFERENCE
 *   · the print palette, as a map style (lib/bathurst/map-style.ts)
 *   · the round pin: Sea Breeze knockout ring, hairline in the industry colour, flat on the plan
 *   · `feat: true` drawn half again as large, pulsing orange, above the others in the stack
 *   · the industry rail: solid chips, centred, scrolling sideways with paddles on phones
 *   · the docked sheet, which exists only while something is open — close it and the map is bare
 *   · the control column and the foot readout
 *
 * NOT CARRIED OVER
 *   · the edge markers for off-screen clients. The index (the ☰ control) stands in for them:
 *     every client is reachable by name, including the ones the view has lost.
 *   · the scroll-driven globe → Toronto reveal, and the compass's drag-to-rotate.
 */

/** Every client with coordinates: the Bathurst corridor plus the away ones. */
const PLACES: Client[] = [...visible(CLIENTS), ...visible(ELSEWHERE)].filter(
  (c) => typeof c.lat === "number" && typeof c.lon === "number",
);

/**
 * What the map OPENS on: the Bathurst corridor alone.
 *
 * `PLACES` is every client, the away ones included, and framing all of them put the opening
 * view out over the Atlantic with Toronto a thumbnail in the corner. On a page addressed to
 * Bathurst Street that is the wrong first thing to see.
 *
 * NOT the CLIENTS / ELSEWHERE split in data.ts -- that split is editorial, not geographic,
 * and CLIENTS already holds Montreal and Repentigny. This is distance from the corridor,
 * measured, so a client added to either list lands on the right side of it by itself.
 *
 * The away clients are not hidden: every pin is still on the map, still in the index, still
 * found by the chips. They are simply not what the map is pointed at to begin with -- zoom
 * out, or open one by name, and they are there.
 */
/** The middle of the Bathurst corridor, a little north of Bloor. */
const BATHURST = { lat: 43.72, lon: -79.42 };

/** How far from it still counts as the corridor. Richmond Hill, the furthest, is ~19 km. */
const CORRIDOR_KM = 40;

/** Equirectangular, which is exact enough at this scale and costs one cosine. */
const kmFrom = (c: Client) => {
  const x = ((c.lon! - BATHURST.lon) * Math.cos((BATHURST.lat * Math.PI) / 180) * 40075) / 360;
  const y = ((c.lat! - BATHURST.lat) * 40075) / 360;
  return Math.hypot(x, y);
};

const CORRIDOR: Client[] = PLACES.filter((c) => kmFrom(c) <= CORRIDOR_KM);

/**
 * Where the scroll reveal ENDS: Bathurst Street itself, from about Bloor up to Wilson.
 * The reveal starts wherever the opening fit put the camera (the whole corridor, greater
 * Toronto) and walks it in to here as the hero is scrolled.
 */
const BATHURST_VIEW = { lat: 43.7180, lng: -79.4185, zoom: 13.4 };

/** How much of the window's scroll the reveal takes. Mirrors --hero-open in app/hero.css. */
const REVEAL_RUN = 0.8;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** How close the map comes when a single client is opened. */
const PLACE_ZOOM = 16;

/**
 * Below this, the map's own box is too narrow for the desktop chrome: the sheet docks to the
 * foot instead of the left, the rail grows paddles, the controls move up.
 *
 * It is the map's WIDTH, never the window's, and it is the same number as the
 * `@container bmap (max-width: 760px)` blocks in app/google-footprint.css. Change one and
 * change the other.
 */
const NARROW = 760;

/** The docked sheet's width, from the map's own box — mirrors --dock-w in the stylesheet. */
const dockW = (w: number) => Math.min(400, Math.max(200, w * 0.34));

const mapsHref = (c: Client) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${c.name}, ${c.addr}`)}`;

/* 20px line glyphs — the reference's icon rules: line only, round caps, currentColor. */
const G = {
  chevL: <path d="M14 6l-6 6 6 6" />,
  chevR: <path d="M10 6l6 6-6 6" />,
  index: <path d="M4 7h16M4 12h16M4 17h16" />,
  recenter: (
    <>
      <circle cx="12" cy="12" r="3.2" />
      <circle cx="12" cy="12" r="7.5" />
      <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  expand: <path d="M4 9V4h5M20 15v5h-5M15 4h5v5M9 20H4v-5" />,
  compact: <path d="M9 4v5H4M15 20v-5h5M20 9h-5V4M4 15h5v5" />,
  minus: <path d="M5 12h14" />,
};
const Glyph = ({ g }: { g: keyof typeof G }) => (
  <svg className="bglyph" viewBox="0 0 24 24" aria-hidden="true">
    {G[g]}
  </svg>
);

/** What the sheet is showing: nothing, the index of every client, or one place. */
type Sheet = { kind: "none" } | { kind: "index" } | { kind: "place"; client: Client };

/**
 * The map box itself — the canvas, the rail, the controls and the docked sheet, with no
 * section, no head and no id. Split out of GoogleFootprint so the hero can put it in a
 * column: the section wrapper below is what used to be the whole of this file.
 *
 * It sizes itself from its OWN box, not the window (`container-type: inline-size` on .bmap
 * in app/google-footprint.css), so it is correct at any width it is given.
 */
export function BathurstMap({ revealOnScroll = false }: { revealOnScroll?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const map = useRef<google.maps.Map | null>(null);
  const pins = useRef(new Map<string, ClientPin>());
  const rail = useRef<HTMLDivElement>(null);

  /**
   * The reveal is a COURTESY, and it stops the moment the visitor touches the map. Dragging,
   * zooming, picking a chip or opening a client are all someone saying where they want to be;
   * having the page drag the camera back out from under them on the next scroll tick would be
   * the page arguing with them.
   */
  const dirty = useRef(false);

  /**
   * NARROW ONLY: the map, taken full screen.
   *
   * In a phone's column the map is a 455px window with nine categories, a client index and a
   * place sheet trying to live inside it -- readable, but not usable. Tapping it hands the
   * whole screen over; the X gives it back. While it is open the page behind does not scroll,
   * and Escape closes it, because a thing that covers the screen has to be dismissable
   * without hunting for a control.
   *
   * It is also what makes the boxed map safe to scroll past: the cover below takes the taps
   * that would otherwise land on a map the visitor is only scrolling over.
   */
  const [full, setFull] = useState(false);

  /**
   * Whether the page is in its STACKED layout — the same 899px the hero's stylesheet asks
   * about (app/hero.css).
   *
   * NOT `phone`. That one measures the map's own BOX, which is right for the chrome and
   * wrong for this: on a 1100px desktop the hero's map column is about 600px, so `phone`
   * is true while the layout is very much not stacked, and the cover would have sat over a
   * map that already expands by scroll — blocking it on exactly the widths where the
   * takeover runs. Tap-to-full-screen is what the stacked layout gets INSTEAD of that
   * takeover, so it is the layout it has to ask about.
   */
  const [stacked, setStacked] = useState(false);
  useEffect(() => {
    const q = matchMedia("(max-width: 899px)");
    const set = () => setStacked(q.matches);
    set();
    q.addEventListener("change", set);
    return () => q.removeEventListener("change", set);
  }, []);

  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const [ind, setInd] = useState<Industry | null>(null);
  const [sheet, setSheet] = useState<Sheet>({ kind: "none" });

  const open = sheet.kind === "place" ? sheet.client : null;
  const list = useMemo(() => (ind ? PLACES.filter((c) => c.ind === ind) : PLACES), [ind]);

  const chips = useMemo(() => {
    const seen = new Set<Industry>();
    for (const c of PLACES) seen.add(c.ind);
    return (Object.keys(INDUSTRIES) as Industry[]).filter((k) => seen.has(k));
  }, []);

  /**
   * The sheet needs to know which captures to show, and the frame which edge it eats.
   *
   * Measured off the MAP'S OWN BOX, not the window. This used to be
   * `matchMedia("(max-width: 760px)")` while frame() and the pan below read
   * `box.clientWidth <= 760` — two different questions that happen to agree only while the
   * map is the width of the page. In the hero the map is 3/5 of the shell, so the window
   * said desktop and the element said phone, and the chrome split down the middle.
   * One source now, and it is the same 760px the @container blocks in
   * app/google-footprint.css test, so CSS and JS cannot disagree.
   */
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setPhone(el.clientWidth <= NARROW));
    ro.observe(el);
    setPhone(el.clientWidth <= NARROW);
    return () => ro.disconnect();
  }, []);

  /**
   * THE MAPS API IS NOT FETCHED UNTIL THE MAP IS COMING UP.
   *
   * loadMaps() puts Google's own JavaScript on the page, and that is about
   * 890KB of it — util, main, common, map, marker — which was being fetched
   * on mount, at the top of the page, for a band seven screens down. It was
   * the single biggest thing the home page loaded after three.js, and on a
   * phone it competed with the hero for bandwidth and main thread.
   *
   * A screen of margin, so the tiles are drawn by the time the band arrives;
   * once near, it stays near. A reader who never scrolls that far now never
   * pays for the map at all.
   */
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /**
   * Full screen is DERIVED, not just stored: it is only ever on while the box is narrow.
   * A stored flag would need an effect to clear itself when the window grows, and that
   * effect would set state from inside an effect to undo a state it had just rendered.
   * Reading the two together means a widened window is simply no longer full screen, with
   * nothing to synchronise and no frame where the map is fixed over a desktop page.
   */
  /* Full screen is not the phone's alone any more: the control that opens it
     is in the map's own column at every width (the chrome's first button),
     so the state it drives cannot be gated on `stacked`. */
  const fullOpen = full;

  useEffect(() => {
    if (!fullOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setFull(false); };
    /* THE SCROLL LOCK, ON THE ELEMENT THAT ACTUALLY SCROLLS.

       This used to set overflow:hidden on <body> alone, which locked nothing:
       the scrolling element here is <html> (document.scrollingElement), so the
       page carried on moving behind the fixed map. Measured at 375x812 with the
       map open, one wheel gesture took the page from 6194 to 6694 -- so the
       reader closed the map somewhere else entirely from where they opened it.

       Locking <html> as well is what stops it. The previous inline values are
       kept and put back verbatim, so the stylesheet's own overflow-x:clip
       returns untouched when the map closes.

       The gutter is held open while it is locked. Hiding the scrollbar on a
       desktop narrows the viewport by its width and every centred thing on the
       page jumps sideways as the map opens; padding the difference back keeps
       the page exactly where it was. It is 0 on a phone, where the scrollbar is
       an overlay and takes no room. */
    const root = document.documentElement;
    const prev = document.body.style.overflow;
    const prevRoot = root.style.overflow;
    const prevPad = document.body.style.paddingRight;
    /* Measured BEFORE the lock, while the scrollbar is still there to measure,
       and again on every resize: a window widened past the phone breakpoint
       while the map is open goes from an overlay scrollbar worth 0 to a real
       one worth ~15px, and a gutter measured once at open time would be the
       wrong number for the rest of the session. */
    const gutter = window.innerWidth - root.clientWidth;
    document.body.style.overflow = "hidden";
    root.style.overflow = "hidden";
    const pad = (g: number) => {
      document.body.style.paddingRight = g > 0 ? `${g}px` : prevPad;
    };
    pad(gutter);
    const onResize = () => {
      /* Unlock for one frame to read the true gutter, then lock again. */
      root.style.overflow = prevRoot;
      const g = window.innerWidth - root.clientWidth;
      root.style.overflow = "hidden";
      pad(g);
    };
    window.addEventListener("resize", onResize);
    /* THE BAR HAS TO BE ON SCREEN FOR AS LONG AS THIS MAP IS.

       The full map insets itself by the bar's height precisely so the bar
       stays reachable -- it is how the reader gets out of the section. But on
       a phone the bar hides itself on the way down (./tcg/bar-on-scroll.tsx),
       so opening the map mid-scroll left the inset holding a 96px strip of
       nothing and removed the exit it was protecting.

       One attribute on <html>, read by app/sections.css, which pins --bar-vis
       to 1 while it is set. It comes off in the cleanup below, so the bar goes
       back to following the scroll the moment the map is closed -- including
       when it closes because the window was widened or Escape was pressed. */
    document.documentElement.setAttribute("data-map-full", "");
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      root.style.overflow = prevRoot;
      document.body.style.paddingRight = prevPad;
      root.removeAttribute("data-map-full");
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [fullOpen]);

  /** Previous / Next step through the clients currently on the map, wrapping round. */
  const neighbours = useCallback(
    (c: Client) => {
      if (list.length < 2) return null;
      const i = list.findIndex((x) => x.id === c.id);
      if (i < 0) return null;
      return {
        prev: list[(i - 1 + list.length) % list.length],
        next: list[(i + 1) % list.length],
      };
    },
    [list],
  );

  /**
   * Frame a set of pins — the reference's routeView()/fit().
   *
   * The padding is not even: the chrome eats three edges of the map. The rail is along the top,
   * and the sheet is a column on the left (a band at the foot on a phone), so the pins are
   * framed into what is actually left — as the reference did, "the matching pins framed in the
   * middle of the map left visible".
   */
  const frame = useCallback((only?: Client[], withSheet = false) => {
    const m = map.current;
    const el = box.current;
    if (!m || !window.google) return;
    const set = only?.length ? only : CORRIDOR;

    const b = new google.maps.LatLngBounds();
    for (const c of set) b.extend({ lat: c.lat!, lng: c.lon! });

    const w = el?.clientWidth ?? 1200;
    const phone = w <= NARROW;
    const rail = 64;                                   // the industry rail along the top
    const dock = dockW(w);
    const sheetH = Math.round((el?.clientHeight ?? 600) * 0.56);

    m.fitBounds(b, {
      top: rail + 24,
      bottom: (withSheet && phone ? sheetH : 0) + 56,
      left: (withSheet && !phone ? dock : 0) + 32,
      right: 72,                                       // the control column
    });

    // A single pin fits to a point, which Google answers with its maximum zoom. Hold it at the
    // street zoom instead, so one restaurant does not land on a roof.
    if (set.length === 1) {
      google.maps.event.addListenerOnce(m, "idle", () => {
        if ((m.getZoom() ?? 0) > PLACE_ZOOM) m.setZoom(PLACE_ZOOM);
      });
    }
  }, []);

  /* ---- build the map once, and not before it is wanted ---- */
  useEffect(() => {
    if (!near) return;
    let dead = false;
    const built = pins.current;

    loadMaps()
      .then(async () => {
        if (dead || !host.current) return;
        const { Map } = (await google.maps.importLibrary("maps")) as google.maps.MapsLibrary;
        // Imported here, not at the top of the file: the class extends google.maps.OverlayView,
        // so it cannot be evaluated until the API is on the page.
        const { ClientPin } = await import("@/lib/bathurst/client-pin");
        if (dead || !host.current) return;

        const m = new Map(host.current, {
          center: { lat: OFFICE.lat, lng: OFFICE.lon },
          zoom: 10,
          styles: MAP_STYLE,
          // The map sits in a scrolling page, so the wheel belongs to the page until the
          // visitor says otherwise: ⌘/Ctrl + wheel zooms, a click hands the wheel over, and
          // on a phone it is two fingers to pan the map and one to pan the page.
          gestureHandling: "cooperative",
          // Every control on this map is ours, in the brand's own chrome.
          disableDefaultUI: true,
          clickableIcons: false,
        });
        map.current = m;

        for (const c of PLACES) {
          const pin = new ClientPin(c, (picked) =>
            setSheet((cur) =>
              cur.kind === "place" && cur.client.id === picked.id
                ? { kind: "none" }
                : { kind: "place", client: picked },
            ),
          );
          pin.setMap(m);
          built.set(c.id, pin);
        }

        // Clicking the bare paper closes the sheet, as tapping away from a place does on any map.
        m.addListener("click", () => setSheet({ kind: "none" }));

        // The foot readout. Google has no free "what is under the middle of the view" — the
        // reference read that off its own baked world, and asking the Geocoding API would be a
        // billed request on every pan. What the visitor wants to know here is how much of the
        // footprint is in front of them, so that is what the foot says.
        setReady(true);
        frame();
      })
      .catch((e: Error) => {
        if (!dead) setFailed(e.message);
      });

    return () => {
      dead = true;
      for (const p of built.values()) p.setMap(null);
      built.clear();
      map.current = null;
    };
  }, [frame, near]);

  /* ---- the rail hides pins; it never rebuilds them ---- */
  useEffect(() => {
    if (!ready) return;
    for (const c of PLACES) pins.current.get(c.id)?.setVisible(!ind || c.ind === ind);
  }, [ind, ready]);

  /* ---- the open place: its pin turns orange, and the map flies to it ---- */
  useEffect(() => {
    if (!ready) return;
    for (const c of PLACES) pins.current.get(c.id)?.setSelected(c.id === open?.id);
    const m = map.current;
    const el = box.current;
    if (!m || !open) return;
    m.panTo({ lat: open.lat!, lng: open.lon! });
    if ((m.getZoom() ?? 0) < PLACE_ZOOM) m.setZoom(PLACE_ZOOM);

    // The sheet is docked INSIDE the map, so centring on the pin parks it underneath the sheet
    // that was just opened to describe it. The view is shifted by half the sheet, into whatever
    // the sheet leaves: the band to its right on a desktop, the band above it on a phone.
    // panBy moves the centre, so the sign is inverted — the content goes the other way.
    if (el) {
      const phone = el.clientWidth <= NARROW;
      const dx = phone ? 0 : -Math.round(dockW(el.clientWidth) / 2);
      // the phone sheet is 72% of the map, so the pin is pushed up into the band it leaves
      const dy = phone ? Math.round(el.clientHeight * 0.33) : 0;
      // next frame, so it rides after panTo rather than racing it
      const id = requestAnimationFrame(() => m.panBy(dx, dy));
      return () => cancelAnimationFrame(id);
    }
  }, [open, ready]);

  /* Full screen and back is a change of BOX, and the view that framed the old one does not
     fit the new one. Re-fit on the next frame, once the box has actually been laid out. */
  useEffect(() => {
    if (!ready) return;
    const id = requestAnimationFrame(() => frame(ind ? list : CORRIDOR));
    return () => cancelAnimationFrame(id);
  }, [fullOpen, ready, ind, list, frame]);

  /**
   * Picking a chip. The filter and the open place change together, in the one event, so a
   * client filtered off the map can never be left open in the sheet behind it.
   */
  const pickChip = useCallback(
    (next: Industry | null) => {
      dirty.current = true;
      setInd(next);
      // The reference's chips do not only hide pins — they re-frame the map on what is left,
      // the way a Google Maps search does: the open place closes, and the matching pins are
      // brought into the middle of the map. "All clients" goes back to the whole footprint.
      setSheet((cur) => (cur.kind === "place" ? { kind: "none" } : cur));
      // A chip frames what it matches, anywhere; "All clients" goes back to the corridor.
      const keep = next ? PLACES.filter((c) => c.ind === next) : CORRIDOR;
      frame(keep, false);
    },
    [frame],
  );

  /** The paddles: the rail scrolls by roughly a screen of chips. */
  const nudge = (dir: -1 | 1) => rail.current?.scrollBy({ left: dir * 180, behavior: "smooth" });

  const zoom = (by: 1 | -1) => {
    const m = map.current;
    dirty.current = true;
    if (m) m.setZoom((m.getZoom() ?? 10) + by);
  };

  /**
   * The scroll reveal: the map walks in from the opening fit to Bathurst Street as the hero's
   * stage is scrolled, so the takeover arrives somewhere rather than just getting bigger.
   *
   * The start is read ONCE, on the first tick, rather than captured when the effect runs:
   * fitBounds animates, so the camera at mount is not the camera the opening fit settles on.
   * Camera work is `moveCamera` on a requestAnimationFrame, which takes a fractional zoom and
   * does not fight the scroll the way an animated panTo/setZoom pair would.
   */
  useEffect(() => {
    if (!revealOnScroll || !ready) return;
    const m = map.current;
    if (!m) return;

    /* The reveal belongs to the hero's STAGE, so it runs exactly where the stage
       does: the desktop split at any height, and the stacked one only where there
       is room for it (app/hero.css — `(min-width: 900px)` and
       `(max-width: 899px) and (min-height: 680px)`). Where there is no stage the map
       is an ordinary block that scrolls past, and walking its camera in while it
       leaves the screen is motion with nothing to say. */
    const staged = matchMedia("(min-width: 900px), (min-height: 680px)");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    if (!staged.matches || still.matches) return;

    let from: { lat: number; lng: number; zoom: number } | null = null;
    let raf = 0;

    /* The run is measured against a HELD height, not a live `innerHeight`.
       The address bar collapsing mid-scroll would otherwise shrink the
       divisor and snap the camera — a lat/lng/zoom lerp, so the map visibly
       jerks toward Bathurst without the reader moving. Refreshed only on a
       width change (rotation), never on the height-only resize the bar
       causes. Same fix as components/tcg/stage.tsx. */
    let vh = window.innerHeight;
    let lastW = window.innerWidth;

    const tick = () => {
      raf = 0;
      if (dirty.current) return;
      const c = m.getCenter();
      const z = m.getZoom();
      if (!from) {
        if (!c || z == null) return;
        from = { lat: c.lat(), lng: c.lng(), zoom: z };
      }
      const p = Math.min(1, Math.max(0, window.scrollY / (vh * REVEAL_RUN)));
      m.moveCamera({
        center: {
          lat: lerp(from.lat, BATHURST_VIEW.lat, p),
          lng: lerp(from.lng, BATHURST_VIEW.lng, p),
        },
        zoom: lerp(from.zoom, BATHURST_VIEW.zoom, p),
      });
    };

    const onScroll = () => {
      if (dirty.current || raf) return;
      raf = requestAnimationFrame(tick);
    };

    const onResize = () => {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      vh = window.innerHeight;
      onScroll();
    };

    // The opening fit is still animating at `ready`; let it land before the start is read.
    const settle = window.setTimeout(onScroll, 700);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    const drag = m.addListener("dragstart", () => { dirty.current = true; });

    return () => {
      window.clearTimeout(settle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
      drag.remove();
    };
  }, [revealOnScroll, ready]);

  return (
    <div
      ref={box}
      /* `is-narrow` carries the SAME measurement the @container blocks use,
         out to the element itself. It has to: `.bmap` declares
         `container-name: bmap`, and an element is never a query container for
         its OWN styles — only for its descendants'. So every rule inside
         `@container bmap` that targets `.bmap` itself has always been dead,
         while the ones targeting `.bmap-*` children worked. That is why the
         narrow map never took its narrow height and the controls never took
         their 44px touch target. app/google-footprint.css, "A NARROW MAP". */
      className={`bmap${phone ? " is-narrow" : ""}${sheet.kind !== "none" ? " is-open" : ""}${fullOpen ? " is-full" : ""}`}
    >
      <div ref={host} className="bmap-canvas" role="application" aria-label="Map of our clients" />

      {!ready && !failed && <p className="bmap-state">Mapping our community…</p>}
      {failed && (
        <div className="bmap-state bmap-state--bad">
          <p>The map could not load ({failed}). Every client, in Google Maps:</p>
          <ul>
            {PLACES.map((c) => (
              <li key={c.id}>
                <a href={mapsHref(c)} target="_blank" rel="noreferrer">
                  {c.name}
                </a>{" "}
                — {c.addr}
              </li>
            ))}
          </ul>
        </div>
      )}

      {ready && (
        <>
          {/* ---- the industry rail, across the top of the map ---- */}
          <div className="bmap-rail">
            <button
              type="button"
              className="bbtn bbtn-paddle"
              onClick={() => nudge(-1)}
              aria-label="Previous categories"
            >
              <Glyph g="chevL" />
            </button>
            <div className="bmap-chips" ref={rail} role="group" aria-label="Filter by industry">
              <button
                type="button"
                className={`bchip${ind === null ? " is-on" : ""}`}
                aria-pressed={ind === null}
                onClick={() => pickChip(null)}
              >
                All Clients
              </button>
              {chips.map((k) => (
                <button
                  key={k}
                  type="button"
                  className={`bchip${ind === k ? " is-on" : ""}`}
                  aria-pressed={ind === k}
                  style={{ "--ind": INDUSTRIES[k].color } as React.CSSProperties}
                  onClick={() => pickChip(ind === k ? null : k)}
                >
                  <span className="bchip-dot" aria-hidden="true" />
                  {INDUSTRIES[k].chip}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="bbtn bbtn-paddle"
              onClick={() => nudge(1)}
              aria-label="More categories"
            >
              <Glyph g="chevR" />
            </button>
          </div>

          {/* ---- narrow and boxed: the whole map is one control ---- */}
          {/* A real button over the canvas, not a click handler on the map: it is reachable
              by keyboard, it says what it does, and it stops a one-finger drag meant for the
              page from being read as a pan. It is gone the moment the map is full screen. */}
          {stacked && !fullOpen && (
            <button
              type="button"
              className="bmap-cover"
              onClick={() => setFull(true)}
              aria-label="Open the map full screen"
            >
              <span className="bmap-cover-tag">
                <Glyph g="expand" /> Tap to explore the map
              </span>
            </button>
          )}

          {/* ---- the control column ---- */}
          <div className="bmap-ctrls">
            {/* Full screen, and back out of it. One button, two states: the
                map is either the window or the box it sits in. It replaces the
                index sheet's toggle, which answered a question the chips and
                the pins already answer. */}
            <button
              type="button"
              className={`bbtn${fullOpen ? " is-on" : ""}`}
              onClick={() => { setSheet({ kind: "none" }); setFull((v) => !v); }}
              aria-pressed={fullOpen}
              aria-label={fullOpen ? "Leave the full screen map" : "Open the map full screen"}
              title={fullOpen ? "Leave full screen" : "Full screen"}
            >
              <Glyph g={fullOpen ? "compact" : "expand"} />
            </button>
            <button
              type="button"
              className="bbtn"
              onClick={() => { setSheet({ kind: "none" }); frame(ind ? list : CORRIDOR); }}
              aria-label={ind ? `Frame every ${INDUSTRIES[ind].chip.toLowerCase()}` : "Frame every client"}
              title={ind ? `Frame every ${INDUSTRIES[ind].chip.toLowerCase()}` : "Frame every client"}
            >
              <Glyph g="recenter" />
            </button>
            <div className="bzoom" role="group" aria-label="Zoom">
              <button type="button" onClick={() => zoom(1)} aria-label="Zoom in">
                <Glyph g="plus" />
              </button>
              <i aria-hidden="true" />
              <button type="button" onClick={() => zoom(-1)} aria-label="Zoom out">
                <Glyph g="minus" />
              </button>
            </div>
          </div>

          {/* ---- the docked sheet: nothing until something is open ---- */}
          {sheet.kind !== "none" && (
            <aside
              className={`bmap-panel bmap-panel--${sheet.kind}`}
              aria-label={sheet.kind === "index" ? "Every client" : sheet.client.name}
            >
              <div className="bsheet">
                {sheet.kind === "index" ? (
                  <>
                    <header className="bsheet-h">
                      <p className="bsheet-eyebrow">{ind ? INDUSTRIES[ind].name : "Every client"}</p>
                      <h3 className="bsheet-t">{list.length} businesses</h3>
                    </header>
                    <ul className="bsheet-list">
                      {list.map((c) => (
                        <li key={c.id}>
                          <button
                            type="button"
                            className="brow"
                            onClick={() => setSheet({ kind: "place", client: c })}
                          >
                            <span
                              className="brow-dot"
                              style={{ background: INDUSTRIES[c.ind].color }}
                              aria-hidden="true"
                            />
                            <span className="brow-txt">
                              <b>{c.name}</b>
                              <small>{c.addr}</small>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <>
                    <header className="bsheet-h bsheet-h--place">
                      <button
                        type="button"
                        className="bsheet-back"
                        onClick={() => setSheet({ kind: "index" })}
                      >
                        <Glyph g="chevL" /> Every client
                      </button>
                      <p
                        className="bsheet-eyebrow"
                        style={{ color: INDUSTRIES[sheet.client.ind].color }}
                      >
                        {INDUSTRIES[sheet.client.ind].name}
                      </p>
                    </header>
                    <div className="bsheet-body">
                      <ClientSheet
                        /* a new client is a new sheet: the key resets its tab, its clip and
                           its photo viewer without an effect that chases the prop */
                        key={sheet.client.id}
                        client={sheet.client}
                        phone={phone}
                        onOpen={(c) => setSheet({ kind: "place", client: c })}
                        neighbours={neighbours(sheet.client)}
                      />
                    </div>
                  </>
                )}
              </div>

              {/* the only control that closes the sheet, as the reference's edge tab was */}
              <button
                type="button"
                className="bmap-edgetab"
                onClick={() => setSheet({ kind: "none" })}
                aria-label="Close the panel"
              >
                <Glyph g="chevL" />
              </button>
            </aside>
          )}
      </>
    )}
    </div>
  );
}

/**
 * The map as its own section — the house head above the map box.
 *
 * The Bathurst campaign page no longer renders this: the map moved into the hero
 * (app/page.tsx, app/hero.css), where it sits in columns 3–5 beside the headline, and the
 * `#footprint` section and its nav entry went with it. Kept, and kept exported, because it
 * is the only record of what that section was, and because any other page that wants the
 * map with a head of its own wants exactly this.
 */
export default function GoogleFootprint() {
  return (
    <section className="sec gf" id="footprint" aria-labelledby="footprint-h">
      {/* The house section head (app/globals.css, .sec-head): the grunge rule, then the
          heading on the page's own scale. The map section used to carry its own centred
          head; it reads as part of the build now. */}
      <div className="sec-head">
        <h2 id="footprint-h">Forty businesses, one corridor — and a few much further out.</h2>
      </div>
      <BathurstMap />
    </section>
  );
}
