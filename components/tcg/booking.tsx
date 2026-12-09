"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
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
 * operable things, the build's radius, nothing boxed.
 *
 * NOTHING ABOUT THE AVAILABILITY IS OURS. Every day and every time on screen
 * comes from the agency's real calendar through lib/book.ts, live, for the
 * month being looked at. A day with no free slot is not operable. That is the
 * whole reason a calendar could go on this page when a hand-written "we
 * usually reply within a day" could not: this is READ, never claimed.
 *
 * TIMES ARE THE BUSINESS'S (G18). Slots are requested in America/Toronto,
 * printed in America/Toronto through Intl, and the page SAYS Toronto under
 * the column — so a reader in Vancouver is never shown a number that means a
 * different hour to them than to us. No offset is written down anywhere; the
 * provider returns ISO strings carrying their own, which is what keeps this
 * right across a DST change.
 *
 * THE SHAPE IS THE REFERENCE'S, THE SKIN IS OURS: a month grid, a column of
 * times beside it, then the three fields. It reads left to right, and nothing
 * below is operable until the step above it is answered — the fields do not
 * exist until a time is picked, because a name with no time is not a booking.
 *
 * STATES (D07): loading, empty (a month with nothing free), error, sending,
 * sent, failed. There is no invented fallback — if the calendar cannot be
 * reached the component SAYS SO and points at the provider's own page, which
 * is the one route that always works.
 *
 * ONE EFFECT, ONE ABORT (G13). Changing month cancels the request in flight.
 *
 * THE CLOCK IS READ AFTER MOUNT, NEVER IN RENDER. `new Date()` in a client
 * component's body is a value Next evaluates once at prerender and then
 * serves to everybody — it threw
 * "Next.js encountered the unstable value `new Date()`" on this very page.
 * So `month` starts null, an effect sets it from the reader's own clock, and
 * until then the component shows its loading state. That is also why the
 * first paint can never be a stale month.
 *
 * THE CONTROLS ARE THE BUILD'S, NOT NEW ONES (client, 2026-12-08: "get the
 * interaction design from the build"):
 *
 *   paging the month   the row's own chevron pair — `Cta variant="icon"`
 *                      with `disabled` + `reason`, exactly as
 *                      components/tcg/row.tsx pages a rail. One convention
 *                      for "go back / go forward" in the whole build.
 *   a day, a time      the map's chip (`.bchip` in app/google-footprint.css):
 *                      hairline pill at rest, the accent on hover and focus,
 *                      FILLED with the accent and flipped to paper when it is
 *                      the chosen one. Same .22s transition on the same three
 *                      properties, so it moves like everything else (D11).
 *   the fields         `.float-field` / `.float-label`, the build's one form
 *                      control, borrowed whole from the morphing ask.
 *   confirming         `Cta`, the sprouting outline. Every CTA is an outline.
 *
 * THE BACKEND IS NOT OURS (client, 2026-12-08: "just the frontend, Dev will
 * take care of the backend"). Confirming posts through `sendBooking` in
 * lib/book.ts and that is the ONLY seam — one function, one JSON body. Until
 * a webhook is configured it refuses and says nothing was sent (G23); it must
 * never be made to show "Booked" without a 2xx from somewhere real.
 */

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/**
 * A DAY KEY IS A CALENDAR DATE, NOT AN INSTANT, and the two must never be
 * confused — doing so is what put "13" on a cell whose caption underneath
 * read "Saturday, December 12".
 *
 * The provider keys its answer by the date in OUR timezone ("2026-12-13"),
 * which is a label on a square in a grid. It has no hour and belongs to no
 * zone. So the key is BUILT FROM THE NUMBERS, never by formatting a Date:
 * formatting noon-local in Toronto moves the date for every reader east of
 * us (noon in Manila is the previous evening here), which silently relabelled
 * the whole month.
 */
const key = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

/**
 * A SLOT IS AN INSTANT, so this one really is a timezone conversion: the
 * provider sends a full ISO string with its own offset and we print the hour
 * it is in Toronto (G18). No offset is written down here.
 */
const timeLabel = (iso: string) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: BOOKING_TZ,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(iso));

/**
 * Spelling out a day key. Parsed as UTC and printed as UTC so it round-trips
 * EXACTLY — the date in, the same date out, for a reader anywhere. It is a
 * calendar date; converting it would be the bug above.
 */
const longDate = (dayId: string) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "UTC",
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date(`${dayId}T12:00:00Z`));

type Status = "loading" | "ready" | "error";
type Sent = "idle" | "sending" | "done" | "failed";

