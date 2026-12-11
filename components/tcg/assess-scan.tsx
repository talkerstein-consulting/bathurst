"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { record, siteLink, type PlaceRecord, type Suggestion } from "@/lib/assessment-place";
import { readPage, type PageResult } from "@/lib/assessment-page";
import { SAMPLE_NOTE } from "@/lib/assessment-sample";
import { ScanMap } from "./scan-map";

/**
 * THE SCAN — owner.com's own staged loader (client, 2026-12-11): a row of dots
 * at the top, "About N seconds" at the right, a heading that changes with each
 * stage, and under it a picture of what that stage is about.
 *
 * WHAT MAKES IT HONEST. Owner's forty seconds are real work — they crawl a
 * site and check a dozen searches. Here there is one request, and it is made
 * in stage ONE, which does not leave until Google has answered: the reader
 * waiting is a reader waiting on their own listing arriving, not on a timer
 * pretending to be one. The stages after it do not claim to be doing
 * anything. Each one SHOWS a piece of what came back — the listing, the
 * reviews, the photographs, the link — so the pause is the record being read
 * out rather than a progress bar over an empty room.
 *
 * NOTHING IS CLAIMED THAT WAS NOT RETURNED. A stage whose field is missing is
 * dropped from the run before it starts, so the scan never draws an empty
 * plate or a figure that is not there, and the countdown is the sum of the
 * stages that actually have something to show.
 *
 * THE MOTION IS OWNER'S (client, 2026-12-11: "I want the animations from the
 * owner.com"), rebuilt in this build's own parts rather than copied: a pin
 * DROPS onto a drawn map and the listing rises under it; the stars SWEEP to
 * the rating and the figures count up into place; the photographs FLY IN one
 * after another; and the link stage is a browser chrome whose address bar
 * TYPES the host out. All of it is CSS keyframes off the stage's own mount —
 * there is no second clock and nothing to tear down (G13).
 *
 * THE BROWSER CHROME IS THE ONE PLACE OWNER'S VISUAL IS ARGUED WITH. Theirs
 * fills with a skeleton of your site, which reads as "we have your page".
 * This build has no server and never fetched it, so the chrome shows the host
 * in the bar and says, in the frame, that the page behind it was not read —
 * the prettiest moment in the scan carries the limit instead of hiding it.
 *
 * REDUCED MOTION SKIPS IT. The whole thing is theatre over a request that has
 * already finished by stage two; for a reader who asked for no motion the
 * report simply arrives (and `onDone` fires as soon as Google answers).
 */

type Stage = {
  id: string;
  /** Said in the present tense only for the stage that is really working. */
  head: string;
  ms: number;
  art: React.ReactNode;
};

const WAIT = 900;

