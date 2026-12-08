"use client";

/* ============================================================================
   THE PORTABLE VISUALIZER.

   One file. It imports React, ./system and ./tokens and NOTHING ELSE — no
   stylesheet, no component library, no build-specific markup — so it can be
   dropped into any React project and will render correctly in a page that has
   no CSS at all. It injects its own `:root` from tokensCss(), which is itself
   generated from system.ts, so what you see is what the data says.

   That is the difference between this and app/style: /style renders the REAL
   components out of this build and checks the REAL stylesheet, which is the
   stronger test but only works here. This renders the SYSTEM, anywhere.

   WHAT IS APPROXIMATED, and said out loud rather than quietly faked:
     · The double stroke is two box-shadows. The build draws it as SVG rects
       through url(#grunge) so it prints like ink; a shadow cannot be filtered.
     · The dither ground is shown as its six steps. The real ground is a WebGL
       canvas (components/tcg/ground.tsx) and does not belong in a file whose
       whole point is having no dependencies.
     · The faces are TCG's own: Cheltenham Cond and Slowly Signature are
       loaded by fontsCss() from `fontsBase` (default /fonts), and Jost is a
       Google face the host page loads — next/font in a Next app, a stylesheet
       link anywhere else. Without those files the stack falls through to
       Georgia and Futura, which is a page that failed to load the system, not
       the system.

   USAGE
     import { SystemVisualizer } from "@/lib/design/SystemVisualizer";
     <SystemVisualizer />                      // the real faces, from /fonts
     <SystemVisualizer fontsBase="/assets/fonts" />   // if they live elsewhere
   ========================================================================== */

import { useEffect, useState, type ReactNode } from "react";
import * as S from "./system";
import { TCG_FACES, fontsCss, gridCss, tokensCss, type FaceStack } from "./tokens";

