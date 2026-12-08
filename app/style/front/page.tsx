import type { Metadata } from "next";
import { Front } from "./front";

export const metadata: Metadata = {
  title: "The front page — TCG design system",
  description:
    "A front page rebuilt out of the editorial modules, to find what the set cannot say.",
  robots: { index: false, follow: false },
};

/**
 * /style/front — the system USED, not described.
 *
 * A full front page assembled from nothing but the editorial modules, in the
 * arrangement the reference runs them in. Every place the rebuild needed
 * something the modules do not have is written down on the page itself, under
 * "What the set cannot say" — that list is the point of the exercise, and it
 * is the only honest way to find a missing module.
 *
 * NO REFERENCE CONTENT. Every headline, sentence and byline here is written
 * for this page or is a labelled empty box. The structure is what was read off
 * the reference; the words are never its words.
 */
export default function FrontPage() {
  return <Front />;
}
