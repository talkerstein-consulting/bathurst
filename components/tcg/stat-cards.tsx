import { STATS } from "@/lib/bathurst/data";
import { ChatGptMark, GoogleMark } from "./brand-marks";
import { DitherGround } from "./dither-ground";
import { DITHER_PALETTE } from "./dither-palette";

/**
 * Two stats under a claim of the stage (components/tcg/stage.tsx), after the
 * New Yorker's paired teasers: a hairline over each, the source as a kicker,
 * the claim as a serif headline, and the FIGURE on the right in a square tile
 * on the dither ground.
 *
 * The figures are industry standards with their sources (STATS in
 * lib/bathurst/data.ts), not client results. The tile's ground is the
 * BRANDED dither (./dither-ground.tsx, in THE palette, ./dither-palette.ts), reused, not a new one. It is a WebGL canvas, so only
 * the pair ON SCREEN mounts one (`live`): two canvases, not six.
 *
 * Figures, not controls: no orange, no hover, not links.
 */
/* THE palette's dark end (./dither-palette.ts): the same colours as every
   other dither, the light steps left off so the white figure holds. */
const TILE_PALETTE = DITHER_PALETTE.slice(2);

/* Each tile shows its OWN patch of the wave: an oversized ground, offset and
   sometimes mirrored by a seeded random number per tile. Seeded, not
   Math.random(), so the server and the browser draw the same crop and there
   is no hydration mismatch. */
const rand = (seed: number) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};
const crop = (seed: number) =>
  ({
    "--gx": `${-Math.round(rand(seed) * 150)}%`,
    "--gy": `${-Math.round(rand(seed + 0.5) * 150)}%`,
    "--fx": rand(seed + 0.25) > 0.5 ? -1 : 1,
    "--fy": rand(seed + 0.75) > 0.5 ? -1 : 1,
  }) as React.CSSProperties;

const MARKS = { chatgpt: ChatGptMark, google: GoogleMark } as const;

export function StatCards({ claim, live = true }: { claim: number; live?: boolean }) {
  const pair = STATS[claim];
  if (!pair) return null;
  return (
    <ul className="stats" role="list">
      {pair.map((s, n) => {
        const Icon = s.mark ? MARKS[s.mark] : null;
        return (
          <li className="stat" key={s.label}>
            <span className="stat-text">
              {/* The claim first and its source under it. A phone shows the
                  one-line `short`; the other is display:none, so a reader
                  hears one sentence, not two. */}
              <span className="stat-label stat-label--long">{s.label}</span>
              <span className="stat-label stat-label--short">{s.short}</span>
              <span className="stat-by">
                {Icon && <Icon className="stat-mark" />}
                {s.source}
              </span>
            </span>
            <StatFig figure={s.figure} seed={claim * 2 + n + 1} live={live} />
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The figure's tile on its own: the dither patch and the figure on it. ONE
 * tile for every statistic in the build — the stage's pairs above, and the
 * assessment's reveal (./assessment.tsx). `seed` picks the patch of the wave.
 */
export function StatFig({
  figure,
  seed,
  live = true,
}: {
  figure: string;
  seed: number;
  live?: boolean;
}) {
  return (
    <span className="stat-fig">
      {live && (
        <span className="stat-crop" style={crop(seed)}>
          <DitherGround
            palette={TILE_PALETTE}
            pixelSize={1}
            colorNum={4}
            waveFrequency={0.35}
          />
        </span>
      )}
      <b>{figure}</b>
    </span>
  );
}
