"use client";

/**
 * The hero film's interface layer.
 *
 * Nothing here is baked into the footage: the plate plays underneath and this
 * draws over it. Every panel is pinned inside the lower-left safe box that the
 * three shots were composed to leave empty, so a face is never covered.
 *
 * It is a pure function of the video clock — pass `t` (seconds) and it paints
 * that instant, so a stepped render and live playback agree exactly.
 */

import { MapPin, Navigation, Star, ShoppingBag, Check } from "lucide-react";

export const RUNTIME = 10.933333;

const QUERY = "best kosher bagels toronto";
const TYPE_FROM = 0.4;
const TYPE_TO = 1.6;

/**
 * in, out — the cut is kitchen 0–3.6, storefront 3.6–6.06, counter 6.06–11.08.
 * One modal is on screen at a time: each clears before the next arrives.
 */
const BEATS = {
  search: [0.25, 1.95],
  result: [2.15, 3.5],
  maps: [3.95, 5.75],
  notice: [6.3, 9.1],
  rating: [9.35, 10.55],
} as const;

/** The rating beat: how far apart the stars land, and how long each takes. */
const STAR_STEP = 0.13;
const STAR_POP = 0.3;

/** Within `notice`, the payment replaces the order rather than stacking on it. */
const PAID_AT = 7.8;

const STACK = [
  {
    id: "order",
    icon: <ShoppingBag className="size-[1.1em]" strokeWidth={2.25} />,
    tile: "bg-[#101828]",
    app: "Orders",
    title: "New order · Rivka L.",
    description: "1 dozen sesame · pickup 9:15",
  },
  {
    id: "paid",
    icon: <Check className="size-[1.2em]" strokeWidth={3} />,
    tile: "bg-[#2e7d4f]",
    app: "Payments",
    title: "$24.00 received",
    description: "Visa ·· 4471 · payout Friday",
  },
];

const clamp = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const RISE = 0.26;

/** 0 → hidden, 1 → fully in; plus the small travel each panel rises through. */
function phase(t: number, [tin, tout]: readonly [number, number]) {
  const a = ease(clamp((t - tin) / RISE));
  const b = ease(clamp((t - tout) / RISE));
  return { v: a * (1 - b), y: (1 - a) * 26 + b * -14 };
}

function Panel({
  t,
  beat,
  children,
  className = "",
}: {
  t: number;
  beat: readonly [number, number];
  children: React.ReactNode;
  className?: string;
}) {
  const { v, y } = phase(t, beat);
  if (v < 0.004) return null;
  return (
    <div
      className={className}
      style={{ opacity: v, transform: `translateY(${y}px)`, willChange: "transform, opacity" }}
    >
      {children}
    </div>
  );
}

/* Shared modal surface: a real panel — hairline border, layered shadow,
   the faint translucency a floating OS card actually has. */
const SURFACE =
  "rounded-[0.8em] bg-white/95 backdrop-blur-xl ring-1 ring-black/[0.06] " +
  "shadow-[0_2px_6px_rgba(16,24,40,0.06),0_24px_48px_-12px_rgba(16,24,40,0.28)]";

