"use client";

/* ============================================================================
   THE STYLE GUIDE — hardcoded rules, checked live.

   Not a document about the design. A page that holds the design's numbers,
   renders the real components, and tells you where the build has drifted off
   them. Everything with a number in it is read from the running document;
   everything with a rule in it comes from lib/design/system.ts.

   Its own chrome is prefixed sg- and is NOT part of the system. The system's
   own specimens are marked data-spec, which is what the auditor reads.
   ========================================================================== */

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Check, Mail } from "lucide-react";
import { Cta } from "@/components/tcg/cta";
import {
  EdArt,
  EdFeature,
  EdGrid,
  EdHead,
  EdItem,
  EdRail,
} from "@/components/tcg/editorial";
import { Frame } from "@/components/tcg/frame";
import { Ground } from "@/components/tcg/ground";
import {
  BANDS,
  BAND_LAWS,
  CARD_ANATOMY,
  CARD_LAWS,
  CARD_RATIOS,
  CARD_VARIANTS,
  CARD_WIDTHS,
  CONTRAST,
  CONTROL_LAWS,
  CONTROL_SPEC,
  CONTROL_STATES,
  DITHER,
  DITHER_LAWS,
  ED_LAWS,
  SCRIBBLE,
  SCRIBBLE_LAWS,
  ED_MODULES,
  ED_PARTS,
  FLAT_EXCEPTIONS,
  FACES,
  GRID,
  ICON_LAWS,
  LEADING,
  LINE_LAWS,
  MEASURE,
  MOTION,
  MOTION_LAWS,
  NON_NEGOTIABLE,
  PALETTE,
  PROCESS,
  RADII,
  ROW_LAWS,
  SHADOWS,
  SPACE,
  SPACE_REJECTED,
  SEPARATORS,
  SEPARATOR_LAWS,
  SPANS,
  STROKES,
  SURFACES,
  SURFACE_LAWS,
  TINTS,
  TYPE,
} from "@/lib/design/system";
import { Audit, Checks, contrast, useLive, Verdict, type Live } from "./checks";
import { Tabs } from "./tabs";
/* The card and row specimens are the REAL components, so they need the real
   stylesheet: .card, .card-art, .card-title, .card-dek and the row live in
   app/sections.css, which until now only app/page.tsx imported. Without it the
   specimens render as unstyled markup and the page documents a card nobody
   ships. It comes BEFORE ./style.css so the guide's own chrome wins a tie. */
import "../sections.css";
import "./style.css";

/* ------------------------------------------------------------ furniture -- */

const SECTIONS = [
  ["process", "00 · Process"],
  ["grid", "01 · Grid"],
  ["space", "02 · Space"],
  ["type", "03 · Type"],
  ["colour", "04 · Colour"],
  ["line", "05 · Line"],
  ["radius", "06 · Radius"],
  ["surface", "07 · Surface"],
  ["ground", "08 · Ground"],
  ["motion", "09 · Motion"],
  ["card", "10 · Card"],
  ["editorial", "11 · Editorial"],
  ["row", "12 · Row"],
  ["band", "13 · Band"],
  ["control", "14 · Control"],
  ["breakpoint", "15 · Breakpoint"],
  ["validate", "16 · Validate"],
] as const;

function Sec({
  id,
  n,
  title,
  rule,
  children,
}: {
  id: string;
  n: string;
  title: string;
  rule: string;
  children: React.ReactNode;
}) {
  return (
    <section className="sg-sec" id={id}>
      <header className="sg-sec-head">
        <p className="sg-n">{n}</p>
        <h2>{title}</h2>
        <p className="sg-rule">{rule}</p>
      </header>
      {children}
    </section>
  );
}

function Laws({ items, head = "Rules" }: { items: readonly string[]; head?: string }) {
  return (
    <div className="sg-laws">
      <h3>{head}</h3>
      <ol>
        {items.map((l, i) => (
          <li key={i}>{l}</li>
        ))}
      </ol>
    </div>
  );
}

/* ------------------------------------------------------- the grid overlay - */
function GridOverlay({ live, on }: { live: Live; on: boolean }) {
  if (!on) return null;
  const band = live.band as keyof typeof GRID.cols;
  const cols = GRID.cols[band];
  const gap = GRID.gapPx[band];
  const margin = GRID.marginPx[band];
  return (
    <div className="sg-overlay" aria-hidden="true">
      <div
        className="sg-overlay-in"
        style={{
          maxWidth: GRID.max,
          paddingInline: margin,
          gap,
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: cols }, (_, i) => (
          <i key={i} />
        ))}
      </div>
    </div>
  );
}

