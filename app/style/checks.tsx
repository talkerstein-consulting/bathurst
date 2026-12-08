"use client";

/* ============================================================================
   THE CHECKER.

   Everything here reads the LIVE document. No value is retyped from the
   stylesheet: a token is resolved by measuring a probe, a colour by letting
   the browser resolve it, a ratio by computing it. If app/globals.css drifts
   from lib/design/system.ts, this page says so in red.

   Portable: it depends on lib/design/system.ts and on nothing else in the
   build.
   ========================================================================== */

import { useCallback, useEffect, useState } from "react";
import {
  CONTRAST,
  DITHER,
  MANIFEST,
  RADIUS_SET,
  SPACE_SET,
  TYPE,
  type TokKind,
} from "@/lib/design/system";

/* ------------------------------------------------------------- colour --- */
export type RGBA = { r: number; g: number; b: number; a: number };

export function parseColor(s: string): RGBA | null {
  if (!s) return null;
  const t = s.trim();
  if (t === "transparent") return { r: 0, g: 0, b: 0, a: 0 };
  const hex = /^#([0-9a-f]{3,8})$/i.exec(t);
  if (hex) {
    let h = hex[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join("");
    const n = parseInt(h.slice(0, 6), 16);
    const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a };
  }
  /* rgb(25 37 74 / .7), rgba(25,37,74,0.7), color(srgb …) all come back from
     getComputedStyle as rgb()/rgba(), so three numbers and an optional alpha
     is enough. */
  const nums = t.match(/-?[\d.]+%?/g);
  if (!nums || nums.length < 3) return null;
  const v = (x: string, max = 255) =>
    x.endsWith("%") ? (parseFloat(x) / 100) * max : parseFloat(x);
  return {
    r: v(nums[0]),
    g: v(nums[1]),
    b: v(nums[2]),
    a: nums[3] === undefined ? 1 : v(nums[3], 1),
  };
}

/** Lay `fg` over an opaque `bg`. A tint is only ever read through its ground. */
export function flatten(fg: RGBA, bg: RGBA): RGBA {
  const a = fg.a;
  return {
    r: fg.r * a + bg.r * (1 - a),
    g: fg.g * a + bg.g * (1 - a),
    b: fg.b * a + bg.b * (1 - a),
    a: 1,
  };
}

