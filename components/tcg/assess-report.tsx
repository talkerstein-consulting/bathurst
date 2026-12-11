"use client";

import { AlertTriangle, Check, ChevronDown, ChevronRight, Minus, RotateCcw, X } from "lucide-react";
import type { CSSProperties, FormEvent } from "react";
import { headline, type Grade, type Section, type State } from "@/lib/assessment-grade";
import { bandOf } from "@/lib/assessment-result";
import { SAMPLE_NOTE } from "@/lib/assessment-sample";
import { RESULT_COPY } from "@/lib/assessment-result";
import { Cta } from "./cta";
import { DitherGround } from "./dither-ground";
import { ORANGE_DITHER } from "./dither-palette";
import { Frame } from "./frame";
import { ScoreMeter } from "./score-meter";

/**
 * THE REPORT — owner.com's, in this build's parts (client, 2026-12-11).
 *
 *   their 00/100 ring        an SVG arc in INK on a steel track. Not orange:
 *                            orange marks operable things and a score is not
 *                            one
 *   their four tiles         the four sections, each with its mark, its band
 *                            and a hairline meter of the ratio
 *   their Good / Fair        the same three words, as WORDS. Owner colours
 *                            them green and amber; this build has one accent
 *                            and it is reserved, so the band is read rather
 *                            than seen. FLAGGED in CLAUDE.md
 *   their checklists         one row per check, with what Google returned for
 *                            it printed beside it
 *   their unlock gate        the score and the first section are given; the
 *                            rest arrives with the details (same seam,
 *                            `sendBooking`, G23)
 *
 * NO MONEY ANYWHERE. Owner's "$1,065 in lost sales every month" is a model
 * estimate they footnote; from a listing alone it would be invented.
 *
 * THE THIRD STATE IS DRAWN. A row Google did not carry is a dash, not a
 * cross, and the line under the score says how many there were — the reader
 * is never marked down for the limits of one request.
 */

const MARK: Record<State, { icon: typeof Check; label: string }> = {
  pass: { icon: Check, label: "Found" },
  fail: { icon: X, label: "Missing" },
  unknown: { icon: Minus, label: "Not returned" },
};

/* THE RING IS GONE, and so is the generic dial that briefly replaced it:
   309's DESIGNED instrument stands here now, at two sizes (client,
   2026-12-11: "these should be meters. the designed dials from the assessment
   build check-2"). components/tcg/score-meter.tsx. */

/** Owner's rows are grouped under sub-headings and each one OPENS: the label
 *  and its mark are the line, the reason and the evidence are behind a
 *  chevron. A failing row starts open, because a cross with nothing under it
 *  is an accusation without a reason — which is also how Owner draws it.
 *
 *  `<details>` and not a useState: it is a disclosure, which is what the
 *  element is for. Keyboard and screen-reader behaviour come free, nothing is
 *  mounted, and there is no listener to release (G13). */