export default function HeroOverlay({ t }: { t: number }) {

  const typed = QUERY.slice(
    0,
    Math.round(clamp((t - TYPE_FROM) / (TYPE_TO - TYPE_FROM)) * QUERY.length),
  );

  return (
    <div className="pointer-events-none absolute inset-0 select-none [container-type:size]">
      {/* The panels run almost the full width of the frame, inset by one
          margin either side, and sit low — the faces are all high in these
          shots, so a wide card at the foot never crosses one. */}
      {/* Authored against the frame itself: every size below is in em, and the
          root em is a share of the frame width, so the layer scales with it. */}
      <div className="absolute inset-x-[5.5%] bottom-[5.5%] font-sans text-[3.6cqw] text-[#101828]">
        {/* 01 — the search, typing itself */}
        <Panel t={t} beat={BEATS.search}>
          <div className={`${SURFACE} flex items-center gap-[0.9em] rounded-full px-[1.2em] py-[0.72em]`}>
            <GoogleDot />
            <span className="whitespace-nowrap text-[1em] leading-none text-[#101828]">
              {typed}
              <span className="ml-[1px] inline-block h-[1.05em] w-[2px] translate-y-[0.2em] bg-[#101828]" />
            </span>
          </div>
        </Panel>

        {/* 02 — the full result, with the shopfront on it */}
        <Panel t={t} beat={BEATS.result}>
          <div className={`${SURFACE} overflow-hidden p-[0.85em]`}>
            <div className="flex gap-[0.85em]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/photos/bubbys-thumb.webp"
                alt=""
                className="h-[5.2em] w-[5.2em] shrink-0 rounded-[0.5em] object-cover ring-1 ring-black/[0.06]"
              />
              <div className="min-w-0 flex-1 pt-[0.1em]">
                <p className="truncate text-[1em] font-semibold leading-tight">Bubby&rsquo;s Bagels — New York</p>
                <p className="mt-[0.25em] flex items-center gap-[0.35em] text-[0.82em] leading-none text-[#475467]">
                  <span className="font-semibold text-[#101828]">4.9</span>
                  <Stars />
                  <span>(412)</span>
                  <span aria-hidden>·</span>
                  <span>Bagel shop</span>
                </p>
                <p className="mt-[0.4em] text-[0.82em] leading-tight text-[#475467]">
                  <span className="font-medium text-[#2e7d4f]">Open</span> · Closes 4 pm · 3030 Bathurst St.
                </p>
              </div>
            </div>
            <div className="mt-[0.8em] flex items-center gap-[0.45em] border-t border-black/[0.06] pt-[0.7em]">
              <Chip icon={<Navigation className="size-[1em]" strokeWidth={2.25} />} label="Directions" solid />
              <Chip icon={<ShoppingBag className="size-[1em]" strokeWidth={2.25} />} label="Order" />
            </div>
          </div>
        </Panel>

        {/* 03 — maps, as she reaches the door */}
        <Panel t={t} beat={BEATS.maps}>
          <div className={`${SURFACE} flex items-center gap-[0.85em] p-[0.85em]`}>
            <MapSwatch />
            <div className="min-w-0 flex-1">
              <p className="text-[0.78em] font-semibold uppercase tracking-[0.1em] leading-none text-[#2f6fe4]">
                Arriving
              </p>
              <p className="mt-[0.4em] truncate text-[1em] font-semibold leading-tight">Bubby&rsquo;s Bagels</p>
              <p className="mt-[0.25em] text-[0.82em] leading-tight text-[#475467]">3030 Bathurst St. · on the left</p>
            </div>
            <div className="shrink-0 pr-[0.2em] text-right">
              <p className="text-[1.15em] font-semibold leading-none">2 min</p>
              <p className="mt-[0.3em] text-[0.78em] leading-none text-[#475467]">140 m</p>
            </div>
          </div>
        </Panel>

        {/* 04 — the order, then the payment in its place: one card, never two */}
        <Panel t={t} beat={[BEATS.notice[0], PAID_AT - 0.15]}>
          <Notice item={STACK[0]} />
        </Panel>
        <Panel t={t} beat={[PAID_AT, BEATS.notice[1]]}>
          <Notice item={STACK[1]} />
        </Panel>

        {/* 05 — five stars, landing one after another. No card: the last beat
            is the rating itself, struck straight onto the picture. */}
        <RatingBeat t={t} />
      </div>
    </div>
  );
}

/**
 * The last beat: the rating panel, with five big stars struck one after
 * another, each landing with a small overshoot. The panel arrives first and
 * the stars fill it, so what the viewer reads is a review being left.
 */
