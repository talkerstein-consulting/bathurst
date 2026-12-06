import { INDUSTRIES, type Client } from "@/lib/bathurst/data";
import { CLIENT_LOGOS } from "@/lib/bathurst/client-logos";

/**
 * A client pin on the Google map.
 *
 * The reference build's pin (app/map/map-only.css) is not a teardrop: it is a round icon chip
 * carrying the industry glyph, knocked out of the paper with a Sea Breeze ring and then a
 * hairline in the industry's own colour — flat, because the map is a plan and nothing on it is
 * lifted off the sheet. Selected turns both rings orange. A featured client (`feat` in data.ts)
 * is drawn half again as large and pulses an orange ring, so the eye finds it in a bunch.
 *
 * It is an OverlayView, not an AdvancedMarkerElement, for one reason: Advanced Markers require
 * a cloud `mapId`, and a map with a mapId ignores the inline style that carries the brand paper
 * (lib/bathurst/map-style.ts). OverlayView is core, un-deprecated, and hands us a plain DOM node
 * — which is what a pin wants to be when its whole appearance is CSS.
 *
 * It lives in `overlayMouseTarget`, the pane that takes pointer events, so a pin is clickable
 * and hoverable like any other control.
 */
export class ClientPin extends google.maps.OverlayView {
  readonly client: Client;
  private readonly position: google.maps.LatLng;
  private readonly onPick: (c: Client) => void;
  private el: HTMLButtonElement | null = null;
  private selected = false;

  constructor(client: Client, onPick: (c: Client) => void) {
    super();
    this.client = client;
    this.position = new google.maps.LatLng(client.lat!, client.lon!);
    this.onPick = onPick;
  }

  override onAdd() {
    const { color, icon, name: indName } = INDUSTRIES[this.client.ind];

    const el = document.createElement("button");
    el.type = "button";
    el.className = `bpin${this.client.feat ? " is-feat" : ""}`;
    el.style.setProperty("--ind", color);
    el.setAttribute("aria-label", `${this.client.name} — ${indName}, ${this.client.addr}`);
    // THE CLIENT'S OWN LOGO fills the disc where there is one (client,
    // 2026-12-06; ./client-logos.ts); the industry glyph is the fallback. The
    // ring stays the industry's colour, so the filter still reads by colour.
    const logo = CLIENT_LOGOS[this.client.id];
    el.innerHTML = `
      <span class="bpin-ic${logo ? ` bpin-ic--logo bpin-ic--${logo.fit}` : ""}" aria-hidden="true">
        ${logo
          ? `<img class="bpin-logo" src="${logo.src}" alt="" loading="lazy" decoding="async" draggable="false">`
          : `<svg class="bpin-glyph" viewBox="0 0 24 24">${icon}</svg>`}
      </span>
      <span class="bpin-nm">${this.client.name}</span>`;

    // `stop` keeps the click off the map underneath, which would otherwise read as a map click
    // and close the sheet the pin has just opened.
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      this.onPick(this.client);
    });

    this.el = el;
    this.getPanes()!.overlayMouseTarget.appendChild(el);
  }

  override draw() {
    if (!this.el) return;
    const p = this.getProjection()?.fromLatLngToDivPixel(this.position);
    if (!p) return;
    // The pin is anchored by its centre, so the chip sits on the coordinate itself — the
    // reference's pins are discs on the plan, not needles beside it.
    this.el.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px)`;
  }

  override onRemove() {
    this.el?.remove();
    this.el = null;
  }

  /** The open client: both rings go orange, and a featured pin stops beating. */
  setSelected(on: boolean) {
    if (this.selected === on) return;
    this.selected = on;
    this.el?.classList.toggle("is-on", on);
    // The open pin comes to the front of its bunch.
    if (this.el) this.el.style.zIndex = on ? "4" : "";
  }

  /** The chip filter hides pins; it never rebuilds them. */
  setVisible(on: boolean) {
    this.el?.classList.toggle("is-off", !on);
  }
}
