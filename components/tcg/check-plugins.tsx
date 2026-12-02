"use client";

import { Briefcase, Check, ChevronDown, Lock, X, ExternalLink, FileSearch, Gauge, KeyRound, ListOrdered, RefreshCw, Search, ShieldAlert, Users, Wrench } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Collectible } from "./collectible";
import { Ground } from "./figures";
import { Frame } from "./frame";
import { RailChevrons } from "./rail-chevrons";
import OrbitImages from "@/components/react-bits/OrbitImages";
import Pipeline, { type PipelineNode } from "@/components/pipeline";

/**
 * The SEO / AIEO argument on /check-2, from "Below-the-Fold SEO & AIEO Content Outline"
 * (supplied 2026-11-30). Copy is the outline's recommended copy, verbatim. Its notes
 * (visual direction, SEO targets, implementation table) are guidance, not page copy.
 *
 *   01  only as secure as the software        hub diagram
 *   02  plugins that need maintenance         a sideways rail, chevrons like the testimonials
 *   03  more than your website at risk        looks-fine split, three consequences
 *   04  what the assessment checks            four instruments
 *   05  after the assessment                  three steps (no CTA here: removed on request)
 *   06  frequently asked questions            native <details>, readable without script
 *
 * No section labels ("01 / …"): removed on request.
 *
 * Plugin icons are each plugin's own, from its WordPress.org listing (ps.w.org), saved to
 * public/plugins. Gravity Forms is not in the directory; its icon is cropped from the
 * logo on gravityforms.com. Each card links to the plugin's official site as its listing
 * names it (Loco Translate names its own listing).
 */

function Head({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div className="sec-head sec-head--bare">
      <h2 id={id}>{children}</h2>
    </div>
  );
}

/**
 * THE BYLINE under each section heading: who wrote it, and the published sources it
 * rests on — links out to the bodies that set the guidance (WordPress.org, Canada's
 * Cyber Centre, CISA, OWASP, Google). Every URL was checked to resolve on 2026-11-30.
 * Opened in a new tab, nofollow-free: these are citations, and citing credible sources
 * is the point (SEO/AIEO outline).
 */
const SOURCES: Record<string, { label: string; href: string }[]> = {
  problem: [
    { label: "WordPress.org, Hardening WordPress", href: "https://developer.wordpress.org/advanced-administration/security/hardening/" },
    { label: "OWASP, Vulnerable and Outdated Components", href: "https://owasp.org/Top10/A06_2021-Vulnerable_and_Outdated_Components/" },
  ],
  recognition: [
    { label: "WordPress.org, Plugin Directory", href: "https://wordpress.org/plugins/" },
    { label: "WordPress.org, Manage Plugins", href: "https://wordpress.org/documentation/article/manage-plugins/" },
  ],
  risk: [
    { label: "CISA, Known Exploited Vulnerabilities Catalog", href: "https://www.cisa.gov/known-exploited-vulnerabilities-catalog" },
    { label: "Canadian Centre for Cyber Security, Baseline Controls for Small and Medium Organizations", href: "https://www.cyber.gc.ca/en/guidance/baseline-cyber-security-controls-small-and-medium-organizations" },
  ],
  wwc: [
    { label: "Google, About PageSpeed Insights", href: "https://developers.google.com/speed/docs/insights/v5/about" },
    { label: "Google, SEO Starter Guide", href: "https://developers.google.com/search/docs/fundamentals/seo-starter-guide" },
    { label: "Canadian Centre for Cyber Security, Alerts and Advisories", href: "https://www.cyber.gc.ca/en/alerts-advisories" },
  ],
  after: [
    { label: "WordPress.org, Updating WordPress", href: "https://wordpress.org/documentation/article/updating-wordpress/" },
    { label: "Canadian Centre for Cyber Security, Protect Your Organization from Malware", href: "https://www.cyber.gc.ca/en/guidance/protect-your-organization-malware-itsap00057" },
  ],
  faq: [
    { label: "WordPress.org, Manage Plugins", href: "https://wordpress.org/documentation/article/manage-plugins/" },
    { label: "WordPress.org, Updating WordPress", href: "https://wordpress.org/documentation/article/updating-wordpress/" },
  ],
};

function Byline({ k }: { k: keyof typeof SOURCES }) {
  /* One source per section, on request: the first listed. */
  const list = SOURCES[k].slice(0, 1);
  /* The byline names the source itself — the organisation — and each name links to the
     document it is cited for. The document's title rides along for screen readers and
     as the tooltip. Labels are "Organisation, Document title". */
  return (
    <p className="chk-byline">
      By{" "}
      {list.map((src, i) => {
        const cut = src.label.indexOf(", ");
        const org = cut > 0 ? src.label.slice(0, cut) : src.label;
        const doc = cut > 0 ? src.label.slice(cut + 2) : "";
        return (
          <span key={src.href}>
            <a href={src.href} target="_blank" rel="noopener noreferrer" title={doc || undefined}>
              {org}
              <span className="sr-only">{doc ? `: ${doc}` : ""} (opens in a new tab)</span>
            </a>
            {i < list.length - 2 ? ", " : i === list.length - 2 ? " and " : ""}
          </span>
        );
      })}
    </p>
  );
}

