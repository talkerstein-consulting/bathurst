"use client";

import { MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { loadMaps } from "@/lib/bathurst/gmaps";
import { MAP_STYLE } from "@/lib/bathurst/map-style";

/**
 * THE SCAN'S MAP — a real Google map, seen in perspective (client,
 * 2026-12-11: "make it more 3d like the reference. you have maps API").
 *
 * Owner's second stage is a live map with the streets running away from the
 * reader and the listing card standing over it. This is that: the real tiles
 * for the coordinates the listing itself returned, in THIS BUILD'S OWN PAPER
 * PALETTE, pitched back on its own axis.
 *
 * IT REPLACED A DRAWN MAP, AND THE DRAWN ONE IS STILL UNDERNEATH. Until now
 * the plate was hairlines and two diagonals: the SHAPE of a map, chosen
 * because it located nothing and so could not misstate where a business was.
 * The client has the Maps key and asked for the real thing, so the centre is
 * Google's own lat/lon for that listing — a fact off the record, not a guess.
 * The drawing stays as the fallback and is what shows if the key is refused,
 * if the script never loads, or if the record carries no coordinates. This
 * stage must never be an empty box.
 *
 * WHY THE PITCH IS CSS AND NOT `tilt`. Google will only tilt a VECTOR map, and
 * a map is vector only if its Map ID is configured that way in the Cloud
 * console — which cannot be checked from here and is not this repo's to
 * change. Worse, a Map ID and an inline `styles` palette are mutually
 * exclusive: set the ID and the palette is ignored, which is already written
 * down in this project for the client map, and the map would arrive in
 * Google's own colours in the middle of a paper band. So the tiles are styled
 * (`MAP_STYLE`, the build's one source for map colour) and the PLATE is
 * pitched in CSS. Nothing about the map's content changes — it is the same
 * map, looked at from a lower angle.
 *
 * THERE IS NO MARKER OBJECT, and there does not need to be: the map is
 * CENTRED on the business, so the centre of the plate IS the business. The pin
 * is a DOM element standing at that centre, which is also exactly what the
 * drawn fallback does, so the stage reads the same whichever is showing.
 * (Advanced Markers would need the Map ID this deliberately does without.)
 *
 * NOTHING ON IT IS OPERABLE. No gestures, no keyboard, no controls, aria
 * hidden: it is a picture in a loader, and a map a reader could drag is a map
 * they could get lost in while waiting.
 *
 * NO COMPETITOR PINS. Owner drops their competitors onto this map; those are
 * search-ranking positions, sold per query, and are not in this build at any
 * price. One pin, the reader's own.
 *
 * G13: the drift is a rAF loop and it is cancelled on unmount.
 */

export function ScanMap({ lat, lon }: { lat?: number; lon?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (lat === undefined || lon === undefined) return;
    if (!box.current) return;

    let dead = false;
    let raf = 0;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    loadMaps()
      .then((maps) => {
        if (dead || !box.current) return;
        /* The instance is not kept: nothing here reads it back. Centre,
           zoom and palette are set once and the drift turns the PLATE, not
           the camera. */
        new maps.Map(box.current, {
          center: { lat, lng: lon },
          zoom: 17,
          styles: MAP_STYLE,
          disableDefaultUI: true,
          gestureHandling: "none",
          keyboardShortcuts: false,
          clickableIcons: false,
          isFractionalZoomEnabled: true,
        });
        setLive(true);

        if (calm) return;
        /* A slow drift is what makes a map read as a place rather than a
           photograph of one. It is a rotation of the PLATE, not a pan of the
           map: the centre never moves, so the pin never stops being the
           business. */
        const began = performance.now();
        const plate = box.current.parentElement;
        const turn = (now: number) => {
          if (dead || !plate) return;
          const t = (now - began) / 1000;
          plate.style.setProperty("--spin", `${Math.sin(t * 0.25) * 7}deg`);
          raf = requestAnimationFrame(turn);
        };
        raf = requestAnimationFrame(turn);
      })
      .catch(() => { /* the drawing underneath is the answer */ });

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
    };
  }, [lat, lon]);

  return (
    <div className="as-map-plate" data-live={live || undefined} aria-hidden="true">
      <div className="as-map-stage">
        {/* THE DRAWN FALLBACK, underneath: what shows before the tiles arrive
            and what stays if they never do. */}
        <span className="as-map-draw" />
        <div className="as-gmap" ref={box} />
      </div>
      {/* The map is centred on the business, so the centre is the business. */}
      <span className="as-map-ring" />
      <MapPin className="as-map-pin" />
    </div>
  );
}
