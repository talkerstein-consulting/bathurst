"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { X, ChevronRight } from "lucide-react";
import { Cta } from "./cta";
import { sendBooking, BOOKING_URL } from "@/lib/book";
import { LionFace, type LionMood } from "./lion-face";
import "@/app/clippy.css";

/**
 * CLIP — the intake chat (2026-12-09).
 *
 * A SCRIPTED conversation, not an AI: five questions, one at a time, and the
 * answers go out through `sendBooking` (lib/book.ts) as a lead of kind
 * "intake". Nothing is generated and nothing is promised; with no webhook
 * configured it says so (G23), exactly as every other form in the build does.
 *
 * THE CHARACTER IS THE TCG LION (client, 2026-12-12: "replace clippy with
 * the lion chatbot"), ./lion-face.tsx. The conversation still speaks in the
 * beats it was written in for Clippy's sprite — wave, think, talk, alert,
 * congratulate, goodbye — and `MOOD` turns each into one of the lion's five
 * moods. Listening is new: while the chat is open and waiting on the reader,
 * he is listening, not idle. The sprite (clip-window.tsx, public/clippy) is
 * no longer mounted; it is left in the tree, unused.
 *
 * FLAGGED — every line Clip says is written here, not the client's copy.
 */

/* The conversation's beats, and what the lion does with each. A beat that
   is a one-off (goodbye, alert, wink) ends on a timer, where the sprite's
   row used to end on its last frame. */
type Anim = "idle" | "wave" | "think" | "talk" | "explain" | "alert" | "congratulate" | "goodbye" | "wink";
const MOOD: Record<Anim, LionMood> = {
  idle: "idle", wave: "happy", think: "thinking", talk: "talking", explain: "talking",
  alert: "listening", congratulate: "happy", goodbye: "happy", wink: "happy",
};
const ONE_OFF: Partial<Record<Anim, number>> = { goodbye: 700, alert: 1200, wink: 1200 };

type Field = "name" | "business" | "notes" | "email" | "phone";
type Answers = Partial<Record<Field, string>>;
type Line = { from: "clip" | "you"; text: string };

const STEPS: {
  key: Field;
  ask: (a: Answers) => string;
  type?: "text" | "email" | "tel";
  auto?: string;
  optional?: boolean;
  check?: (v: string) => string | null;
}[] = [
  { key: "name", ask: () => "Hi. I'll get your details to the team. What's your name?", auto: "name" },
  { key: "business", ask: (a) => `Nice to meet you, ${a.name}. What's your business called?`, auto: "organization" },
  { key: "notes", ask: () => "What would you like help with?" },
  {
    key: "email", type: "email", auto: "email",
    ask: () => "What's the best email to reach you?",
    check: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? null : "That doesn't look like an email address. Try again?"),
  },
  {
    key: "phone", type: "tel", auto: "tel", optional: true,
    ask: () => "And a phone number? Leave it blank to skip.",
    check: (v) => (!v || v.replace(/\D/g, "").length >= 7 ? null : "That number looks too short. Try again, or leave it blank."),
  },
];

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;


