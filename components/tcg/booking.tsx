"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { Cta } from "./cta";
import {
  BOOKING_TZ,
  BOOKING_URL,
  SLOT_MINUTES,
  freeSlots,
  sendBooking,
  type FreeSlots,
} from "@/lib/book";

/**
 * THE CALENDAR, DRAWN HERE (client, 2026-12-08: "webhook that into an onbrand
 * calendar selector").
 *
 * /book embedded the provider's own widget for one evening. It worked, and it
 * was the only thing in the build wearing somebody else's design: a white
 * card with its own radii, its own blue and its own type sitting on this
 * paper. So THE IFRAME IS GONE and this draws the same calendar in the
 * build's own tokens — hairlines, Cheltenham, Jost, the one orange for
 * operable things, nothing boxed and nothing round.
 *
 * IT READS SIDEWAYS, IN SQUARES (client, 2026-12-08: "squares only, make it
 * sideways"). It was a seven-column month grid of circles beside a scrolling
 * column of pills. Now:
 *
 *   a month      the row's own chevron pair, and the month's name
 *   the days     ONE SIDEWAYS STRIP of square cards, scrolled by the thumb
 *                or the trackpad, the next day always peeking in
 *   the times    under the strip, across the full width, GROUPED by part of
 *                day
 *
 * WHY A STRIP AND NOT A GRID. A month grid is a reference table — it answers
 * "what date is the third Tuesday". Nobody books that way; they book "the
 * next day that works". A strip is that question in order, it is the shape
 * the build already uses for every run of pieces, and squaring the cards
 * means a day can carry its weekday as well as its number, which a circle
 * could not.
 *
 * IT IS NOT THE `Row` COMPONENT, and that is deliberate: `Row` draws one dot
 * per card as its position read-out, and thirty-one dots under a month is
 * noise, not a read-out. It takes the row's CONVENTIONS instead — the same
 * scroll container, the same bleed, the same `Cta variant="icon"` pair — and
 * the month pair is the only control, so there are never two pairs on screen.
 *
 * NOTHING ABOUT THE AVAILABILITY IS OURS. Every day and every time comes from
 * the agency's real calendar through lib/book.ts, live, for the month being
 * looked at. A day with nothing free is not operable. That is the whole
 * reason a calendar could go on this page when a hand-written "we usually
 * reply within a day" could not: it is READ, never claimed.
 *
 * TIMES ARE THE BUSINESS'S (G18). Slots are requested in America/Toronto,
 * printed in America/Toronto, and the page SAYS Toronto — so a reader in
 * Vancouver is never shown a number that means a different hour to them than
 * to us. No offset is written down; the provider returns ISO strings carrying
 * their own, which is what keeps this right across a DST change.
 *
 * STATES (D07): loading, empty, error, sending, sent, failed. No invented
 * fallback — if the calendar cannot be reached the component says so and
 * points at the provider's own page, which always works.
 *
 * ONE EFFECT, ONE ABORT (G13). Changing month cancels the request in flight.
 *
 * THE CLOCK IS READ AFTER MOUNT, NEVER IN RENDER. `new Date()` in a client
 * component's body is evaluated once at prerender and served to everybody —
 * it threw "Next.js encountered the unstable value" on this very page. The
 * month cursor starts null and an effect sets it.
 *
 * THE INTERACTION IS THE BUILD'S (client: "get the interaction design from
 * the build", then "get the button border interaction"). Every operable
 * thing here is now the build's own CTA, so a border does what a border does
 * everywhere else in this build: a hairline at rest, and on hover, focus or
 * press the heavy outer line SPROUTS from several points and closes, the
 * label tumbling to its twin. It was the map chip's plain border-colour
 * fade, which is another build's idea of a control.
 *
 *   a free day, a time   `Cta`
 *   the month            `Cta variant="icon"`, the row's pair
 *   confirming           `Cta`
 *   the way out          `Cta`
 *   the fields           `.float-field` / `.float-label`
 *
 * A DEAD DAY IS NOT A CTA, and that is the one exception. `Cta` answers a
 * press on a disabled control by rendering a `<p class="why">` as its own
 * SIBLING (D04) — inside a flex strip that paragraph becomes a flex item and
 * shoves the rest of the month sideways. A day with nothing free is not a
 * button in any useful sense anyway, so it is a plain `<button
 * aria-disabled>` and it says why IN ITS ACCESSIBLE NAME, which needs no
 * paragraph and cannot break a row.
 *
 * THE BACKEND IS NOT OURS (client: "just the frontend, Dev will take care of
 * the backend"). Confirming posts through `sendBooking` and that is the ONLY
 * seam. Until a webhook is configured it refuses and says nothing was sent
 * (G23); it must never show "Booked" without a 2xx from somewhere real.
 */

