"use client";

import {
  useEffect, useId, useRef, useState, type KeyboardEvent,
} from "react";
import { ChevronRight, Loader2 } from "lucide-react";
import { newSession, suggest, type Suggestion } from "@/lib/assessment-place";
import { Cta } from "./cta";

/**
 * OWNER'S ENTRY (client, 2026-12-11): the assessment opens on ONE field — the
 * business's own name — and not on a question. Google's autocomplete sits
 * under it, and picking a row is the whole of the reader's work.
 *
 * IT STANDS ON THE CARD, NOT IN THE SHEET (client, 2026-12-11: "put the site
 * intake on the homepage as is, no more split state"). Unchanged otherwise:
 * what moved is where it is mounted.
 *
 * THE FIELD NEVER BLOCKS THE READER. Google is somebody else's API: the key
 * can be refused, Places can be off on the project, an extension can eat the
 * script. A refusal falls through to this build's own stand-in records
 * (lib/assessment-sample.ts) so the flow still runs, and where even that
 * matches nothing the field behaves as a plain text box whose button hands
 * the typed name back with no record attached — the band's other route (the
 * four questions) is still there. An assessment that cannot run without
 * Google would be an assessment this build does not control.
 *
 * THE ROWS ARE NOT `Cta`. Every pressable thing in this build is the sprouting
 * outline; a combobox's listbox is the one place that is wrong — it is a menu
 * hanging off a field, not a row of controls, and eight sprouting outlines
 * unrolling under a field is the field disappearing. They take the map chip's
 * hover instead (accent on hover and focus), which is the build's other
 * convention for a dense list. FLAGGED in CLAUDE.md.
 */
