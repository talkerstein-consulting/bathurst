import type { ReactNode } from "react";
import { ChatGptMark, GoogleMark } from "./brand-marks";

/**
 * The section heading, set letter by letter so it can morph as it is scrolled
 * to and so the two marks can be set BETWEEN letters rather than beside the
 * line.
 *
 * WHERE THE MARKS SIT. The outline's line names no product — "wherever
 * customers search" — so the marks can no longer sit inside a brand name, as
 * they did while the line said Google and ChatGPT. They stand in the sentence
 * instead, at the two word breaks, as the places being searched: the line
 * reads "be found wherever [G] customers [knot] search". Each is set at four
 * fifths of the letter height on the baseline the letters are on.
 *
 * FLAG: this is the weaker of the two arrangements, and it is weaker because
 * of the copy, not the drawing. A mark inside the word it is the mark OF is
 * unambiguous; a mark between two words is a reader's guess. If the line can
 * name Google and AI search, the marks should go back inside those names.
 *
 * THE MORPH is per letter and lives in app/solution.css: each span carries its
 * own index, and the stylesheet turns that index into a delay against a scroll
 * timeline, so the line resolves as the section arrives rather than on a timer
 * that has already run by the time anyone looks. Reduced motion settles the
 * whole line at once.
 *
 * ACCESSIBILITY: the split is visual only. The spans are `aria-hidden` and the
 * real sentence is carried once, in a visually-hidden child, so a screen
 * reader is read one sentence instead of thirty-eight letters. The marks are
 * `aria-hidden` too (components/tcg/brand-marks.tsx) — they name products the
 * sentence does not, which is a thing to see, not a thing to announce.
 */

/** The sentence, in the pieces the marks interrupt. Written once: the visible
 *  split and the read sentence are both derived from it, so they cannot drift. */
const PARTS: Array<string | "gpt" | "google"> = [
  "Be found wherever ",
  "google",
  "customers ",
  "gpt",
  "search.",
];

const SENTENCE = PARTS.filter((p) => p !== "gpt" && p !== "google").join("");

export function MorphHead({ id }: { id?: string }) {
  /* One running count across the whole line, marks included, so the stagger
     never restarts at a mark and the line resolves left to right. */
  let i = 0;
  const out: ReactNode[] = [];

  for (const part of PARTS) {
    if (part === "gpt" || part === "google") {
      out.push(
        <span className="morph-mark" style={{ "--i": i++ } as React.CSSProperties} key={`m${i}`}>
          {part === "gpt" ? <ChatGptMark /> : <GoogleMark />}
        </span>,
      );
      continue;
    }
    for (const ch of part) {
      out.push(
        /* A space gets a span too, so the index keeps counting through it and
           the delay stays even across the line. `white-space: pre` on the
           letter class is what keeps that span from collapsing. */
        <span className="morph-ch" style={{ "--i": i++ } as React.CSSProperties} key={`c${i}`}>
          {ch}
        </span>,
      );
    }
  }

  return (
    <h2 className="morph-head" id={id}>
      <span className="u-sr-only">{SENTENCE}</span>
      <span className="morph-line" aria-hidden="true">
        {out}
      </span>
    </h2>
  );
}