/**
 * A DAY KEY IS A CALENDAR DATE, NOT AN INSTANT, and the two must never be
 * confused — doing so is what put "13" on a square whose caption underneath
 * read "Saturday, December 12".
 *
 * The provider keys its answer by the date in OUR timezone ("2026-12-13"),
 * which is a label on a square. It has no hour and belongs to no zone. So the
 * key is BUILT FROM THE NUMBERS, never by formatting a Date: formatting
 * noon-local in Toronto moves the date for every reader east of us (noon in
 * Manila is the previous evening here), which silently relabelled the month.
 */
const key = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

/* A day key is parsed as UTC and printed as UTC, so it round-trips EXACTLY —
   the date in, the same date out, for a reader anywhere. */
const asUtc = (dayId: string) => new Date(`${dayId}T12:00:00Z`);

const partOf = (dayId: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "UTC", ...opts }).format(
    asUtc(dayId),
  );

const longDate = (dayId: string) =>
  partOf(dayId, { weekday: "long", month: "long", day: "numeric" });

/**
 * A SLOT IS AN INSTANT, so these two really are timezone conversions: the
 * provider sends a full ISO string with its own offset and we read the hour
 * it is in Toronto (G18).
 */
const timeLabel = (iso: string) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: BOOKING_TZ,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(iso));

const hourIn = (iso: string) =>
  Number(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: BOOKING_TZ,
      hour: "2-digit",
      hour12: false,
    }).format(new Date(iso)),
  );

/* THE TIMES ARE GROUPED (client: "make the time selector better"). A flat
   list of thirty 15-minute slots is a wall of near-identical pills with no
   shape to it, and a reader who wants an afternoon should not have to read
   twenty morning times first. Three bands, in the order a day runs. */
/* Each band carries BOTH ends. An earlier cut walked a running `low` through
   a .map, which reassigns a variable after render has completed — the hour a
   band started depended on how many times React had called the component.
   Written out, a band is a fact and not a side effect. */
const BANDS = [
  { id: "morning", label: "Morning", from: 0, upto: 12 },
  { id: "afternoon", label: "Afternoon", from: 12, upto: 17 },
  { id: "evening", label: "Evening", from: 17, upto: 24 },
] as const;

type Status = "loading" | "ready" | "error";
type Sent = "idle" | "sending" | "done" | "failed";

