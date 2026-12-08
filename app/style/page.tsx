import type { Metadata } from "next";
import { Guide } from "./guide";

export const metadata: Metadata = {
  title: "The rules — TCG design system",
  description:
    "Hardcoded design rules for TCG builds: grid, space, type, colour, line, radius, surface, motion, card, row, band and control — checked live against the stylesheet.",
  robots: { index: false, follow: false },
};

/**
 * /style — the system, as rules, checked against the running document.
 *
 * It is not a page of the site: it is the thing the site is measured against.
 * Kept out of the index (robots above) and out of nav-data.ts.
 */
export default function StyleGuide() {
  return <Guide />;
}
