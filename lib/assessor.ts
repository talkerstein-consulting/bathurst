import type { Suggestion } from "./assessment-place";

/**
 * THE REPORT IS ANOTHER BUILD (client, 2026-12-11: "when interacted, the flow
 * will be the build on localhost:3327/report/…"). That build is
 * `326 TCG Assessor/assessor-v2-bathurst`: scan → report → unlock gate. Its
 * scan starts at `/scan?b=<business id>&name=<name>` and routes itself on to
 * `/report/<id>`, so a picked business is handed over by URL and nothing
 * else.
 *
 * WHERE IT LIVES IS AN ENVIRONMENT FACT, NOT CODE. `NEXT_PUBLIC_ASSESSOR_URL`
 * (`site/.env.local` holds the dev server's). The build is not deployed yet,
 * so production has no value, and then this returns null: every caller falls
 * back to the in-page scan and report this site already carries, so the ask
 * still works with the other build switched off.
 */
export function assessorScanUrl(s: Suggestion): string | null {
  const base = process.env.NEXT_PUBLIC_ASSESSOR_URL?.replace(/\/+$/, "");
  if (!base) return null;
  const q = new URLSearchParams({ b: s.id, name: s.main });
  return `${base}/scan?${q.toString()}`;
}

/** Fired with the picked Suggestion when there is no report build to go to;
 *  the assessment band (./components/tcg/assessment.tsx) runs its own scan. */
export const ASSESS_PICK = "assess:pick";
