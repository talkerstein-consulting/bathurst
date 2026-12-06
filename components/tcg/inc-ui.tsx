import {
  BadgeCheck,
  DatabaseBackup,
  Globe,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Server,
  Sparkles,
  Star,
} from "lucide-react";

/**
 * Section 05's diagrams: one small piece of interface per inclusion, laid OVER
 * the card's dither ground (./ground.tsx). Each is a main window and one
 * smaller panel overlapping its corner — the layered-window idea of React Bits
 * Pro's bento tiles, drawn in this build's own tokens, because the tiles
 * themselves are sized for big grid cells and carry their own zinc theme.
 *
 * Pictures, not controls: everything here is aria-hidden (the card's title and
 * line carry the meaning) and nothing is orange, because orange marks only
 * what can be operated. Static — no clock, nothing to tear down.
 *
 * Keyed by id, never by the card's title (G06).
 */
export type IncId =
  | "design"
  | "domain"
  | "hosting"
  | "search"
  | "forms"
  | "analytics"
  | "support";

const ICON = { size: 13, strokeWidth: 2 } as const;

function Bar({ w, tone = "soft" }: { w: string; tone?: "soft" | "ink" }) {
  return <i className={`iu-bar iu-bar--${tone}`} style={{ width: w }} />;
}

function Win({
  url,
  children,
  className = "",
}: {
  url?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`iu-win ${className}`}>
      <div className="iu-chrome">
        <span className="iu-dots"><i /><i /><i /></span>
        {url && (
          <span className="iu-url">
            <Lock size={9} strokeWidth={2.4} />
            {url}
          </span>
        )}
      </div>
      <div className="iu-pane">{children}</div>
    </div>
  );
}

function Design() {
  return (
    <>
      <Win url="yourbusiness.ca" className="iu-win--main">
        <div className="iu-nav">
          <i className="iu-logo" />
          <Bar w="14%" /><Bar w="14%" /><Bar w="14%" />
        </div>
        <div className="iu-hero">
          <div className="iu-stack">
            <Bar w="92%" tone="ink" />
            <Bar w="70%" tone="ink" />
            <Bar w="84%" />
            <span className="iu-btn">Order now</span>
          </div>
          <div className="iu-img" />
        </div>
        <div className="iu-tiles"><i /><i /><i /></div>
      </Win>
      <div className="iu-float iu-float--bl iu-swatches">
        <b className="iu-aa">Aa</b>
        <span><i style={{ background: "#19254A" }} /><i style={{ background: "#4C6C94" }} /><i style={{ background: "#9DB2C9" }} /><i style={{ background: "#F3F7F3" }} /></span>
      </div>
    </>
  );
}

function Domain() {
  return (
    <>
      <div className="iu-win iu-win--main iu-win--pad">
        <div className="iu-field iu-field--lg">
          <Globe {...ICON} />
          <span>yourbusiness<b>.ca</b></span>
          <i className="iu-caret" />
        </div>
        <div className="iu-rows">
          <div className="iu-row"><small>A</small><span>Website</span><BadgeCheck {...ICON} className="iu-ok" /></div>
          <div className="iu-row"><small>MX</small><span>Email</span><BadgeCheck {...ICON} className="iu-ok" /></div>
          <div className="iu-row"><small>SSL</small><span>Secure</span><BadgeCheck {...ICON} className="iu-ok" /></div>
        </div>
      </div>
      <div className="iu-float iu-float--tr iu-chip">
        <BadgeCheck {...ICON} className="iu-ok" /> Registered to you
      </div>
    </>
  );
}

function Hosting() {
  return (
    <>
      <div className="iu-win iu-win--main iu-win--pad">
        <div className="iu-head">
          <Server {...ICON} />
          <span>Status</span>
          <em className="iu-live"><i />Online</em>
        </div>
        <div className="iu-uptime">
          {Array.from({ length: 24 }, (_, n) => <i key={n} />)}
        </div>
        <div className="iu-axis"><small>30 days ago</small><small>Today</small></div>
        <div className="iu-rows">
          <div className="iu-row"><small>Load</small><span className="iu-meter"><i style={{ width: "28%" }} /></span></div>
          <div className="iu-row"><small>Disk</small><span className="iu-meter"><i style={{ width: "46%" }} /></span></div>
        </div>
      </div>
      <div className="iu-float iu-float--bl iu-toast">
        <DatabaseBackup {...ICON} />
        <span><b>Backup complete</b><small>Today, 3:00 a.m.</small></span>
      </div>
    </>
  );
}

