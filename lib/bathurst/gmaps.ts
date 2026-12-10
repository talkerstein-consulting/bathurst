/**
 * The Google Maps JavaScript API loader.
 *
 * One script tag per page, however many maps ask for it: the promise is cached on the module, so
 * a second caller gets the same load rather than a second <script> (which the API logs as a
 * duplicate-load error and bills as a second map load).
 *
 * The map itself is in components/bathurst/GoogleFootprint.tsx. The key and the Map ID come from
 * .env.local — see that file for why the key is NEXT_PUBLIC and how it must be restricted.
 */

export const MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
export const MAP_ID = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || "DEMO_MAP_ID";

let loading: Promise<typeof google.maps> | null = null;

export function loadMaps(): Promise<typeof google.maps> {
  if (typeof window === "undefined") return Promise.reject(new Error("maps: browser only"));
  if (loading) return loading;

  loading = new Promise<typeof google.maps>((resolve, reject) => {
    if (!MAPS_KEY) {
      reject(new Error("maps: NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is not set"));
      return;
    }
    // Already there (a fast refresh, or another component got in first).
    if (typeof window.google?.maps?.importLibrary === "function") {
      resolve(window.google.maps);
      return;
    }

    // The API must be asked for a `callback`. The script's own `load` event fires before the
    // bootstrap has finished installing `google.maps.importLibrary`, so resolving on `onload`
    // hands back a namespace that has no importLibrary on it yet.
    const done = "__tcgMapsReady";
    (window as unknown as Record<string, () => void>)[done] = () => resolve(window.google.maps);

    const s = document.createElement("script");
    const p = new URLSearchParams({
      key: MAPS_KEY,
      // `marker` is Advanced Markers, which is what lets a pin be our own SVG rather than
      // Google's teardrop. `core` carries LatLngBounds.
      // `places` is the assessment's business lookup (lib/assessment-place.ts),
      // after owner.com's grader, which opens on that same field.
      libraries: "marker,core,places",
      v: "weekly",
      loading: "async",
      callback: done,
    });
    s.src = `https://maps.googleapis.com/maps/api/js?${p.toString()}`;
    s.async = true;
    s.onerror = () => reject(new Error("maps: the API script failed to load"));
    document.head.appendChild(s);
  });

  // A failed load must not be cached, or a retry can never succeed.
  loading.catch(() => { loading = null; });
  return loading;
}
