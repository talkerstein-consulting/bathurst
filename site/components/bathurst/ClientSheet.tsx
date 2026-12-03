"use client";

import { useEffect, useMemo, useState } from "react";
import { INDUSTRIES, OFFICE, type Client } from "@/lib/bathurst/data";
import { CONTENT, type ClientContent } from "@/lib/bathurst/client-content";

/**
 * The client's own sidebar — what the reference build put in the place sheet
 * (lib/bathurst/engine.ts, the `place` renderer), rebuilt as a component.
 *
 * It is a Google-Maps-shaped business panel, and the content is real: the banner and site
 * captures from public/clients, the Google category, rating and review count, the published
 * overview and About copy, and the reviews themselves — all out of lib/bathurst/client-content.ts.
 *
 *   gallery   the website scrolling (a muted clip, played in place) or the lifestyle banner,
 *             then a row of tiles; the last carries the rest as "+N". A TCG Studios client
 *             shows its YouTube ad instead, because the ad IS the case study.
 *   head      the name, the Google rating and the Google category
 *   tabs      Overview · Reviews · About — the reference's three, in its order
 *   nav       Previous / Next through the clients, so the sheet is a tour and not a dead end
 *
 * Phones get the portrait captures (`mvideo`, `mphotos`): the site as a phone sees it.
 */

type Media = { src?: string; video?: string; poster?: string; portrait?: boolean };

const sm = (u: string) => u.replace(/\.webp$/, "-sm.webp");
const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return u;
  }
};

/** Everything the place can show, in the reference's order. */
function mediaOf(c: ClientContent | undefined, phone: boolean): Media[] {
  if (!c) return [];
  if (phone && c.mvideo) {
    return [
      { video: c.mvideo, poster: c.mvideo.replace(/\.mp4$/, ".jpg"), portrait: true },
      ...(c.mphotos ?? []).map((src) => ({ src, portrait: true })),
      { src: c.banner },
      ...c.photos.filter((u) => !/\/site-\d/.test(u)).map((src) => ({ src })),
    ];
  }
  return [
    ...(c.video ? [{ video: c.video, poster: c.video.replace(/\.mp4$/, ".jpg") }] : []),
    { src: c.banner },
    ...c.photos.map((src) => ({ src })),
  ];
}

/** Five stars, filled to the rating — the half is drawn by clipping, not by a second glyph. */
function Stars({ rating }: { rating: number }) {
  return (
    <span className="bstars" aria-label={`${rating} out of 5`}>
      <span className="bstars-on" style={{ width: `${(rating / 5) * 100}%` }}>
        ★★★★★
      </span>
      <span aria-hidden="true">★★★★★</span>
    </span>
  );
}

type Tab = "overview" | "reviews" | "about";

