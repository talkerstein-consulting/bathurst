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

/** How close the map comes when a single client is opened. */
const PLACE_ZOOM = 16;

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
  minus: <path d="M5 12h14" />,
};
const Glyph = ({ g }: { g: keyof typeof G }) => (
  <svg className="bglyph" viewBox="0 0 24 24" aria-hidden="true">
    {G[g]}
  </svg>
);

/** What the sheet is showing: nothing, the index of every client, or one place. */
type Sheet = { kind: "none" } | { kind: "index" } | { kind: "place"; client: Client };

export default function GoogleFootprint() {
  const host = useRef<HTMLDivElement>(null);
  const map = useRef<google.maps.Map | null>(null);
  const pins = useRef(new Map<string, ClientPin>());
  const rail = useRef<HTMLDivElement>(null);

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

  /** The sheet needs to know which captures to show, and the frame which edge it eats. */
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const q = matchMedia("(max-width: 760px)");
    const set = () => setPhone(q.matches);
    set();
    q.addEventListener("change", set);
    return () => q.removeEventListener("change", set);
  }, []);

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
    const box = host.current;
    if (!m || !window.google) return;
    const set = only?.length ? only : PLACES;

    const b = new google.maps.LatLngBounds();
    for (const c of set) b.extend({ lat: c.lat!, lng: c.lon! });

    const phone = (box?.clientWidth ?? 1200) <= 760;
    const rail = 64;                                   // the industry rail along the top
    const dock = Math.min(400, Math.max(260, (box?.clientWidth ?? 1200) * 0.34));
    const sheetH = Math.round((box?.clientHeight ?? 600) * 0.56);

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

  /* ---- build the map once ---- */
  useEffect(() => {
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
  }, [frame]);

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
    const box = host.current;
    if (!m || !open) return;
    m.panTo({ lat: open.lat!, lng: open.lon! });
    if ((m.getZoom() ?? 0) < PLACE_ZOOM) m.setZoom(PLACE_ZOOM);

    // The sheet is docked INSIDE the map, so centring on the pin parks it underneath the sheet
    // that was just opened to describe it. The view is shifted by half the sheet, into whatever
    // the sheet leaves: the band to its right on a desktop, the band above it on a phone.
    // panBy moves the centre, so the sign is inverted — the content goes the other way.
    if (box) {
      const phone = box.clientWidth <= 760;
      const dock = Math.min(400, Math.max(260, box.clientWidth * 0.34));
      const dx = phone ? 0 : -Math.round(dock / 2);
      // the phone sheet is 72% of the map, so the pin is pushed up into the band it leaves
      const dy = phone ? Math.round(box.clientHeight * 0.33) : 0;
      // next frame, so it rides after panTo rather than racing it
      const id = requestAnimationFrame(() => m.panBy(dx, dy));
      return () => cancelAnimationFrame(id);
    }
  }, [open, ready]);

  /**
   * Picking a chip. The filter and the open place change together, in the one event, so a
   * client filtered off the map can never be left open in the sheet behind it.
   */
  const pickChip = useCallback(
    (next: Industry | null) => {
      setInd(next);
      // The reference's chips do not only hide pins — they re-frame the map on what is left,
      // the way a Google Maps search does: the open place closes, and the matching pins are
      // brought into the middle of the map. "All clients" goes back to the whole footprint.
      setSheet((cur) => (cur.kind === "place" ? { kind: "none" } : cur));
      const keep = next ? PLACES.filter((c) => c.ind === next) : PLACES;
      frame(keep, false);
    },
    [frame],
  );

  /** The paddles: the rail scrolls by roughly a screen of chips. */
  const nudge = (dir: -1 | 1) => rail.current?.scrollBy({ left: dir * 180, behavior: "smooth" });

  const zoom = (by: 1 | -1) => {
    const m = map.current;
    if (m) m.setZoom((m.getZoom() ?? 10) + by);
  };

  return (
    <section className="sec gf" id="footprint" aria-labelledby="footprint-h">
      {/* The house section head (app/globals.css, .sec-head): the grunge rule, then the
          heading on the page's own scale. The map section used to carry its own centred
          head; it reads as part of the build now. */}
      <div className="sec-head">
        <h2 id="footprint-h">Forty businesses, one corridor — and a few much further out.</h2>
      </div>

      <div className={`bmap${sheet.kind !== "none" ? " is-open" : ""}`}>
        <div ref={host} className="bmap-canvas" role="application" aria-label="Map of our clients" />

        {!ready && !failed && <p className="bmap-state">Drawing the plan…</p>}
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
                  All clients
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

            {/* ---- the control column ---- */}
            <div className="bmap-ctrls">
              <button
                type="button"
                className={`bbtn${sheet.kind === "index" ? " is-on" : ""}`}
                onClick={() =>
                  setSheet((cur) => (cur.kind === "index" ? { kind: "none" } : { kind: "index" }))
                }
                aria-pressed={sheet.kind === "index"}
                aria-label="Every client, by name"
                title="Every client, by name"
              >
                <Glyph g="index" />
              </button>
              <button
                type="button"
                className="bbtn"
                onClick={() => { setSheet({ kind: "none" }); frame(list); }}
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
    </section>
  );
}