export function Booking() {
  const [cursor, setCursor] = useState<Date | null>(null);
  /* The month we are in, so the back chevron knows where to stop. STATE, not
     a ref, even though it is written once: a ref may not be read during
     render, and this is read on every one. */
  const [floor, setFloor] = useState<Date | null>(null);
  const [slots, setSlots] = useState<FreeSlots>({});
  const [status, setStatus] = useState<Status>("loading");
  const [problem, setProblem] = useState<string | null>(null);

  const [day, setDay] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null);

  const [sent, setSent] = useState<Sent>("idle");
  const [sendError, setSendError] = useState<string | null>(null);
  const strip = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const now = new Date();
    const first = new Date(now.getFullYear(), now.getMonth(), 1);
    setFloor(first);
    setCursor((c) => c ?? first);
  }, []);

  /* ONE REQUEST PER MONTH ON SCREEN, released on change (G13). The window
     starts at NOW for the current month — asking from the 1st would print
     hours that have already gone by as bookable. */
  useEffect(() => {
    if (!cursor) return;
    const ac = new AbortController();
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const next = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1);
    const start = Math.max(first.getTime(), Date.now());

    setStatus("loading");
    setProblem(null);
    freeSlots(start, next.getTime() - 1, ac.signal)
      .then((data) => {
        setSlots(data);
        setStatus("ready");
      })
      .catch((err: unknown) => {
        if (ac.signal.aborted) return;
        setStatus("error");
        setProblem(
          err instanceof Error ? err.message : "The calendar did not answer.",
        );
      });

    return () => ac.abort();
  }, [cursor]);

  const pickDay = useCallback((dayId: string) => {
    setDay(dayId);
    setSlot(null);
    setSent("idle");
    setSendError(null);
  }, []);

  /* THE STRIP HOLDS ONLY THE DAYS THAT ARE LEFT — no leading blanks, because
     a strip is a run and not a table, and nothing before today, because the
     past is not bookable. */
  const days = useMemo(() => {
    if (!cursor) return [];
    const y = cursor.getFullYear();
    const m = cursor.getMonth();
    const count = new Date(y, m + 1, 0).getDate();
    const now = new Date();
    const from =
      y === now.getFullYear() && m === now.getMonth() ? now.getDate() : 1;
    const out: string[] = [];
    for (let d = from; d <= count; d += 1) out.push(key(y, m, d));
    return out;
  }, [cursor]);

  const monthLabel = cursor
    ? new Intl.DateTimeFormat("en-CA", {
        month: "long",
        year: "numeric",
      }).format(cursor)
    : "";

  const atFloor =
    !cursor ||
    !floor ||
    (cursor.getFullYear() === floor.getFullYear() &&
      cursor.getMonth() === floor.getMonth());

  const anyFree = days.some((d) => (slots[d]?.length ?? 0) > 0);

  /* The three bands, each with the slots that fall in it. An empty band is
     not drawn — a "Morning" kicker over nothing is a heading for an absence.

     The day's times are read INSIDE the memo rather than beside it: a fresh
     [] every render is a new dependency every render, which is the memo not
     memoising anything. */
  const banded = useMemo(() => {
    const times = day ? (slots[day] ?? []) : [];
    return BANDS.map((b) => ({
      ...b,
      times: times.filter((iso) => {
        const h = hourIn(iso);
        return h >= b.from && h < b.upto;
      }),
    })).filter((b) => b.times.length > 0);
  }, [day, slots]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!slot || sent === "sending" || sent === "done") return;
    const data = new FormData(e.currentTarget);
    setSent("sending");
    setSendError(null);
    try {
      await sendBooking({
        name: String(data.get("name") ?? ""),
        email: String(data.get("email") ?? ""),
        phone: String(data.get("phone") ?? ""),
        slot,
      });
      setSent("done");
    } catch (err: unknown) {
      setSent("failed");
      setSendError(
        err instanceof Error
          ? err.message
          : "Nothing was sent. Please try again.",
      );
    }
  }

  return (
    <div className="bk">
      {/* ------------------------------------------------- the month ---- */}
      {/* THE ROW'S OWN CHEVRON PAIR (components/tcg/row.tsx): same component,
          same variant, same aria-disabled-with-a-reason, so paging a month
          and paging a rail are one gesture in this build. Chevrons, never
          arrows (D03). It is the ONLY pair here — the strip under it is
          scrolled, not paged, so a second pair would be two controls for one
          movement. */}
      <div className="bk-nav">
        <Cta
          variant="icon"
          label="Previous month"
          disabled={atFloor}
          reason="This is the earliest month you can book."
          onActivate={() =>
            setCursor((c) =>
              c ? new Date(c.getFullYear(), c.getMonth() - 1, 1) : c,
            )
          }
        >
          <ChevronLeft className="glyph" aria-hidden="true" />
        </Cta>
        <h3 className="bk-month-name" aria-live="polite">
          {monthLabel}
        </h3>
        <Cta
          variant="icon"
          label="Next month"
          onActivate={() =>
            setCursor((c) =>
              c ? new Date(c.getFullYear(), c.getMonth() + 1, 1) : c,
            )
          }
        >
          <ChevronRight className="glyph" aria-hidden="true" />
        </Cta>
      </div>

      {/* -------------------------------------------------- the days ---- */}
      <div
        className="bk-strip"
        ref={strip}
        role="group"
        aria-label="Choose a day"
      >
        {days.map((dayId) => {
          const free = (slots[dayId]?.length ?? 0) > 0;
          const face = (
            <>
              <span className="bk-dow">
                {partOf(dayId, { weekday: "short" })}
              </span>
              <span className="bk-num">{Number(dayId.slice(8))}</span>
            </>
          );

          /* Nothing free: aria-disabled, never the attribute, so the day
             keeps its place in the strip and in the tab order (D04). The
             reason is in the NAME rather than in a paragraph — see the note
             at the top of this file. */
          if (!free) {
            return (
              <button
                type="button"
                key={dayId}
                className="bk-day bk-day--off"
                aria-disabled="true"
                aria-label={`${longDate(dayId)} — nothing free`}
              >
                {face}
              </button>
            );
          }

          return (
            <Cta
              key={dayId}
              small
              className="bk-day"
              label={longDate(dayId)}
              aria-pressed={day === dayId}
              data-on={day === dayId || undefined}
              onActivate={() => pickDay(dayId)}
            >
              {face}
            </Cta>
          );
        })}
      </div>

      {status === "loading" && (
        <p className="bk-state" role="status">
          Loading available times…
        </p>
      )}
      {status === "ready" && !anyFree && (
        <p className="bk-state" role="status">
          Nothing free this month. Try the next one.
        </p>
      )}
      {status === "error" && (
        <p className="bk-state bk-state--bad" role="status">
          {problem} You can still book on our calendar directly.
        </p>
      )}

      {/* ------------------------------------------------- the times ---- */}
      {day && banded.length > 0 && (
        <div className="bk-times">
          <h3 className="bk-times-head">{longDate(day)}</h3>
          {banded.map((b) => (
            <div className="bk-band" key={b.id}>
              <span className="bk-band-name">{b.label}</span>
              <ul className="bk-slots">
                {b.times.map((iso) => (
                  <li key={iso}>
                    <Cta
                      small
                      block
                      className="bk-slot"
                      label={`${timeLabel(iso)} on ${longDate(day as string)}`}
                      aria-pressed={slot === iso}
                      data-on={slot === iso || undefined}
                      onActivate={() => {
                        setSlot(iso);
                        setSent("idle");
                        setSendError(null);
                      }}
                    >
                      {timeLabel(iso)}
                    </Cta>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="bk-tz">
            {SLOT_MINUTES} minutes · all times Toronto (ET)
          </p>
        </div>
      )}

      {/* --------------------------------------------- who is coming ---- */}
      {slot && (
        <form className="bk-form" onSubmit={submit}>
          <p className="bk-chosen">
            {longDate(day as string)} at {timeLabel(slot)}
          </p>

          <label className="float-field">
            <input
              name="name"
              type="text"
              placeholder=" "
              required
              autoComplete="name"
            />
            <span className="float-label">Name</span>
          </label>
          <label className="float-field">
            <input
              name="email"
              type="email"
              placeholder=" "
              required
              autoComplete="email"
            />
            <span className="float-label">Email</span>
          </label>
          <label className="float-field">
            <input
              name="phone"
              type="tel"
              placeholder=" "
              required
              autoComplete="tel"
            />
            <span className="float-label">Phone Number</span>
          </label>

          <Cta
            as="button"
            type="submit"
            block
            label={sent === "done" ? "Booked" : "Confirm booking"}
            disabled={sent === "sending" || sent === "done"}
            reason={
              sent === "sending" ? "Sending your request…" : "Already booked."
            }
          >
            {sent === "sending"
              ? "Sending…"
              : sent === "done"
                ? "Booked"
                : "Confirm booking"}
          </Cta>

          {sent === "done" && (
            <p className="bk-state" role="status">
              That&rsquo;s booked. A confirmation is on its way to the email you
              gave.
            </p>
          )}
          {sent === "failed" && sendError && (
            <p className="bk-state bk-state--bad" role="status">
              {sendError}
            </p>
          )}
        </form>
      )}

      {/* THE WAY OUT, BRANDED (client, 2026-12-08: "change the open calendar
          button into branded"). It was a plain orange link, which is what the
          agency's own page uses; in this build a thing you press is the
          sprouting outline and nothing else, so it is a `Cta` like every
          other control. SECONDARY BY ITS SIZE, not by a second style: the one
          main ask here is Confirm booking, and this is the escape hatch for
          when an API we do not own fails. */}
      <p className="bk-out">
        <Cta
          as="a"
          href={BOOKING_URL}
          target="_blank"
          rel="noopener noreferrer"
          small
          label="Open our calendar in a new tab"
        >
          <ExternalLink className="glyph sm" aria-hidden="true" />
          Open calendar
        </Cta>
      </p>
    </div>
  );
}
