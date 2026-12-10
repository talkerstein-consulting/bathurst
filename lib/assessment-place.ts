/**
 * THE BUSINESS LOOKUP — after owner.com's grader (client, 2026-12-11), which
 * opens not on a question but on ONE field: the business's own name, with
 * Google's autocomplete under it, and nothing to answer before the report.
 *
 * THIS IS THE ONLY PLACE THE READER'S OWN BUSINESS ENTERS THE BUILD. What it
 * returns is Google's record of them, read live in the reader's own browser
 * through the Places API — the same key the client map already loads
 * (lib/bathurst/gmaps.ts), with `places` added to its libraries.
 *
 * THERE IS NO SERVER (client, 2026-12-11), and that is what bounds this file.
 * Owner's report grades the SITE as well as the listing — page title, meta
 * description, Open Graph, Twitter card, alt tags, headline keywords — and
 * every one of those needs the page's HTML, which no browser may fetch from
 * another origin. So this reads the LISTING and nothing else, and
 * lib/assessment-grade.ts grades only what is read here. Nothing about the
 * reader's website is inferred from its absence.
 *
 * A FIELD THAT GOOGLE DOES NOT RETURN IS UNKNOWN, NEVER FALSE. A listing with
 * no `regularOpeningHours` in the response has not been shown to have no
 * hours; it has been shown that this request did not carry them. The grade
 * keeps those out of the denominator rather than marking the business down
 * for them — see `Check` in lib/assessment-grade.ts.
 */

import { loadMaps } from "./bathurst/gmaps";
import { isSample, sampleRecord, sampleSuggest } from "./assessment-sample";

/** One row of the autocomplete under the field. */
export type Suggestion = { id: string; main: string; secondary: string };

/** Google's record of the business, as far as this request carried it.
 *  `undefined` anywhere means NOT RETURNED, which is not the same as absent. */
export type PlaceRecord = {
  id: string;
  name: string;
  address?: string;
  lat?: number;
  lon?: number;
  website?: string;
  phone?: string;
  rating?: number;
  reviews?: number;
  /** Google's own one-line description of the business, where it has one. */
  summary?: string;
  /** The primary category, as Google displays it. */
  category?: string;
  hours?: boolean;
  /** Ways to act that the listing itself declares. */
  options: string[];
  photos: string[];
  mapsUrl?: string;
  /** OPERATIONAL, CLOSED_TEMPORARILY, CLOSED_PERMANENTLY, or not returned. */
  status?: string;
  /** This record did not come from Google: Places is refused on the key and
   *  lib/assessment-sample.ts stood in. Said on every screen it reaches. */
  sample?: true;
};

/* The Places JS classes are loaded at call time, so nothing here runs on the
   server and no part of the API is pulled in by a reader who never opens the
   assessment. Typed loosely at the boundary: the `places` library's own types
   are only present once it has been imported. */
type PlacesLib = {
  AutocompleteSuggestion: {
    fetchAutocompleteSuggestions(r: Record<string, unknown>): Promise<{
      suggestions: {
        placePrediction: {
          placeId: string;
          mainText?: { text: string };
          secondaryText?: { text: string };
          toPlace(): unknown;
        } | null;
      }[];
    }>;
  };
  AutocompleteSessionToken: new () => unknown;
  Place: new (o: { id: string }) => PlaceLike;
};

type PlaceLike = {
  fetchFields(o: { fields: string[] }): Promise<unknown>;
  id: string;
  displayName?: string | null;
  formattedAddress?: string | null;
  location?: { lat(): number; lng(): number } | null;
  websiteURI?: string | null;
  nationalPhoneNumber?: string | null;
  rating?: number | null;
  userRatingCount?: number | null;
  editorialSummary?: string | null;
  primaryTypeDisplayName?: string | null;
  regularOpeningHours?: unknown | null;
  businessStatus?: string | null;
  googleMapsURI?: string | null;
  delivery?: boolean | null;
  takeout?: boolean | null;
  dineIn?: boolean | null;
  curbsidePickup?: boolean | null;
  reservable?: boolean | null;
  photos?: { getURI(o: { maxWidth: number }): string }[] | null;
};

let lib: Promise<PlacesLib> | null = null;

/* PLACES CAN BE OFF, AND THE READER MUST BE TOLD. The Maps JS key this build
   already uses does not by itself carry Places: the API has to be enabled on
   the Google Cloud project and allowed by the key's own restrictions, and
   where it is not, every call comes back "Permission denied on the service".
   That is a fact about the key, never about the business being looked up, so
   it is held here and said plainly by the field (components/tcg/
   assess-lookup.tsx) rather than shown as a business with no matches.

   AND WHILE IT IS OFF, THE FLOW STILL RUNS (client, 2026-12-11: "assume
   places is linked, unlock it for now"). A refusal falls through to
   lib/assessment-sample.ts — this build's own client records, standing in
   for Google — so the scan and the report can be walked end to end. The
   fallback fires only AFTER Google has refused, so the day the key carries
   Places nothing here changes and nothing has to be taken out. Every screen
   a stand-in reaches says it is one. */
let denied = false;
export const placesDenied = () => denied;

/** The Places library, loaded once. Rejects where the key is missing, the
 *  script is blocked, or the project has no Places API enabled — every one of
 *  which the caller shows as "we could not read your listing", never as a
 *  finding about the business. */
