/**
 * Where a consultation request goes. NOT CONNECTED: this build has no backend
 * and no destination has been chosen, so it refuses rather than pretending to
 * send. components/tcg/book-cta.tsx shows this message to the reader.
 *
 * To wire it: post to the real endpoint here, resolve only once the request
 * is stored (G23 — stored, delivered and acknowledged are separate checks).
 */
export type Booking = { name: string; email: string; phone: string };

export async function sendBooking(_booking: Booking): Promise<void> {
  void _booking;
  throw new Error("Booking isn't connected yet. No request was sent.");
}