function lum({ r, g, b }: RGBA) {
  const f = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function contrast(fgRaw: string, bgRaw: string): number | null {
  const fg = parseColor(fgRaw);
  const bg = parseColor(bgRaw);
  if (!fg || !bg) return null;
  const B = bg.a < 1 ? flatten(bg, { r: 255, g: 255, b: 255, a: 1 }) : bg;
  const F = flatten(fg, B);
  const [l1, l2] = [lum(F), lum(B)].sort((a, b) => b - a);
  return (l1 + 0.05) / (l2 + 0.05);
}

/* -------------------------------------------------------------- probes --- */
/* A token is NOT read with getPropertyValue: clamp(), min() and var() come
   back as written, not as the number the page is actually using. Each one is
   resolved by putting it on a real element and measuring what the browser did
   with it. */
function makeProbe() {
  const host = document.createElement("div");
  host.setAttribute("aria-hidden", "true");
  host.style.cssText =
    "position:absolute;left:-9999px;top:0;width:1200px;visibility:hidden;pointer-events:none;contain:strict";
  const el = document.createElement("div");
  el.textContent = "M";
  host.appendChild(el);
  document.body.appendChild(host);
  return { host, el };
}

export function resolveToken(
  el: HTMLElement,
  tok: string,
  kind: TokKind,
): { px: number | null; raw: string } {
  const root = getComputedStyle(document.documentElement);
  const raw = root.getPropertyValue(tok).trim();
  if (kind === "raw") return { px: null, raw };
  if (kind === "color") {
    el.style.cssText = "";
    el.style.color = `var(${tok})`;
    return { px: null, raw: getComputedStyle(el).color };
  }
  if (kind === "font") {
    el.style.cssText = "";
    el.style.fontSize = `var(${tok})`;
    return { px: parseFloat(getComputedStyle(el).fontSize), raw };
  }
  el.style.cssText = "";
  el.style.width = `var(${tok})`;
  return { px: parseFloat(getComputedStyle(el).width), raw };
}

export type Live = {
  w: number;
  band: string;
  tokens: Record<string, { px: number | null; raw: string; group: string }>;
};

/** Everything the page shows about itself, re-read on every resize. */
export function useLive(): Live | null {
  const [live, setLive] = useState<Live | null>(null);

  useEffect(() => {
    const { host, el } = makeProbe();
    const read = () => {
      const tokens: Live["tokens"] = {};
      for (const m of MANIFEST) {
        const { px, raw } = resolveToken(el, m.tok, m.kind);
        tokens[m.tok] = { px, raw, group: m.group };
      }
      const w = window.innerWidth;
      const band =
        w >= 1280 ? "wide" : w >= 1024 ? "desktop" : w >= 768 ? "tablet" : "phone";
      setLive({ w, band, tokens });
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(document.documentElement);
    return () => {
      ro.disconnect();
      host.remove();
    };
  }, []);

  return live;
}

/* ------------------------------------------------------------- results --- */
export type Result = {
  id: string;
  what: string;
  got: string;
  want: string;
  verdict: "pass" | "fail" | "flag";
};

const near = (a: number, b: number, tol = 0.6) => Math.abs(a - b) <= tol;

/** The token and scale checks. Everything a stylesheet can be wrong about. */
export function runTokenChecks(live: Live): Result[] {
  const out: Result[] = [];
  const T = live.tokens;

  /* C01 — every declared token exists. */
  for (const m of MANIFEST) {
    const t = T[m.tok];
    const missing = !t || (t.px === null && !t.raw);
    out.push({
      id: `C01 ${m.tok}`,
      what: `${m.tok} is declared`,
      got: missing ? "missing" : t.px !== null ? `${t.px}px` : t.raw.slice(0, 44),
      want: "declared on :root",
      verdict: missing ? "fail" : "pass",
    });
  }

  /* C02 — every space token lands on the scale. */
  for (const tok of ["--gap", "--s1", "--s2", "--s3", "--s4", "--s5", "--s6", "--s7", "--gut", "--col-gap"]) {
    const px = T[tok]?.px;
    if (px == null) continue;
    const ok = SPACE_SET.some((s) => near(px, s, 0.5));
    out.push({
      id: `C02 ${tok}`,
      what: `${tok} is on the space scale`,
      got: `${px}px`,
      want: SPACE_SET.join(" / "),
      verdict: ok ? "pass" : "flag",
    });
  }

  /* C03 — every radius lands on the radius set. */
  for (const tok of ["--r-frame", "--r-card", "--r-btn", "--r-art", "--r-inner", "--r-pill"]) {
    const px = T[tok]?.px;
    if (px == null) continue;
    const ok = RADIUS_SET.some((r) => near(px, r, 0.5));
    out.push({
      id: `C03 ${tok}`,
      what: `${tok} is on the radius set`,
      got: `${px}px`,
      want: RADIUS_SET.join(" / "),
      verdict: ok ? "pass" : "fail",
    });
  }

  /* C04 — the type scale never goes back up as it goes down the list. */
  let prev = Infinity;
  for (const t of TYPE) {
    const px = T[t.tok]?.px;
    if (px == null) continue;
    const ok = px <= prev + 0.01;
    out.push({
      id: `C04 ${t.tok}`,
      what: `${t.tok} is not larger than the step above it`,
      got: `${px}px`,
      want: prev === Infinity ? "the largest" : `<= ${prev}px`,
      verdict: ok ? "pass" : "fail",
    });
    prev = px;
  }

  /* C05 — the contrast table. */
  for (const c of CONTRAST) {
    const fg = T[c.fg]?.raw ?? "";
    const bg = T[c.bg]?.raw ?? "";
    const r = contrast(fg, bg);
    out.push({
      id: `C05 ${c.fg} on ${c.bg}`,
      what: `${c.what} — ${c.fg} on ${c.bg}`,
      got: r ? `${r.toFixed(2)}:1` : "unreadable",
      want: `>= ${c.need.toFixed(1)}:1`,
      verdict:
        r == null ? "fail" : r >= c.need ? "pass" : c.advisory ? "flag" : "fail",
    });
  }

  /* C06 — the dither palette and its CSS mirror have not drifted apart.
     --wave-paper and --wave-ink are copies of two steps of the palette, kept
     in globals.css because the loading state cannot read a TS file. A copy
     that nothing checks is a copy that goes stale. */
  for (const [tok, step] of [
    ["--wave-paper", 0],
    ["--wave-ink", 2],
  ] as const) {
    const want = DITHER.palette[step];
    const got = T[tok]?.raw ?? "";
    const a = parseColor(got);
    const b = parseColor(want);
    const same =
      !!a &&
      !!b &&
      Math.abs(a.r - b.r) < 2 &&
      Math.abs(a.g - b.g) < 2 &&
      Math.abs(a.b - b.b) < 2;
    out.push({
      id: `C06 ${tok}`,
      what: `${tok} still mirrors dither step ${step + 1}`,
      got: got || "missing",
      want,
      verdict: same ? "pass" : "fail",
    });
  }

  /* C07 — the page is not wider than the window. */
  const de = document.documentElement;
  const over = de.scrollWidth - de.clientWidth;
  out.push({
    id: "C07 overflow",
    what: "The document does not scroll sideways",
    got: over > 1 ? `${over}px over` : "none",
    want: "0px",
    verdict: over > 1 ? "fail" : "pass",
  });

  return out;
}

/* ------------------------------------------------------------ the audit -- */
/* Walks a real subtree and reports every computed value that is not on the
   system. This is the one to point at another page: change the selector. */
export type Finding = { rule: string; value: string; count: number; sample: string };

export function auditSubtree(root: Element, palette: string[]): Finding[] {
  const typeSet = TYPE.map((t) => t.tok);
  const seen = new Map<string, Finding>();
  const add = (rule: string, value: string, sample: string) => {
    const k = rule + "|" + value;
    const f = seen.get(k);
    if (f) f.count++;
    else seen.set(k, { rule, value, count: 1, sample });
  };
  const name = (el: Element) => {
    const c = (el.className + "").split(/\s+/).filter(Boolean)[0];
    return el.tagName.toLowerCase() + (c ? "." + c : "");
  };

  const sizes = new Set<number>();
  const probeHost = makeProbe();
  for (const tok of typeSet) {
    const { px } = resolveToken(probeHost.el, tok, "font");
    if (px != null) sizes.add(Math.round(px * 10) / 10);
  }
  probeHost.host.remove();

  const els = [root, ...root.querySelectorAll("*")];
  for (const el of els) {
    if (el instanceof SVGElement) continue;
    const s = getComputedStyle(el);

    const fs = Math.round(parseFloat(s.fontSize) * 10) / 10;
    if (el.textContent?.trim() && ![...sizes].some((x) => near(x, fs, 0.6)))
      add("font-size off the scale", `${fs}px`, name(el));

    for (const r of [s.borderTopLeftRadius, s.borderBottomRightRadius]) {
      const v = parseFloat(r);
      if (v > 0 && !RADIUS_SET.some((x) => near(v, x, 1.5)) && v < 500)
        add("radius off the set", `${v}px`, name(el));
    }

    for (const [k, v] of [
      ["gap", s.rowGap],
      ["gap", s.columnGap],
      ["padding", s.paddingTop],
      ["padding", s.paddingLeft],
    ] as const) {
      const n = parseFloat(v);
      if (n > 0 && !SPACE_SET.some((x) => near(n, x, 0.5)))
        add(`${k} off the scale`, `${n}px`, name(el));
    }

    for (const [k, v] of [
      ["color", s.color],
      ["background", s.backgroundColor],
    ] as const) {
      const p = parseColor(v);
      if (!p || p.a === 0) continue;
      const hit = palette.some((c) => {
        const q = parseColor(c);
        return (
          q &&
          Math.abs(q.r - p.r) < 2 &&
          Math.abs(q.g - p.g) < 2 &&
          Math.abs(q.b - p.b) < 2
        );
      });
      if (!hit) add(`${k} not in the palette`, v, name(el));
    }
  }

  return [...seen.values()].sort((a, b) => b.count - a.count);
}

/* ------------------------------------------------------------- the UI ---- */
export function Verdict({ v }: { v: Result["verdict"] }) {
  return <b className={`sg-v sg-v--${v}`}>{v.toUpperCase()}</b>;
}

export function Checks({ live }: { live: Live }) {
  const [only, setOnly] = useState(true);
  const results = runTokenChecks(live);
  const fails = results.filter((r) => r.verdict !== "pass");
  const shown = only ? fails : results;

  return (
    <div className="sg-checks">
      <div className="sg-tally">
        <span className="sg-v sg-v--pass">
          {results.filter((r) => r.verdict === "pass").length} pass
        </span>
        <span className="sg-v sg-v--fail">
          {results.filter((r) => r.verdict === "fail").length} fail
        </span>
        <span className="sg-v sg-v--flag">
          {results.filter((r) => r.verdict === "flag").length} flag
        </span>
        <button
          type="button"
          className="sg-toggle"
          onClick={() => setOnly((v) => !v)}
        >
          {only ? "Show all" : "Show only what is not passing"}
        </button>
      </div>
      {shown.length === 0 ? (
        <p className="sg-note">Nothing failing. Every token resolves and every pairing clears.</p>
      ) : (
        <table className="sg-table">
          <thead>
            <tr>
              <th>Check</th>
              <th>Got</th>
              <th>Wanted</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id}>
                <td>
                  <code>{r.id}</code>
                  <span className="sg-sub">{r.what}</span>
                </td>
                <td>{r.got}</td>
                <td>{r.want}</td>
                <td>
                  <Verdict v={r.verdict} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export function Audit({ live }: { live: Live }) {
  const [sel, setSel] = useState("[data-spec]");
  const [findings, setFindings] = useState<Finding[] | null>(null);
  const [err, setErr] = useState("");

  const palette = Object.entries(live.tokens)
    .filter(([, v]) => v.group === "colour")
    .map(([, v]) => v.raw)
    .concat(["rgb(255, 255, 255)", "rgb(0, 0, 0)"]);

  const run = useCallback(() => {
    setErr("");
    let roots: Element[] = [];
    try {
      roots = [...document.querySelectorAll(sel)];
    } catch {
      setErr("That is not a selector.");
      return;
    }
    if (!roots.length) {
      setErr("Nothing on this page matches that selector.");
      setFindings(null);
      return;
    }
    const all = roots.flatMap((r) => auditSubtree(r, palette));
    const merged = new Map<string, Finding>();
    for (const f of all) {
      const k = f.rule + "|" + f.value;
      const m = merged.get(k);
      if (m) m.count += f.count;
      else merged.set(k, { ...f });
    }
    setFindings([...merged.values()].sort((a, b) => b.count - a.count));
  }, [sel, palette]);

  return (
    <div className="sg-checks">
      <div className="sg-tally">
        <label className="sg-field">
          <span>Audit</span>
          <input value={sel} onChange={(e) => setSel(e.target.value)} />
        </label>
        <button type="button" className="sg-toggle" onClick={run}>
          Run
        </button>
      </div>
      {err && <p className="sg-note sg-note--fail">{err}</p>}
      {findings && findings.length === 0 && (
        <p className="sg-note">
          Clean. Every size, radius, gap, padding and colour under that selector is on the system.
        </p>
      )}
      {findings && findings.length > 0 && (
        <table className="sg-table">
          <thead>
            <tr>
              <th>Off-system</th>
              <th>Value</th>
              <th>Times</th>
              <th>First seen on</th>
            </tr>
          </thead>
          <tbody>
            {findings.slice(0, 40).map((f) => (
              <tr key={f.rule + f.value}>
                <td>{f.rule}</td>
                <td>
                  <code>{f.value}</code>
                </td>
                <td>{f.count}</td>
                <td>
                  <code>{f.sample}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