export default function ClientSheet({
  client,
  phone,
  onOpen,
  neighbours,
}: {
  client: Client;
  phone: boolean;
  /** Open another client — the Previous / Next buttons and nothing else. */
  onOpen: (c: Client) => void;
  neighbours: { prev: Client; next: Client } | null;
}) {
  const [tab, setTab] = useState<Tab>("overview");
  const [photo, setPhoto] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);

  const c = CONTENT[client.id];
  const media = useMemo(() => mediaOf(c, phone), [c, phone]);

  /* The viewer takes the keyboard while it is up. */
  useEffect(() => {
    if (photo === null) return;
    const on = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPhoto(null);
      if (e.key === "ArrowRight") setPhoto((i) => ((i ?? 0) + 1) % media.length);
      if (e.key === "ArrowLeft") setPhoto((i) => ((i ?? 0) - 1 + media.length) % media.length);
    };
    addEventListener("keydown", on);
    return () => removeEventListener("keydown", on);
  }, [photo, media.length]);

  const site = c?.site ?? client.site;
  const SHOWN = 5;
  const more = media.length - SHOWN;

  return (
    <div className="bplace">
      {/* ---------- the gallery ---------- */}
      {client.youtube ? (
        <div className="bgal">
          <div className={`bban byt${client.short ? " is-port" : ""}`}>
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${client.youtube}?rel=0&modestbranding=1&playsinline=1`}
              title={`${client.name}: ad by TCG Studios`}
              loading="lazy"
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>
      ) : media.length > 0 ? (
        <div className="bgal">
          {media[0].video ? (
            <div className={`bban bhero${media[0].portrait ? " is-port" : ""}`}>
              {/* The clip is the client's own homepage scrolling. It starts on the poster and
                  plays in place — autoplay would set five sheets running at once. */}
              <video
                key={media[0].video}
                src={playing ? media[0].video : undefined}
                poster={media[0].poster}
                muted
                loop
                playsInline
                preload="none"
                autoPlay={playing}
                aria-label={`${client.name} website, scrolling`}
              />
              {site && <span className="bvid">{host(site)}</span>}
              {!playing && (
                <button
                  type="button"
                  className="bplay"
                  onClick={() => setPlaying(true)}
                  aria-label={`Play the ${client.name} website`}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M8 5.5v13l10.5-6.5z" />
                  </svg>
                </button>
              )}
              <button
                type="button"
                className="bexp"
                onClick={() => setPhoto(0)}
                aria-label="Open full size"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                </svg>
              </button>
            </div>
          ) : (
            <button type="button" className="bban" onClick={() => setPhoto(0)} aria-label={`Photos of ${client.name}`}>
              <img src={media[0].src} alt="" decoding="async" />
            </button>
          )}

          {media.slice(1, SHOWN).map((m, i) => (
            <button
              key={m.src ?? i}
              type="button"
              className={`btile${m.portrait ? " is-port" : ""}`}
              onClick={() => setPhoto(i + 1)}
              aria-label={`Photo ${i + 2} of ${media.length}`}
            >
              <img src={sm(m.src!)} alt="" loading="lazy" decoding="async" />
              {i === SHOWN - 2 && more > 0 && <span className="bmore">+{more}</span>}
            </button>
          ))}
        </div>
      ) : null}

      {/* ---------- the head ---------- */}
      <div className="bhd">
        <h3 className="bhd-t">{client.name}</h3>
        <div className="bhd-meta">
          {c?.rating != null && (
            <span className="brate">
              <b>{c.rating.toFixed(1)}</b>
              <Stars rating={c.rating} />
              <span>({c.count?.toLocaleString("en-CA")})</span>
            </span>
          )}
          <span className="bgcat">{c?.gcat ?? INDUSTRIES[client.ind].name}</span>
          {client.maybe && <span className="bgcat"> · to confirm</span>}
        </div>
      </div>

      {/* ---------- the tabs ---------- */}
      <div className="btabs" role="tablist" aria-label={client.name}>
        {(
          [
            ["overview", "Overview"],
            ["reviews", "Reviews"],
            ["about", "About"],
          ] as [Tab, string][]
        ).map(([k, n]) => (
          <button
            key={k}
            type="button"
            role="tab"
            className={`btab${tab === k ? " is-on" : ""}`}
            aria-selected={tab === k}
            onClick={() => setTab(k)}
          >
            {n}
          </button>
        ))}
      </div>

      <div className="bpanel" role="tabpanel">
        {tab === "overview" && (
          <>
            {c && <p className="bseo">{c.overview}</p>}
            {client.result && (
              <div className="bresult">
                <b>{client.result}</b>
                <small>Published on talkerstein.com/work</small>
              </div>
            )}
            <dl className="bkv">
              <dt>
                <svg className="bglyph" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 21s-7-6.2-7-11.5A7 7 0 0112 2.5a7 7 0 017 7C19 14.8 12 21 12 21z" />
                  <circle cx="12" cy="9.5" r="2.5" />
                </svg>
                <span className="sr-only">Address</span>
              </dt>
              <dd>
                {client.addr}
                <a
                  className="bdir"
                  href={`https://www.google.com/maps/dir/?api=1&origin=${OFFICE.lat},${OFFICE.lon}&destination=${client.lat},${client.lon}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Directions from our office
                </a>
              </dd>

              {site && (
                <>
                  <dt>
                    <svg className="bglyph" viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" />
                    </svg>
                    <span className="sr-only">Website</span>
                  </dt>
                  <dd>
                    <a href={site} target="_blank" rel="noreferrer">
                      {host(site)}
                    </a>
                  </dd>
                </>
              )}

              {client.services.length > 0 && (
                <>
                  <dt>
                    <svg className="bglyph" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M14 7l3-3 3 3-3 3M4 20l9-9" />
                    </svg>
                    <span className="sr-only">Services</span>
                  </dt>
                  <dd className="btags">
                    {client.services.map((x) => (
                      <span key={x}>{x}</span>
                    ))}
                  </dd>
                </>
              )}
            </dl>
          </>
        )}

        {tab === "reviews" &&
          (c && c.reviews.length > 0 ? (
            <>
              {c.rating != null && (
                <div className="brsum">
                  <b>{c.rating.toFixed(1)}</b>
                  <span>
                    <Stars rating={c.rating} />
                    <small>{c.count?.toLocaleString("en-CA")} reviews on Google</small>
                  </span>
                </div>
              )}
              <ul className="brevs">
                {c.reviews.map((r, i) => (
                  <li key={i}>
                    <div className="brev-h">
                      <span className="bav" aria-hidden="true">
                        {r.who.trim()[0]}
                      </span>
                      <span>
                        <b>{r.who}</b>
                        <small>
                          {r.source === "Google"
                            ? "Google review"
                            : `Review on ${c.site ? host(c.site) : r.source}`}
                        </small>
                      </span>
                    </div>
                    <p>{r.quote}</p>
                  </li>
                ))}
              </ul>
            </>
          ) : client.testimonial ? (
            <blockquote className="bquote">
              “{client.testimonial.quote}”<cite>{client.testimonial.who}</cite>
            </blockquote>
          ) : (
            <p className="bnote">No published reviews for {client.name} yet.</p>
          ))}

        {tab === "about" &&
          (c?.about.length ? (
            <>
              {c.about.map((t, i) => (
                <p key={i} className="babout">
                  {t}
                </p>
              ))}
              {c.site && (
                <p className="bnote">
                  From{" "}
                  <a href={c.site} target="_blank" rel="noreferrer">
                    {host(c.site)}
                  </a>
                </p>
              )}
            </>
          ) : (
            <p className="babout">
              {INDUSTRIES[client.ind].name}, {client.addr}.
            </p>
          ))}
      </div>

      {/* ---------- previous / next ---------- */}
      {neighbours && (
        <nav className="bpnav" aria-label="Clients">
          <button
            type="button"
            className="bprev"
            onClick={() => onOpen(neighbours.prev)}
            aria-label={`Previous: ${neighbours.prev.name}`}
          >
            <svg className="bglyph" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
            <span>Previous</span>
          </button>
          <button
            type="button"
            className="bnext"
            onClick={() => onOpen(neighbours.next)}
            aria-label={`Next: ${neighbours.next.name}`}
          >
            <span className="bnext-t">
              <small>Next</small>
              <b>{neighbours.next.name}</b>
            </span>
            <svg className="bglyph" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </nav>
      )}

      {/* ---------- the photo viewer ---------- */}
      {photo !== null && media[photo] && (
        <div
          className="bview"
          role="dialog"
          aria-modal="true"
          aria-label={`Photos of ${client.name}`}
          onClick={() => setPhoto(null)}
        >
          <div className="bview-in" onClick={(e) => e.stopPropagation()}>
            <div className="bview-top">
              <b>{client.name}</b>
              <span>
                {photo + 1} / {media.length}
              </span>
              <button type="button" onClick={() => setPhoto(null)} aria-label="Close photos">
                <svg className="bglyph" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
            <div className="bview-stage">
              {media[photo].video ? (
                <video src={media[photo].video} poster={media[photo].poster} controls muted loop playsInline autoPlay />
              ) : (
                <img src={media[photo].src} alt="" decoding="async" />
              )}
            </div>
            <button
              type="button"
              className="bview-go bview-prev"
              onClick={() => setPhoto((i) => ((i ?? 0) - 1 + media.length) % media.length)}
              aria-label="Previous photo"
            >
              <svg className="bglyph" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <button
              type="button"
              className="bview-go bview-next"
              onClick={() => setPhoto((i) => ((i ?? 0) + 1) % media.length)}
              aria-label="Next photo"
            >
              <svg className="bglyph" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
