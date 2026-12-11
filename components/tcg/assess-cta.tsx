"use client";

import {
  useCallback, useEffect, useId, useRef, useState,
  type CSSProperties, type MouseEvent, type ReactNode,
} from "react";
import { Cta } from "./cta";
import { AssessLookup } from "./assess-lookup";
import { INTRO } from "@/lib/assessment";
import type { Suggestion } from "@/lib/assessment-place";
import { ASSESS_PICK, assessorScanUrl } from "@/lib/assessor";

/** The event the assessment (./assessment.tsx) listens for to bring the
 *  reader to its card. Nothing on the page fires it since the ask morphs in
 *  place (below); kept so a link elsewhere can still ask for the card. */
export const ASSESS_OPEN = "assess:open";

/** Where a picked business goes: the report build if there is one
 *  (lib/assessor.ts), else this page's own scan in the assessment band. The
 *  ask is mounted on the home page only (/book passes `book={false}` to the
 *  bar), so the band is always there to take it. */
export function handOff(s: Suggestion) {
  const url = assessorScanUrl(s);
  if (url) return void window.location.assign(url);
  window.dispatchEvent(new CustomEvent(ASSESS_PICK, { detail: s }));
}

/**
 * THE ONE ASK — "Assess My Business" — AND IT OPENS INTO THE INTAKE (client,
 * 2026-12-11: "when clicked, it morphs into the intake and cta combo, cta
 * then will just be icon in orange fill").
 *
 * At rest it is the same sprouting outline it always was, in every place it
 * stands (the bar, the hero, the three claims, the inclusions, the projects,
 * the testimonials, the postcard, the case sheet, the pinned phone ask).
 * Pressed, THAT button becomes the field: its own box widens from the width
 * it had into the field's, the cursor is already in it, and beside it the go
 * control is an icon on an orange fill. Picking a business hands it to the
 * report build (`handOff`). Escape with nothing typed, or a press elsewhere
 * on the page with nothing typed, folds it back and returns focus to it.
 *
 * Underneath it is still a link to `/#assessment`, so with no script it goes
 * to the band, where the card's own field is waiting.
 */
export function AssessCta({
  className = "",
  tabIndex,
  up,
  children,
}: {
  className?: string;
  tabIndex?: number;
  /** Open the business list above the field (the pinned phone ask). */
  up?: boolean;
  /** Replaces the label's contents (the bar draws an icon beside it). */
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  /* The button's width at the press: the morph starts from it. */
  const [from, setFrom] = useState(0);
  const morph = useRef<HTMLSpanElement>(null);
  /* Finds the button again after a fold, to give it focus back. */
  const tag = useId();
  /* Set only by a fold, so focus goes back to the button and not on mount. */
  const refocus = useRef(false);

  const press = (e: MouseEvent) => {
    e.preventDefault();
    setFrom((e.currentTarget as HTMLElement).getBoundingClientRect().width);
    setOpen(true);
  };

  const fold = useCallback(() => {
    refocus.current = true;
    setOpen(false);
  }, []);

  /* A press outside folds it back — but only an EMPTY field: a reader who has
     typed a name and clicked away to check something keeps what they typed.
     Released on fold or unmount (G13). */
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      const box = morph.current;
      if (!box || box.contains(e.target as Node)) return;
      if (box.querySelector("input")?.value.trim()) return;
      setOpen(false);
    };
    window.addEventListener("pointerdown", away);
    return () => window.removeEventListener("pointerdown", away);
  }, [open]);

  useEffect(() => {
    if (open || !refocus.current) return;
    refocus.current = false;
    document.querySelector<HTMLElement>(`[data-assess="${CSS.escape(tag)}"]`)?.focus();
  }, [open, tag]);

  /* NO WRAPPER. The morph takes the button's own place and its own class,
     because the bands place the ask by CHILD selectors (`.stage-claim >
     .stage-ask` puts it in grid-area 3/1) and a wrapping element would take
     it out of every one of them. */
  if (open) {
    return (
      <span
        ref={morph}
        className={`assess-morph${up ? " assess-morph--up" : ""} ${className}`}
        style={{ "--from-w": `${from}px` } as CSSProperties}
      >
        <AssessLookup compact up={up} autoFocus onPick={handOff} onEscape={fold} />
      </span>
    );
  }
  return (
    <Cta
      as="a"
      href="/#assessment"
      label={INTRO.cta}
      className={className}
      tabIndex={tabIndex}
      onActivate={press}
      data-assess={tag}
    >
      {children ?? INTRO.cta}
    </Cta>
  );
}
