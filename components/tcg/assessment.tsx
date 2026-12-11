"use client";

import { Check, ChevronLeft, ChevronRight, RotateCcw, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { createPortal } from "react-dom";
import {
  INTRO,
  QUESTIONS,
  RESULTS,
  type Answers,
  type Letter,
} from "@/lib/assessment";
import { sendBooking } from "@/lib/book";
import { ARCHETYPES, diagnose, RESULT_COPY } from "@/lib/assessment-result";
import { grade as gradeOf, type Grade } from "@/lib/assessment-grade";
import type { PlaceRecord, Suggestion } from "@/lib/assessment-place";
import type { PageResult } from "@/lib/assessment-page";
import { ASSESS_OPEN, handOff } from "./assess-cta";
import { ASSESS_PICK } from "@/lib/assessor";
import { AssessLookup } from "./assess-lookup";
import { AssessReport } from "./assess-report";
import { AssessScan } from "./assess-scan";
import { Cta } from "./cta";
import { Frame } from "./frame";
import { StatFig } from "./stat-cards";
import { DitherGround } from "./dither-ground";
import { DITHER_PALETTE, ORANGE_DITHER } from "./dither-palette";

/* The show's stage, in THE palette's three darkest steps, so paper type on
it holds (the lightest of the three, #4C6C94, carries paper at better than
4.5:1) and the paper lozenges stand out the way the show's panels do on its
navy. */
const BOARD_PALETTE = DITHER_PALETTE.slice(3);

/**
 * THE BUSINESS GROWTH ASSESSMENT (client deck, 2026-12-09), set after the
 * quiz-show's question screen — a question on a line, four answers A to D on
 * the lines under it, and nothing revealed until the answer is LOCKED IN —
 * drawn entirely in this build's own parts:
 *
 *   the question     `Frame`, the build's double stroke, standing on a
 *                    hairline that runs out to the screen's edges either side
 *   the answers      `Cta` each, the build's one control, on the same lines;
 *                    the letter is the one orange word (the answer is
 *                    operable), and a chosen answer is the selection FILL
 *                    the calendar's days and times already use
 *   the choice       the chosen answer takes the FILL and the check (D04
 *                    success) the moment it is pressed, and its fact
 *                    arrives under it. There is no second press.
 *   the lozenge      `Cta shape="lozenge"` — the show's panel, pointed at
 *                    both ends, keeping the build's sprouting outline
 *   the stage        the dither: the band's card is a dither container, and
 *                    the questionnaire itself opens as a FULL-SCREEN SHEET
 *                    on the same ground (client, 2026-12-09: "enclose the
 *                    questionnaire in its dither container. When clicked,
 *                    make the questionnaire a full size modal")
 *   the reveal       the stage's own stat tile (`StatFig`), figure on the
 *                    dither, the sentence and its source beside it, then the
 *                    insight
 *   the details      `.float-field`, the morphing ask's own fields
 *   the opener       every "Assess My Business" on the page (./assess-cta.tsx)
 *                    fires ASSESS_OPEN; this listens and opens the sheet
 *   the way on       the results' "Book a Consultation" goes to /book
 *
 * Every word on screen is the deck's (lib/assessment.ts). The few labels the
 * deck does not give — "Next question", "Change it", the
 * field names it lists, "See my recommendations", "Retake the assessment" —
 * are the controls' names, nothing more, and are flagged in CLAUDE.md.
 *
 * Nothing about the reader is claimed: the result is the deck's headline,
 * description and four priorities, ORDERED by the four answers
 * (`diagnose`, lib/assessment-result.ts). Sending is the build's one seam, `sendBooking`; it
 * refuses with no webhook set, and the results then say plainly that nothing
 * was sent (G23).
 */

/* TWO ROUTES INTO ONE GATE (client, 2026-12-11).
   · the GRADE — owner.com's: find the business, scan its Google listing,
     read the report. The sheet opens here.
   · the QUESTIONNAIRE — the deck's four questions and the twelve
     archetypes, "retained as an option to assess" (client): the route for a
     business with no listing to grade, and the one offered when Google
     cannot be read. */
/* THERE IS NO "lookup" PHASE ANY MORE (client, 2026-12-11: "put the site
   intake on the homepage as is, no more split state"). The field that was
   the sheet's first screen IS the card in the band now, so the sheet is only
   ever opened on something the reader has already started: the scan of a
   listing they picked, or question one. One intake, in one place. */
type Phase = "scan" | "report" | "question" | "details" | "results";
type Send = "idle" | "sending" | "sent" | "failed";

const N = QUESTIONS.length;

/* THE TEASER (client, 2026-12-10: "animate a teaser before the results …
   like a progress loader"). After the last answer the case opens on a bar
   filling over READ_MS while the twelve caricatures flick past; it stops on
   the reader's own. Reduced motion skips it. */
const READ_MS = 2400;
const FLICK_MS = 120;
const ALL = Object.values(ARCHETYPES);
const pad = (n: number) => String(n).padStart(2, "0");

export function Assessment() {
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>("question");
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<Answers>({});
  const [send, setSend] = useState<Send>("idle");
  /* The grade route's own state. `chosen` is the row the reader picked; the
     scan fetches its record, and `report` is what came back, graded. */
  const [chosen, setChosen] = useState<Suggestion | null>(null);
  const [report, setReport] = useState<Grade | null>(null);
  const [typed, setTyped] = useState("");
  const [scanErr, setScanErr] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  /* The card in the band, which now holds the one intake field. */
  const band = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const focusOnChange = useRef(false);
  const [reading, setReading] = useState(false);
  const [flick, setFlick] = useState(0);
  const timers = useRef<number[]>([]);
  const stopReading = () => {
    timers.current.forEach((t) => { window.clearInterval(t); window.clearTimeout(t); });
    timers.current = [];
    setReading(false);
  };
  /* G13: no timer outlives the component. */
  useEffect(() => () => timers.current.forEach((t) => { window.clearInterval(t); window.clearTimeout(t); }), []);

  const q = QUESTIONS[step];
  const result = diagnose(picks);
  const pick = picks[q.id];
  /* THE CHOICE IS THE REVEAL (client, 2026-12-09: "make the fact appear when
     clicked, so no need to click lock then next. it is just next"). There
     was a `locked` flag per question and a "Lock in my answer" control that
     set it; the fact waited on that, and the SAME control then turned into
     "Next question", so every question cost two presses in the same place.
     Choosing is now the only thing that reveals, and the control under the
     answers is only ever Next. This is also what the client's SECOND deck
     said in the first place — "revealed upon selection" — which the brief's
     "results arrive after them locking their answers" had overridden. */
  const revealed = !!pick;

  /* A new screen takes focus on its own heading, so a keyboard or a screen
     reader starts where the eye does. Only after the reader moved — never on
     first paint, which would pull the page down to this band. */
  useEffect(() => {
    if (!open || !focusOnChange.current) return;
    focusOnChange.current = false;
    sheet.current?.scrollTo({ top: 0 });
    root.current
      ?.querySelector<HTMLElement>("[data-focus]")
      ?.focus({ preventScroll: true });
  }, [open, phase, step]);

  /* ---------------------------------------------------------- the sheet --
     Opened by this band's own button or by ANY "Assess My Business" on the
     page (ASSESS_OPEN). Reopened, it carries on where the reader left it. */
  const openSheet = useCallback((from?: EventTarget | null) => {
    opener.current = from instanceof HTMLElement ? from : null;
    focusOnChange.current = true;
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);

  /* EVERY "Assess My Business" ON THE PAGE now brings the reader TO the
     field rather than opening a sheet in front of it: with the intake on the
     card there is nothing for a second copy of it to do, and a button that
     opened one would be the split state over again. */
  useEffect(() => {
    const on = () => {
      band.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      band.current?.querySelector<HTMLInputElement>(".as-lookup input")
        ?.focus({ preventScroll: true });
    };
    window.addEventListener(ASSESS_OPEN, on);
    return () => window.removeEventListener(ASSESS_OPEN, on);
  }, []);

  /* While open: Escape closes; the page behind is INERT (no tabbing out of
     the sheet, nothing behind it read out) and does not scroll. All three
     undone on close (G13). */
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", key);
    const behind = [...document.body.children].filter(
      (el) => el !== sheet.current && !el.hasAttribute("inert"),
    );
    behind.forEach((el) => el.setAttribute("inert", ""));
    const html = document.documentElement;
    const was = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", key);
      behind.forEach((el) => el.removeAttribute("inert"));
      html.style.overflow = was;
      /* Back to the button that opened it — only now, once the page is no
         longer inert, or the focus call is refused. */
      opener.current?.focus({ preventScroll: true });
    };
  }, [open, close]);

  const go = (p: Phase, s = step) => {
    focusOnChange.current = true;
    setPhase(p);
    setStep(s);
  };

  /* Changing the answer swaps the fact under it; the deck's "change your
     selected answer" costs nothing now that there is no lock to undo. */
  const choose = (l: Letter) => setPicks((p) => ({ ...p, [q.id]: l }));

  const next = () => {
    if (step < N - 1) return go("question", step + 1);
    go("details");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setReading(true);
    timers.current.push(
      window.setInterval(() => setFlick((f) => (f + 1) % ALL.length), FLICK_MS),
      window.setTimeout(() => { stopReading(); focusOnChange.current = true; setFlick(0); }, READ_MS),
    );
  };
  const back = () => {
    stopReading();
    if (phase === "details") return go("question", N - 1);
    if (step > 0) return go("question", step - 1);
    /* Question one steps back OUT: the field it came from is on the page. */
    close();
  };

  /* ------------------------------------------------------ the grade -- */
  const onPick = useCallback((sug: Suggestion) => {
    setScanErr(null);
    setChosen(sug);
    setTyped(sug.main);
    setPhase("scan");
    /* Closing comes back to the FIELD, whichever route was taken: it is the
       one intake and the only thing on the card worth returning to. */
    openSheet(band.current?.querySelector(".as-lookup input"));
  }, [openSheet]);

  /* A PICK GOES TO THE REPORT BUILD when there is one (lib/assessor.ts,
     `handOff`); only without it does it come back here, as ASSESS_PICK, and
     run this band's own scan and report. */
  useEffect(() => {
    const on = (e: Event) => onPick((e as CustomEvent<Suggestion>).detail);
    window.addEventListener(ASSESS_PICK, on);
    return () => window.removeEventListener(ASSESS_PICK, on);
  }, [onPick]);

  /* THERE IS NO `onSkip` ANY MORE (client, 2026-12-11). The button used to
     mean "nothing picked, go to the four questions"; it SEARCHES now, and a
     search that finds nothing says so on the field. The questionnaire, its
     four questions and the twelve archetypes are all still here and still
     reached by `setPhase("question")` — what went is the control on the card
     ("remove the answer four questionms for now"), not the route. */

  const onScanned = useCallback((p: PlaceRecord, page: PageResult) => {
    setReport(gradeOf(p, page));
    focusOnChange.current = true;
    setPhase("report");
  }, []);

  /* The scan could not read the listing. The field is on the page, so the
     sheet simply closes and says why where the reader will type again. */
  const onScanFail = useCallback((why: string) => {
    setScanErr(why);
    setChosen(null);
    close();
  }, [close]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    if (send === "sending" || !f.reportValidity()) return;
    const d = new FormData(f);
    setSend("sending");
    try {
      await sendBooking({
        business: String(d.get("business") ?? report?.place.name ?? typed),
        name: String(d.get("name") ?? ""),
        email: String(d.get("email") ?? ""),
        phone: String(d.get("phone") ?? ""),
        /* ONE payload, whichever route the reader took. The grade carries
           the listing it was read from, so the team gets the record and not
           just the mark; the questionnaire carries the answers, the
           archetype and the four condition scores, as it always did. */
        assessment: report
          ? {
              route: "listing",
              place_id: report.place.id,
              place_name: report.place.name,
              address: report.place.address ?? "",
              website: report.place.website ?? "",
              score: String(report.overall),
              gaps: String(report.gaps),
              unread: String(report.unread),
              ...Object.fromEntries(
                report.sections.map((x) => [`sec_${x.id}`, `${x.score}/${x.of} ${x.band}`]),
              ),
            }
          : {
              route: "questions",
              ...(picks as Record<string, string>),
              archetype: result.archetype.id,
              ...Object.fromEntries(
                Object.entries(result.scores).map(([k, v]) => [`score_${k}`, String(v)]),
              ),
            },
      });
      setSend("sent");
    } catch {
      setSend("failed");
    }
    /* The grade route unlocks in place; the questionnaire moves on. */
    if (!report) go("results");
  };

  const restart = () => {
    stopReading();
    setPicks({});
    setSend("idle");
    setChosen(null);
    setReport(null);
    setTyped("");
    setScanErr(null);
    setPhase("question");
    setStep(0);
    /* Assessing another business starts where the first one did: the field
       in the band, not a second copy of it inside the sheet. */
    close();
    window.setTimeout(() => {
      band.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      band.current?.querySelector<HTMLInputElement>(".as-lookup input")?.focus();
    }, 0);
  };

  /* --------------------------------------------- the card in the band -- */
  const card = (
    <div className="as-card" ref={band}>
      {/* THE CARD'S GROUND IS ORANGE (client, 2026-12-09). The modal board
          below keeps BOARD_PALETTE: this is the band's invitation, that is
          the question screen, and nothing asked for both. */}
      <div className="as-ground" aria-hidden="true">
        <DitherGround palette={ORANGE_DITHER} pixelSize={2} colorNum={4} waveFrequency={0.35} />
      </div>
      <Frame className="as-intro">
        {/* The band's heading stands IN the card (client, 2026-12-09). */}
        <h2 id="as-h" className="as-card-h">{INTRO.headline}</h2>
        <p className="sec-lede">{INTRO.description}</p>
        {/* THE INTAKE IS HERE, NOT IN THE SHEET (client, 2026-12-11: "put
            the site intake on the homepage as is, no more split state"). The
            same field, unchanged; what moved is where it stands. Picking a
            listing opens the sheet already scanning, and pressing with
            nothing picked opens it on question one — so the sheet is never
            the thing that asks the first question. */}
        {scanErr && (
          <p className="as-state" role="status">
            {scanErr} Try another spelling, or add the city.
          </p>
        )}
        <AssessLookup onPick={handOff} />
        {/* ROTATING (client, 2026-12-09): one of the three at a time, each
            sliding up into the same cell. CSS only — no timer to tear down.
            The whole line is read once; the moving copy is hidden from AT.
            Reduced motion sees the line whole. */}
        <p className="as-meta as-rotate">
          <span className="u-sr-only">{INTRO.meta}</span>
          <span className="as-rotate-all" aria-hidden="true">{INTRO.meta}</span>
          {INTRO.meta.split(" · ").map((t, i) => (
            <span className="as-rotate-i" style={{ "--i": i } as CSSProperties} aria-hidden="true" key={t}>
              {t}
            </span>
          ))}
        </p>
      </Frame>
    </div>
  );

  const body = (
    <div className="as" ref={root} data-phase={phase}>
      {/* Once the four answers are in, the sheet's heading turns from the
          question to the answer (client, 2026-12-10: "change this when result
          is found") — the brief's own line for the results screen. */}
      <h2 className="as-modal-h" id="as-modal-h">
        {phase === "question"
          ? INTRO.headline
          : phase === "scan"
            ? "Reading your listing"
            : RESULT_COPY.head}
      </h2>

      {/* --------------------------------------------------- the scan --- */}
      {phase === "scan" && chosen && (
        <div className="as-play">
          <Frame className="as-paper">
            <AssessScan pick={chosen} onDone={onScanned} onFail={onScanFail} />
          </Frame>
        </div>
      )}

      {/* ------------------------------------------------- the report --- */}
      {phase === "report" && report && (
        <div className="as-play">
          <Frame className="as-paper as-end">
            <AssessReport
              grade={report}
              unlocked={send === "sent" || send === "failed"}
              sending={send === "sending"}
              failed={send === "failed"}
              onSubmit={submit}
              onRetake={restart}
            />
          </Frame>
        </div>
      )}

      {/* --------------------------------------------------- question --- */}
      {phase === "question" && (
        <div className="as-play" key={q.id}>
          {/* THE BOARD — the question and the four answers on the dither
              ground of the sheet, the running lines drawn across it. */}
          <div className="as-board">
          <div className="as-line">
            <Frame className="as-question">
              {/* No "Question n of 4 · topic" kicker (client, 2026-12-09). */}
              <h3 tabIndex={-1} data-focus>
                {q.question}
              </h3>
            </Frame>
          </div>

          <ul className="as-answers" aria-label="Answers">
            {q.answers.map((a) => {
              const on = pick === a.letter;
              return (
                <li className="as-line" key={a.letter}>
                  <Cta
                    block
                    shape="lozenge"
                    className="as-answer"
                    label={`${a.letter}: ${a.label}`}
                    aria-pressed={on}
                    data-on={on || undefined}
                    onActivate={() => choose(a.letter)}
                  >
                    <span className="as-letter">{a.letter}:</span>
                    <span className="as-answer-t">{a.label}</span>
                    {/* Always drawn, shown only on the chosen one: the
                        check's room is kept on every answer, so choosing
                        never re-wraps a long label and moves the board. */}
                    <Check
                      className={`glyph as-tick${on ? " is-on" : ""}`}
                      aria-hidden="true"
                    />
                  </Cta>
                </li>
              );
            })}
          </ul>
          {/* THE CONTROLS, under the answers on the dither and in the same
              pointed panel (client, 2026-12-09: "Lock my answer to be the
              same hexagon … move the lock my answer and back nearer the
              questions"). The stats come under them. */}
          <div className="as-act as-act--board">
            <Cta
              shape="lozenge"
              className="as-back"
              label="Previous question"
              onActivate={back}
            >
              <ChevronLeft className="glyph" aria-hidden="true" />
            </Cta>
            {/* ONE control. It is dead until an answer is chosen and says
                why when pressed (D04), which is the step the lock used to
                be — the reader still cannot leave a question unanswered. */}
            <Cta
              shape="lozenge"
              className="as-go"
              label={step < N - 1 ? "Next question" : "Continue"}
              disabled={!pick}
              reason="Choose an answer first."
              onActivate={next}
            >
              {step < N - 1 ? "Next question" : "Continue"}
              <ChevronRight className="glyph" aria-hidden="true" />
            </Cta>
          </div>
          </div>

          {/* THE REVEAL. All four answers' reveals are laid in ONE cell,
              so the slot is always as tall as the tallest of them and
              CHOOSING an answer moves nothing (client, 2026-12-09: "make the
              layout so that it won't shift when answers are locked"). That
              rule is what lets the fact arrive on the click instead of on a
              second press: the room for the tallest of the four was already
              being held. Only the chosen answer's is shown; the other three
              are hidden from sight and from assistive tech, and mount no
              canvas. */}
          {/* The reveal and the controls are on PAPER: type and outlines
              in ink do not hold on the dither. */}
          {/* The paper is drawn only once something is on it, but its room
              is held from the start, so the sheet (centred in the window)
              never re-centres and nothing above it moves on a lock. */}
          <Frame className={`as-paper${revealed ? "" : " is-empty"}`}>
          <div className="as-reveal-slot" aria-live="polite">
            {q.answers.map((a, n) => {
              const shown = pick === a.letter;
              return (
                <div
                  className={`as-reveal${shown ? " is-shown" : ""}`}
                  key={a.letter}
                  aria-hidden={!shown}
                >
                  {/* The FIGURE FIRST, so the tile starts the deck's
                      sentence and the figure is printed once. */}
                  <div className="stat as-stat">
                    <StatFig figure={a.stat.figure} seed={step * 4 + n + 7} live={shown} />
                    <span className="stat-text">
                      <span className="stat-label">
                        <span className="u-sr-only">{a.stat.figure} </span>
                        {a.stat.rest}
                      </span>
                      <span className="stat-by">{a.stat.source}</span>
                    </span>
                  </div>
                  <p className="as-insight">{a.insight}</p>
                </div>
              );
            })}
          </div>

          </Frame>
        </div>
      )}

      {/* ---------------------------------------------- details, results --- */}
      {(phase === "details" || phase === "results") && (
        <div className="as-play">
          <Frame className="as-paper as-end">
            {reading ? (
              <div className="as-reading" tabIndex={-1} data-focus>
                {/* All twelve laid in one cell and shown one at a time, so
                    every flick is an image that has already loaded. */}
                <span className="as-flick" aria-hidden="true">
                  {ALL.map((a, i) => (
                    // eslint-disable-next-line @next/next/no-img-element -- static stills
                    <img key={a.id} className={`as-verdict-art${i === flick ? " on" : ""}`} src={`/assessment/${a.id}.webp`} alt="" width={240} height={240} />
                  ))}
                </span>
                <div
                  className="as-meter"
                  role="progressbar"
                  aria-label="Reading your answers"
                  style={{ "--read": `${READ_MS}ms` } as CSSProperties}
                >
                  <span />
                </div>
              </div>
            ) : (<>
            {/* THE RESULT LEADS BOTH SCREENS (client, 2026-12-10: "the
                result should be highlighted here"). The reader sees their
                archetype the moment the four answers are in; the details
                form then unlocks the priorities under it. */}
            <div className="as-verdict">
              {/* The archetype's caricature (client, 2026-12-10): a one-ink
                  linocut, New Yorker spot style. Decorative: the name under
                  it says everything it does. */}
              {/* eslint-disable-next-line @next/next/no-img-element -- a 160px static still; next/image buys nothing here */}
              <img
                className="as-verdict-art"
                src={`/assessment/${result.archetype.id}.webp`}
                alt=""
                width={240}
                height={240}
              />
              <h3 className="as-end-h as-verdict-h" tabIndex={-1} data-focus>
                {result.archetype.name}
              </h3>
              <p className="as-tag">{result.archetype.tag}</p>
              <p className="as-verdict-d">{result.archetype.diagnosis}</p>
            </div>
            {/* A HEADING, not a lede (client, 2026-12-10). */}
            {phase === "details" && <h4 className="as-end-h as-end-lede">{RESULTS.headline}</h4>}

            {phase === "details" && (
              <form className="as-form" onSubmit={submit} noValidate>
                {[
                  { name: "business", label: "Business Name", type: "text", auto: "organization" },
                  { name: "name", label: "Contact Name", type: "text", auto: "name" },
                  { name: "email", label: "Email", type: "email", auto: "email" },
                  { name: "phone", label: "Phone Number", type: "tel", auto: "tel" },
                ].map((f) => (
                  <label className="float-field" key={f.name}>
                    <input
                      name={f.name}
                      type={f.type}
                      autoComplete={f.auto}
                      placeholder=" "
                      defaultValue={f.name === "business" ? typed : undefined}
                      required
                    />
                    <span className="float-label">{f.label}</span>
                  </label>
                ))}
                {/* NO BACK HERE (client, 2026-12-10). The one control, in the
                    accent (client: "make the CTA orange"). */}
                <div className="as-act">
                  <Cta
                    as="button"
                    type="submit"
                    className="primary"
                    label="See my recommendations"
                    disabled={send === "sending"}
                    reason="Sending your details…"
                  >
                    {send === "sending" ? "Sending…" : "See my recommendations"}
                  </Cta>
                </div>
              </form>
            )}

            {phase === "results" && (
              <div className="as-results">
                {send === "failed" && (
                  <p className="as-state" role="status">
                    Your details were not sent: this form isn&rsquo;t connected yet.
                  </p>
                )}
                {/* THE RESULT IS A DIAGNOSIS (client brief, 2026-12-10):
                    archetype, its diagnosis, its condition, three
                    priorities from the answers, the next step. No scores. */}
                <h4 className="as-pri-h">{RESULT_COPY.conditionHead}</h4>
                <ul className="as-cond">
                  {result.archetype.condition.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <h4 className="as-pri-h">{RESULT_COPY.prioritiesHead}</h4>
                <ol className="as-pri">
                  {result.priorities.map((p, i) => (
                    <li key={p.title}>
                      <span className="as-rung-n">{pad(i + 1)}</span>
                      <span className="as-pri-t">
                        <b>{p.title}</b>
                        {p.body && <span>{p.body}</span>}
                      </span>
                    </li>
                  ))}
                </ol>
                <h4 className="as-pri-h">{RESULT_COPY.nextHead}</h4>
                <p className="as-core">{RESULT_COPY.next}</p>
                <p className="as-meta">{RESULT_COPY.nextBody}</p>
                <Cta as="a" href="/book" label={RESULT_COPY.cta} className="primary">
                  {RESULT_COPY.cta}
                  <ChevronRight className="glyph" aria-hidden="true" />
                </Cta>
                <Cta small label="Retake the assessment" onActivate={restart}>
                  <RotateCcw className="glyph sm" aria-hidden="true" />
                  Retake the assessment
                </Cta>
              </div>
            )}
            </>)}
          </Frame>
        </div>
      )}
    </div>
  );

  return (
    <>
      {card}
      {open &&
        createPortal(
          <div
            className="as-modal"
            ref={sheet}
            role="dialog"
            aria-modal="true"
            aria-labelledby="as-modal-h"
          >
            <div className="as-modal-ground" aria-hidden="true">
              <DitherGround palette={BOARD_PALETTE} pixelSize={2} colorNum={4} waveFrequency={0.35} />
            </div>
            {/* The way out (D06), on the sheet's corner, always on screen. */}
            {/* A bare white X (client, 2026-12-09: "make the x in white no
                border no colorblock") — not the outlined icon Cta. */}
            <button type="button" className="as-close" aria-label="Close the assessment" onClick={close}>
              <X aria-hidden="true" />
            </button>
            {body}
          </div>,
          document.body,
        )}
    </>
  );
}