function places(): Promise<PlacesLib> {
  if (lib) return lib;
  lib = loadMaps()
    .then((maps) => maps.importLibrary("places") as Promise<unknown>)
    .then((l) => l as PlacesLib);
  lib.catch(() => { lib = null; denied = true; });
  return lib;
}

/** A session token ties the keystrokes of one lookup to the detail fetch that
 *  ends it, which is how Google bills a session rather than every letter. One
 *  per lookup: `newSession` starts the next. */
let token: unknown = null;
export async function newSession() {
  const p = await places();
  token = new p.AutocompleteSessionToken();
}

/**
 * The rows under the field. Returns [] for anything too short to be a name,
 * and [] rather than throwing when Google refuses — the field then behaves as
 * a plain text box and the reader can still press on, because an assessment
 * must never be locked behind someone else's API.
 */
export async function suggest(input: string): Promise<Suggestion[]> {
  const q = input.trim();
  if (q.length < 3) return [];
  try {
    const p = await places();
    const { suggestions } = await p.AutocompleteSuggestion.fetchAutocompleteSuggestions({
      input: q,
      sessionToken: token,
      /* The corridor this site is about. A bias, never a filter: a reader
         from elsewhere still finds their own business, it is simply not the
         first thing offered. */
      locationBias: { center: { lat: 43.7182, lng: -79.4298 }, radius: 30000 },
    });
    return suggestions
      .map((s) => s.placePrediction)
      .filter((p): p is NonNullable<typeof p> => !!p)
      .map((p) => ({
        id: p.placeId,
        main: p.mainText?.text ?? "",
        secondary: p.secondaryText?.text ?? "",
      }))
      .filter((s) => s.main);
  } catch {
    denied = true;
    return sampleSuggest(q);
  }
}

/* Asked for by name, so a field Google drops from the response is a field
   this build knows it asked for and did not get. */
const FIELDS = [
  "id", "displayName", "formattedAddress", "location", "websiteURI",
  "nationalPhoneNumber", "rating", "userRatingCount", "editorialSummary",
  "primaryTypeDisplayName", "regularOpeningHours", "businessStatus",
  "googleMapsURI", "delivery", "takeout", "dineIn", "curbsidePickup",
  "reservable", "photos",
];

/** The ways to act a listing can declare, in Google's own words. */
const OPTIONS: [keyof PlaceLike, string][] = [
  ["delivery", "Delivery"],
  ["takeout", "Takeout"],
  ["dineIn", "Dine-in"],
  ["curbsidePickup", "Curbside pickup"],
  ["reservable", "Reservations"],
];

/** Google's record of one business. Throws where the request fails; the
 *  caller turns that into the report's "couldn't read it" state (D07). */
export async function record(id: string): Promise<PlaceRecord> {
  /* A row the stand-in supplied is answered by the stand-in. Nothing is asked
     of Google for it, so a refused key cannot turn into a failed scan. */
  if (isSample(id)) {
    const s = sampleRecord(id);
    if (!s) throw new Error("No such sample listing");
    return { ...s, sample: true };
  }
  const p = await places();
  const place = new p.Place({ id });
  await place.fetchFields({ fields: FIELDS });
  /* The session ends with the detail fetch; the next lookup starts a new one. */
  token = null;

  const n = <T,>(v: T | null | undefined): T | undefined => v ?? undefined;
  return {
    id: place.id,
    name: n(place.displayName) ?? "",
    address: n(place.formattedAddress),
    lat: place.location?.lat(),
    lon: place.location?.lng(),
    website: n(place.websiteURI),
    phone: n(place.nationalPhoneNumber),
    rating: n(place.rating),
    reviews: n(place.userRatingCount),
    summary: n(place.editorialSummary),
    category: n(place.primaryTypeDisplayName),
    hours: place.regularOpeningHours == null ? undefined : true,
    options: OPTIONS.filter(([k]) => place[k] === true).map(([, label]) => label),
    photos: (place.photos ?? []).slice(0, 6).map((ph) => ph.getURI({ maxWidth: 480 })),
    mapsUrl: n(place.googleMapsURI),
    status: n(place.businessStatus),
  };
}

/* ------------------------------------------------------- the website -- */

/** Hosts that are somebody else's front door. A business whose only link is
 *  one of these has no first-party storefront, which is a finding Owner makes
 *  too ("No off-site ordering", "First-party website") and one of the very
 *  few things about a SITE that can honestly be read from the listing alone:
 *  it is a fact about the URL, not about the page behind it. */
const THIRD_PARTY = [
  "facebook.com", "instagram.com", "linktr.ee", "linkedin.com", "x.com",
  "twitter.com", "tiktok.com", "yelp.com", "square.site", "wixsite.com",
  "business.site", "shopsettings.com", "doordash.com", "ubereats.com",
  "skipthedishes.com", "grubhub.com", "opentable.com", "beacons.ai",
];

export type SiteLink =
  | { kind: "none" }
  | { kind: "third-party"; host: string; url: string }
  | { kind: "own"; host: string; url: string };

export function siteLink(url?: string): SiteLink {
  if (!url) return { kind: "none" };
  let host: string;
  try {
    host = new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return { kind: "none" };
  }
  const third = THIRD_PARTY.some((h) => host === h || host.endsWith(`.${h}`));
  return { kind: third ? "third-party" : "own", host, url };
}
