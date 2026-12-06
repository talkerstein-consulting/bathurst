/**
 * The client map's paper, as a Google Maps style.
 *
 * The three.js build baked its own ground from Natural Earth and OSM in the print palette
 * (lib/bathurst/engine.ts, PRINT): cream paper, a blue pen line, flat map blue for water,
 * sage for parks. Google draws the ground now, so the same palette is handed to it instead.
 * The look is the reference's; the tiles are Google's, which is the whole point — nothing here
 * has to be baked, shipped or kept in step with the world.
 *
 * WHY THIS IS AN INLINE STYLE AND NOT A CLOUD MAP ID
 * The API ignores `styles` on a map that carries a `mapId`, and a Map ID can only be styled in
 * someone's Google Cloud console — it cannot live in the repo, be reviewed in a diff, or be
 * changed on a branch. The styling stays here, in source. The cost is that Advanced Markers
 * need a Map ID, so the pins are OverlayView instead (lib/bathurst/client-pin.ts) — which is
 * what we want anyway: a pin is then an ordinary DOM node with the brand's own CSS on it.
 */

/** The print palette, straight off engine.ts. */
export const PAPER = {
  land: "#EDE5CB",      // cream — the reference's paper, and Canada's own tint on the world map
  water: "#6D9AC4",     // flat map blue
  park: "#BBC4A6",      // sage
  built: "#DDD5CD",     // building footprints
  ink: "#2E4F86",       // the blue pen line
  label: "#4C5878",     // annotation ink: read when looked for, never competing with the pins
  halo: "#EDE5CB",      // labels are knocked out of the paper
  roadHi: "#C9BFA0",
  roadMid: "#D8CFB3",
  roadLow: "#E4DCC4",
  border: "#B0A384",    // province and state lines
  borderCountry: "#9C8F6E",
} as const;

/**
 * The style array. Roads are paper tints rather than white, so the sheet reads as one printed
 * surface; POI and transit labels are off, because the map's job is to carry our pins and a
 * competing layer of Google's own places is noise (the engine never drew them either).
 */
export const MAP_STYLE: google.maps.MapTypeStyle[] = [
  /* ---- the sheet ---- */
  { elementType: "geometry", stylers: [{ color: PAPER.land }] },
  { elementType: "labels.text.fill", stylers: [{ color: PAPER.label }] },
  { elementType: "labels.text.stroke", stylers: [{ color: PAPER.halo }, { weight: 3 }] },
  { elementType: "labels.icon", stylers: [{ visibility: "off" }] },

  /* ---- water and green ---- */
  { featureType: "water", elementType: "geometry", stylers: [{ color: PAPER.water }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#2F5788" }] },
  { featureType: "water", elementType: "labels.text.stroke", stylers: [{ color: PAPER.water }, { weight: 2 }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: PAPER.park }] },
  { featureType: "landscape.natural", elementType: "geometry", stylers: [{ color: PAPER.land }] },
  { featureType: "landscape.man_made", elementType: "geometry", stylers: [{ color: PAPER.built }] },

  /* ---- the places Google would otherwise label over ours ---- */
  { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] },
  { featureType: "poi.business", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },

  /* ---- the road hierarchy, in paper tints ---- */
  { featureType: "road", elementType: "geometry", stylers: [{ color: PAPER.roadLow }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: PAPER.label }] },
  { featureType: "road.arterial", elementType: "geometry", stylers: [{ color: PAPER.roadMid }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: PAPER.roadHi }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#B9AE8B" }] },

  /* ---- the pen work: borders and coasts ---- */
  { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#B0A384" }] },
  { featureType: "administrative.country", elementType: "geometry.stroke", stylers: [{ color: "#9C8F6E" }, { weight: 1.2 }] },
  { featureType: "administrative.land_parcel", stylers: [{ visibility: "off" }] },
  { featureType: "administrative.neighborhood", elementType: "labels", stylers: [{ visibility: "off" }] },
];
