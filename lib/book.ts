/**
 * BOOKING — WHERE THE SLOTS COME FROM AND WHERE A REQUEST GOES.
 *
 * The page does not embed anybody's widget any more (client, 2026-12-08:
 * "webhook that into an onbrand calendar selector"). components/tcg/booking.tsx
 * draws the calendar in this build's own type, rules and tokens, and this file
 * is the only place that knows about the agency's calendar provider.
 *
 * TWO HALVES, AND THEY ARE NOT THE SAME HALF:
 *
 *   freeSlots()    READING. Public, working, verified. It asks the agency's
 *                  own calendar which times are actually free and the answer
 *                  is the answer — so the page never states availability, it
 *                  shows it.
 *   sendBooking()  WRITING. It posts the reader's choice to a webhook, and
 *                  it REFUSES if no webhook is configured. Never make it
 *                  resolve without a 2xx from somewhere real (G23).
 *
 * WHERE THESE VALUES CAME FROM — read off the agency's own pages and its own
 * widget on 2026-12-08, never guessed:
 *
 *   BOOKING_URL       every "Book a free call" / "Book a call" control on
 *                     talkerstein.com and talkerstein.com/contact points here,
 *                     and /contact embeds it in an iframe.
 *   BOOKING_CALENDAR  the same id, which is what the widget uses as its
 *                     calendar id in the request below.
 *   BOOKING_USER      the `userId` that widget sends with every slot request.
 *   SLOT_MINUTES      the `duration` it sends.
 *
 * These are PUBLIC identifiers — the same ones any visitor's browser sends on
 * talkerstein.com/contact. There is no key here and there must never be one:
 * this is a static site and anything in it is readable by anyone.
 */

/** The provider's own booking page. The way out if our calendar cannot load. */
export const BOOKING_URL =
  "https://api.leadconnectorhq.com/widget/booking/SE7F0d66fW43ddNexhmH";

const SLOTS_API = "https://backend.leadconnectorhq.com/calendars";
const BOOKING_CALENDAR = "SE7F0d66fW43ddNexhmH";
const BOOKING_USER = "xPXy4zr5zQHiIKobavjk";

/**
 * The BUSINESS timezone (G18). Slots are requested and printed in it, and the
 * page says so, so a reader in another city is never shown a time that means
 * something different to us than to them. No offset is hardcoded anywhere —
 * the provider returns full ISO strings with their own offset and Intl does
 * the rest, so this keeps working across a DST change.
 */
export const BOOKING_TZ = "America/Toronto";

/** The appointment length the agency's calendar is configured for. */
export const SLOT_MINUTES = 30;

/** date (YYYY-MM-DD in the business timezone) → the free starts that day. */
export type FreeSlots = Record<string, string[]>;

/**
 * Ask the agency's calendar what is free between two instants.
 *
 * The shape back is `{ "2026-12-09": { slots: [...] }, traceId: "..." }` — a
 * map of days with one non-day key mixed in, so anything without a `slots`
 * array is dropped rather than trusted to be a date.
 */
export async function freeSlots(
  startMs: number,
  endMs: number,
  signal?: AbortSignal,
): Promise<FreeSlots> {
  const q = new URLSearchParams({
    startDate: String(startMs),
    endDate: String(endMs),
    timezone: BOOKING_TZ,
    userId: BOOKING_USER,
    sendSeatsPerSlot: "false",
    duration: String(SLOT_MINUTES),
  });
  const res = await fetch(`${SLOTS_API}/${BOOKING_CALENDAR}/free-slots?${q}`, {
    signal,
    headers: { accept: "application/json" },
  });
  if (!res.ok) throw new Error(`The calendar did not answer (${res.status}).`);

  const body: unknown = await res.json();
  const out: FreeSlots = {};
  if (body && typeof body === "object") {
    for (const [day, value] of Object.entries(body as Record<string, unknown>)) {
      const slots = (value as { slots?: unknown })?.slots;
      if (Array.isArray(slots) && slots.every((s) => typeof s === "string")) {
        out[day] = slots as string[];
      }
    }
  }
  return out;
}

export type Booking = {
  name: string;
  email: string;
  phone: string;
  /**
   * The chosen start, exactly as the calendar gave it (ISO with offset).
   *
   * OPTIONAL, and the reason matters: /book sends one, because picking a time
   * is what that page is. Every OTHER ask in the build is the morphing
   * three-field button (components/tcg/book-cta.tsx), which has no calendar in
   * it and never did — it collects a lead, not an appointment. Making the
   * field required would have forced a slot into that button, which is a
   * change to the site's one ask, and the ask is the client's (2026-12-06).
   * So a booking with no slot is a LEAD and the payload simply omits the
   * time; the workflow on the other end decides what to do with it.
   */
  slot?: string;
  /** The business's name. Only the assessment asks for it. */
  business?: string;
  /**
   * The assessment's four locked answers, question id → letter
   * (lib/assessment.ts). Present only when the lead came from the assessment,
   * which is how the workflow tells that lead from the others.
   */
  assessment?: Record<string, string>;
  /**
   * What the reader said they need, in their own words. Only the intake chat
   * (components/tcg/clippy-chat.tsx) asks for it, and its presence is what
   * marks the lead as kind "intake".
   */
  notes?: string;
};

/**
 * THE WEBHOOK. Set NEXT_PUBLIC_BOOKING_WEBHOOK in site/.env.local to the
 * inbound webhook that should receive a booking — a HighLevel workflow
 * trigger, or whatever the agency points at that calendar.
 *
 * NEXT_PUBLIC_ because this site has no server to post from. That means the
 * URL is visible to anyone who reads the page, so the thing on the other end
 * must treat it as a PUBLIC endpoint: it will get junk, and it is the
 * workflow's job to validate and rate-limit, not this form's.
 */
const WEBHOOK = process.env.NEXT_PUBLIC_BOOKING_WEBHOOK;

/**
 * Send one booking. Resolves ONLY on a 2xx from the webhook (G23) — a booking
 * that says "done" without one is the exact failure this build refuses to
 * ship. With no webhook configured it refuses outright, and the form tells the
 * reader to use the provider's own page instead.
 */
export async function sendBooking(booking: Booking): Promise<void> {
  if (!WEBHOOK) {
    throw new Error(
      "Online booking isn't connected yet, so nothing was sent. Use the calendar link below to book directly.",
    );
  }

  const res = await fetch(WEBHOOK, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: booking.name,
      email: booking.email,
      phone: booking.phone,
      /* A booking carries a time; a lead does not. The key is left out
         entirely rather than sent as null, so the receiving workflow can
         branch on its presence. */
      ...(booking.slot
        ? {
            startTime: booking.slot,
            durationMinutes: SLOT_MINUTES,
            calendarId: BOOKING_CALENDAR,
          }
        : {}),
      ...(booking.business ? { business: booking.business } : {}),
      ...(booking.assessment ? { assessment: booking.assessment } : {}),
      ...(booking.notes ? { notes: booking.notes } : {}),
      timezone: BOOKING_TZ,
      kind: booking.slot
        ? "appointment"
        : booking.assessment
          ? "assessment"
          : booking.notes
            ? "intake"
            : "lead",
      source: "bathurst.vercel.app",
    }),
  });

  if (!res.ok) {
    throw new Error(
      `That didn't go through (${res.status}). Nothing was booked — please try the calendar link below.`,
    );
  }
}