/* ------------------------------------------------------------- contrast -- */
const rgb = (hex: string) => {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? [...h].map((c) => c + c).join("") : h.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const;
};
const lum = ([r, g, b]: readonly number[]) => {
  const f = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
/** `fg` may be a tint of the ink, so it is laid over its ground first. */
function ratio(fgTok: string, bgTok: string): number | null {
  const hex = (t: string) => S.PALETTE.find((p) => p.tok === t)?.hex;
  const tint = S.TINTS.find((t) => t.tok === fgTok);
  const bg = hex(bgTok);
  if (!bg) return null;
  const B = rgb(bg);
  let F: readonly number[];
  if (tint) {
    const ink = rgb(hex("--steel")!);
    F = ink.map((c, i) => c * tint.a + B[i] * (1 - tint.a));
  } else {
    const f = hex(fgTok);
    if (!f) return null;
    F = rgb(f);
  }
  const [a, b] = [lum(F), lum(B)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

/* ------------------------------------------------------------- furniture - */
const HEADS: Record<string, string> = {
  tok: "Token", px: "px", ny: "Ref", use: "Use", what: "What", where: "Where",
  r: "Ratio", w: "Width", when: "When", cls: "Class", n: "#", lh: "Leading",
  v: "Value", k: "", s: "State", fg: "Ink", bg: "Ground", need: "Needs",
  do: "What it means", part: "Part", rule: "Rule", step: "Step", job: "Job",
  name: "Name", hex: "Hex", role: "Role", a: "Alpha", from: "From", to: "To",
  why: "Why", note: "Note", face: "Face", desk: "Desktop", phone: "Phone",
  comp: "Component", built: "Built", span: "Span", weights: "Weights",
  value: "Value", css: "CSS", kind: "Kind", group: "Group", state: "State",
  prop: "Property", fill: "Fill", form: "Form", file: "File", source: "Official source",
  min: "Minimum", id: "id", h: "h",
};

function Table({ rows }: { rows: Record<string, unknown>[] }) {
  const keys = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  return (
    <div className="v-scroll">
      <table className="v-table">
        <thead>
          <tr>
            {keys.map((k) => (
              <th key={k}>{HEADS[k] ?? k}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {keys.map((k) => {
                const v = r[k];
                const mono = ["tok", "cls", "comp", "fg", "bg"].includes(k);
                return (
                  <td key={k} data-h={HEADS[k] ?? k}>
                    {v === undefined || v === null ? (
                      ""
                    ) : mono ? (
                      <code>{String(v)}</code>
                    ) : typeof v === "boolean" ? (
                      v ? "yes" : "no"
                    ) : (
                      String(v)
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const Laws = ({ items, head = "Rules" }: { items: readonly string[]; head?: string }) => (
  <div className="v-laws">
    <h4>{head}</h4>
    <ol>
      {items.map((l, i) => (
        <li key={i}>{l}</li>
      ))}
    </ol>
  </div>
);

function Sec({ n, title, rule, children }: { n: string; title: string; rule: string; children: ReactNode }) {
  return (
    <section className="v-sec" id={`s${n}`}>
      <p className="v-n">{n}</p>
      <h2>{title}</h2>
      <p className="v-rule">{rule}</p>
      {children}
    </section>
  );
}

const Spec = ({ children, wide }: { children: ReactNode; wide?: boolean }) => (
  <div className={`v-spec${wide ? " v-spec--wide" : ""}`}>{children}</div>
);

/* ================================================================= page == */
export function SystemVisualizer({
  faces = TCG_FACES,
  fontsBase = "/fonts",
  logoBase = "/brand",
  showTokens = true,
}: {
  faces?: FaceStack;
  /** Where the self-hosted woff2 files are served from. */
  fontsBase?: string;
  /** Where the logo SVGs are served from. Set null to draw labelled boxes. */
  logoBase?: string | null;
  /** The full 65-row token manifest. Off for a shorter page. */
  showTokens?: boolean;
}) {
  const [w, setW] = useState(0);
  const [grid, setGrid] = useState(false);

  useEffect(() => {
    const read = () => setW(window.innerWidth);
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);

  const band = w >= 1280 ? "wide" : w >= 1024 ? "desktop" : w >= 768 ? "tablet" : "phone";
  const cols = S.GRID.cols[band];
  const gap = S.GRID.gapPx[band];
  const margin = S.GRID.marginPx[band];
  const colW = w ? (Math.min(w, S.GRID.max) - 2 * margin - (cols - 1) * gap) / cols : 0;

  return (
    <div className="v-root">
      <style>{fontsCss(fontsBase)}</style>
      <style>{tokensCss(faces)}</style>
      <style>{gridCss()}</style>
      <style>{CHROME}</style>

      {grid && (
        <div className="v-overlay" aria-hidden="true">
          <div className="shell grid">
            {Array.from({ length: cols }, (_, i) => (
              <i key={i} />
            ))}
          </div>
        </div>
      )}

      <header className="v-bar">
        <div className="v-id">
          {/* THE PAGE THAT SAYS "NEVER RETYPE THE NAME" MUST NOT RETYPE IT.
              This header set TCG as type, which is the first law in section 15
              broken by the page that states it. It is the file now. */}
          {logoBase ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="v-id-mark" src={`${logoBase}/tcg-icon.svg`} alt="" />
          ) : null}
          <b>{logoBase ? <span className="u-sr-only">TCG</span> : "TCG"}</b>
          <span>design system</span>
        </div>
        <dl className="v-readout">
          {[
            ["Width", w ? `${w}px` : "—"],
            ["Band", band],
            ["Columns", cols],
            ["Margin", `${margin}px`],
            ["Gutter", `${gap}px`],
            ["Column", w ? `${Math.round(colW)}px` : "—"],
          ].map(([k, v]) => (
            <div key={k as string}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <button type="button" className="v-btn" onClick={() => setGrid((g) => !g)} aria-pressed={grid}>
          {grid ? "Hide grid" : "Show grid"}
        </button>
      </header>

      <main className="shell v-main">
        <div className="v-top">
          <h1>The rules</h1>
          <p className="v-lede">
            Every number this design is allowed to use. Grid, spacing, type scale and
            card ratios are the New&nbsp;Yorker&rsquo;s, mapped onto TCG&rsquo;s own tokens;
            ink, face, line, radius, surface and motion are TCG. If a value is not on
            this page it does not exist.
          </p>
          <p className="v-note">
            This page carries no stylesheet. Its <code>:root</code> is generated from{" "}
            <code>lib/design/system.ts</code> by <code>tokensCss()</code>, so it renders
            the system itself rather than one build&rsquo;s copy of it.
          </p>
        </div>

        {/* ------------------------------------------------------ process */}
        <Sec n="00" title="The order of work" rule="Design in this order. Out of order is what causes the redo.">
          <Table rows={S.PROCESS as unknown as Record<string, unknown>[]} />
          <Laws items={S.NON_NEGOTIABLE} head="Non-negotiable" />
        </Sec>

        {/* --------------------------------------------------------- grid */}
        <Sec
          n="01"
          title="Grid and columnation"
          rule="Four columns on a phone, twelve from 768 up. The gutter and the margin are spacing tokens, never numbers of their own."
        >
          <Spec wide>
            <div className="grid v-gridspec">
              {Array.from({ length: cols }, (_, i) => (
                <i key={i}>{i + 1}</i>
              ))}
            </div>
          </Spec>
          <Table rows={S.BANDS as unknown as Record<string, unknown>[]} />
          <Table rows={S.SPANS as unknown as Record<string, unknown>[]} />
          <p className="v-note">
            The reference&rsquo;s 16 / 24 / 32 gutter is exactly <code>--s2 / --s3 / --s4</code>,
            and its 24 / 48 / 64 margin is exactly <code>--s3 / --s5 / --s6</code>. The
            columnation drops onto the spacing scale without inventing a value. The rail
            is {S.GRID.max}px, TCG&rsquo;s own, against the reference&rsquo;s {S.GRID.ny.max}.
          </p>
        </Sec>

        {/* -------------------------------------------------------- space */}
        <Sec n="02" title="Space" rule="Eight steps. Everything between two things is one of them.">
          <Spec>
            {S.SPACE.map((s) => (
              <div className="v-bar-row" key={s.tok}>
                <code>{s.tok}</code>
                <i style={{ width: `var(${s.tok})` }} />
                <span>{s.px}px</span>
              </div>
            ))}
          </Spec>
          <Table rows={S.SPACE as unknown as Record<string, unknown>[]} />
          <p className="v-note v-note--warn">
            Rejected, and not to be reintroduced: {S.SPACE_REJECTED.join("px, ")}px.
          </p>
        </Sec>

        {/* --------------------------------------------------------- type */}
        <Sec n="03" title="Type" rule="Two faces. Eleven sizes. Line height is a function of size, not a choice.">
          <Spec>
            {S.TYPE.map((t) => (
              <p
                key={t.tok}
                className="v-type"
                style={{
                  fontFamily: `var(--${t.face})`,
                  fontSize: `var(${t.tok})`,
                  lineHeight: t.lh,
                  fontWeight: t.face === "head" ? 700 : 400,
                  letterSpacing: t.face === "head" ? "var(--track-head)" : undefined,
                }}
              >
                <span>{t.tok}</span>A Bathurst business, found.
              </p>
            ))}
          </Spec>
          <Table rows={S.FACES as unknown as Record<string, unknown>[]} />
          <Table rows={S.TYPE as unknown as Record<string, unknown>[]} />
          <Table rows={S.LEADING as unknown as Record<string, unknown>[]} />
          <Table rows={S.MEASURE as unknown as Record<string, unknown>[]} />
        </Sec>

        {/* ------------------------------------------------------- colour */}
        <Sec n="04" title="Colour" rule="One ink, one paper, one state colour. Orange means operable and nothing else.">
          <Spec>
            <div className="v-swatches">
              {S.PALETTE.map((c) => (
                <figure key={c.tok}>
                  <i style={{ background: `var(${c.tok})` }} />
                  <figcaption>
                    <b>{c.name}</b>
                    <code>{c.tok}</code>
                    <code>{c.hex}</code>
                  </figcaption>
                </figure>
              ))}
            </div>
            <div className="v-tints">
              {S.TINTS.map((t) => (
                <div key={t.tok}>
                  <i style={{ background: `var(${t.tok})` }} />
                  <code>{t.tok}</code>
                </div>
              ))}
            </div>
          </Spec>
          <div className="v-scroll">
            <table className="v-table">
              <thead>
                <tr>
                  <th></th>
                  <th>Pairing</th>
                  <th>Ratio</th>
                  <th>Needs</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {S.CONTRAST.map((c) => {
                  const v = ratio(c.fg, c.bg);
                  const ok = v != null && v >= c.need;
                  return (
                    <tr key={c.fg + c.bg + c.need}>
                      <td data-h="">
                        <span className="v-chip" style={{ background: `var(${c.bg})`, color: `var(${c.fg})` }}>
                          Aa
                        </span>
                      </td>
                      <td data-h="Pairing">
                        {c.what}
                        <small>
                          <code>{c.fg}</code> on <code>{c.bg}</code>
                          {c.note ? ` — ${c.note}` : ""}
                        </small>
                      </td>
                      <td data-h="Ratio">{v ? `${v.toFixed(2)}:1` : "—"}</td>
                      <td data-h="Needs">{c.need.toFixed(1)}:1</td>
                      <td data-h="">
                        <b className={`v-v v-v--${ok ? "pass" : c.advisory ? "flag" : "fail"}`}>
                          {ok ? "PASS" : c.advisory ? "FLAG" : "FAIL"}
                        </b>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Sec>

        {/* ------------------------------------------- line and separator */}
        <Sec
          n="05"
          title="Line and separator"
          rule="Weight says scope, not importance. A boundary gets one device — a rule or space, never both."
        >
          <Spec>
            {S.SEPARATORS.map((s) => (
              <div className="v-rule-row" key={s.tok}>
                <i style={{ height: `var(${s.tok})` }} />
                <code>{s.tok}</code>
                <span>{s.job}</span>
              </div>
            ))}
          </Spec>
          <Spec wide>
            <div className="v-ruled">
              {["Between two items", "the rule is vertical", "and it turns on a phone"].map((t) => (
                <div key={t}>
                  <div className="v-plate" />
                  <p className="v-kick">Rubric</p>
                  <h5>{t}</h5>
                  <p className="v-dek">
                    A column rule stops short at top and bottom so it never crosses a
                    module&rsquo;s own rule.
                  </p>
                </div>
              ))}
            </div>
          </Spec>
          <Table rows={S.SEPARATORS as unknown as Record<string, unknown>[]} />
          <Laws items={S.SEPARATOR_LAWS} />
          <Laws items={S.LINE_LAWS} head="Line" />
        </Sec>

        {/* ------------------------------------------------------- radius */}
        <Sec n="06" title="Radius" rule="Six values. Nothing in this system has a square corner.">
          <Spec>
            <div className="v-radii">
              {S.RADII.map((r) => (
                <figure key={r.tok}>
                  <i style={{ borderRadius: `var(${r.tok})` }} />
                  <figcaption>
                    <code>{r.tok}</code>
                    <b>{r.px}px</b>
                  </figcaption>
                </figure>
              ))}
            </div>
          </Spec>
          <Table rows={S.RADII as unknown as Record<string, unknown>[]} />
        </Sec>

        {/* ------------------------------------------------------ surface */}
        <Sec n="07" title="Surface" rule="One background: paper. No block of colour is a surface.">
          <Table rows={S.SURFACES as unknown as Record<string, unknown>[]} />
          <Laws items={S.SURFACE_LAWS} />
          <h4 className="v-h4">Shipped fills still to move to paper</h4>
          <Table rows={S.FLAT_EXCEPTIONS as unknown as Record<string, unknown>[]} />
          <Table rows={S.SHADOWS as unknown as Record<string, unknown>[]} />
        </Sec>

        {/* ------------------------------------------------------- ground */}
        <Sec n="08" title="Ground" rule="The dither is the one patterned surface. Six steps, one source, no instance gets colours of its own.">
          <Spec>
            <ol className="v-dither">
              {S.DITHER.palette.map((c, i) => (
                <li key={c}>
                  <i style={{ background: c }} />
                  <code>{c}</code>
                  <span>{i === 0 ? "--wave-paper" : i === 2 ? "--wave-ink" : i === 5 ? "the ink" : `step ${i + 1}`}</span>
                </li>
              ))}
            </ol>
          </Spec>
          <p className="v-note">
            The ground itself is a WebGL canvas and is not in this file. One source:{" "}
            <code>{S.DITHER.source}</code>.
          </p>
          <Table rows={S.DITHER.settings as unknown as Record<string, unknown>[]} />
          <Table rows={S.DITHER.uses as unknown as Record<string, unknown>[]} />
          <Laws items={S.DITHER_LAWS} />
        </Sec>

        {/* ------------------------------------------------------- motion */}
        <Sec n="09" title="Motion" rule="Two durations, two curves. One motion style for the whole build.">
          <Table rows={S.MOTION as unknown as Record<string, unknown>[]} />
          <Laws items={S.MOTION_LAWS} />
        </Sec>

        {/* --------------------------------------------------------- card */}
        <Sec n="10" title="Card" rule="Two cards, and the only difference is whether a box is drawn round them.">
          <Spec wide>
            <div className="v-cards">
              <article className="v-card v-card--framed">
                <div className="v-plate" />
                <h5>Framed</h5>
                <p className="v-dek">
                  Double stroke, {S.RADII.find((r) => r.tok === "--r-frame")?.px}px radius,{" "}
                  {S.SPACE.find((s) => s.tok === "--s3")?.px}px of padding.
                </p>
              </article>
              <article className="v-card v-card--bare">
                <div className="v-plate" />
                <p className="v-kick">Rubric</p>
                <h5>Unboxed</h5>
                <p className="v-dek">No frame, no padding. A rule over the top, and the gutter beside it.</p>
              </article>
            </div>
          </Spec>
          <p className="v-note">
            The framed specimen draws its double stroke with two box-shadows. The build
            draws it as SVG through a grunge filter so it prints like ink — a shadow
            cannot be filtered, which is the whole reason the real one exists.
          </p>
          <Table rows={S.CARD_VARIANTS as unknown as Record<string, unknown>[]} />
          <Table rows={S.CARD_ANATOMY as unknown as Record<string, unknown>[]} />
          <Table rows={S.CARD_RATIOS as unknown as Record<string, unknown>[]} />
          <Table rows={S.CARD_WIDTHS as unknown as Record<string, unknown>[]} />
          <Laws items={S.CARD_LAWS} />
        </Sec>

        {/* ---------------------------------------------------- editorial */}
        <Sec
          n="11"
          title="Editorial modules"
          rule="Every item is the same five parts in a different arrangement, and nothing is a box."
        >
          <Table rows={S.ED_PARTS as unknown as Record<string, unknown>[]} />
          <Table rows={S.ED_MODULES as unknown as Record<string, unknown>[]} />
          <Laws items={S.ED_LAWS} />
          <h4 className="v-h4">The scribble</h4>
          <Table rows={S.SCRIBBLE as unknown as Record<string, unknown>[]} />
          <Laws items={S.SCRIBBLE_LAWS} />
        </Sec>

        {/* ---------------------------------------------------- row, band */}
        <Sec n="12" title="Row" rule="A row ends at the screen, not at the rail. The cut is the signal that there are more.">
          <Laws items={S.ROW_LAWS} />
        </Sec>
        <Sec n="13" title="Band" rule="A band is one idea, and it takes its content's height.">
          <Laws items={S.BAND_LAWS} />
        </Sec>

        {/* ------------------------------------------------------ control */}
        <Sec n="14" title="Control" rule="Every CTA is an outline. All seven states are designed before a page uses one.">
          <Spec>
            <div className="v-ctas">
              <button type="button" className="v-cta v-cta--primary">Book a Consultation</button>
              <button type="button" className="v-cta">Secondary</button>
              <button type="button" className="v-cta v-cta--sm">Small</button>
              <button type="button" className="v-cta" aria-disabled="true">Disabled</button>
            </div>
          </Spec>
          <p className="v-note">
            Hover and focus them. The build&rsquo;s own control additionally sprouts its
            heavy outline from several points and tumbles its label to a twin — that is
            an SVG path animation and lives in <code>components/tcg/cta.tsx</code>.
          </p>
          <Table rows={S.CONTROL_SPEC as unknown as Record<string, unknown>[]} />
          <Table rows={S.CONTROL_STATES as unknown as Record<string, unknown>[]} />
          <Laws items={S.CONTROL_LAWS} />
          <Laws items={S.ICON_LAWS} head="Icons" />
        </Sec>

        {/* ---------------------------------------------------------- logo */}
        <Sec
          n="15"
          title="Logo"
          rule="Six forms and a favicon, each for one shape of space. Pick by the space, never by habit, and never redraw one."
        >
          <Spec wide>
            <div className="v-logos">
              {S.LOGOS.map((l) => {
                const here = logoBase && l.file.startsWith("brand/");
                return (
                  <figure key={l.id}>
                    <div
                      className={`v-logo${here ? "" : " v-logo--none"}`}
                      style={{ aspectRatio: `${l.w} / ${l.h}` }}
                    >
                      {here && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={`${logoBase}/${l.file.slice(6).split(" ")[0]}`} alt="" />
                      )}
                    </div>
                    <figcaption>
                      <b>{l.form}</b>
                      <code>{l.r}</code>
                      {!here && <em>not in this build</em>}
                      <span>{l.use}</span>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </Spec>
          <Table rows={S.LOGOS as unknown as Record<string, unknown>[]} />
          <Laws items={S.LOGO_LAWS} />
        </Sec>

        {showTokens && (
          <Sec n="16" title="The token manifest" rule="Every token the checker resolves. A token not here is not in the system.">
            <Table rows={S.MANIFEST as unknown as Record<string, unknown>[]} />
          </Sec>
        )}

        <footer className="v-foot">
          <p>
            Rules in <code>lib/design/system.ts</code>. Stylesheet from{" "}
            <code>lib/design/tokens.ts</code>. This page in{" "}
            <code>lib/design/SystemVisualizer.tsx</code>. Three files, no other
            dependency.
          </p>
        </footer>
      </main>
    </div>
  );
}

/* ---------------------------------------------------------------- chrome -- */
/* The visualizer's own layout. It takes every colour, size, space, radius and
   line from the tokens above, so it cannot quietly invent a second design
   while describing the first. */
const CHROME = `
.v-root { background: var(--sea); color: var(--steel); font: 400 var(--t-body)/1.6 var(--body); }
.v-root *, .v-root *::before, .v-root *::after { box-sizing: border-box; }
.v-root h1, .v-root h2, .v-root h4, .v-root h5 { font-family: var(--head); font-weight: 700; letter-spacing: var(--track-head); margin: 0; }
.v-root p { margin: 0; }
.v-root code { font-size: var(--t-caption); background: var(--steel-06); border-radius: var(--r-inner); padding: 2px 6px; }

.v-bar { position: sticky; top: 0; z-index: 90; display: flex; align-items: center; gap: var(--s3);
  flex-wrap: wrap; padding: var(--s2) var(--grid-margin); background: var(--sea);
  border-bottom: var(--hairline) solid var(--steel-20); }
.v-id { margin-right: auto; display: grid; grid-template-columns: auto minmax(0, 1fr);
  grid-template-rows: auto auto; column-gap: var(--s1); align-items: center; }
.v-id-mark { grid-row: 1 / 3; width: var(--s5); height: var(--s5); display: block; }
.v-id b { grid-column: 2; align-self: end; }
.v-id span { grid-column: 2; align-self: start; }
.u-sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0; }
.v-id b { font: 700 var(--t-h5)/1.2 var(--head); }
.v-id b:has(.u-sr-only) { display: none; }
.v-id span { font-size: var(--t-micro); color: var(--steel-70); text-transform: uppercase; letter-spacing: .08em; }
.v-readout { display: flex; gap: var(--s3); margin: 0; overflow-x: auto; scrollbar-width: none; }
.v-readout::-webkit-scrollbar { display: none; }
.v-readout div { flex: none; }
.v-readout dt { font-size: var(--t-micro); color: var(--steel-70); text-transform: uppercase; letter-spacing: .08em; }
.v-readout dd { margin: 0; font: 700 var(--t-small)/1.2 var(--head); font-variant-numeric: tabular-nums; }

.v-btn, .v-cta { font: 500 16px/1 var(--body); color: var(--ink); background: transparent; cursor: pointer;
  border: var(--outer-stroke) solid currentColor; border-radius: var(--r-btn); padding: var(--cta-pad, 16px); }
.v-btn { font-size: var(--t-small); padding: 12px; color: var(--orange); }
.v-cta--primary { color: var(--orange); }
.v-cta--sm { font-size: 14px; padding: 12px; }
.v-cta[aria-disabled="true"] { color: var(--steel-35); cursor: not-allowed; }
.v-cta:hover, .v-cta:focus-visible, .v-btn:hover, .v-btn:focus-visible { color: var(--orange); outline: none; }
.v-cta[aria-disabled="true"]:hover { color: var(--steel-35); }
.v-ctas { display: flex; flex-wrap: wrap; gap: var(--s3); align-items: center; }

.v-overlay { position: fixed; inset: 0; z-index: 95; pointer-events: none; }
.v-overlay .shell { height: 100%; }
.v-overlay i { background: var(--steel-12); border-inline: var(--hairline) solid var(--steel-35); }

.v-main { padding-block: var(--s6) var(--s7); }
.v-top { display: grid; gap: var(--s3); padding-bottom: var(--s6); border-bottom: var(--rule-sec) solid var(--steel); }
.v-top h1 { font-size: var(--t-h1); line-height: 1.04; }
.v-lede { font-size: var(--t-lede); line-height: 1.55; color: var(--steel-70); max-width: 54ch; }
.v-note { font-size: var(--t-small); line-height: 1.55; color: var(--steel-70); max-width: 72ch; }
.v-note--warn { border-left: var(--rule-sec) solid var(--orange); padding-left: var(--s2); color: var(--steel); }

.v-sec { display: grid; gap: var(--s3); padding-top: var(--s6); margin-top: var(--s6);
  border-top: var(--hairline) solid var(--steel-20); scroll-margin-top: 120px; }
.v-n { font: 700 var(--t-h4)/1 var(--head); color: var(--steel-35); }
.v-sec h2 { font-size: var(--t-h2); line-height: 1.06; }
.v-rule { font-size: var(--t-lede); line-height: 1.55; color: var(--steel-70); max-width: 54ch; }
.v-h4 { font-size: var(--t-h5); margin-top: var(--s2); }

.v-scroll { overflow-x: auto; }
.v-table { width: 100%; border-collapse: collapse; font-size: var(--t-small); line-height: 1.5; text-align: left; }
.v-table th { font: 500 var(--t-micro)/1.3 var(--body); text-transform: uppercase; letter-spacing: .08em;
  color: var(--steel-70); padding: 0 var(--s2) var(--s1) 0; border-bottom: var(--rule-mod) solid var(--steel); white-space: nowrap; }
.v-table td { padding: var(--s2) var(--s2) var(--s2) 0; border-bottom: var(--hairline) solid var(--steel-20); vertical-align: top; }
.v-table small { display: block; margin-top: var(--s1); font-size: var(--t-caption); color: var(--steel-70); }

.v-laws { border-top: var(--rule-mod) solid var(--steel); padding-top: var(--s2); display: grid; gap: var(--s2); }
.v-laws h4 { font-size: var(--t-h5); }
.v-laws ol { margin: 0; padding: 0; list-style: none; counter-reset: law; display: grid; gap: var(--s2); }
.v-laws li { counter-increment: law; display: grid; grid-template-columns: 3ch minmax(0,1fr); gap: var(--s2);
  font-size: var(--t-small); line-height: 1.55; max-width: 86ch; }
.v-laws li::before { content: counter(law, decimal-leading-zero); font: 700 var(--t-caption)/1.6 var(--head); color: var(--steel-35); }

.v-spec { display: grid; gap: var(--s3); padding-top: var(--s3); border-top: var(--rule-mod) solid var(--steel); }
.v-spec--wide { overflow: hidden; }
.v-gridspec i { background: var(--steel-12); border-radius: var(--r-inner); min-height: 72px;
  display: grid; place-items: center; font: 500 var(--t-caption)/1 var(--body); font-style: normal; color: var(--steel-70); }

.v-bar-row { display: grid; grid-template-columns: 7ch minmax(0,1fr) 6ch; align-items: center; gap: var(--s2); font-size: var(--t-caption); }
.v-bar-row i { height: var(--s3); background: var(--steel); border-radius: var(--r-inner); }
.v-bar-row span { color: var(--steel-70); font-variant-numeric: tabular-nums; }

.v-type { display: flex; align-items: baseline; gap: var(--s3); }
.v-type > span { flex: none; width: 11ch; font: 400 var(--t-caption)/1 var(--body); letter-spacing: 0; color: var(--steel-70); }

.v-swatches { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px,1fr)); gap: var(--s3); }
.v-swatches figure { margin: 0; display: grid; gap: var(--s2); }
.v-swatches i { height: 88px; border-radius: var(--r-card); box-shadow: inset 0 0 0 var(--hairline) var(--steel-20); }
.v-swatches figcaption { display: grid; gap: 4px; justify-items: start; }
.v-swatches b { font: 700 var(--t-h5)/1.2 var(--head); }
.v-tints { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px,1fr)); gap: var(--s2); }
.v-tints i { display: block; height: var(--s4); border-radius: var(--r-inner); box-shadow: inset 0 0 0 var(--hairline) var(--steel-20); margin-bottom: 4px; }
.v-chip { display: inline-grid; place-items: center; width: var(--s5); height: var(--s4); border-radius: var(--r-inner);
  font: 700 var(--t-small)/1 var(--head); box-shadow: inset 0 0 0 var(--hairline) var(--steel-20); }
.v-v { font: 500 var(--t-micro)/1 var(--body); letter-spacing: .08em; padding: 6px var(--s1); border-radius: var(--r-pill); white-space: nowrap; }
.v-v--pass { color: var(--green); box-shadow: inset 0 0 0 var(--hairline) var(--green); }
.v-v--fail { color: var(--orange); box-shadow: inset 0 0 0 var(--hairline) var(--orange); }
.v-v--flag { color: var(--steel-70); box-shadow: inset 0 0 0 var(--hairline) var(--steel-35); }

.v-rule-row { display: grid; grid-template-columns: minmax(0,1fr) 15ch minmax(0,1.2fr); align-items: center; gap: var(--s3); font-size: var(--t-caption); }
.v-rule-row i { display: block; width: 100%; background: var(--steel); }
.v-rule-row span { color: var(--steel-70); }

.v-ruled { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); column-gap: var(--s5); }
.v-ruled > div { position: relative; display: grid; gap: var(--s1); align-content: start; min-width: 0; }
.v-ruled > div::before { content: ""; position: absolute; left: calc(-1 * var(--s5) / 2); top: 0; bottom: 0;
  width: var(--hairline); background: var(--steel-20); }
.v-ruled > :first-child::before { content: none; }

.v-radii { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px,1fr)); gap: var(--s3); }
.v-radii figure { margin: 0; display: grid; gap: var(--s2); }
.v-radii i { display: block; height: 84px; background: var(--steel-12); box-shadow: inset 0 0 0 var(--outer-stroke) var(--steel); }
.v-radii figcaption { display: grid; gap: 4px; justify-items: start; font-size: var(--t-caption); }

.v-dither { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px,1fr)); gap: var(--s2); margin: 0; padding: 0; list-style: none; }
.v-dither li { display: grid; gap: 4px; justify-items: start; font-size: var(--t-micro); color: var(--steel-70); }
.v-dither i { display: block; width: 100%; height: var(--s5); border-radius: var(--r-inner); box-shadow: inset 0 0 0 var(--hairline) var(--steel-20); }

.v-plate { aspect-ratio: 4 / 3; border-radius: var(--r-art); background: linear-gradient(150deg, var(--wave-paper), var(--wave-ink)); }
.v-kick { font-size: var(--t-micro); font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: var(--steel-70); }
.v-dek { font-size: var(--t-small); line-height: 1.55; color: var(--steel-70); }
.v-ruled h5, .v-card h5 { font-size: var(--t-h5); line-height: 1.2; letter-spacing: 0; }

.v-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 320px)); gap: var(--s4); }
.v-card { display: grid; gap: var(--s2); align-content: start; }
.v-card--framed { padding: var(--s3); border-radius: var(--r-frame);
  box-shadow: 0 0 0 var(--outer-stroke) var(--steel), 0 0 0 calc(var(--outer-stroke) + var(--gap)) var(--sea), 0 0 0 calc(var(--outer-stroke) + var(--gap) + var(--inner-stroke)) var(--steel); }
.v-card--bare { position: relative; padding-top: var(--s2); }
.v-card--bare::before { content: ""; position: absolute; inset: 0 0 auto; height: var(--rule-mod); background: var(--steel); }

.v-logos { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px,1fr)); gap: var(--s4); }
/* PIN THE COLUMN. A figure here is a grid holding an SVG whose intrinsic
   width is 1032 or 1630px; an implicit \`auto\` column sizes to that
   max-content and the mark paints clean across its neighbour. Fourth time
   this trap has been hit in this build - pin every grid that holds a plate. */
.v-logos figure { margin: 0; display: grid; grid-template-columns: minmax(0, 1fr);
  gap: var(--s2); align-content: start; min-width: 0; }
/* NO PADDING. The plate IS the mark's viewBox, which is the one thing this
   specimen exists to show. Padded, a 5.66:1 plate in a 260px column is 46px
   tall and 48px of that is padding, so the mark had nowhere to go and the
   box clipped. Clear space is a RULE in the table below, not a margin drawn
   here. */
.v-logo { display: grid; grid-template-columns: minmax(0, 1fr); place-items: center;
  padding: 0; min-width: 0; overflow: hidden;
  box-shadow: inset 0 0 0 var(--hairline) var(--steel-20); border-radius: var(--r-art); }
.v-logo img { width: 100%; height: 100%; object-fit: contain; }
/* AN EMPTY PLATE IS DASHED AND CARRIES NO LABEL. The house convention: a
   dashed box can never be mistaken for a card, which in this system is a
   hairline. The label went in the caption because a 12.61:1 plate 20px tall
   cannot hold a line of type - the ratio is the point, so the ratio wins. */
.v-logo--none { box-shadow: none; border: var(--hairline) dashed var(--steel-35); }
.v-logos em { font: 500 var(--t-micro)/1 var(--body); font-style: normal;
  text-transform: uppercase; letter-spacing: .08em; color: var(--steel-35); }
.v-logos figcaption { display: grid; gap: 4px; justify-items: start; }
.v-logos b { font: 700 var(--t-h5)/1.2 var(--head); }
.v-logos span { font-size: var(--t-caption); line-height: 1.5; color: var(--steel-70); }

.v-foot { margin-top: var(--s7); padding-top: var(--s3); border-top: var(--rule-sec) solid var(--steel);
  font-size: var(--t-caption); color: var(--steel-70); }

@media (max-width: 767px) {
  .v-table thead { display: none; }
  .v-table, .v-table tbody, .v-table tr, .v-table td { display: block; width: 100%; }
  .v-table tr { padding: var(--s3) 0; border-bottom: var(--hairline) solid var(--steel-20); }
  .v-table td { padding: 0 0 var(--s1); border: 0; }
  .v-table td[data-h]:not([data-h=""])::before { content: attr(data-h) " · "; font-size: var(--t-micro);
    text-transform: uppercase; letter-spacing: .08em; color: var(--steel-70); }
  .v-type { display: grid; gap: 2px; }
  .v-type > span { width: auto; }
  .v-rule-row { grid-template-columns: minmax(0,1fr) 13ch; }
  .v-rule-row span { grid-column: 1 / -1; }
  /* The column rule turns, it does not disappear. */
  .v-ruled { grid-template-columns: minmax(0,1fr); row-gap: var(--s4); }
  .v-ruled > div::before { left: 0; right: 0; top: calc(-1 * var(--s4) / 2); bottom: auto; width: auto; height: var(--hairline); }
  .v-cards { grid-template-columns: minmax(0,1fr); }
}
`;