export function ClippyChat() {
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [anim, setAnim] = useState<Anim>("idle");
  const [lines, setLines] = useState<Line[]>([]);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<"asking" | "review" | "sending" | "sent" | "failed">("asking");
  const timers = useRef<number[]>([]);
  const launcher = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLOListElement>(null);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, reduced() ? 0 : ms));
  }, []);
  useEffect(() => () => timers.current.forEach(clearTimeout), []); // G13

  /** Clip "thinks", then says it while talking, then settles to idle. */
  const say = useCallback((text: string, after: Anim = "idle") => {
    setBusy(true);
    setAnim("think");
    later(() => {
      setLines((l) => [...l, { from: "clip", text }]);
      setAnim("talk");
      later(() => { setAnim(after); setBusy(false); }, 900);
    }, 700);
  }, [later]);

  const start = useCallback(() => {
    setOpen(true);
    setLeaving(false);
    if (!lines.length) {
      setAnim("wave");
      later(() => say(STEPS[0].ask({})), 900);
    }
  }, [lines.length, later, say]);

  const close = useCallback(() => {
    if (!open) return;
    setLeaving(true);
    setAnim("goodbye");
  }, [open]);

  // Escape closes; focus goes back to the launcher.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight, behavior: reduced() ? "auto" : "smooth" }); }, [lines, state]);
  useEffect(() => { if (open && state === "asking") input.current?.focus(); }, [open, state]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    // Not while Clip is mid-line, or an answer lands above its own question.
    // The field stays live, so what was typed is kept for the next Enter.
    if (busy || state !== "asking") return;
    const s = STEPS[step];
    const v = value.trim();
    if (!v && !s.optional) { setAnim("alert"); setLines((l) => [...l, { from: "clip", text: "I need an answer for that one." }]); return; }
    const problem = s.check?.(v);
    setLines((l) => [...l, { from: "you", text: v || "(skipped)" }]);
    setValue("");
    if (problem) { say(problem, "alert"); return; }
    const next = { ...answers, [s.key]: v };
    setAnswers(next);
    if (step + 1 < STEPS.length) { setStep(step + 1); say(STEPS[step + 1].ask(next)); }
    else { setState("review"); say("That's everything. Send it to the team?", "explain"); }
  };

  const send = async () => {
    setState("sending");
    setAnim("think");
    try {
      await sendBooking({
        name: answers.name ?? "", email: answers.email ?? "", phone: answers.phone ?? "",
        business: answers.business, notes: answers.notes,
      });
      setState("sent");
      setLines((l) => [...l, { from: "clip", text: "Sent. The team has your details." }]);
      setAnim("congratulate");
    } catch (err) {
      setState("failed");
      setLines((l) => [...l, { from: "clip", text: err instanceof Error ? err.message : "That didn't go through. Nothing was sent." }]);
      setAnim("alert");
    }
  };

  const restart = () => {
    timers.current.forEach(clearTimeout);
    setLines([]); setAnswers({}); setStep(0); setValue(""); setState("asking"); setBusy(false);
    say(STEPS[0].ask({}));
  };

  const onAnimEnd = () => {
    if (anim === "goodbye") { setOpen(false); setLeaving(false); setAnim("idle"); launcher.current?.focus(); }
    else if (anim === "alert" || anim === "wink") setAnim("idle");
  };

  /* A one-off beat ends on a timer (the sprite's row used to end itself). */
  const endRef = useRef(onAnimEnd);
  useEffect(() => { endRef.current = onAnimEnd; });
  useEffect(() => {
    const ms = ONE_OFF[anim];
    if (ms == null) return;
    const id = window.setTimeout(() => endRef.current(), reduced() ? 0 : ms);
    return () => clearTimeout(id); // G13
  }, [anim]);

  const mood: LionMood = anim === "idle" && open && state === "asking" ? "listening" : MOOD[anim];
  const s = STEPS[step];
  return (
    <div className={`clip-chat${open ? " is-open" : ""}${leaving ? " is-leaving" : ""}`}>
      {open && (
        <section className="clip-panel" role="dialog" aria-label="Intake chat">
          <header className="clip-head">
            <p className="clip-title">Tell us about your business</p>
            <Cta variant="icon" underline label="Close the chat" onActivate={close}>
              <X className="glyph" aria-hidden="true" />
            </Cta>
          </header>
          <ol className="clip-log" ref={log} aria-live="polite">
            {lines.map((l, k) => (
              <li key={k} className={`clip-line clip-line--${l.from}`}>
                <span className="u-sr-only">{l.from === "clip" ? "TCG: " : "You: "}</span>{l.text}
              </li>
            ))}
            {busy && <li className="clip-line clip-line--clip clip-typing" aria-hidden="true"><i /><i /><i /></li>}
          </ol>
          <div className="clip-foot">
            {state === "asking" && (
              <form className="clip-form" onSubmit={submit} noValidate>
                <label className="u-sr-only" htmlFor="clip-in">{s.ask(answers)}</label>
                <input id="clip-in" ref={input} type={s.type ?? "text"} autoComplete={s.auto} value={value}
                  onChange={(e) => setValue(e.target.value)} placeholder={s.optional ? "Optional" : "Type your answer"} />
                <Cta variant="icon" type="submit" label="Send answer">
                  <ChevronRight className="glyph" aria-hidden="true" />
                </Cta>
              </form>
            )}
            {state === "review" && !busy && <Cta label="Send to the team" onActivate={send} block />}
            {state === "sending" && <p className="clip-note">Sending…</p>}
            {state === "failed" && (
              <p className="clip-note">
                <a href="/book">Book a time instead</a> · <a href={BOOKING_URL} target="_blank" rel="noreferrer">Open calendar in a new tab</a>
              </p>
            )}
            {(state === "sent" || state === "failed") && <Cta label="Start over" small onActivate={restart} />}
          </div>
        </section>
      )}
      <button ref={launcher} type="button" className="clip-launch"
        aria-label={open ? "The intake chat is open" : "Open the intake chat"} aria-expanded={open}
        onClick={() => (open ? input.current?.focus() : start())}>
        <LionFace mood={mood} className="lion-face" />
      </button>
    </div>
  );
}