function SearchUi() {
  return (
    <>
      <div className="iu-win iu-win--main iu-win--pad">
        <div className="iu-field">
          <Search {...ICON} />
          <span>bagels near me</span>
        </div>
        <div className="iu-result">
          <div className="iu-site">
            <i className="iu-fav" />
            <span><b>Your Business</b><small>yourbusiness.ca</small></span>
          </div>
          <p className="iu-link">Fresh bagels on Bathurst</p>
          <span className="iu-stars">
            {Array.from({ length: 5 }, (_, n) => <Star key={n} size={9} strokeWidth={0} fill="currentColor" />)}
          </span>
          <Bar w="96%" /><Bar w="74%" />
        </div>
      </div>
      <div className="iu-float iu-float--br iu-col">
        <span className="iu-chip"><MapPin {...ICON} /> On Google Maps</span>
        <span className="iu-chip"><Sparkles {...ICON} /> Named in AI answers</span>
      </div>
    </>
  );
}

function Forms() {
  return (
    <>
      <div className="iu-win iu-win--main iu-win--pad">
        <p className="iu-label">Name</p>
        <div className="iu-input">Jordan Lee</div>
        <p className="iu-label">What do you need?</p>
        <div className="iu-input iu-input--area">
          Catering for 40, Saturday
          <i className="iu-caret" />
        </div>
        <span className="iu-btn iu-btn--wide">Send enquiry</span>
      </div>
      <div className="iu-float iu-float--tr iu-toast">
        <Mail {...ICON} />
        <span><b>New enquiry</b><small>Jordan · Catering for 40</small></span>
      </div>
    </>
  );
}

function Analytics() {
  return (
    <>
      <div className="iu-win iu-win--main iu-win--pad">
        <div className="iu-head">
          <span>Visitors</span>
          <small>Last 7 days</small>
        </div>
        <p className="iu-kpi">1,284</p>
        <svg className="iu-chart" viewBox="0 0 200 70" preserveAspectRatio="none">
          <defs>
            <linearGradient id="iu-area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#4C6C94" stopOpacity=".35" />
              <stop offset="1" stopColor="#4C6C94" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0 52 L33 44 L66 48 L100 30 L133 36 L166 18 L200 12 L200 70 L0 70 Z" fill="url(#iu-area)" />
          <path d="M0 52 L33 44 L66 48 L100 30 L133 36 L166 18 L200 12" fill="none" stroke="#19254A" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </svg>
        <div className="iu-axis"><small>Mon</small><small>Sun</small></div>
      </div>
      <div className="iu-float iu-float--br iu-list">
        <small>Top pages</small>
        <div className="iu-row"><span>/menu</span><span className="iu-meter"><i style={{ width: "82%" }} /></span></div>
        <div className="iu-row"><span>/order</span><span className="iu-meter"><i style={{ width: "54%" }} /></span></div>
        <div className="iu-row"><span>/contact</span><span className="iu-meter"><i style={{ width: "30%" }} /></span></div>
      </div>
    </>
  );
}

function Support() {
  return (
    <>
      <div className="iu-win iu-win--main iu-win--pad">
        <div className="iu-head">
          <MessageCircle {...ICON} />
          <span>Support</span>
          <em className="iu-live"><i />Here</em>
        </div>
        <div className="iu-chat">
          <p className="iu-msg iu-msg--you">Can we change our holiday hours?</p>
          <p className="iu-msg">Done. They&rsquo;re live on the site now.</p>
          <span className="iu-typing"><i /><i /><i /></span>
        </div>
      </div>
      <div className="iu-float iu-float--bl iu-chip">
        <Phone {...ICON} /> Call or message
      </div>
    </>
  );
}

const FACES: Record<IncId, () => React.ReactElement> = {
  design: Design,
  domain: Domain,
  hosting: Hosting,
  search: SearchUi,
  forms: Forms,
  analytics: Analytics,
  support: Support,
};

export function IncUi({ id }: { id: IncId }) {
  const Face = FACES[id];
  return (
    <div className={`inc-ui inc-ui--${id}`} aria-hidden="true">
      <Face />
    </div>
  );
}