/* ================================================================= page == */
export function Guide() {
  const live = useLive();
  const [grid, setGrid] = useState(false);
  const [here, setHere] = useState<string>("process");

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => {
        const vis = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (vis) setHere(vis.target.id);
      },
      { rootMargin: "-10% 0px -75% 0px" },
    );
    for (const [id] of SECTIONS) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  if (!live) {
    return (
      <main className="sg">
        <p className="sg-note">Reading the document…</p>
      </main>
    );
  }

  const band = live.band as keyof typeof GRID.cols;
  const T = live.tokens;
  const px = (tok: string) => {
    const v = T[tok]?.px;
    return v == null ? "—" : `${Math.round(v * 100) / 100}px`;
  };
  const colW =
    (Math.min(live.w, GRID.max) -
      2 * GRID.marginPx[band] -
      (GRID.cols[band] - 1) * GRID.gapPx[band]) /
    GRID.cols[band];

  return (
    <>
      <GridOverlay live={live} on={grid} />

      {/* ------------------------------------------------------- the bar -- */}
      <div className="sg-bar">
        <div className="sg-bar-in">
          <div className="sg-id">
            <b>TCG — Design System</b>
            <span>v1 · hardcoded · checked live</span>
          </div>
          <Tabs />
          <dl className="sg-readout">
            <div>
              <dt>Width</dt>
              <dd>{live.w}px</dd>
            </div>
            <div>
              <dt>Band</dt>
              <dd>{live.band}</dd>
            </div>
            <div>
              <dt>Columns</dt>
              <dd>{GRID.cols[band]}</dd>
            </div>
            <div>
              <dt>Margin</dt>
              <dd>{GRID.marginPx[band]}px</dd>
            </div>
            <div>
              <dt>Gutter</dt>
              <dd>{GRID.gapPx[band]}px</dd>
            </div>
            <div>
              <dt>Column</dt>
              <dd>{Math.round(colW)}px</dd>
            </div>
          </dl>
          <button
            type="button"
            className="sg-toggle"
            aria-pressed={grid}
            onClick={() => setGrid((v) => !v)}
          >
            {grid ? "Hide grid" : "Show grid"}
          </button>
        </div>
        <nav className="sg-nav" aria-label="Sections">
          {SECTIONS.map(([id, label]) => (
            <a key={id} href={`#${id}`} aria-current={here === id ? "true" : undefined}>
              {label}
            </a>
          ))}
        </nav>
      </div>

      <main className="sg">
        <header className="sg-top">
          <h1>The rules</h1>
          <p className="sg-lede">
            Every number this design is allowed to use, and the order in which the
            decisions get made. Grid, spacing, type scale and card ratios are the
            New&nbsp;Yorker&rsquo;s, read off its served page and mapped onto TCG&rsquo;s own
            tokens. Everything else — ink, face, line, radius, motion — is TCG.
          </p>
          <p className="sg-lede">
            Nothing below is advice. If a value is not on this page it does not
            exist, and section&nbsp;16 will tell you where the build has stopped
            agreeing with it.
          </p>
        </header>

        {/* ===================================================== 00 process */}
        <Sec
          id="process"
          n="00"
          title="The order of work"
          rule="Design in this order. Out of order is what causes the redo."
        >
          <ol className="sg-steps">
            {PROCESS.map((p) => (
              <li key={p.n}>
                <b>
                  {String(p.n).padStart(2, "0")} {p.step}
                </b>
                <span>{p.do}</span>
              </li>
            ))}
          </ol>
          <Laws items={NON_NEGOTIABLE} head="Non-negotiable" />
        </Sec>

        {/* ======================================================== 01 grid */}
        <Sec
          id="grid"
          n="01"
          title="Grid and columnation"
          rule="Four columns on a phone, twelve from 768 up. One rail, one margin, one gutter — and the gutter is a spacing token, never a number of its own."
        >
          <table className="sg-table">
            <thead>
              <tr>
                <th>Band</th>
                <th>From</th>
                <th>Columns</th>
                <th>Margin</th>
                <th>Gutter</th>
                <th>Column width here</th>
              </tr>
            </thead>
            <tbody>
              {BANDS.map((b) => {
                const k = b.name as keyof typeof GRID.cols;
                const w = b.name === band;
                const inner = Math.min(live.w, GRID.max) - 2 * GRID.marginPx[k];
                const cw = (inner - (GRID.cols[k] - 1) * GRID.gapPx[k]) / GRID.cols[k];
                return (
                  <tr key={b.name} className={w ? "sg-now" : undefined}>
                    <td>
                      <code>{b.name}</code>
                      {w && <span className="sg-tag">you are here</span>}
                      <span className="sg-sub">{b.note}</span>
                    </td>
                    <td>{b.from}px</td>
                    <td>{GRID.cols[k]}</td>
                    <td>
                      {GRID.marginPx[k]}px <code>{GRID.marginTok[k]}</code>
                    </td>
                    <td>
                      {GRID.gapPx[k]}px <code>{GRID.gapTok[k]}</code>
                    </td>
                    <td>{w ? `${Math.round(cw)}px` : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="sg-spec" data-spec>
            <div
              className="sg-grid-demo"
              style={{
                maxWidth: GRID.max,
                paddingInline: GRID.marginPx[band],
                gap: GRID.gapPx[band],
                gridTemplateColumns: `repeat(${GRID.cols[band]}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: GRID.cols[band] }, (_, i) => (
                <i key={i}>{i + 1}</i>
              ))}
            </div>
          </div>

          <div className="sg-two">
            <div>
              <h3>Legal spans</h3>
              <table className="sg-table">
                <tbody>
                  {SPANS.map((s) => (
                    <tr key={s.span}>
                      <td>
                        <code>{s.span} / 12</code>
                      </td>
                      <td>{s.use}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="sg-note">
                Five, seven, nine and eleven are not spans. A layout that wants one
                wants a different grid.
              </p>
            </div>
            <div>
              <h3>Where the numbers come from</h3>
              <table className="sg-table">
                <tbody>
                  <tr>
                    <td>Reference rail</td>
                    <td>{GRID.ny.max}px</td>
                  </tr>
                  <tr>
                    <td>Reference columns</td>
                    <td>{GRID.ny.cols}</td>
                  </tr>
                  <tr>
                    <td>Reference gutter</td>
                    <td>{GRID.ny.gap}</td>
                  </tr>
                  <tr>
                    <td>Reference margin</td>
                    <td>{GRID.ny.margin}</td>
                  </tr>
                  <tr className="sg-now">
                    <td>Ours</td>
                    <td>
                      Same columns, same gutter, same margin. The rail is {GRID.max}px,
                      TCG&rsquo;s own.
                    </td>
                  </tr>
                </tbody>
              </table>
              <p className="sg-note">
                The reference&rsquo;s 16 / 24 / 32 gutter is exactly <code>--s2 / --s3 /
                --s4</code>, and its 24 / 48 / 64 margin is exactly <code>--s3 / --s5 /
                --s6</code>. The grid can be adopted whole without inventing a number.
              </p>
            </div>
          </div>

          <Laws
            items={[
              "A thing sits on columns before it is styled. If you cannot say which columns, it is not designed yet.",
              "The margin is the page's own left and right. Nothing but a declared full-bleed element crosses it.",
              "Full bleed goes to the window, not to the rail, and is clipped by its band with overflow-x: clip.",
              `The rail caps at ${GRID.max}px and centres. Above that the margin grows; the columns do not.`,
              "One grid per page. A nested grid inherits its parent's gutter; it does not set a new one.",
            ]}
          />
        </Sec>

        {/* ======================================================= 02 space */}
        <Sec
          id="space"
          n="02"
          title="Space"
          rule="Eight steps. Everything between two things is one of them."
        >
          <table className="sg-table">
            <thead>
              <tr>
                <th>Token</th>
                <th>Live</th>
                <th>Spec</th>
                <th>Reference</th>
                <th>Where it is used</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {SPACE.map((s) => {
                const got = T[s.tok]?.px;
                const ok = got != null && Math.abs(got - s.px) < 0.5;
                return (
                  <tr key={s.tok}>
                    <td>
                      <code>{s.tok}</code>
                    </td>
                    <td>{px(s.tok)}</td>
                    <td>{s.px}px</td>
                    <td>{s.ny}px</td>
                    <td>
                      {s.use}
                      {s.flag && <span className="sg-sub sg-sub--flag">{s.flag}</span>}
                    </td>
                    <td>
                      <Verdict v={ok ? "pass" : "fail"} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="sg-spec sg-bars" data-spec>
            {SPACE.map((s) => (
              <div key={s.tok} className="sg-bar-row">
                <code>{s.tok}</code>
                <i style={{ width: `var(${s.tok})` }} />
                <span>{s.px}px</span>
              </div>
            ))}
          </div>

          <p className="sg-note sg-note--fail">
            Rejected, and not to be reintroduced: {SPACE_REJECTED.join("px, ")}px. The
            build&rsquo;s own <code>--gut</code> is {px("--gut")} at this width and is the
            one value living off the scale — the grid above replaces it with{" "}
            <code>{GRID.marginTok[band]}</code>.
          </p>
          <Laws
            items={[
              "Vertical rhythm is one step between related things and the next step up between unrelated ones. Never two different steps for the same relationship.",
              "Padding inside a card is --s3 at every size. A card does not get roomier on a bigger screen; the grid does.",
              "Do not reach for a half step. If --s3 is too much and --s2 too little, the two things are not in the right relationship.",
            ]}
          />
        </Sec>

        {/* ======================================================== 03 type */}
        <Sec
          id="type"
          n="03"
          title="Type"
          rule="Two faces. Eleven sizes. Line height is a function of size, not a choice."
        >
          <table className="sg-table">
            <tbody>
              {FACES.map((f) => (
                <tr key={f.tok}>
                  <td>
                    <code>{f.tok}</code>
                    <span className="sg-sub">{f.weights}</span>
                  </td>
                  <td style={{ fontFamily: `var(${f.tok})`, fontSize: 22 }}>{f.name}</td>
                  <td>{f.use}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <table className="sg-table">
            <thead>
              <tr>
                <th>Token</th>
                <th>Live</th>
                <th>Desktop</th>
                <th>Phone</th>
                <th>Leading</th>
                <th>Job</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {TYPE.map((t) => {
                const got = T[t.tok]?.px;
                const want = live.w < 561 ? t.phone : live.w >= 1280 ? t.desk : null;
                const ok = got != null && (want == null || Math.abs(got - want) < 1.5);
                return (
                  <tr key={t.tok}>
                    <td>
                      <code>{t.tok}</code>
                      <span className="sg-sub">{t.use}</span>
                    </td>
                    <td>{px(t.tok)}</td>
                    <td>{t.desk}px</td>
                    <td>{t.phone}px</td>
                    <td>{t.lh}</td>
                    <td>
                      <code className="sg-role">{t.role}</code>
                    </td>
                    <td>{want == null ? <Verdict v="flag" /> : <Verdict v={ok ? "pass" : "fail"} />}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="sg-note">
            Between 561px and 1279px the scale is fluid, so only the two ends are
            specified and the middle is marked FLAG rather than checked. Measure at
            375 and at 1280.
          </p>

          <div className="sg-spec sg-type" data-spec>
            {TYPE.map((t) => (
              <p
                key={t.tok}
                style={{
                  fontFamily: `var(--${t.face})`,
                  fontSize: `var(${t.tok})`,
                  lineHeight: t.lh,
                  fontWeight: t.face === "head" ? 700 : 400,
                  letterSpacing: t.face === "head" ? "var(--track-head)" : undefined,
                }}
              >
                A Bathurst business, found.
              </p>
            ))}
          </div>

          <div className="sg-two">
            <div>
              <h3>The leading law</h3>
              <table className="sg-table">
                <tbody>
                  {LEADING.map((l) => (
                    <tr key={l.from}>
                      <td>
                        <code>
                          {l.from}–{l.to === 999 ? "∞" : l.to}px
                        </code>
                      </td>
                      <td>{l.lh}</td>
                      <td>{l.why}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div>
              <h3>Measure</h3>
              <table className="sg-table">
                <tbody>
                  {MEASURE.map((m) => (
                    <tr key={m.tok}>
                      <td>
                        <code>{m.tok}</code>
                      </td>
                      <td>{m.value}</td>
                      <td>{m.use}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Laws
            items={[
              "One h1 per page, and it is the hero. A band's title is always h2 and always the same size.",
              "Headings carry --track-head (-1px) and text-wrap: balance. Body carries neither.",
              "A measure is set in px on headings and in ch on prose. Never ch on a block that contains a heading: ch is read in the element's own font.",
              "No eyebrow, no kicker above a heading. A heading leads its own band.",
              "Phone headings are left-aligned, except a band title, which is centred at every width.",
              "Body over four lines inside a card is truncated with a Read more that expands the card.",
            ]}
          />
        </Sec>

        {/* ====================================================== 04 colour */}
        <Sec
          id="colour"
          n="04"
          title="Colour"
          rule="One ink, one paper, one state colour. Orange means operable and nothing else."
        >
          <div className="sg-spec sg-swatches" data-spec>
            {PALETTE.map((c) => (
              <figure key={c.tok}>
                <i style={{ background: `var(${c.tok})` }} />
                <figcaption>
                  <b>{c.name}</b>
                  <code>{c.tok}</code>
                  <code>{c.hex}</code>
                  <span className="sg-sub">{c.use}</span>
                </figcaption>
              </figure>
            ))}
          </div>

          <h3>Tints of the ink</h3>
          <div className="sg-spec sg-tints" data-spec>
            {TINTS.map((t) => (
              <div key={t.tok}>
                <i style={{ background: `var(${t.tok})` }} />
                <code>{t.tok}</code>
                <span>{t.use}</span>
              </div>
            ))}
          </div>

          <h3>Contrast, computed now</h3>
          <table className="sg-table">
            <thead>
              <tr>
                <th>Pairing</th>
                <th>Ratio</th>
                <th>Needs</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {CONTRAST.map((c) => {
                const r = contrast(T[c.fg]?.raw ?? "", T[c.bg]?.raw ?? "");
                const ok = r != null && r >= c.need;
                return (
                  <tr key={c.fg + c.bg + c.need}>
                    <td>
                      <span
                        className="sg-chip"
                        style={{ background: `var(${c.bg})`, color: `var(${c.fg})` }}
                      >
                        Aa
                      </span>
                      {c.what}
                      <span className="sg-sub">
                        <code>{c.fg}</code> on <code>{c.bg}</code>
                        {c.note ? ` — ${c.note}` : ""}
                      </span>
                    </td>
                    <td>{r ? `${r.toFixed(2)}:1` : "—"}</td>
                    <td>{c.need.toFixed(1)}:1</td>
                    <td>
                      <Verdict v={ok ? "pass" : "fail"} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <Laws
            items={[
              "Orange marks operable elements only. If a thing cannot be pressed it is not orange — one declared exception in this build, the postcard's airmail stripe.",
              "Green is success and nothing else. There is no brand green.",
              "Body type is the ink or --steel-70. Meta may go to --steel-55 and no further.",
              "A tint is a tint of the ink. There is no second hue in this system.",
              "Every pairing above is checked at every state, including hover, focus, disabled and error, before it ships.",
              "The page declares color-scheme: light. One scheme; a browser set to dark must not invert the paper.",
            ]}
          />
        </Sec>

        {/* ======================================================== 05 line */}
        <Sec
          id="line"
          n="05"
          title="Line and separator"
          rule="Five widths, every one drawn as ink — and the whole job of telling one thing from the next, now that no block of colour does any of it."
        >
          <table className="sg-table">
            <thead>
              <tr>
                <th>Token</th>
                <th>Live</th>
                <th>Spec</th>
                <th>Use</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {STROKES.map((s) => {
                const got = T[s.tok]?.px;
                const ok = got != null && Math.abs(got - s.px) < 0.3;
                return (
                  <tr key={s.tok}>
                    <td>
                      <code>{s.tok}</code>
                    </td>
                    <td>{px(s.tok)}</td>
                    <td>{s.px}px</td>
                    <td>{s.use}</td>
                    <td>
                      <Verdict v={ok ? "pass" : "fail"} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="sg-spec sg-rules" data-spec>
            {STROKES.map((s) => (
              <div key={s.tok}>
                <i style={{ height: `var(${s.tok})` }} />
                <code>{s.tok}</code>
              </div>
            ))}
          </div>
          <Laws items={LINE_LAWS} />

          <h3>The separator, by job</h3>
          <p className="sg-note">
            The colour blocks were retired on 2026-12-07. Everything they did — a
            recessed band, a well, a ground behind a feature — is now done by a
            line and the space around it, so what follows has to be complete
            enough to carry that weight.
          </p>
          <table className="sg-table">
            <thead>
              <tr>
                <th>Weight</th>
                <th>Live</th>
                <th>Job</th>
                <th>Where</th>
              </tr>
            </thead>
            <tbody>
              {SEPARATORS.map((d) => (
                <tr key={d.tok}>
                  <td>
                    <code>{d.tok}</code>
                  </td>
                  <td>{px(d.tok)}</td>
                  <td>{d.job}</td>
                  <td className="sg-sub">{d.where}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="sg-spec sg-seps" data-spec>
            <div>
              <p className="sg-sub">Over a module — full width, --rule-mod</p>
              <i className="sg-sep-mod" />
            </div>
            <div>
              <p className="sg-sub">Between two items — inset, --hairline</p>
              <i className="sg-sep-hair" />
            </div>
          </div>
          <Laws items={SEPARATOR_LAWS} head="Separator rules" />
        </Sec>

        {/* ====================================================== 06 radius */}
        <Sec
          id="radius"
          n="06"
          title="Radius"
          rule="Six values. Nothing in this system has a square corner."
        >
          <div className="sg-spec sg-radii" data-spec>
            {RADII.map((r) => (
              <figure key={r.tok}>
                <i style={{ borderRadius: `var(${r.tok})` }} />
                <figcaption>
                  <code>{r.tok}</code>
                  <b>{px(r.tok)}</b>
                  <span className="sg-sub">{r.use}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <Laws
            items={[
              "A radius belongs to a role, not to a size. A card is 18 whether it is 320px or 900px wide.",
              "A box inside a box steps DOWN one radius. 18 holds 16 holds 10 holds 6.",
              "A pill is a pill (99px). Nothing is half-pilled.",
            ]}
          />
        </Sec>

        {/* ===================================================== 07 surface */}
        <Sec
          id="surface"
          n="07"
          title="Surface and elevation"
          rule="ONE background: paper. Nothing has a fill of its own — things are told apart by a line and the space around them."
        >
          <div className="sg-spec sg-surfaces" data-spec>
            {SURFACES.map((s) => (
              <div
                key={s.name}
                className={s.name === "Paper" ? "sg-surf sg-surf--paper" : "sg-surf"}
                style={
                  s.name === "Paper"
                    ? undefined
                    : { background: `var(${s.bg})`, color: `var(${s.fg})` }
                }
              >
                <b>{s.name}</b>
                <code>{s.bg}</code>
                <span>{s.use}</span>
              </div>
            ))}
          </div>
          <table className="sg-table">
            <thead>
              <tr>
                <th>Surface</th>
                <th>State</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {SURFACES.map((s) => (
                <tr key={s.name}>
                  <td>
                    <b>{s.name}</b>
                  </td>
                  <td>
                    <Verdict v={s.state === "built" ? "pass" : "flag"} />
                    <span className="sg-sub">{s.state}</span>
                  </td>
                  <td>{s.note ?? "In use."}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <table className="sg-table">
            <thead>
              <tr>
                <th>Shipped fill still to move to paper</th>
                <th>Where</th>
                <th>Fill</th>
              </tr>
            </thead>
            <tbody>
              {FLAT_EXCEPTIONS.map((f) => (
                <tr key={f.where}>
                  <td>
                    <b>{f.what}</b>
                  </td>
                  <td>
                    <code>{f.where}</code>
                  </td>
                  <td>
                    <code>{f.fill}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <table className="sg-table">
            <thead>
              <tr>
                <th>Shadow</th>
                <th>Value</th>
                <th>Use</th>
              </tr>
            </thead>
            <tbody>
              {SHADOWS.map((s) => (
                <tr key={s.name}>
                  <td>
                    <b>{s.name}</b>
                  </td>
                  <td>
                    <code className="sg-wrap">{s.css}</code>
                  </td>
                  <td>{s.use}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Laws items={SURFACE_LAWS} />
        </Sec>

        {/* ====================================================== 08 ground */}
        <Sec
          id="ground"
          n="08"
          title="Ground"
          rule="The dither is the system's one patterned surface. Six blue steps, one source, and no instance gets colours of its own."
        >
          <div className="sg-spec" data-spec>
            <div className="sg-ground card-art--fig">
              <Ground seed={2} />
            </div>
            <ol className="sg-dither-strip">
              {DITHER.palette.map((c, i) => (
                <li key={c}>
                  <i style={{ background: c }} />
                  <code>{c}</code>
                  <span>
                    {i === 0
                      ? "lightest · mirrored as --wave-paper"
                      : i === 2
                        ? "middle · mirrored as --wave-ink"
                        : i === 5
                          ? "the ink itself"
                          : `step ${i + 1}`}
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <p className="sg-note">
            One source: <code>{DITHER.source}</code>. The wave behind the phone, the
            stat tiles and every card ground read that array. Two of its steps are
            mirrored as <code>--wave-paper</code> and <code>--wave-ink</code> in
            globals.css for the loading state, which cannot read a TS file — section
            15 checks that the two have not drifted apart.
          </p>

          <div className="sg-two">
            <div>
              <h3>Fixed settings — do not retune per instance</h3>
              <table className="sg-table">
                <tbody>
                  {DITHER.settings.map((d) => (
                    <tr key={d.k}>
                      <td>
                        <code>{d.k}</code>
                      </td>
                      <td>
                        <b>{d.v}</b>
                      </td>
                      <td>{d.why}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div>
              <h3>Where it is allowed</h3>
              <table className="sg-table">
                <tbody>
                  {DITHER.uses.map((u) => (
                    <tr key={u.where}>
                      <td>
                        <b>{u.where}</b>
                      </td>
                      <td>{u.how}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="sg-note">
                Three. A fourth needs a reason, and it still reads the same palette.
              </p>
            </div>
          </div>
          <Laws items={DITHER_LAWS} />
        </Sec>

        {/* ====================================================== 08 motion */}
        <Sec
          id="motion"
          n="09"
          title="Motion"
          rule="Two durations, two curves. One motion style for the whole build."
        >
          <table className="sg-table">
            <tbody>
              {MOTION.map((m) => (
                <tr key={m.tok}>
                  <td>
                    <code>{m.tok}</code>
                  </td>
                  <td>
                    <code>{T[m.tok]?.raw || m.v}</code>
                  </td>
                  <td>{m.use}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Laws items={MOTION_LAWS} />
        </Sec>

        {/* ======================================================== 09 card */}
        <Sec
          id="card"
          n="10"
          title="Card"
          rule="One card. A variant changes its width, its plate and its title size — never its frame, radius or padding."
        >
          <h3>Framed — the box is drawn</h3>
          <div className="sg-spec sg-cards" data-spec>
            <Frame className="card">
              <div className="card-art card-art--fig">
                <Ground seed={0} />
              </div>
              <div className="card-body">
                <h3 className="card-title">The card, as built</h3>
                <p className="card-dek">
                  Double stroke, 18px radius, 24px of padding, a 190px plate and a dek
                  in --t-small at --steel-70.
                </p>
              </div>
            </Frame>
            <Frame className="card card--inc">
              <div className="card-art card-art--fig">
                <Ground seed={1} />
              </div>
              <div className="card-body">
                <h3 className="card-title">The feature variant</h3>
                <p className="card-dek">
                  Square plate, because this row is one width throughout. Same frame,
                  same radius, same padding.
                </p>
              </div>
            </Frame>
          </div>

          <h3>Unboxed — a rule, and nothing else</h3>
          <div className="sg-spec sg-cards sg-cards--bare" data-spec>
            {[
              ["Visibility", "Found before the shop next door", 2],
              ["The build", "A site that answers in one screen", 3],
              ["Proof", "Ratings that are read, not claimed", 4],
            ].map(([kicker, hed, seed]) => (
              <article className="card card--bare" key={hed as string}>
                <div className="card-art card-art--fig">
                  <Ground seed={seed as number} />
                </div>
                <div className="card-body">
                  <p className="card-kicker">{kicker as string}</p>
                  <h3 className="card-title">{hed as string}</h3>
                  <p className="card-dek">
                    No frame and no padding. The rule over the top and the gutter
                    beside it are the whole separation.
                  </p>
                </div>
              </article>
            ))}
          </div>

          <table className="sg-table">
            <thead>
              <tr>
                <th>Variant</th>
                <th>What it is</th>
                <th>When</th>
              </tr>
            </thead>
            <tbody>
              {CARD_VARIANTS.map((v) => (
                <tr key={v.cls}>
                  <td>
                    <b>{v.name}</b>
                    <span className="sg-sub">
                      <code>{v.cls}</code>
                    </span>
                  </td>
                  <td>{v.rule}</td>
                  <td>{v.when}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="sg-two">
            <div>
              <h3>Anatomy</h3>
              <table className="sg-table">
                <tbody>
                  {CARD_ANATOMY.map((a) => (
                    <tr key={a.part}>
                      <td>
                        <b>{a.part}</b>
                      </td>
                      <td>{a.rule}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div>
              <h3>Plate ratios — these four and no others</h3>
              <table className="sg-table">
                <tbody>
                  {CARD_RATIOS.map((r) => (
                    <tr key={r.r}>
                      <td>
                        <code>{r.r}</code>
                      </td>
                      <td>{r.use}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <h3>Widths</h3>
              <table className="sg-table">
                <tbody>
                  {CARD_WIDTHS.map((w) => (
                    <tr key={w.w}>
                      <td>
                        <code>{w.w}</code>
                      </td>
                      <td>{w.when}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <Laws items={CARD_LAWS} />
        </Sec>

        {/* ========================================================= 10 row */}
        {/* =================================================== 11 editorial */}
        <Sec
          id="editorial"
          n="11"
          title="Editorial"
          rule="Nine modules, and every one of them the same five parts in a different arrangement. Nothing is a box: a hairline and the gutter are what separate one item from the next."
        >
          <p className="sg-note">
            Read off newyorker.com&rsquo;s front page on 2026-12-07 and translated
            into TCG&rsquo;s tokens. They ship as{" "}
            <code>app/editorial.css</code> + <code>components/tcg/editorial.tsx</code>.
            Module 10, an illustration on a flat colour, is <b>cut</b> — and so is
            the feature&rsquo;s dark variant.
          </p>

          <h3>The five parts</h3>
          <table className="sg-table">
            <thead>
              <tr>
                <th>Part</th>
                <th>Face and size</th>
                <th>Rule</th>
              </tr>
            </thead>
            <tbody>
              {ED_PARTS.map((e) => (
                <tr key={e.part}>
                  <td>
                    <b>{e.part}</b>
                  </td>
                  <td>
                    <code className="sg-wrap">{e.face}</code>
                  </td>
                  <td>{e.note}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h3>The modules</h3>
          <table className="sg-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Module</th>
                <th>Component</th>
                <th>What is distinct</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {ED_MODULES.map((m) => (
                <tr key={m.n}>
                  <td>{m.n}</td>
                  <td>
                    <b>{m.name}</b>
                  </td>
                  <td>
                    <code>{m.comp}</code>
                  </td>
                  <td>
                    {m.what}
                    {m.note ? <span className="sg-sub">{m.note}</span> : null}
                  </td>
                  <td>
                    <Verdict v={m.built ? "pass" : "flag"} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h3>01 + 02 &mdash; the two headers</h3>
          <div className="sg-spec" data-spec>
            <EdHead
              ornament
              as="h4"
              title="What the corridor already knows"
              dek="A display header: the hed centred, the dek in Cheltenham italic under it, and an ornament over the pair."
            />
            <EdHead kind="rule" as="h4" title="And the compact one, with a hairline over it" />
          </div>

          <h3>03 &ndash; 05 &mdash; the items, in a rail</h3>
          <p className="sg-note">
            The three short kinds side by side in the build&rsquo;s own row
            (module 08) — the lede is not among them, because a lede opens a run
            and a rail is the run. This is how you actually read them:
            a hairline between each one,
            the row cut at the right edge of the screen, chevrons on a desktop
            and a swipe with dots on a phone. Nothing between two of them but
            that line and the gutter.
          </p>
          <div className="sg-spec" data-spec>
            <EdRail label="The item kinds" count={3} heading={<h4 className="sg-rail-head">Three kinds, one row</h4>}>
              <div className="slot">
                <EdItem
                  as="h5"
                  rubric="Ranged"
                  title="Art over, everything left"
                  dek="The default item, and the one the other three are a deviation from."
                  by={<><em>Talkerstein</em> · the default</>}
                  art={<EdArt kind="land" label="Art plate — 4:3" />}
                />
              </div>
              <div className="slot">
                <EdItem
                  kind="centred"
                  as="h5"
                  rubric="Centred"
                  title="The same parts, centred"
                  dek="The plate is inset, narrower than its own column, which is what stops it reading as a banner."
                  art={<EdArt kind="portrait" label="3:4 — inset" />}
                />
              </div>
              <div className="slot">
                <EdItem
                  kind="compact"
                  as="h5"
                  rubric="Compact"
                  title="Text left, thumbnail right"
                  dek="No art above. The module a rail of short items is made of."
                  art={<EdArt kind="square" label="1:1" />}
                />
              </div>
            </EdRail>
          </div>

          <h3>06 &mdash; the lede item, at full width</h3>
          <div className="sg-spec" data-spec>
            <EdItem
              kind="lede"
              as="h4"
              rubric="The lede"
              title="&ldquo;The one that opens a run&rdquo;"
              body="The left column is a title page — rubric, headline, the portrait plate, then the byline and the photograph's credit, all centred on it. The right column is the piece itself, beginning on a drop cap, which is the one place in this build where type is used as an ornament. The reader meets the story twice: once as an object, once as prose. Under 768 the two columns stack in that same order and the cap stays, because the cap is the module."
              by="By the writer"
              credit="Photograph waiting on content"
              art={<EdArt label="Portrait plate — 3:4" />}
            />
          </div>

          <h3>07 &mdash; the feature split</h3>
          <div className="sg-spec" data-spec>
            <EdFeature
              as="h4"
              rubric="Feature"
              title="Half copy, half art, flush"
              dek="No gutter between the halves, which is what makes it read as one object rather than two columns. The reference&rsquo;s dark variant is not built."
              art={<EdArt kind="square" label="Art plate — flush to the split" />}
            />
          </div>

          <h3>09 &mdash; the grid, and the rule that turns</h3>
          <p className="sg-note">
            Narrow this window past 768px: the column rules lie down and become
            the rules between the stacked items. The separator turns; it does
            not disappear.
          </p>
          <div className="sg-spec" data-spec>
            <EdGrid cols={4} label="Four up">
              {["First", "Second", "Third", "Fourth"].map((t) => (
                <EdItem
                  key={t}
                  as="h4"
                  rubric="Rubric"
                  title={`${t} item`}
                  dek="One hairline between it and its neighbour, inset top and bottom."
                />
              ))}
            </EdGrid>
          </div>

          <h3>The modules, assembled into bands</h3>
          <p className="sg-note">
            The test that matters: three bands built out of NOTHING but the
            modules above, reusing the same five parts. If a band needs
            something that is not here, either the band is wrong or the set is
            short one module — and that is the question these are here to
            answer. Each band is separated from the next by space, not by a
            rule: one device per boundary.
          </p>

          <div className="sg-band" data-spec>
            <p className="sg-band-tag">Band A &mdash; a lede opens, the short items follow</p>
            <EdHead
              as="h4"
              title="What the corridor already knows"
              dek="A display header over a lede, with the week&rsquo;s shorter pieces under it in a two-up grid."
            />
            <EdItem
              kind="lede"
              as="h5"
              rubric="The lede"
              title="&ldquo;The shop on the corner&rdquo;"
              body="The band opens on the one piece it wants read first, and the drop cap is what says so. Everything under it is the same item module at a smaller size, which is how a band of six things still reads as one band: there is no second card, no second ratio and no second rule weight anywhere in it."
              by="By the writer"
              credit="Photograph waiting on content"
              art={<EdArt label="Portrait plate — 3:4" />}
            />
            <EdGrid cols={2} label="Under the lede">
              <EdItem
                kind="compact"
                as="h5"
                rubric="This week"
                title="A short piece, with its thumbnail"
                dek="A rule over each one is what makes a run of these read as a list."
                art={<EdArt kind="square" label="1:1" />}
              />
              <EdItem
                kind="compact"
                as="h5"
                rubric="Also this week"
                title="And the one beside it"
                dek="Two up on a desktop, stacked on a phone, and the column rule turns with them."
                art={<EdArt kind="square" label="1:1" />}
              />
            </EdGrid>
          </div>

          <div className="sg-band" data-spec>
            <p className="sg-band-tag">Band B &mdash; a header and a three-up grid</p>
            <EdHead kind="rule" as="h4" title="Everything else on the block" />
            <EdGrid cols={3} label="Three up">
              {["The first thing", "The second thing", "The third thing"].map((t, i) => (
                <EdItem
                  key={t}
                  as="h5"
                  rubric="Rubric"
                  title={t}
                  dek="One hairline between it and its neighbour, inset top and bottom so it never crosses a module&rsquo;s own rule."
                  by={i === 0 ? "By the writer" : undefined}
                  art={<EdArt kind="land" label="4:3" />}
                />
              ))}
            </EdGrid>
          </div>

          <div className="sg-band" data-spec>
            <p className="sg-band-tag">
              Band C &mdash; a feature, then a rail that runs off the screen
            </p>
            <EdFeature
              as="h4"
              rubric="Feature"
              title="One object, two halves"
              dek="No gutter down the middle. Under 768 it stops being a split and stacks."
              art={<EdArt kind="square" label="Art plate — flush" />}
            />
            <EdRail
              label="More from the block"
              count={4}
              heading={<h4 className="sg-rail-head">More from the block</h4>}
            >
              {["Bagels", "Barbers", "Books", "Bicycles"].map((t) => (
                <div className="slot" key={t}>
                  <EdItem
                    as="h5"
                    rubric="Rubric"
                    title={t}
                    dek="The row ends at the SCREEN, not at the sheet. Whatever card the edge lands in the middle of is cut by it, and that cut is the only thing saying there are more."
                    art={<EdArt kind="land" label="4:3" />}
                  />
                </div>
              ))}
            </EdRail>
          </div>

          <Laws items={ED_LAWS} />

          <div className="sg-scribble">
            <h3>15 &middot; The scribble</h3>
            <p className="sg-lede">
              The signature face written on a card as if by hand: two lines,
              the second lower and indented right, absolutely positioned in the
              blank paper under the card, so it moves nothing.
            </p>
            <div className="sg-spec sg-scribble-spec" data-spec>
              <EdGrid cols={2} label="Scribble specimen">
                <EdItem
                  as="h5"
                  title="A card without one"
                  dek="Its neighbour carries the note; this one has the same height."
                  by="By the writer"
                  art={<EdArt kind="land" label="4:3" />}
                />
                <EdItem
                  as="h5"
                  title="A card with one"
                  dek="The note hangs in the paper under it, right-aligned."
                  by="By the writer"
                  art={<EdArt kind="land" label="4:3" />}
                  scribble={["yes —", "run this one"]}
                />
              </EdGrid>
            </div>
            <table className="sg-table">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Value</th>
                  <th>Why</th>
                </tr>
              </thead>
              <tbody>
                {SCRIBBLE.map((r) => (
                  <tr key={r.prop}>
                    <td>
                      <b>{r.prop}</b>
                    </td>
                    <td>
                      <code className="sg-wrap">{r.value}</code>
                    </td>
                    <td>{r.why}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Laws items={SCRIBBLE_LAWS} />
          </div>
        </Sec>

        <Sec
          id="row"
          n="12"
          title="Row"
          rule="A row of cards ends at the SCREEN, not at the rail. The cut is the signal that there are more."
        >
          <div className="sg-spec" data-spec>
            <div className="sg-rowhead">
              <h3>Seven things</h3>
              <div className="sg-arrows">
                <Cta variant="icon" label="Previous" disabled reason="You are at the start of the row.">
                  <ChevronLeft className="glyph" aria-hidden="true" />
                </Cta>
                <Cta variant="icon" label="Next">
                  <ChevronRight className="glyph" aria-hidden="true" />
                </Cta>
              </div>
            </div>
            <div className="sg-row">
              {Array.from({ length: 6 }, (_, i) => (
                <Frame key={i} className="card sg-slot">
                  <div className="card-art">
                    <div className="sg-plate" />
                  </div>
                  <div className="card-body">
                    <h4 className="card-title">Card {i + 1}</h4>
                    <p className="card-dek">320px on a desktop, 78vw on a phone.</p>
                  </div>
                </Frame>
              ))}
            </div>
          </div>
          <Laws items={ROW_LAWS} />
        </Sec>

        {/* ======================================================== 11 band */}
        <Sec
          id="band"
          n="13"
          title="Band"
          rule="A band is one idea. It takes its content's height and keeps the fixed bar and the pinned ask clear."
        >
          <table className="sg-table">
            <tbody>
              <tr>
                <td>Top clearance</td>
                <td>
                  <code>
                    --topbar-h + --topbar-pages-h + --s5
                  </code>
                </td>
                <td>
                  {(T["--topbar-h"]?.px ?? 0) +
                    (T["--topbar-pages-h"]?.px ?? 0) +
                    (T["--s5"]?.px ?? 0)}
                  px here
                </td>
              </tr>
              <tr>
                <td>Foot clearance</td>
                <td>
                  <code>--s5 + --pin-h</code>
                </td>
                <td>
                  {(T["--s5"]?.px ?? 0) + (T["--pin-h"]?.px ?? 0)}px here
                </td>
              </tr>
              <tr>
                <td>Between bands</td>
                <td>
                  <code>--s7</code>
                </td>
                <td>{px("--s7")}</td>
              </tr>
              <tr>
                <td>Heading to body</td>
                <td>
                  <code>--s3</code>
                </td>
                <td>{px("--s3")}</td>
              </tr>
              <tr>
                <td>Heading to row</td>
                <td>
                  <code>--s4</code>
                </td>
                <td>{px("--s4")}</td>
              </tr>
            </tbody>
          </table>
          <Laws items={BAND_LAWS} />
        </Sec>

        {/* ===================================================== 12 control */}
        <Sec
          id="control"
          n="14"
          title="Control"
          rule="Every CTA is an outline. Seven states, all of them designed before a page uses one."
        >
          <div className="sg-spec sg-ctas" data-spec>
            <Cta primary label="Book a Consultation" />
            <Cta label="Secondary" />
            <Cta small label="Small" />
            <Cta label="With an icon">
              <Mail className="glyph" aria-hidden="true" />
              With an icon
            </Cta>
            <Cta label="Sent" twin={<Check className="glyph" aria-hidden="true" />} />
            <Cta
              label="Disabled"
              disabled
              reason="Fill in your email before sending."
            />
          </div>
          <p className="sg-note">
            Hover, focus and press the specimens above: the heavy line sprouts and
            closes, the label tumbles, and the disabled one answers with its reason
            instead of doing nothing.
          </p>

          <div className="sg-two">
            <div>
              <h3>Spec</h3>
              <table className="sg-table">
                <tbody>
                  {CONTROL_SPEC.map((c) => (
                    <tr key={c.k}>
                      <td>
                        <b>{c.k}</b>
                      </td>
                      <td>{c.v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div>
              <h3>States — all seven are required</h3>
              <table className="sg-table">
                <tbody>
                  {CONTROL_STATES.map((c) => (
                    <tr key={c.s}>
                      <td>
                        <b>{c.s}</b>
                      </td>
                      <td>{c.v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <h3>Fields</h3>
          <div className="sg-spec sg-fields" data-spec>
            <label className="float-field">
              <input placeholder=" " type="text" name="sg-name" autoComplete="off" />
              <span className="float-label">Name</span>
            </label>
            <label className="float-field">
              <input placeholder=" " type="email" name="sg-email" autoComplete="off" />
              <span className="float-label">Email</span>
            </label>
          </div>
          <p className="sg-note">
            Floating label inside the field, moving to its top edge when focused or
            filled. All fields shown at once — never a stepper.
          </p>

          <Laws items={CONTROL_LAWS} />
          <Laws items={ICON_LAWS} head="Icons" />
        </Sec>

        {/* ================================================== 13 breakpoint */}
        <Sec
          id="breakpoint"
          n="15"
          title="Breakpoint"
          rule="Three breakpoints: 768, 1024, 1280. A fourth is a new design, not a tweak."
        >
          <table className="sg-table">
            <thead>
              <tr>
                <th>At</th>
                <th>What changes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>768</code>
                </td>
                <td>
                  4 columns become 12. Gutter 16 → 24, margin 24 → 48. Stacked blocks
                  may become rows. The pinned ask is retired for in-band asks.
                </td>
              </tr>
              <tr>
                <td>
                  <code>1024</code>
                </td>
                <td>
                  Gutter 24 → 32. Split bands (6 + 6) are allowed. The reel turns
                  landscape.
                </td>
              </tr>
              <tr>
                <td>
                  <code>1280</code>
                </td>
                <td>
                  Margin 48 → 64. The type scale reaches its desktop maximum. The rail
                  caps and centres.
                </td>
              </tr>
            </tbody>
          </table>
          <p className="sg-note sg-note--fail">
            Known drift: this build also carries <code>max-width: 560</code> and{" "}
            <code>max-width: 900</code> media queries from the campaign it was ported
            from. They are off this set. Leave them where they are in 320 Bathurst —
            the layouts were measured against them — and do not carry them into the
            next project.
          </p>
          <Laws
            items={[
              "Breakpoints are min-width. A max-width query is a patch on a design that was drawn for one screen.",
              "A component does not get its own breakpoint. If it needs one, it is a container query.",
              "Test at exactly 375, 768, 1024 and 1280. A design that is only checked at the sizes your window happens to take is not checked.",
            ]}
          />
        </Sec>

        {/* ==================================================== 14 validate */}
        <Sec
          id="validate"
          n="16"
          title="Validate"
          rule="The stylesheet checked against this page, right now, at this width."
        >
          <h3>Tokens, scale and contrast</h3>
          <Checks live={live} />

          <h3>Audit a subtree</h3>
          <p className="sg-note">
            Walks every element under the selector and reports any computed font size,
            radius, gap, padding or colour that is not on the system. Default is this
            page&rsquo;s own specimens. Point it at <code>main</code> on any page of the
            build to audit that page.
          </p>
          <Audit live={live} />

          <h3>How to use this page</h3>
          <ol className="sg-steps">
            <li>
              <b>01 Resize</b>
              <span>
                Check at 375, then 768, then 1024, then 1280. The readout at the top
                says which band you are in and what the column maths comes to there.
              </span>
            </li>
            <li>
              <b>02 Show the grid</b>
              <span>
                The overlay draws the real columns over whatever is on screen. Anything
                that does not land on one is off the grid.
              </span>
            </li>
            <li>
              <b>03 Read the failures</b>
              <span>
                A FAIL is the build disagreeing with this page. Either the build is
                wrong or the rule is — decide which, change one of them, and never
                leave the two disagreeing.
              </span>
            </li>
            <li>
              <b>04 Audit the page you changed</b>
              <span>
                Paste its container selector into the audit box. A new number shows up
                here before it shows up in a review.
              </span>
            </li>
          </ol>

          <h3>Taking this to the next project</h3>
          <ol className="sg-steps">
            <li>
              <b>01 Copy two things</b>
              <span>
                <code>lib/design/system.ts</code> and <code>app/style/</code>. Nothing
                else in this page is project-specific.
              </span>
            </li>
            <li>
              <b>02 Change the brand, keep the structure</b>
              <span>
                Rewrite PALETTE, FACES and the <code>desk</code>/<code>phone</code>{" "}
                columns of TYPE. Leave GRID, SPACE, LEADING, the laws and the checks
                alone — they are the process, not the client.
              </span>
            </li>
            <li>
              <b>03 Make section 15 green before any page is laid out</b>
              <span>
                That is the whole point. The redo happens when a page is built on a
                system that was never checked.
              </span>
            </li>
          </ol>
        </Sec>

        <footer className="sg-foot">
          <p>
            Rules in <code>lib/design/system.ts</code>. Checks in{" "}
            <code>app/style/checks.tsx</code>. Tokens in{" "}
            <code>app/globals.css</code>. Three files, one system.
          </p>
        </footer>
      </main>
    </>
  );
}
