/**
 * THE STAND-IN LISTINGS — client, 2026-12-11: "assume places is linked,
 * unlock it for now."
 *
 * PLACES IS REFUSED ON THIS KEY. Measured the same day: the Maps JS script
 * loads, and both lookups come back denied — `fetchAutocompleteSuggestions`
 * throws "Permission denied on the service" and the legacy service returns
 * REQUEST_DENIED. The fix is in Google Cloud (enable PLACES API (NEW), allow
 * it in the key's API restrictions), not in this repo, and until it is made
 * the grade route cannot be reached at all.
 *
 * SO THE LOOKUP FALLS BACK TO THIS FILE, and the whole flow runs. It is a
 * STAND-IN, with a date on it: the moment the key carries Places, `suggest`
 * and `record` in assessment-place.ts stop reaching for it, because the
 * fallback only fires once Google has actually refused.
 *
 * NOTHING HERE IS INVENTED. Every field is read from the records this build
 * already carries — `CLIENTS` in lib/bathurst/data.ts for the name, the
 * address and the website, `CONTENT` in lib/bathurst/client-content.ts for
 * the Google category, rating and review count that the map's own sheet
 * prints. A field neither file has is left UNDEFINED, which the grade reads
 * as "not returned" and keeps out of the denominator — exactly what a real
 * listing with a thin response does. So a stand-in report is a report with
 * real gaps in it, not a flattering one.
 *
 * WHAT IT IS NOT. These are TCG's own clients, not the reader's business.
 * The sheet says so (`SAMPLE_NOTE`), because a grade of somebody else's
 * listing presented as yours is the one thing this whole route exists not to
 * do. A reader who types a name that matches nothing here still gets the four
 * questions, as they did before.
 */

import type { PlaceRecord, Suggestion } from "./assessment-place";
import { CLIENTS, INDUSTRIES, visible } from "./bathurst/data";
import { CONTENT } from "./bathurst/client-content";

/** Said on every screen a stand-in record reaches. */
export const SAMPLE_NOTE =
  "Sample listing — Google's business lookup isn't enabled on this site yet, so this grades one of our own clients' listings, not yours.";

/** A stand-in id is marked, so `record` can tell one from a real place id and
 *  the report can say which it is holding. */
export const SAMPLE_PREFIX = "sample:";
export const isSample = (id: string) => id.startsWith(SAMPLE_PREFIX);

const POOL = visible(CLIENTS).filter((c) => c.addr && c.addr !== "To confirm");

/** The rows under the field, matched on the name the reader is typing. */
export function sampleSuggest(input: string): Suggestion[] {
  const q = input.trim().toLowerCase();
  if (q.length < 3) return [];
  return POOL.filter((c) => c.name.toLowerCase().includes(q))
    .slice(0, 6)
    .map((c) => ({
      id: SAMPLE_PREFIX + c.id,
      main: c.name,
      secondary: c.addr,
    }));
}

/** The record behind one row. Assembled from what the repo knows and nothing
 *  else; `undefined` means this build has no such fact, which is the same
 *  thing a Google response that drops a field means. */
export function sampleRecord(id: string): PlaceRecord | null {
  const c = POOL.find((x) => SAMPLE_PREFIX + x.id === id);
  if (!c) return null;
  const k = CONTENT[c.id];
  return {
    id,
    name: c.name,
    address: c.addr,
    lat: c.lat,
    lon: c.lon,
    website: k?.site ?? c.site,
    /* No phone, hours or service options are recorded anywhere in this repo,
       so none is sent: the grade marks them UNKNOWN rather than missing. */
    phone: undefined,
    rating: k?.rating ?? undefined,
    reviews: k?.count ?? undefined,
    summary: undefined,
    category: k?.gcat ?? INDUSTRIES[c.ind].name,
    hours: undefined,
    options: [],
    photos: [],
    mapsUrl: undefined,
    status: undefined,
  };
}