export function Booking() {
  /* Both read from the reader's clock in an effect, never in render (see the
     note above). `floor` is the month we are in and is what makes the back
     chevron dead: the past is not bookable. */
  const [cursor, setCursor] = useState<Date | null>(null);
  /* The month we are in, so the back chevron knows where to stop. STATE, not
     a ref, even though it is written once and never changes: a ref may not be
     read during render, and this is read on every one. */
  const [floor, setFloor] = useState<Date | null>(null);
  const [slots, setSlots] = useState<FreeSlots>({});
  const [status, setStatus] = useState<Status>("loading");
  const [problem, setProblem] = useState<string | null>(null);

  const [day, setDay] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null);

  const [sent, setSent] = useState<Sent>("idle");
  const [sendError, setSendError] = useState<string | null>(null);
  const times = useRef<HTMLDivElement | null>(null);

  /* ONE REQUEST PER MONTH ON SCREEN, released on change (G13). The window
     starts at NOW for the current month — asking from the 1st would print
     hours that have already gone by as bookable. */
  useEffect(() => {
    const now = new Date();
    const first = new Date(now.getFullYear(), now.getMonth(), 1);
    setFloor(first);
    setCursor((c) => c ?? first);
  }, []);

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

  /* The grid: a blank for each weekday before the 1st, then the month. Weeks
     start Sunday, which is what the agency's own calendar does. */
  const cells = useMemo(() => {
    if (!cursor) return [];
    const y = cursor.getFullYear();
    const m = cursor.getMonth();
    const lead = new Date(y, m, 1).getDay();
    const count = new Date(y, m + 1, 0).getDate();
    const out: (string | null)[] = Array.from({ length: lead }, () => null);
    for (let d = 1; d <= count; d += 1) out.push(key(y, m, d));
    return out;
  }, [cursor]);

  const monthLabel = cursor
    ? new Intl.DateTimeFormat("en-CA", {
        month: "long",
        year: "numeric",
      }).format(cursor)
    : "";

  /* No month before this one: the past is not bookable. */
  const atFloor =
    !cursor ||
    !floor ||
    (cursor.getFullYear() === floor.getFullYear() &&
      cursor.getMonth() === floor.getMonth());

  const dayTimes = day ? (slots[day] ?? []) : [];
  const anyFree = Object.values(slots).some((s) => s.length > 0);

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
      <div className="bk-cal">
        {/* ------------------------------------------------ the month ---- */}
        <div className="bk-month">
          {/* THE ROW'S OWN CHEVRON PAIR (components/tcg/row.tsx). Same
              component, same variant, same aria-disabled-with-a-reason, so
              paging a month and paging a rail are one gesture in this build.
              D03: chevrons, never arrows. */}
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

          <div className="bk-grid" role="group" aria-label="Choose a day">
            {DAY_NAMES.map((d) => (
              <span className="bk-dow" key={d} aria-hidden="true">
                {d}
              </span>
            ))}
            {cells.map((dayId, i) =>
              dayId === null ? (
                <span className="bk-pad" key={`pad-${i}`} aria-hidden="true" />
              ) : (
                <button
                  type="button"
                  key={dayId}
                  className="bk-day"
                  /* aria-disabled, never the attribute (D04): a day with
                     nothing free still has to be reachable and able to say
                     why it cannot be picked. */
                  aria-disabled={(slots[dayId]?.length ?? 0) === 0}
                  aria-pressed={day === dayId}
                  data-free={(slots[dayId]?.length ?? 0) > 0 || undefined}
                  data-on={day === dayId || undefined}
                  /* The label is the number in the key, so the square and
                     the caption under the column can never disagree. */
                  aria-label={longDate(dayId)}
                  onClick={() => {
                    if ((slots[dayId]?.length ?? 0) === 0) return;
                    pickDay(dayId);
                    times.current?.scrollTo({ top: 0 });
                  }}
                >
                  {Number(dayId.slice(8))}
                </button>
              ),
            )}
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
              {problem} You can still{" "}
              <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
                book on our calendar directly
              </a>
              .
            </p>
          )}
        </div>

        {/* ------------------------------------------------ the times ---- */}
        <div className="bk-times" ref={times}>
          <h3 className="bk-times-head">{day ? longDate(day) : "Pick a day"}</h3>
          {day && dayTimes.length > 0 && (
            <ul className="bk-slots">
              {dayTimes.map((iso) => (
                <li key={iso}>
                  <button
                    type="button"
                    className="bk-slot"
                    data-on={slot === iso || undefined}
                    aria-pressed={slot === iso}
                    onClick={() => {
                      setSlot(iso);
                      setSent("idle");
                      setSendError(null);
                    }}
                  >
                    {timeLabel(iso)}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="bk-tz">
            {SLOT_MINUTES} minutes · all times Toronto (ET)
          </p>
        </div>
      </div>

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

      {/* The way out (D06), in the agency's own words. Always here, because
          an API this page does not own can always be the thing that fails. */}
      <p className="bk-out">
        <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
          Open calendar in a new tab
        </a>
      </p>
    </div>
  );
}
