import { Star } from "lucide-react";
import type { CSSProperties } from "react";
import { CONTACT, GOOGLE, REVIEW } from "@/lib/bathurst/data";

/**
 * The hero's credentials, under Get Started — two columns, after the front
 * page of The New York Times: a rule across the top, a hairline standing
 * between the columns, and a hairline between the items stacked in each.
 *
 * Top row, the ratings (Clutch, Google): each links to the profile it is
 * read from, because a rating you cannot check is a claim. Bottom row, the
 * certifications (Shopify Partner, HighLevel Certified Admin), which are not
 * links — there is no public page to send anyone to.
 *
 * NOTHING HERE IS NEW DATA. The figures are REVIEW and GOOGLE in
 * lib/bathurst/data.ts, the same records the map and the testimonials read,
 * and the two certifications are the ones 319 already carried
 * (its components/bathurst/Awards.tsx). Change them there, not here.
 *
 * FLAGGED, D03. The four marks are other companies' logos, unmodified
 * (public/brand/third-party/, taken from 319's folder of the same name) — not
 * icons, and not Lucide. None of the four companies has approved the use;
 * check each one's brand terms before this ships. The stars are Lucide.
 */

type Rating = { kind: "rating"; key: string; logo: Logo; rating: number; count: number | null; href: string; source: string };
type Cert = { kind: "cert"; key: string; logo: Logo; label: string };
type Logo = { src: string; alt: string; w: number; h: number };

const RATINGS: Rating[] = [
  {
    kind: "rating",
    key: "clutch",
    logo: { src: "/brand/third-party/clutch-logo.svg", alt: "Clutch", w: 406, h: 115 },
    rating: REVIEW.rating,
    count: REVIEW.count,
    href: CONTACT.clutch,
    source: "Clutch",
  },
  ...(GOOGLE.rating
    ? [
        {
          kind: "rating" as const,
          key: "google",
          logo: { src: "/brand/third-party/google-wordmark.png", alt: "Google", w: 540, h: 179 },
          rating: GOOGLE.rating,
          count: GOOGLE.count,
          href: GOOGLE.url,
          source: "Google",
        },
      ]
    : []),
];

const CERTS: Cert[] = [
  {
    kind: "cert",
    key: "shopify",
    logo: { src: "/brand/third-party/shopify-partner.avif", alt: "Shopify Partners", w: 512, h: 85 },
    label: "Shopify Partner",
  },
  {
    kind: "cert",
    key: "highlevel",
    logo: { src: "/brand/third-party/highlevel-logo.png", alt: "HighLevel", w: 1200, h: 269 },
    label: "Certified Admin",
  },
];

/** Five Lucide stars, filled to the actual rating by clipping a second row. */
function Stars({ rating }: { rating: number }) {
  const row = Array.from({ length: 5 }, (_, i) => <Star key={i} strokeWidth={0} />);
  return (
    <span className="cred-stars" aria-hidden="true" style={{ "--pct": `${(rating / 5) * 100}%` } as CSSProperties}>
      <span className="cred-stars-off">{row}</span>
      <span className="cred-stars-on">{row}</span>
    </span>
  );
}

function Mark({ logo }: { logo: Logo }) {
  return (
    // Marks are files, not components: next/image would re-encode them.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={`cred-logo cred-logo--${logo.alt.split(" ")[0].toLowerCase()}`}
      src={logo.src}
      alt={logo.alt}
      width={logo.w}
      height={logo.h}
      decoding="async"
    />
  );
}

function Item({ c }: { c: Rating | Cert }) {
  if (c.kind === "cert") {
    return (
      <li className="cred">
        <Mark logo={c.logo} />
        <span className="cred-line">
          <small>{c.label}</small>
        </span>
      </li>
    );
  }
  const words = `${c.rating.toFixed(1)} out of 5${c.count ? `, ${c.count} reviews` : ""} on ${c.source}`;
  return (
    <li className="cred">
      <a className="cred-link" href={c.href} target="_blank" rel="noopener noreferrer" aria-label={`${words} (opens in a new tab)`}>
        <Mark logo={c.logo} />
        <span className="cred-line" aria-hidden="true">
          <b>{c.rating.toFixed(1)}</b>
          <Stars rating={c.rating} />
          {c.count ? <small>{c.count} reviews</small> : null}
        </span>
      </a>
    </li>
  );
}

export function Credentials() {
  /* Two ROWS, each a list of two: the ratings side by side, then the
     certifications. Laid out as one 2x2 grid (app/stage.css), so the hairline
     between the rows is ONE line at one height across both columns — stacked
     as two columns, each column's divider fell wherever its own items ended. */
  return (
    <div className="creds" role="group" aria-label="Ratings and certifications">
      <ul className="creds-row" aria-label="Ratings">
        {RATINGS.map((c) => (
          <Item c={c} key={c.key} />
        ))}
      </ul>
      <ul className="creds-row" aria-label="Certifications">
        {CERTS.map((c) => (
          <Item c={c} key={c.key} />
        ))}
      </ul>
    </div>
  );
}
