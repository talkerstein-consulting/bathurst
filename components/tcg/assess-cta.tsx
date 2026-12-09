"use client";

import type { MouseEvent, ReactNode } from "react";
import { Cta } from "./cta";
import { INTRO } from "@/lib/assessment";

/** The event the assessment (./assessment.tsx) listens for to open itself. */
export const ASSESS_OPEN = "assess:open";

/**
 * THE ONE ASK — "Assess My Business" (client, 2026-12-09: "across the page,
 * make all booking buttons change into Assess My Business"). It replaced the
 * morphing "Book a Consultation" button (./book-cta.tsx, kept, unused) in
 * every place that button stood: the hero, the three claims, the inclusions,
 * the projects, the testimonials, the postcard, the case-study sheet, the
 * pinned phone ask and the bar.
 *
 * Pressed, it opens the assessment as a full-screen sheet over the page. It is
 * a real link to `/#assessment` underneath, so with no script — or on a page
 * that does not carry the assessment — it simply goes to the band, where the
 * same button is waiting.
 */
export function AssessCta({
  className = "",
  tabIndex,
  children,
}: {
  className?: string;
  tabIndex?: number;
  /** Replaces the label's contents (the bar draws an icon beside it). */
  children?: ReactNode;
}) {
  const open = (e: MouseEvent) => {
    if (!document.getElementById("assessment")) return; // follow the link
    e.preventDefault();
    window.dispatchEvent(
      new CustomEvent(ASSESS_OPEN, { detail: { from: e.currentTarget } }),
    );
  };
  return (
    <Cta
      as="a"
      href="/#assessment"
      label={INTRO.cta}
      className={className}
      tabIndex={tabIndex}
      onActivate={open}
    >
      {children ?? INTRO.cta}
    </Cta>
  );
}