function RatingBeat({ t }: { t: number }) {
  const [tin, tout] = BEATS.rating;
  const { v, y } = phase(t, [tin, tout]);
  if (v < 0.004) return null;

  // the score counts up with the stars — the same threshold the eye uses,
  // so the number never disagrees with what is gold on screen
  const filled = Array.from({ length: 5 }).filter(
    (_, i) => t >= tin + 0.35 + i * STAR_STEP + STAR_POP * 0.25,
  ).length;

  return (
    <div style={{ opacity: v, transform: `translateY(${y}px)` }}>
      <div className={`${SURFACE} p-[0.95em]`}>
        <div className="flex items-center gap-[0.6em]">
          <GoogleDot />
          <p className="min-w-0 flex-1 truncate text-[0.86em] font-semibold leading-none">
            Bubby&rsquo;s Bagels
          </p>
          <p className="text-[0.86em] font-semibold leading-none tabular-nums text-[#475467]">
            {filled}.0
          </p>
        </div>
        <div className="mt-[0.7em] flex items-center justify-between gap-[0.15em]">
          {Array.from({ length: 5 }).map((_, i) => {
            const a = clamp((t - (tin + 0.35 + i * STAR_STEP)) / STAR_POP);
            // overshoot: up past full size, then settle
            const s = a === 0 ? 0 : 1.28 - 0.28 * ease(a) - 0.68 * (1 - ease(a));
            return (
              <span key={i} className="relative block size-[3.1em] shrink-0">
                <Star aria-hidden className="absolute inset-0 size-full fill-[#e7eaee] text-[#e7eaee]" strokeWidth={0} />
                <Star
                  aria-hidden
                  className="absolute inset-0 size-full fill-[#f0a202] text-[#f0a202]"
                  strokeWidth={0}
                  style={{ opacity: Math.min(1, a * 2), transform: `scale(${Math.max(0, s)})` }}
                />
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** A system notification: app row, icon tile, title, detail. */
function Notice({ item }: { item: (typeof STACK)[number] }) {
  return (
    <div className={`${SURFACE} flex items-center gap-[0.8em] p-[0.85em]`}>
      <span className={`flex size-[2.9em] shrink-0 items-center justify-center rounded-[0.5em] text-white ${item.tile}`}>
        {item.icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center justify-between gap-[0.6em] text-[0.74em] font-semibold uppercase tracking-[0.1em] leading-none text-[#98a2b3]">
          <span>{item.app}</span>
          <span className="font-medium normal-case tracking-normal">now</span>
        </p>
        <p className="mt-[0.45em] truncate text-[1em] font-semibold leading-tight">{item.title}</p>
        <p className="mt-[0.2em] truncate text-[0.82em] leading-tight text-[#475467]">{item.description}</p>
      </div>
    </div>
  );
}

function Chip({ icon, label, solid = false }: { icon?: React.ReactNode; label: string; solid?: boolean }) {
  return (
    <span
      className={
        "inline-flex items-center gap-[0.4em] rounded-full px-[0.9em] py-[0.5em] text-[0.82em] font-medium leading-none " +
        (solid ? "bg-[#101828] text-white" : "text-[#101828] ring-1 ring-black/[0.12]")
      }
    >
      {icon}
      {label}
    </span>
  );
}

function Stars() {
  return (
    <span className="flex items-center gap-[1px] text-[#f0a202]">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className="size-[1em] fill-current" strokeWidth={0} />
      ))}
    </span>
  );
}

function GoogleDot() {
  return (
    <span
      aria-hidden
      className="size-[1.15em] shrink-0 rounded-full"
      style={{
        background:
          "conic-gradient(from -45deg,#ea4335 0deg 90deg,#fbbc05 90deg 180deg,#34a853 180deg 270deg,#4285f4 270deg 360deg)",
      }}
    />
  );
}

/** A small map plate: the corridor, the cross street, and the pin on the shop. */
function MapSwatch() {
  return (
    <span className="relative size-[5.2em] shrink-0 overflow-hidden rounded-[0.5em] bg-[#eef1f5] ring-1 ring-black/[0.06]">
      <span className="absolute inset-y-0 left-[46%] w-[20%] bg-[#f6d87a]" />
      <span className="absolute inset-x-0 top-[58%] h-[13%] bg-white" />
      <span className="absolute left-[6%] top-[8%] size-[28%] rounded-[3px] bg-[#e3e8ef]" />
      <span className="absolute bottom-[8%] left-[8%] h-[24%] w-[30%] rounded-[3px] bg-[#e3e8ef]" />
      <span className="absolute bottom-[10%] right-[8%] h-[26%] w-[26%] rounded-[3px] bg-[#dfe9df]" />
      <span className="absolute inset-y-0 left-[52%] w-[8%] bg-[#2f6fe4]/85" />
      <span className="absolute left-1/2 top-[44%] -translate-x-1/2 text-[#c0362c]">
        <MapPin className="size-[1.5em] fill-current" strokeWidth={1.5} />
      </span>
    </span>
  );
}