export function AssessLookup({ onPick, compact, up, autoFocus, onEscape }: {
  /** A business was settled on. The RECORD is not fetched here: the scan
   *  fetches it, so its first stage is waiting on Google rather than
   *  narrating a request that finished before the stage was drawn. */
  onPick: (s: Suggestion) => void;
  /** THE MORPHED ASK (./assess-cta.tsx): the field and, beside it, the go
   *  control as an ICON on an orange fill instead of a labelled outline. */
  compact?: boolean;
  /** Open the list ABOVE the field (the pinned ask sits at the screen's foot). */
  up?: boolean;
  autoFocus?: boolean;
  /** Escape with no list open — the morphed ask folds back. */
  onEscape?: () => void;
}) {
  const id = useId();
  const [text, setText] = useState("");
  const [rows, setRows] = useState<Suggestion[]>([]);
  const [active, setActive] = useState(-1);
  /* THE BUTTON SEARCHES (client, 2026-12-11). `finding` is the button's own
     loading state while it does (D04) — it never disables the FIELD, which
     has to stay typeable: the reader whose first spelling missed is the
     reader most likely to want to correct it. */
  const [finding, setFinding] = useState(false);
  const [miss, setMiss] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef<number>(0);
  /* Only the newest lookup may write the rows: a slow early request must not
     land on top of a fast later one. */
  const seq = useRef(0);

  /* G13: the debounce never outlives the component. */
  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    void newSession().catch(() => {});
  }, []);

  const type = (v: string) => {
    setText(v);
    setActive(-1);
    setMiss(null);
    window.clearTimeout(timer.current);
    const mine = ++seq.current;
    timer.current = window.setTimeout(async () => {
      const r = await suggest(v);
      if (seq.current !== mine) return;
      setRows(r);
    }, 250);
  };

  const pick = (s: Suggestion) => {
    window.clearTimeout(timer.current);
    seq.current++;
    setText(s.main);
    setRows([]);
    /* NO BUSY STATE. The field used to be the sheet's first screen, so it
       had to say it was working; the scan says that now, and a field left
       disabled on the page is a field the reader cannot type in again when
       they come back. */
    onPick(s);
  };

  const keys = (e: KeyboardEvent<HTMLInputElement>) => {
    /* Enter with no row chosen is the button: it searches (see `go`). */
    if (e.key === "Enter" && (active < 0 || !rows.length)) {
      e.preventDefault();
      void go();
      return;
    }
    if (!rows.length) {
      if (e.key === "Escape") onEscape?.();
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => {
        const n = rows.length;
        return e.key === "ArrowDown" ? (i + 1) % n : (i <= 0 ? n : i) - 1;
      });
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      pick(rows[active]);
    } else if (e.key === "Escape") {
      setRows([]);
      setActive(-1);
    }
  };

  /* A press outside shuts the list; a blur alone cannot, because the press
     that chooses a row is itself a blur. */
  useEffect(() => {
    if (!rows.length) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setRows([]);
    };
    window.addEventListener("pointerdown", away);
    return () => window.removeEventListener("pointerdown", away);
  }, [rows.length]);

  /* PRESSING THE BUTTON SEARCHES (client, 2026-12-11: "pressing get my
     assessment will search the business, not necessarily limited to the
     dropdown"). The listbox is now a shortcut, not a gate:
       - a row the reader arrowed to wins, because they chose it;
       - otherwise the best row already under the field is taken;
       - otherwise the typed text is searched NOW, and its first result is
         taken, which is what makes typing a name and pressing go work.
     Only when that search comes back with nothing does the field say so. A
     reader who types their own business name should never have to learn that
     the menu was the real control. */
  const go = async () => {
    if (finding) return;
    const q = text.trim();
    /* D04: a press on the dead icon says why. The outline says it itself. */
    if (!q) return setMiss("Type your business name first.");
    if (active >= 0 && rows[active]) return pick(rows[active]);
    if (rows.length) return pick(rows[0]);

    window.clearTimeout(timer.current);
    const mine = ++seq.current;
    setFinding(true);
    setMiss(null);
    try {
      const found = await suggest(q);
      if (seq.current !== mine) return;
      if (found.length) return pick(found[0]);
      setMiss("We couldn\u2019t find that business. Try the full name, or add the city.");
      setRows([]);
    } catch {
      if (seq.current === mine) setMiss("The business lookup didn\u2019t answer. Try again in a moment.");
    } finally {
      if (seq.current === mine) setFinding(false);
    }
  };

  return (
    <div
      className={`as-lookup${compact ? " as-lookup--compact" : ""}${up ? " as-lookup--up" : ""}`}
      ref={box}
    >
      <div className="as-lookup-row">
        <label className="float-field as-lookup-field">
          <input
            id={id}
            type="text"
            value={text}
            placeholder=" "
            autoComplete="off"
            role="combobox"
            aria-expanded={rows.length > 0}
            aria-controls={`${id}-list`}
            aria-activedescendant={active >= 0 ? `${id}-r${active}` : undefined}
            autoFocus={autoFocus}
            onChange={(e) => type(e.target.value)}
            onKeyDown={keys}
          />
          <span className="float-label">Find your business</span>
        </label>
        {compact ? (
          /* THE ICON ON AN ORANGE FILL (client, 2026-12-11) — the one filled
             control in the build, at the client's call (FLAGGED: "every CTA
             is an outline"). Paper on --orange is 4.67:1 (D02). A chevron,
             never an arrow (D03); a spinner while it searches (D04). */
          <button
            type="button"
            className="as-go-icon"
            aria-label={finding ? "Searching" : "Get my report"}
            aria-disabled={!text.trim() || finding ? "true" : undefined}
            aria-busy={finding || undefined}
            onClick={() => { void go(); }}
          >
            {finding
              ? <Loader2 className="glyph as-go-spin" aria-hidden="true" />
              : <ChevronRight className="glyph" aria-hidden="true" />}
          </button>
        ) : (
          <Cta
            label={finding ? "Searching" : "Get my report"}
            className="primary as-lookup-go"
            disabled={!text.trim() || finding}
            reason={finding ? "Searching for that business\u2026" : "Type your business name first."}
            onActivate={() => { void go(); }}
          >
            {finding ? "Searching\u2026" : "Get my report"}
          </Cta>
        )}
      </div>

      {rows.length > 0 && (
        <ul className="as-sugs" id={`${id}-list`} role="listbox" aria-label="Matching businesses">
          {rows.map((s, i) => (
            <li key={s.id} role="presentation">
              <button
                type="button"
                id={`${id}-r${i}`}
                role="option"
                aria-selected={i === active}
                className={`as-sug${i === active ? " is-on" : ""}`}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => pick(s)}
              >
                <span className="as-sug-m">{s.main}</span>
                <span className="as-sug-s">{s.secondary}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {miss && <p className="as-state as-lookup-miss" role="status">{miss}</p>}
    </div>
  );
}
