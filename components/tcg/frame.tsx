"use client";

import type { ElementType, ReactNode } from "react";
import { TOK, useBox } from "./use-box";

/**
 * A framed box, ported from 309 (its components/tcg/frame.tsx).
 *
 * The double stroke is 309's card frame: an outer line at --outer-stroke and an
 * inner hairline a --gap inside it, both drawn as SVG rects rather than as a
 * CSS border, so they can be printed through the grunge filter like every other
 * line in the build. A border cannot be; that is the whole reason this exists.
 *
 * `single` draws one line instead of two; `hair` makes that single line a
 * hairline; `accent` flips the ink to orange — only ever on something operable.
 *
 * The strokes sit OUTSIDE the padding box, so a frame that holds a picture must
 * never set `overflow: hidden`: it would clip the outer line.
 */
function Lines({
  w,
  h,
  r,
  single,
  hair,
}: {
  w: number;
  h: number;
  r: number;
  single?: boolean;
  hair?: boolean;
}) {
  if (!w || !h) return null;
  const { so, si, gap } = TOK;
  const R = Math.min(r, h / 2, w / 2);
  const box = (inset: number) => ({
    x: inset,
    y: inset,
    width: Math.max(0, w - 2 * inset),
    height: Math.max(0, h - 2 * inset),
    rx: Math.max(0, R - inset),
  });
  return (
    <svg className="lines" aria-hidden="true">
      <g filter="url(#grunge)">
        {!single && <rect className="o" {...box(so / 2)} />}
        <rect
          className="i"
          {...box(single ? (hair ? 1 : so) / 2 : so + gap + si / 2)}
        />
      </g>
    </svg>
  );
}

export function Frame({
  as: Tag = "div",
  single,
  hair,
  accent,
  className = "",
  children,
  ...rest
}: {
  as?: ElementType;
  single?: boolean;
  hair?: boolean;
  accent?: boolean;
  className?: string;
  children?: ReactNode;
} & Record<string, unknown>) {
  const [ref, box] = useBox<HTMLDivElement>();
  const cls = [
    single ? "single" : "frame",
    hair && "hair",
    accent && "accent",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Tag ref={ref} className={cls} {...rest}>
      <Lines
        w={single ? box.w : box.w + 2 * TOK.so}
        h={single ? box.h : box.h + 2 * TOK.so}
        r={box.r + (single ? 0 : TOK.so)}
        single={single}
        hair={hair}
      />
      {children}
    </Tag>
  );
}