export function AssessScan({
  pick,
  onDone,
  onFail,
}: {
  pick: Suggestion;
  onDone: (p: PlaceRecord, page: PageResult) => void;
  onFail: (reason: string) => void;
}) {
  const [place, setPlace] = useState<PlaceRecord | null>(null);
  /* The page read runs BESIDE the stages, not as one of them: it is a real
     request to our own route handler and it takes as long as the business's
     server takes. Holding it in a ref means a stage never waits on it and the
     report never starts without it. */
  const page = useRef<PageResult | null>(null);
  const [i, setI] = useState(0);
  /* The countdown is DERIVED, not stored: the run's length is known from the
     stages themselves, so a tick only has to say how many seconds have gone.
     Setting a total into state inside the effect that starts the run is the
     cascading render the linter is right about. */
  const [tick, setTick] = useState(0);
  const timers = useRef<number[]>([]);
  const calm = useRef(false);

  /* G13: nothing outlives the component. */
  useEffect(() => {
    const t = timers.current;
    return () => t.forEach((x) => { window.clearTimeout(x); window.clearInterval(x); });
  }, []);

  /* STAGE ONE IS THE REQUEST. */
  useEffect(() => {
    let live = true;
    calm.current =
      typeof window !== "undefined"
      && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    record(pick.id)
      .then(async (p) => {
        if (!live) return;
        /* THE SECOND READING. The listing gives us the URL; this is the only
           way to the three sections of Owner's report that are read off the
           page itself. It cannot throw — a refusal comes back as a result and
           the grade marks those rows unread. */
        const read = readPage(p.website);
        if (calm.current) {
          page.current = await read;
          if (live) onDone(p, page.current);
          return;
        }
        setPlace(p);
        read.then((r) => { page.current = r; });
      })
      .catch(() => {
        if (live) onFail("We couldn't read that listing from Google.");
      });
    return () => { live = false; };
  }, [pick.id, onDone, onFail]);

  const link = place ? siteLink(place.website) : null;

  /* The run: stage one, then one stage per thing the record actually carries. */
  const stages: Stage[] = place
    ? [
        {
          id: "listing",
          head: "Your listing on Google",
          /* THE LONGEST STAGE (client, 2026-12-11: "make the 3d map duration
             longer"). It is the one that fills the window and the one with
             somewhere to look — the pin landing, the card rising, the slow
             drift across the streets. At 1500ms it was gone before the drift
             had moved. */
          ms: 3600,
          art: (
            <div className="as-scan-map">
              {/* A REAL GOOGLE MAP, TILTED (client, 2026-12-11). Centred on
                  the coordinates the listing itself returned, so the place
                  under the pin is the place Google filed. components/tcg/
                  scan-map.tsx keeps the drawn plate underneath as the
                  fallback for a refused key or a map that never loads. */}
              <ScanMap lat={place.lat} lon={place.lon} />
              <div className="as-scan-card">
                <b>{place.name}</b>
                {place.address && <span>{place.address}</span>}
                {place.category && <span className="as-scan-cat">{place.category}</span>}
              </div>
            </div>
          ),
        },
        ...(place.rating !== undefined || place.reviews !== undefined
          ? [{
              id: "reviews",
              head: "What your customers have said",
              ms: 1400,
              art: (
                <div className="as-scan-stars">
                  {place.rating !== undefined && (
                    <span
                      className="as-stars"
                      style={{ "--fill": `${(place.rating / 5) * 100}%` } as CSSProperties}
                      aria-hidden="true"
                    >
                      <span className="as-stars-off">{"\u2605\u2605\u2605\u2605\u2605"}</span>
                      <span className="as-stars-on">{"\u2605\u2605\u2605\u2605\u2605"}</span>
                    </span>
                  )}
                  <div className="as-scan-figs">
                    {place.rating !== undefined && (
                      <span className="as-scan-fig"><b>{place.rating.toFixed(1)}</b><span>rating</span></span>
                    )}
                    {place.reviews !== undefined && (
                      <span className="as-scan-fig" style={{ "--n": 1 } as CSSProperties}>
                        <b>{place.reviews}</b><span>reviews</span>
                      </span>
                    )}
                  </div>
                </div>
              ),
            }]
          : []),
        ...(place.photos.length
          ? [{
              id: "photos",
              head: "The pictures people see first",
              ms: 1500,
              art: (
                <div className="as-scan-shots">
                  {place.photos.slice(0, 5).map((src, n) => (
                    // eslint-disable-next-line @next/next/no-img-element -- Google's own CDN, sized by the URL
                    <img
                      key={src}
                      src={src}
                      alt=""
                      style={{ "--n": n } as CSSProperties}
                      loading="eager"
                    />
                  ))}
                </div>
              ),
            }]
          : []),
        {
          id: "link",
          head: "Where your listing sends people",
          ms: 1800,
          art: (
            <div className="as-scan-browser">
              <div className="as-br-chrome" aria-hidden="true">
                <span className="as-br-dots"><i /><i /><i /></span>
                <span className="as-br-bar">
                  <span className="as-br-host">
                    {link?.kind === "none" ? "no website on the listing" : link?.host}
                  </span>
                </span>
              </div>
              {/* OWNER FILLS THIS WITH A SKELETON OF YOUR SITE. Nothing here
                  read that page — no browser may — so the frame says so
                  rather than drawing a picture of a page we do not have. */}
              <div className="as-br-page">
                <p className="as-br-note">
                  {link?.kind === "third-party"
                    ? "A page on somebody else\u2019s platform"
                    : link?.kind === "own"
                      ? "Your own domain"
                      : "Nothing for a customer to open"}
                </p>
                <p className="as-br-sub">
                  {link?.kind === "none"
                    ? "There is no page for us to read."
                    : "Reading the page itself next."}
                </p>
              </div>
            </div>
          ),
        },
        /* THE PAGE READ IS ITS OWN STAGE, and unlike the four before it this
           one is REAL WORK: app/api/grade is fetching that home page while
           this is on screen. It is dropped when the listing carries no
           website, because then there is nothing being read. */
        ...(link && link.kind !== "none"
          ? [{
              id: "page",
              head: "Reading your website",
              ms: 1900,
              art: (
                <div className="as-scan-read">
                  <div className="as-read-doc" aria-hidden="true">
                    {Array.from({ length: 7 }, (_, r) => (
                      <span key={r} style={{ "--n": r } as CSSProperties} />
                    ))}
                    <span className="as-read-beam" />
                  </div>
                  <p className="as-br-note">{link.host}</p>
                  <p className="as-br-sub">
                    Checking what Google reads off the page, and what a visitor finds on it.
                  </p>
                </div>
              ),
            }]
          : []),
      ]
    : [];

  /* Walk the stages once the record is in. */
  useEffect(() => {
    if (!place || !stages.length) return;
    const beat = window.setInterval(() => setTick((t) => t + 1), 1000);
    timers.current.push(beat);

    let at = 0;
    stages.forEach((s, n) => {
      at += s.ms;
      const last = n === stages.length - 1;
      timers.current.push(
        window.setTimeout(() => {
          if (last) {
            window.clearInterval(beat);
            /* Whatever the page read has got to by now. A slow site means
               an unread section and a report that says so, never a report
               that waits behind a stranger's server. */
            onDone(place, page.current ?? { ok: false, reason: "timeout" });
          } else {
            setI(n + 1);
          }
        }, at),
      );
    });
    return () => {
      timers.current.forEach((x) => { window.clearTimeout(x); window.clearInterval(x); });
      timers.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the run is built once, when the record lands
  }, [place]);

  const n = stages.length || 1;
  const stage = stages[i];
  const total = stages.reduce((x, s) => x + s.ms, 0);
  const left = Math.max(0, Math.ceil(total / 1000) - tick);

  return (
    <div className="as-scan" role="status" aria-live="polite">
      <div className="as-scan-top">
        <ol className="as-dots" aria-hidden="true">
          {Array.from({ length: n }, (_, d) => (
            <li key={d} className={d < i ? "done" : d === i ? "on" : ""} />
          ))}
        </ol>
        <span className="as-scan-left">
          {place ? (left > 0 ? `About ${left} second${left === 1 ? "" : "s"}` : "Almost there") : ""}
        </span>
      </div>

      <h3 className="as-scan-h" tabIndex={-1} data-focus>
        {place ? stage?.head : `Finding ${pick.main} on Google`}
      </h3>

      <div className="as-scan-art" key={stage?.id ?? "wait"}>
        {place ? stage?.art : <span className="as-scan-wait" style={{ "--w": `${WAIT}ms` } as CSSProperties} />}
      </div>

      {/* A stand-in record says so wherever it goes (lib/assessment-sample). */}
      {place?.sample && <p className="as-state as-sample">{SAMPLE_NOTE}</p>}
    </div>
  );
}