function Rows({ section, panel }: { section: Section; panel?: React.ReactNode }) {
  /* Gathered by NAME, not by adjacency: the rows are written in the order the
     page is read (title, then description, then the headline again), so
     merging only neighbours printed "Headline" twice. A group keeps the
     position of its FIRST row, so the reading order still decides the
     headings' order. */
  const groups: { name: string; checks: typeof section.checks }[] = [];
  const byName = new Map<string, (typeof groups)[number]>();
  for (const c of section.checks) {
    const name = c.group ?? "";
    let g = byName.get(name);
    if (!g) {
      g = { name, checks: [] };
      byName.set(name, g);
      groups.push(g);
    }
    g.checks.push(c);
  }

  return (
    <div className="as-sec as-sec--graded as-sec--split">
      {/* OWNER'S SECTION SHAPE: the left column carries the claim — a kicker,
          a SENTENCE saying what is wrong, and the picture it is about — and
          the checklist runs down the right. The heading does NOT span the
          top: a title across a two-column checklist reads as a page heading,
          and this is a finding about one part of the business. */}
      <div className="as-sec-l">
        <div className="as-sec-head">
          <h4 className="as-pri-h">{section.title}</h4>
          <span className="as-sec-src">
            {section.source === "page" ? "From your website" : "From your Google listing"}
          </span>
        </div>
        <p className="as-sec-blurb">{section.blurb}</p>
        {/* The picture is evidence, not decoration: everything in a panel was
            returned by one of the two readings. */}
        {panel && <div className="as-sec-panel">{panel}</div>}
      </div>

      <div className="as-sec-rows">
      {groups.map((g) => (
        <div className="as-group" key={g.name || section.id}>
          {g.name && <h5 className="as-group-h">{g.name}</h5>}
          <ul className="as-checks">
            {g.checks.map((c) => {
              const m = MARK[c.state];
              const Icon = m.icon;
              return (
                <li key={c.id}>
                  <details className="as-check" data-state={c.state} open={c.state === "fail"}>
                    <summary className="as-check-s">
                      <Icon className="glyph as-check-i" aria-hidden="true" />
                      <b>
                        {c.label}
                        <span className="u-sr-only"> — {m.label}</span>
                      </b>
                      <ChevronDown className="glyph as-check-c" aria-hidden="true" />
                    </summary>
                    <div className="as-check-b">
                      <span className="as-check-n">{c.note}</span>
                      {c.evidence && (
                        <span className="as-check-e">
                          {section.source === "page" ? "On the page: " : "Google returned: "}{c.evidence}
                        </span>
                      )}
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      </div>
    </div>
  );
}

/** The picture that stands beside a section. Three of the six have one, which
 *  is the count Owner has; the other three are continuations of the listing
 *  and would be the same card printed again.
 *
 *  NOTHING IN HERE IS A SCREENSHOT. Owner photographs the page with a render
 *  farm; this build has no such thing and will not pretend to one. What it
 *  shows instead is the image the page ITSELF nominates for sharing (its Open
 *  Graph image), in browser chrome with the real host under it — a true
 *  picture from the site, labelled as what it is. Where the page gives none,
 *  that absence is already a row in the report and the chrome says so. */
function panelFor(id: Section["id"], g: Grade): React.ReactNode {
  const place = g.place;
  const page = g.page.ok ? g.page : null;

  if (id === "search") {
    return (
      <figure className="as-panel as-panel--site">
        <div className="as-br-chrome" aria-hidden="true">
          <span className="as-br-dots"><i /><i /><i /></span>
          <span className="as-br-bar"><span>{page ? new URL(page.finalUrl).host : "no website"}</span></span>
        </div>
        <div className="as-panel-shot">
          {page?.ogImage
            // eslint-disable-next-line @next/next/no-img-element -- a third-party host, sized by CSS
            ? <img src={page.ogImage} alt="" loading="lazy" />
            : <span className="as-panel-none">This page gives no picture for sharing.</span>}
        </div>
        <figcaption>
          {page?.title ?? "No page title"}
        </figcaption>
      </figure>
    );
  }

  if (id === "guest") {
    return (
      <figure className="as-panel as-panel--guest">
        {place.rating !== undefined && (
          <span className="as-stars" style={{ "--fill": `${(place.rating / 5) * 100}%` } as CSSProperties} aria-hidden="true">
            <span className="as-stars-off">{"\u2605\u2605\u2605\u2605\u2605"}</span>
            <span className="as-stars-on">{"\u2605\u2605\u2605\u2605\u2605"}</span>
          </span>
        )}
        <figcaption>
          {place.summary
            ? <q>{place.summary}</q>
            : <span className="as-panel-none">Google carries no description for this business.</span>}
          {place.reviews !== undefined && <span>{place.reviews} reviews on Google</span>}
        </figcaption>
      </figure>
    );
  }

  if (id === "listing") {
    return (
      <figure className="as-panel as-panel--listing">
        {place.photos.length > 0 && (
          <div className="as-panel-shots">
            {place.photos.slice(0, 3).map((src) => (
              // eslint-disable-next-line @next/next/no-img-element -- Google's own CDN, sized by the URL
              <img key={src} src={src} alt="" loading="lazy" />
            ))}
          </div>
        )}
        <figcaption>
          <b>{place.name}</b>
          {place.address && <span>{place.address}</span>}
          {place.category && <span>{place.category}</span>}
        </figcaption>
      </figure>
    );
  }
  return null;
}

export function AssessReport({
  grade,
  unlocked,
  sending,
  failed,
  onSubmit,
  onRetake,
}: {
  grade: Grade;
  unlocked: boolean;
  sending: boolean;
  failed: boolean;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onRetake: () => void;
}) {
  const [first, ...rest] = grade.sections;

  return (
    <div className="as-report">
      {/* ------------------------------------------------------ the score -- */}
      <div className="as-score">
        <ScoreMeter
          value={grade.overall}
          label="of 100"
          caption={String(grade.overall)}
          /* The overall takes the level too: one scale, one verdict, read the
             same way at both sizes. */
          band={bandOf(grade.overall, 100)}
          big
        />
        <div className="as-score-t">
          <h3 className="as-end-h as-score-h" tabIndex={-1} data-focus>
            {headline(grade)}
          </h3>
          <p className="as-score-d">
            {grade.place.sample
              ? <>Read from this site&rsquo;s own record of {grade.place.name || "this business"}. </>
              : <>Read live from {grade.place.name || "this business"}&rsquo;s Google Business Profile. </>}
            {grade.page.ok
              ? <>Its home page was read too, so this covers both.</>
              : <>The website itself was not read: {grade.pageNote}</>}
          </p>
          {/* OWNER PRINTS A DOLLAR FIGURE HERE and footnotes it as a model
              estimate. There is none anywhere in this report: from a listing
              and one page read, a number like that would be invented about a
              real company. */}
          {/* A STAND-IN SAYS SO, HERE MOST OF ALL. A score and a ring read as
              a finding about the reader's business; this one is a finding
              about one of ours (lib/assessment-sample.ts). */}
          {grade.place.sample && <p className="as-state as-sample">{SAMPLE_NOTE}</p>}
          {grade.unread > 0 && (
            <p className="as-meta">
              {grade.unread} {grade.unread === 1 ? "check" : "checks"} couldn&rsquo;t be read
              and {grade.unread === 1 ? "is" : "are"} left out of the score.
            </p>
          )}
        </div>
      </div>

      {/* ------------------------------------------------------ the tiles -- */}
      <ul className="as-tiles">
        {grade.sections.map((s, n) => (
          <li className="as-tile" key={s.id}>
            <ScoreMeter
              value={s.of ? (s.score / s.of) * 100 : 0}
              label={s.title}
              caption={s.of ? `${s.score}/${s.of}` : "\u2014"}
              band={s.of ? s.band : undefined}
              /* Staggered, so six needles are a row settling rather than one
                 movement made six times. */
              delay={n * 90}
            />
          </li>
        ))}
      </ul>

      {/* ------------------------------------------------ critical issues -- */}
      {/* OWNER LIFTS ITS WORST ROWS TO THE TOP, under a count, before any
          section. Which rows those are is decided on the row itself
          (`critical` in lib/assessment-page.ts and assessment-grade.ts), never
          here: a renderer that picked its own worst findings would be a second
          opinion about the grade. */}
      {grade.critical.length > 0 && (
        <div className="as-sec as-crit">
          <h4 className="as-pri-h">
            {grade.critical.length} critical {grade.critical.length === 1 ? "issue" : "issues"}
          </h4>
          <p className="as-sec-blurb">
            These are the ones costing you customers before anything else on this list.
          </p>
          <ul className="as-crit-l">
            {grade.critical.map((c) => (
              <li key={c.id} className="as-crit-i">
                <AlertTriangle className="glyph as-crit-g" aria-hidden="true" />
                <span>
                  <b>{c.label}</b>
                  <span className="as-check-n">{c.note}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* The first section is given, as Owner gives the headline figures. */}
      {first && <Rows section={first} panel={panelFor(first.id, grade)} />}

      {/* ------------------------------------------------------- the gate -- */}
      {!unlocked && (
        /* AN ORANGE SHEET (client, 2026-12-11: "The locked report looks so
           poor. make it orange sheet"). It was a bare paper Frame in a column
           of paper Frames, so the one thing on the page asking for something
           looked like one more section of the thing it was withholding. It
           takes the band's own orange dither — the same ORANGE_DITHER the
           assessment card carries, never a second ramp (dither-palette.ts) —
           and the fields keep their paper, because an orange ground under an
           orange focus ring is the contrast failure the ask's steel panel
           already taught us (D02). */
        <Frame className="as-gate as-gate--sheet">
          <span className="as-gate-ground" aria-hidden="true">
            <DitherGround palette={ORANGE_DITHER} pixelSize={2} colorNum={4} waveFrequency={0.3} />
          </span>
          <h4 className="as-end-h as-end-lede">
            See the other {rest.length} {rest.length === 1 ? "section" : "sections"}
          </h4>
          <p className="as-score-d">
            Your details unlock the rest of the report and what to do about it.
          </p>
          <form className="as-form" onSubmit={onSubmit} noValidate>
            {[
              { name: "name", label: "Contact Name", type: "text", auto: "name" },
              { name: "email", label: "Email", type: "email", auto: "email" },
              { name: "phone", label: "Phone Number", type: "tel", auto: "tel" },
            ].map((f) => (
              <label className="float-field" key={f.name}>
                <input name={f.name} type={f.type} autoComplete={f.auto} placeholder=" " required />
                <span className="float-label">{f.label}</span>
              </label>
            ))}
            <div className="as-act">
              <Cta
                as="button"
                type="submit"
                className="primary"
                label="Unlock my report"
                disabled={sending}
                reason="Sending your details…"
              >
                {sending ? "Sending…" : "Unlock my report"}
              </Cta>
            </div>
          </form>
        </Frame>
      )}

      {/* ----------------------------------------------------- the rest -- */}
      {unlocked && (
        <>
          {failed && (
            <p className="as-state" role="status">
              Your details were not sent: this form isn&rsquo;t connected yet. The report
              below is yours all the same.
            </p>
          )}
          {rest.map((s) => (
            <Rows section={s} key={s.id} panel={panelFor(s.id, grade)} />
          ))}
          <div className="as-sec">
            <h4 className="as-pri-h">{RESULT_COPY.nextHead}</h4>
            <p className="as-core">{RESULT_COPY.next}</p>
            <p className="as-meta">{RESULT_COPY.nextBody}</p>
          </div>
          <div className="as-results">
            <Cta as="a" href="/book" label={RESULT_COPY.cta} className="primary">
              {RESULT_COPY.cta}
              <ChevronRight className="glyph" aria-hidden="true" />
            </Cta>
            <Cta small label="Assess another business" onActivate={onRetake}>
              <RotateCcw className="glyph sm" aria-hidden="true" />
              Assess another business
            </Cta>
          </div>
        </>
      )}
    </div>
  );
}