/* Adds data-in once the element is a quarter on screen; CSS does the rest. Released on
   first reveal and on unmount (G13). Reduced motion is handled in CSS. */
function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.setAttribute("data-in", "");
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

/* ------------------------------------------------------------------ 01 -- */

const SATELLITES = [
  { label: "Forms", x: 110, y: 70 },
  { label: "Payments", x: 490, y: 70 },
  { label: "Design", x: 110, y: 250 },
  { label: "Translation", x: 490, y: 250 },
];

function Problem() {
  return (
    <section className="chk-sec" id="problem" aria-labelledby="problem-h">
      <Head id="problem-h">
        Your WordPress website is only as secure as the software running on it.
      </Head>
      <Byline k="problem" />
      <div className="chk-split">
        <div className="chk-left">
          <div className="chk-say">
            <p>
              Your website may look perfectly fine on the surface. But behind the pages
              your customers see, WordPress relies on plugins, themes, and other software
              to handle everything from contact forms to online payments.
            </p>
            <p>
              When that software is outdated or contains known security vulnerabilities,
              your website may be exposed to risks you cannot see.
            </p>
            <p>
              A WordPress security assessment helps identify potential issues with your
              website&rsquo;s software, so you can understand what needs attention before
              it affects your business.
            </p>
          </div>
        </div>
        {/* THE IMAGE SLOT: the service cards' art window on the blue dither, with the
            React Bits orbit (components/react-bits/OrbitImages) carrying the plugins'
            own icons round the WordPress W. Decorative: the copy beside it says it. */}
        <figure className="chk-hub">
          <div className="svc-art chk-orbit-art" aria-hidden="true">
            <LazyGround seed={0} />
            <OrbitImages
              images={PLUGINS.map((p) => `/plugins/${p.icon}`)}
              shape="ellipse"
              radiusX={300}
              radiusY={120}
              baseWidth={800}
              itemSize={64}
              itemRadius={14}
              duration={40}
              rotation={-8}
              depth={0.35}
              shadow={0.5}
              hoverSpeed={0.3}
              responsive
              fill
              className="chk-orbit"
              centerContent={
                <span className="chk-orbit-core">
                  {/* eslint-disable-next-line @next/next/no-img-element -- the WordPress W, a small static SVG */}
                  <img src="/logos-color/wordpress.svg" alt="" width={72} height={72} />
                </span>
              }
            />
          </div>
        </figure>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ 02 -- */

type Plugin = { name: string; icon: string; href: string; group: string; does: string; risk?: string };

/* The outline's three groups, shortened to fit the card's one-line foot. */
const FORMS = "Forms & donations";
const BUILD = "Builders & stores";
const OTHER = "Also worth checking";

const PLUGINS: Plugin[] = [
  { group: FORMS, name: "GiveWP", icon: "givewp.jpg", href: "https://givewp.com",
    does: "WordPress donation forms and donor management.",
    risk: "Outdated versions may expose vulnerabilities affecting donation forms and donor information." },
  { group: FORMS, name: "Gravity Forms", icon: "gravity-forms-icon.svg", href: "https://www.gravityforms.com",
    does: "Advanced forms, registrations, and business workflows.",
    risk: "Security issues may affect form submissions, stored information, or website functionality." },
  { group: FORMS, name: "Contact Form 7", icon: "contact-form-7.svg", href: "https://contactform7.com",
    does: "Contact forms and customer inquiries.",
    risk: "Outdated software may expose vulnerabilities in the forms customers use to contact your business." },
  { group: FORMS, name: "Forminator", icon: "forminator.gif", href: "https://wpmudev.com/project/forminator/",
    does: "Forms, surveys, quizzes, and interactive content.",
    risk: "Unmaintained versions may introduce security risks to customer submissions and website features." },
  { group: FORMS, name: "WPForms", icon: "wpforms.svg", href: "https://wpforms.com",
    does: "Lead generation and customer contact forms.",
    risk: "Outdated versions may contain vulnerabilities that affect how your website handles customer information." },
  { group: FORMS, name: "Fluent Forms", icon: "fluent-forms.png", href: "https://wpmanageninja.com/wp-fluent-form/",
    does: "Contact forms, lead generation, and automated workflows.",
    risk: "Keeping the plugin updated helps protect the forms and workflows your business relies on." },
  { group: BUILD, name: "WooCommerce", icon: "woocommerce.svg", href: "https://woocommerce.com",
    does: "Online stores, orders, and customer transactions.",
    risk: "Outdated WooCommerce versions and extensions may expose vulnerabilities affecting your store and customer data." },
  { group: BUILD, name: "Elementor", icon: "elementor.gif", href: "https://elementor.com",
    does: "Website design and page building.",
    risk: "Outdated Elementor versions may contain security vulnerabilities even when your website appears to work normally." },
  { group: OTHER, name: "Loco Translate", icon: "loco-translate.png", href: "https://wordpress.org/plugins/loco-translate/",
    does: "Manages translations and language files within WordPress." },
  { group: OTHER, name: "Simple Calendar", icon: "simple-calendar.png", href: "https://simplecalendar.io",
    does: "Displays Google Calendar events on your website." },
  { group: OTHER, name: "E2Pdf", icon: "e2pdf.gif", href: "https://e2pdf.com",
    does: "Creates PDF documents from WordPress content and form submissions." },
];

/**
 * The dither ground, mounted only while its card is near the screen. Each ground is
 * its own WebGL canvas and browsers cap how many can live at once (about sixteen); a
 * row of eleven on top of the hero's and the advisory's would push the oldest out.
 * Off screen the art window shows its plate (the steel fill under it). G13: released.
 */
function LazyGround({ seed }: { seed: number }) {
  const box = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(false);
  /* A random crop of the field per card, picked on the client (never in render, which
     would bake one value into the static HTML): the cards were reading as one picture
     because the seeds repeat a handful of crops. The field is frozen in time, so the
     crop is the only thing that varies it — see Ground in ./figures.tsx. */
  const [at, setAt] = useState<[string, string] | undefined>(undefined);
  useEffect(() => {
    const r = () => `-${Math.round(Math.random() * 44)}%`;
    setAt([r(), r()]);
  }, []);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: "0px 200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <span ref={box} className="chk-pc-ground">{on && at && <Ground seed={seed} at={at} />}</span>;
}

/**
 * The plugin cards as a sideways row: swiped on a phone, stepped with the ‹ › pair over
 * the row on a wider screen — the testimonial row's own control (rail-chevrons.tsx).
 * Nothing drives it but the visitor. G13: listener and observer released on teardown.
 */
function PluginRail() {
  const row = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  const readEnds = useCallback(() => {
    const el = row.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setEnds({ start: el.scrollLeft <= 2, end: el.scrollLeft >= max - 2 });
  }, []);

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    readEnds();
    el.addEventListener("scroll", readEnds, { passive: true });
    const ro = new ResizeObserver(readEnds);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", readEnds);
      ro.disconnect();
    };
  }, [readEnds]);

  const step = (dir: -1 | 1) => {
    const el = row.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("li");
    const by = card
      ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || "0")
      : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * by, behavior: "smooth" });
  };

  return (
    <div className="rail-wrap chk-rail-wrap">
      <RailChevrons place="overlay" ends={ends} onStep={step} prev="Previous plugins" next="More plugins" />
      <ul className="chk-rail tc-row" ref={row} aria-label="WordPress plugins worth checking">
        {PLUGINS.map((p, i) => (
          <li key={p.name}>
            {/* The collectible card, as the testimonials use it: name and what it does,
                the plugin's icon at the right, the art window on the blue dither, the
                risk line as the caption, the group as the foot. The card is the
                control: it opens the plugin's site in a new tab. */}
            <Collectible
              title={p.name}
              sub={p.does}
              label={`${p.name}: visit the plugin's website (opens in a new tab)`}
              onPress={() => window.open(p.href, "_blank", "noopener,noreferrer")}
              logo={
                /* eslint-disable-next-line @next/next/no-img-element -- small static icon */
                <img className="chk-pc-logo" src={`/plugins/${p.icon}`} alt="" width={32} height={32} />
              }
              art={
                <>
                  <LazyGround seed={i} />
                  {/* eslint-disable-next-line @next/next/no-img-element -- small static icon, some animated GIFs */}
                  <img className="chk-pc-icon" src={`/plugins/${p.icon}`} alt="" width={96} height={96} loading="lazy" />
                </>
              }
              caption={p.risk ?? p.does}
              foot={
                <>
                  <ExternalLink className="glyph" aria-hidden="true" />
                  <span>{p.group}</span>
                </>
              }
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Recognition() {
  return (
    <section className="chk-sec" id="recognition" aria-labelledby="recognition-h">
      <Head id="recognition-h">Popular WordPress plugins that need regular maintenance.</Head>
      <Byline k="recognition" />
      <div className="chk-say chk-say--wide chk-say--pair">
        <div>
        <p>
          WordPress plugins add important features to your website. They help you collect
          customer inquiries, accept payments, manage donations, build custom pages, and
          handle the everyday tasks your business depends on.
        </p>
        <p>
          But every plugin is another piece of software that needs to be maintained. When
          plugins are not updated regularly, they can develop security vulnerabilities that
          may expose your website to unauthorized access, data breaches, or other security
          risks.
        </p>
        </div>
        <div>
        <p>
          Even if your website looks and works perfectly, outdated software can leave
          vulnerabilities that are not immediately visible to you or your customers.
        </p>
        <p>
          If your website uses any of the following plugins, it is worth checking whether
          they are running secure, supported versions. Understanding what is installed on
          your website is an important first step toward identifying potential risks and
          keeping your business protected.
        </p>
        </div>
      </div>
      <PluginRail />
    </section>
  );
}

/* 03's lead picture — the peel-back comparison between what customers see and what may
   be underneath — was removed with the picture itself on 2026-12-01 (see Risk), along
   with the comparison slider that drove it and the two drawings it used,
   public/check/site-surface.svg and site-underneath.svg, which were deleted with it. */

/* --------------------------------------------------------- the slot cards -- */
/*
 * What sits on each image slot's dither: a small, quiet interface card that hints at
 * the column's subject. Kept deliberately simple (2026-11-30): Jost only, a word or two
 * at most, the rest drawn as lines and marks. Decorative — the slot is aria-hidden.
 */

function Mini({ title, children }: { title: string; children: ReactNode }) {
  return (
    <span className="mini">
      <span className="mini-bar">{title}</span>
      <span className="mini-body">{children}</span>
    </span>
  );
}

const Line = ({ w = 100 }: { w?: number }) => <span className="mini-line" style={{ "--w": `${w}%` } as CSSProperties} />;

/* 03 · Customer information.
   The lock is the form's own promise; the mask beside it is the party the section is
   about — someone reading what the lock was supposed to keep to itself. The two sit in
   one row, the same size and the same plate, because the point is that both are present
   at once: the form looks exactly as it always did. */
const MiniForm = () => (
  <Mini title="Contact form">
    <span className="mini-field">••••••••</span>
    <span className="mini-field">••••@••••</span>
    <span className="mini-icon"><Lock className="glyph" /></span>
  </Mini>
);

/**
 * THE INCOGNITO MARK, overlaid on the form.
 *
 * The browser's own incognito glyph — the hat and the glasses — rather than a stand-in.
 * It is drawn here because there is no Lucide equivalent: `VenetianMask`, which this
 * started as, is a carnival mask and reads as fancy dress rather than as a browser
 * telling you nobody is watching. FLAGGED (D03): this is the one icon on the page that
 * is not Lucide, and it is deliberate — the whole point of the mark is that a reader
 * recognises it instantly as THAT icon.
 *
 * Overlaid rather than set in the card's body: it does not belong to the form, it is
 * over the form. It sits proud of the card's top-right corner, on its own plate, in the
 * same floating language as the falling chart on the next column.
 */
const MiniIncognito = () => (
  <span className="mini-float mini-float--badge mini-float--onform" aria-hidden="true">
    <svg className="mini-spy" viewBox="0 0 48 48" role="presentation">
      {/* FILLED, not stroked. The first attempt drew this in outline — a thin arc for the
          crown, a bare rule for the brim and two solid discs below — and at 20px it read
          as a bug with eyes rather than a hat and a pair of glasses. The browser's own
          mark is a silhouette, so this is one too: shapes, no strokes, and the white of
          the plate doing the drawing between them. */}
      {/* The crown: a dome that flares slightly to the brim, as a fedora does. */}
      <path d="M14.3 21.2c0-7.1 1.8-11.9 9.7-11.9s9.7 4.8 9.7 11.9z" />
      {/* The brim: wider than the crown by half again, which is what makes it a hat. */}
      <ellipse cx="24" cy="21.9" rx="19.3" ry="3.3" />
      {/* The glasses: two lenses and the bridge between them, sitting under the brim with
          a clear gap, so the brim is not mistaken for their top edge. */}
      <circle cx="15.1" cy="33.6" r="6.5" />
      <circle cx="32.9" cy="33.6" r="6.5" />
      <path d="M20.6 31.9h6.8v2.6h-6.8z" />
    </svg>
  </span>
);

/**
 * The form, with the incognito mark laid ON it rather than beside it.
 *
 * The stack exists only to give the badge something to be positioned against: the card
 * itself clips its own overflow, so a badge inside it could not straddle its edge, and
 * one positioned against the whole slot drifts with the slot's size rather than holding
 * its place on the card. Centred on the card's top edge, half on and half off.
 */
const MiniCustomer = () => (
  <span className="mini-stack">
    <MiniForm />
    <MiniIncognito />
  </span>
);

/**
 * 03 · Business operations.
 *
 * The card says bookings are being refused; the chart says what that costs. It floats
 * clear of the card's bottom-left corner rather than sitting inside it — the card is
 * the website still behaving as though nothing is wrong, and the line is the view from
 * outside it, which is a different picture and is drawn as one.
 *
 * Plotted, not decorative: the run is flat until the fourth point and falls away after
 * it, which is the shape this section describes — a site that keeps loading while the
 * business behind it stops.
 */
const FALL: [number, number][] = [[2, 9], [15, 12], [28, 10], [41, 21], [54, 30], [70, 37]];
const FALL_BASE = 41;
const MiniFall = () => (
  <span className="mini-float" aria-hidden="true">
    <svg className="mini-fall" viewBox="0 0 72 44" preserveAspectRatio="none" role="presentation">
      {/* The ground the line falls to, so the drop is read against something. */}
      <line className="mini-fall-base" x1="2" y1={FALL_BASE} x2="70" y2={FALL_BASE} />
      {/* A drop from every reading to that ground. They do the work the eye otherwise
          has to do on a bare line: each one is the height of its own reading, so the
          shortening from left to right IS the fall, stated six times over rather than
          implied once by the slope. Drawn under the run, in the hairline weight the
          rest of the page uses for a scale. */}
      {FALL.map(([x, y]) => (
        <line key={x} className="mini-fall-drop" x1={x} y1={y} x2={x} y2={FALL_BASE} />
      ))}
      <polyline className="mini-fall-run" points={FALL.map(([x, y]) => `${x},${y}`).join(" ")} />
      <circle className="mini-fall-now" cx={FALL[FALL.length - 1][0]} cy={FALL[FALL.length - 1][1]} r="3.4" />
    </svg>
  </span>
);

const MiniBookings = () => (
  <>
    <Mini title="Bookings">
      <span className="mini-row"><Check className="glyph" /><Line w={70} /></span>
      <span className="mini-row is-off"><X className="glyph" /><Line w={55} /></span>
      <span className="mini-row"><Check className="glyph" /><Line w={62} /></span>
    </Mini>
    <MiniFall />
  </>
);

/* 03 · Website access */
const MiniAccess = () => (
  <Mini title="Sign in">
    <span className="mini-field">admin</span>
    <span className="mini-field">••••••••</span>
    <span className="mini-icon"><KeyRound className="glyph" /></span>
  </Mini>
);

/* 04 · WordPress and plugin updates */
const MiniUpdates = () => (
  <Mini title="Plugins">
    <span className="mini-row"><Line w={60} /><em className="mini-pill">Update</em></span>
    <span className="mini-row"><Line w={48} /><em className="mini-pill">Update</em></span>
    <span className="mini-row"><Line w={66} /><Check className="glyph" /></span>
  </Mini>
);

/* 04 · Known security vulnerabilities.
   An advisory is a RECORD — a reference, a severity and the versions it applies to —
   so the card is that record rather than a warning icon over two blank lines, which
   said only "something is wrong" and could have belonged to any of these columns. The
   reference is the one this page already cites in its own copy. */
const MiniAdvisory = () => (
  <Mini title="Advisory">
    <span className="mini-row"><b className="mini-ref">AV26-1117</b><em className="mini-pill is-poor">High</em></span>
    <span className="mini-row"><ShieldAlert className="glyph" /><Line w={72} /></span>
    <span className="mini-row is-off"><Line w={54} /></span>
  </Mini>
);

/* 04 · Website performance.
   The bars are the page still loading; the hourglass is laid over them, off the card's
   corner, as the thing a visitor is actually doing while they grow. Overlaid rather
   than set in the body for the same reason as the incognito mark: it is not part of
   the interface being drawn, it is what is happening to the person in front of it. */
const MiniTimeline = () => (
  <>
    <Mini title="Load time">
      <Line w={30} /><Line w={72} /><Line w={52} />
    </Mini>
    <span className="mini-float mini-float--badge mini-float--tilt" aria-hidden="true">
      {/* DRAWN, not the stroke icon. Lucide's hourglass is four strokes and at this size
          it read as an outline of a shape rather than a timer with anything in it — and
          a timer's whole meaning is how much has run through. This one carries its sand:
          nearly full at the top, a mound building below, and a grain mid-fall between
          them. Tilted off true (see .mini-float--tilt) so it reads as an object resting
          on the card rather than a symbol stamped square onto it. */}
      <svg className="mini-glass" viewBox="0 0 48 48" role="presentation">
        {/* The frame: the two caps, which are the only full-width parts. */}
        <rect className="mini-glass-cap" x="9" y="5" width="30" height="3.6" rx="1.8" />
        <rect className="mini-glass-cap" x="9" y="39.4" width="30" height="3.6" rx="1.8" />
        {/* The glass: two bulbs meeting at the waist, drawn as one outline. */}
        <path
          className="mini-glass-body"
          d="M13.4 8.6h21.2v3.1c0 4.9-3.1 8.3-7.4 11.1-1.3.8-1.3 1.6 0 2.4 4.3 2.8 7.4 6.2 7.4 11.1v3.1H13.4v-3.1c0-4.9 3.1-8.3 7.4-11.1 1.3-.8 1.3-1.6 0-2.4-4.3-2.8-7.4-6.2-7.4-11.1z"
        />
        {/* The sand still to run: the top bulb, filled nearly to its shoulders. */}
        <path className="mini-glass-sand" d="M15.5 11.4h17c-.3 3.7-3 6.3-6.6 8.6-1.1.7-2.7.7-3.8 0-3.6-2.3-6.3-4.9-6.6-8.6z" />
        {/* The grain in mid-fall, and the mound it is building. */}
        <rect className="mini-glass-sand" x="23.2" y="25.8" width="1.6" height="6.4" rx=".8" />
        <path className="mini-glass-sand" d="M24 29.8c3.4 2.2 6.9 4.4 8.1 7.1H15.9c1.2-2.7 4.7-4.9 8.1-7.1z" />
      </svg>
    </span>
  </>
);

/* 04 · Search and website visibility.
   The card used to be an empty search box with two blank lines under it, which is the
   moment BEFORE anything is known. What the column is about is the moment after: how
   the site comes back in the results. So the box carries a query and a result sits
   under it — the breadcrumb line, the blue title, the snippet — drawn, never real
   copy, since nothing here is a reading of any particular site. */
const MiniSearch = () => (
  <Mini title="Search">
    <span className="mini-field mini-field--search"><Search className="glyph" /><i className="mini-caret" /></span>
    <span className="mini-serp">
      <Line w={38} />
      <span className="mini-serp-title" />
      <Line w={92} />
      <Line w={64} />
    </span>
  </Mini>
);

/* 05 · Understand the findings */
const MiniReport = () => (
  <Mini title="Report">
    <span className="mini-row"><Check className="glyph" /><Line w={72} /></span>
    <span className="mini-row"><Check className="glyph" /><Line w={58} /></span>
    <span className="mini-row"><Check className="glyph" /><Line w={66} /></span>
  </Mini>
);

/* 05 · Prioritize what matters */
const MiniPriority = () => (
  <Mini title="Priorities">
    <span className="mini-row"><Line w={58} /><em className="mini-pill">Now</em></span>
    <span className="mini-row"><Line w={46} /><em className="mini-pill is-quiet">Later</em></span>
    <span className="mini-row"><Line w={52} /><em className="mini-pill is-quiet">Later</em></span>
  </Mini>
);

/* 05 · Get help maintaining your website */
/**
 * 05 · Get help maintaining your website.
 *
 * Three weeks of a maintenance schedule, and what keeping it buys.
 *
 * The grid alone was the weak part: twenty-one blank pills with three of them filled
 * said "a calendar, with some days different", and nothing about which way the column
 * runs. Two changes fix that without adding a word. The marked days now carry a check,
 * so they read as work DONE rather than as days merely coloured in — the calendar's own
 * CSS already anticipated a glyph inside a cell, so this is the primitive being used as
 * intended rather than a new one. And the health bar above states the point the column
 * is making: maintained, the site is in good condition. It reuses .mini-track, the
 * label-and-bar primitive these cards already have, in the green the gauges use for a
 * good reading — the same meaning carrying the same colour across the page.
 */
const MiniCalendar = () => {
  const on = new Set([2, 9, 16]);
  return (
    <Mini title="Maintenance">
      <span className="mini-track is-good">
        <em>Health</em>
        <b style={{ "--w": "86%" } as CSSProperties} />
      </span>
      <span className="mini-cal">
        {Array.from({ length: 21 }, (_, i) => (
          <i key={i} className={on.has(i) ? "is-on" : undefined}>
            {on.has(i) ? <Check className="glyph" /> : null}
          </i>
        ))}
      </span>
    </Mini>
  );
};

/**
 * 05's lead picture - the three steps as a running flow.
 *
 * It replaced the brand mark on a disc (2026-12-02), which said nothing: the heading is
 * "knowing what's wrong is only the first step", and the picture under it was the logo.
 * This is the site's own flow component (components/pipeline.tsx) carrying the three
 * steps the columns below spell out, so the picture states the sequence the heading
 * promises rather than decorating it. The same component draws the lead system on the
 * home page, which is the point: one way of drawing "this runs into this" across the
 * site (D00.1 - reuse before inventing).
 *
 * Vertical, because the slot is taller than it is wide. Not interactive and not a
 * control, so nothing in it is orange; the beam is the same teal the home page's flow
 * uses, which is the one accent on this site that means "a process running".
 */
const STEP_FLOW: PipelineNode[] = [
  { id: "find", title: "Understand", description: "What the check found", icon: "search" },
  { id: "rank", title: "Prioritize", description: "What to fix first", icon: "layers" },
  { id: "keep", title: "Maintain", description: "Kept in good condition", icon: "shield" },
];
const STEP_EDGES: [string, string][] = [["find", "rank"], ["rank", "keep"]];

const AfterFlow = () => (
  <div className="after-flow">
    <Pipeline
      nodes={STEP_FLOW}
      edges={STEP_EDGES}
      direction="vertical"
      /* THE BRAND'S OWN COLOURS, on the brand's own paper.
         The flow arrived in the component's defaults - a violet beam on white tiles -
         and sat straight on the slot's dither, where the light palette's black wires
         at 13% were invisible and the three tiles floated unconnected. Both are fixed
         the same way: the flow is given a sheet of sea paper to run on, exactly as the
         other slots' cards are, and then every colour in it is a brand value. Steel
         ink for the type, steel for the wires and for the beam that travels them, and
         sea for the tiles. The completion ticks come up in the brand green, which is
         what that green is for - accepted, booked, done. Nothing is orange: a picture
         is not operable (see the brand note on orange). */
      theme="light"
      accentColor="#19254A"
      nodeColor="#F3F7F3"
      textColor="#19254A"
      successColor="#1E7A4C"
      /* --r-art, the radius the slot cards and the slot itself are drawn with. The
         component's own default is 14, which is not a value this system has. */
      radius={10}
      grid={false}
      interactive={false}
      autoplay
      loop
      className="after-pipeline"
    />
  </div>
);
/* ------------------------------------------------------- the editorial format -- */
/*
 * Sections 03–05 are set like a magazine's section page (references supplied
 * 2026-11-30): a lead story — text on the left, a large picture on the right — then a
 * heavy rule and a row of columns divided by hairlines, each with its picture, a kicker,
 * a title, a short standfirst and a meta line pinned to the foot.
 *
 * The pictures are the site's own image slot: the blue dither (a random crop per slot)
 * with a drawn mark on it. No stock photography — none has been chosen for this page.
 */

function Slot({ seed, big, children }: { seed: number; big?: boolean; children?: ReactNode }) {
  return (
    <div className={big ? "ed-slot ed-slot--big" : "ed-slot"} aria-hidden="true">
      <LazyGround seed={seed} />
      {children && <div className="ed-slot-mark">{children}</div>}
    </div>
  );
}

function Plate({ Icon }: { Icon: typeof Gauge }) {
  return (
    <span className="ed-plate">
      <Icon className="glyph" />
    </span>
  );
}

type Col = { kicker: string; title: string; body: string; foot: string; Icon: typeof Gauge; mark?: ReactNode };

function Columns({ cols, seed }: { cols: Col[]; seed: number }) {
  return (
    <ul className={`ed-row ed-row--${cols.length}`}>
      {cols.map((c, i) => (
        <li key={c.title} className="ed-col">
          <Slot seed={seed + i}>{c.mark ?? <Plate Icon={c.Icon} />}</Slot>
          <h3 className="ed-title">{c.title}</h3>
          <p className="ed-body">{c.body}</p>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ 03 -- */

const CONSEQUENCES: Col[] = [
  { kicker: "The risk", Icon: Users, foot: "Forms · Registrations · Stores", title: "Customer information", mark: <MiniCustomer />,
    body: "Contact forms, registrations, and online stores may handle information that should be protected." },
  { kicker: "The risk", Icon: Briefcase, foot: "Inquiries · Bookings · Sales", title: "Business operations", mark: <MiniBookings />,
    body: "A compromised website can interrupt inquiries, bookings, donations, or online sales." },
  { kicker: "The risk", Icon: KeyRound, foot: "Access · Changes", title: "Website access", mark: <MiniAccess />,
    body: "Certain vulnerabilities may allow unauthorized access or changes to your website." },
];

function Risk() {
  return (
    <section className="chk-sec ed" id="risk" aria-labelledby="risk-h">
      {/* THE LEAD, WITHOUT A PICTURE (removed on request, 2026-12-01).
          03 opened on the peel-back figure — the page a customer sees, with the software
          under it — in the picture half of the two-column lead. The figure is gone, so
          the lead is text alone and `--solo` drops the second column rather than leaving
          the headline in a half-width well with empty paper beside it. 04 and 05 keep
          their pictures and the two-column lead they were built for. */}
      <div className="ed-feature ed-feature--split">
        <div className="ed-feature-text">
          <h2 className="ed-h2" id="risk-h">
            An outdated WordPress plugin can put more than your website at risk.
          </h2>
          <Byline k="risk" />
        </div>
        {/* THE PROSE IN THE RIGHT-HAND PANEL, where the picture used to be. The lead is
            back to two columns: the headline and its source hold the left, the reading
            holds the right. That is the format 04 and 05 already use — the difference
            is only that this one's right-hand column is type rather than a picture. */}
        <div className="ed-feature-read">
          <p className="ed-stand">
            Your website may continue to load normally even when its software contains a
            known security vulnerability.
          </p>
          <p className="ed-body">
            Depending on the vulnerability, an attacker could potentially access
            information, interfere with website functionality, or gain unauthorized access.
          </p>
        </div>
      </div>

      <Columns cols={CONSEQUENCES} seed={11} />

      <div className="ed-note">
        <p>
          <b>Not every outdated plugin is vulnerable, and not every vulnerability can be
          exploited on every website.</b> The actual risk depends on the software version,
          configuration, and conditions required to exploit the issue.
        </p>
        <p>
          That is why a proper assessment should identify the specific software and
          vulnerability, rather than simply flagging every plugin as dangerous.
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ 04 -- */


const CHECKS: Col[] = [
  { kicker: "Software", Icon: RefreshCw, foot: "Versions · Plugins · Themes", title: "WordPress and plugin updates", mark: <MiniUpdates />,
    body: "Identify detected WordPress versions, plugins, and themes, and check whether available updates or known vulnerabilities may affect them." },
  { kicker: "Security", Icon: ShieldAlert, foot: "Advisories · Known issues", title: "Known security vulnerabilities", mark: <MiniAdvisory />,
    body: "Check detected software against known vulnerability information to identify potential security concerns." },
  { kicker: "Performance", Icon: Gauge, foot: "Speed · Experience", title: "Website performance", mark: <MiniTimeline />,
    body: "Review loading speed and performance indicators that may affect how customers experience your website." },
  { kicker: "Visibility", Icon: Search, foot: "Search · Discovery", title: "Search and website visibility", mark: <MiniSearch />,
    body: "Review technical factors that may affect how search engines discover and understand your website." },
];

function WhatWeCheck() {
  return (
    <section className="chk-sec ed" id="what-we-check" aria-labelledby="wwc-h">
      <div className="ed-intro">
        <h2 className="ed-h2" id="wwc-h">
          Understand what your website is running and where it needs attention.
        </h2>
          <Byline k="wwc" />
        <p className="ed-stand">
          A website security assessment can help identify outdated software, known
          vulnerabilities, and other issues that may affect your website&rsquo;s security and
          performance.
        </p>
      </div>
      <Columns cols={CHECKS} seed={21} />
    </section>
  );
}

/* ------------------------------------------------------------------ 05 -- */

const STEPS: Col[] = [
  { kicker: "Step 01", Icon: FileSearch, foot: "Your findings", title: "Understand the findings", mark: <MiniReport />,
    body: "Review the issues identified by your website assessment and what they could mean for your business." },
  { kicker: "Step 02", Icon: ListOrdered, foot: "Now · Routine", title: "Prioritize what matters", mark: <MiniPriority />,
    body: "Determine which issues require immediate attention and which can be addressed through routine maintenance." },
  { kicker: "Step 03", Icon: Wrench, foot: "Ongoing care", title: "Get help maintaining your website", mark: <MiniCalendar />,
    body: "We can help you plan updates, improve website security, and maintain the systems your business depends on." },
];

function After() {
  return (
    <section className="chk-sec ed" id="after" aria-labelledby="after-h">
      <div className="ed-feature ed-feature--flip">
        <div className="ed-feature-text">
          <h2 className="ed-h2" id="after-h">Knowing what&rsquo;s wrong is only the first step.</h2>
          <Byline k="after" />
          <p className="ed-stand">
            Finding a potential security issue is useful. Knowing what to do about it is even
            more important.
          </p>
          <p className="ed-body">
            Talkerstein Consulting helps businesses understand their website&rsquo;s technical
            condition and determine what should be addressed first.
          </p>
        </div>
        <Slot seed={31} big>
          <AfterFlow />
        </Slot>
      </div>
      <Columns cols={STEPS} seed={41} />
    </section>
  );
}

/* ------------------------------------------------------------------ 06 -- */

const FAQ = [
  { q: "How do I know if my WordPress plugins are outdated?",
    a: "You can check your installed plugins through the WordPress dashboard under Plugins. Available updates are usually displayed there. You can also check the plugin’s official changelog and security advisories to understand whether your installed version is affected by a known vulnerability." },
  { q: "Can outdated WordPress plugins make my website vulnerable?",
    a: "Yes. Outdated plugins may contain known security vulnerabilities that attackers can exploit under certain conditions. However, not every outdated plugin is vulnerable, and the actual risk depends on the affected version and the vulnerability itself." },
  { q: "Is Elementor safe to use on WordPress?",
    a: "Elementor is widely used to build WordPress websites. Like other WordPress plugins, it requires regular maintenance. Using an outdated version may expose your website to known vulnerabilities, so you should keep it updated and review relevant security advisories." },
  { q: "Is WooCommerce secure for online stores?",
    a: "WooCommerce can be used to operate secure online stores when it is properly maintained and configured. Store owners should regularly update WooCommerce, its extensions, WordPress, and their themes, and follow appropriate security practices." },
  { q: "Can a website look normal but still have security vulnerabilities?",
    a: "Yes. A website can appear to work normally while running outdated software or containing known vulnerabilities. A visual inspection alone cannot establish whether a website is secure." },
  { q: "Does a website security assessment fix vulnerabilities?",
    a: "Not necessarily. A security assessment identifies potential issues and provides information about their severity. Fixing vulnerabilities may require updating software, changing configurations, or performing additional security work." },
];

function Faq() {
  return (
    <section className="chk-sec" id="faq" aria-labelledby="faq-h">
      <Head id="faq-h">Frequently asked questions</Head>
      <div className="chk-faq">
        {FAQ.map((f) => (
          <details key={f.q} className="chk-faq-item">
            <summary>
              <h3>{f.q}</h3>
              <ChevronDown className="glyph" aria-hidden="true" />
            </summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function CheckPlugins() {
  return (
    <>
      <Problem />
      <Recognition />
      <Risk />
      <WhatWeCheck />
      <After />
      <Faq />
    </>
  );
}
