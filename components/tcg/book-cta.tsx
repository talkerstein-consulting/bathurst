"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { Cta } from "./cta";
import { Frame } from "./frame";
import { sendBooking } from "@/lib/book";

/**
 * THE ONE ASK — "Book a Consultation", everywhere on the page (client,
 * 2026-12-06). Pressed, the SAME button morphs into the intake and the button
 * becomes the one that moves it on.
 *
 * ON A DESKTOP THE INTAKE OPENS OVER THE PAGE (client, 2026-12-07), on a
 * layer of its own above everything, and grows out of the middle of the
 * screen. It is the build's own double stroke (./frame.tsx) with the ink and
 * the ground swapped: steel ground, sea strokes, sea heading.
 *
 * WHY A LAYER AND NOT A PANEL IN PLACE. The fold grew the form where it
 * stood, and there is nowhere in this build that can take that: every band is
 * exactly one screen, the stage's copy column is measured against the claim
 * it holds, and the postcard's ask is inside a sheet. Worse, the two places
 * that most need the ask CLIP: .stage-stick and .postcard-sheet are both
 * `overflow: hidden`, so a panel standing off the button is cut by them, and
 * .stage-hero's transform would take a fixed panel's containing block away
 * from the viewport. A portal to the body is the one place none of that
 * reaches. The fields keep the form as their owner through `form=`, so what
 * is submitted is the same whether they are in the page or on the layer.
 *
 * THE PHONE IS UNTOUCHED: there the ask is the pinned one, and it keeps the
 * fold and the sheet it had.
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

/** One ask open at a time: the layer is centred on the screen, so two of them
 *  would be one on top of the other. Whoever opens says so, and anyone else
 *  who is open folds. */
const OPENED = "book:opened";

export function BookCta({ className = "", tabIndex }: { className?: string; tabIndex?: number }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [why, setWhy] = useState("");
  /* Whether the fields go onto their own layer. False until mounted, so the
     markup the server sent and the first client render are the same. */
  const [layer, setLayer] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const fields = useRef<HTMLDivElement>(null);

  const fold = () => {
    setOpen(false);
    setPhase("idle");
  };

  useEffect(() => {
    const q = window.matchMedia("(min-width: 901px)");
    const read = () => setLayer(q.matches);
    read();
    q.addEventListener("change", read);
    return () => q.removeEventListener("change", read);
  }, []);

  /* The first field takes focus on opening. Escape folds it back, and so does
     another ask opening. The listeners only exist while open (G13). */
  useEffect(() => {
    if (!open) return;
    fields.current?.querySelector<HTMLInputElement>("input")?.focus();
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") fold();
    };
    const other = (e: Event) => {
      if ((e as CustomEvent<string>).detail !== id) fold();
    };
    window.addEventListener("keydown", key);
    window.addEventListener(OPENED, other);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener(OPENED, other);
    };
  }, [open, id]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!open) {
      setOpen(true);
      window.dispatchEvent(new CustomEvent(OPENED, { detail: id }));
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

  /* The intake. The same element either way — in the form on a phone, on the
     layer over the page on a desktop — so there is one of everything. */
  const intake = (
    <div
      ref={fields}
      className={`book-fields${layer ? " book-layer" : ""}${open ? " is-open" : ""}`}
      id={`${id}-f`}
      inert={!open}
    >
      <Frame className="book-in">
        <div className="book-top">
          <p className="book-h">Book a Consultation</p>
          <Cta variant="icon" underline label="Close" onActivate={fold}>
            <X className="glyph" aria-hidden="true" />
          </Cta>
        </div>

        {FIELDS.map((f) => (
          <label className="float-field" key={f.name}>
            <input
              /* The owner is the form, wherever the field is standing. */
              form={id}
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
      </Frame>
    </div>
  );

  return (
    <form
      ref={form}
      id={id}
      className={`book${open ? " is-open" : ""} ${className}`}
      onSubmit={submit}
      noValidate
      aria-label="Book a consultation"
    >
      {layer ? createPortal(intake, document.body) : intake}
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
