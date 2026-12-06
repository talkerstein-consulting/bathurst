"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Cta } from "./cta";
import { sendBooking } from "@/lib/book";

/**
 * THE ONE ASK — "Book a Consultation", everywhere on the page (client,
 * 2026-12-06). Pressed, the SAME button morphs into the intake and the button
 * becomes the one that moves it on.
 *
 * THE FIELDS ARE AKONAPO'S FLOATING LABELS (client, 2026-12-06 — the
 * sign-in pages, C:/Local AI/akonapo-com/dashboard/src/ako-v3.css,
 * "Floating field labels"), the way Facebook's sign-up draws them: the label
 * sits inside the field and moves to its top edge, smaller, when the field is
 * focused or filled. `placeholder=" "` is what lets CSS tell an empty field
 * from a filled one (:placeholder-shown). Styled in this build's tokens.
 *
 * SENDING IS NOT CONNECTED. There is no backend in this build, so
 * `sendBooking` (lib/book.ts) refuses, and the form says plainly that nothing
 * was sent. It never shows a success it did not have.
 */
type Phase = "idle" | "sending" | "sent" | "failed";

const FIELDS = [
  { name: "name", label: "Name", type: "text", autoComplete: "name", inputMode: "text" },
  { name: "email", label: "Email", type: "email", autoComplete: "email", inputMode: "email" },
  { name: "phone", label: "Phone Number", type: "tel", autoComplete: "tel", inputMode: "tel" },
] as const;

export function BookCta({ className = "", tabIndex }: { className?: string; tabIndex?: number }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [why, setWhy] = useState("");
  const form = useRef<HTMLFormElement>(null);

  const fold = () => {
    setOpen(false);
    setPhase("idle");
  };

  /* The first field takes focus on opening. Escape folds it back; the
     listener only exists while open (G13). */
  useEffect(() => {
    if (!open) return;
    form.current?.querySelector<HTMLInputElement>("input")?.focus();
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setPhase("idle");
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!open) {
      setOpen(true);
      return;
    }
    if (phase === "sending") return;
    const f = e.currentTarget;
    if (!f.reportValidity()) return;
    const data = new FormData(f);
    setPhase("sending");
    setWhy("");
    try {
      await sendBooking({
        name: String(data.get("name") ?? ""),
        email: String(data.get("email") ?? ""),
        phone: String(data.get("phone") ?? ""),
      });
      setPhase("sent");
      f.reset();
    } catch (err) {
      setPhase("failed");
      setWhy(err instanceof Error ? err.message : "Your request could not be sent.");
    }
  };

  const label =
    !open ? "Book a Consultation"
    : phase === "sending" ? "Sending…"
    : phase === "sent" ? "Request Sent"
    : "Send Request";

  return (
    <form
      ref={form}
      className={`book${open ? " is-open" : ""} ${className}`}
      onSubmit={submit}
      noValidate
      aria-label="Book a consultation"
    >
      <div className="book-fields" id={`${id}-f`} inert={!open}>
        <div className="book-in">
          <div className="book-top">
            <p className="book-h">Book a Consultation</p>
            <Cta variant="icon" underline label="Close" onActivate={fold}>
              <X className="glyph" aria-hidden="true" />
            </Cta>
          </div>

          {FIELDS.map((f) => (
            <label className="float-field" key={f.name}>
              <input
                name={f.name}
                type={f.type}
                autoComplete={f.autoComplete}
                inputMode={f.inputMode}
                placeholder=" "
                required
              />
              <span className="float-label">{f.label}</span>
            </label>
          ))}

          {phase === "failed" && (
            <p className="book-why" role="alert">{why}</p>
          )}
        </div>
      </div>
      <Cta
        type="submit"
        label={label}
        aria-expanded={open}
        aria-controls={`${id}-f`}
        aria-busy={phase === "sending" || undefined}
        tabIndex={tabIndex}
      >
        {label}
      </Cta>
    </form>
  );
}
