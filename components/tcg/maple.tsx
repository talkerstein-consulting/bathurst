/**
 * The maple leaf, as the flag draws it: eleven points, one piece, on its stem.
 *
 * FLAGGED (D03). The system's icons are Lucide, and Lucide has no maple leaf —
 * its `leaf` is a generic foliage glyph and reads as nothing in particular at
 * 15px. This is the national mark, so it is drawn rather than approximated, and
 * it is the only icon in the build that is not Lucide.
 *
 * It is painted in --maple, not in currentColor: the leaf is red because that
 * is what the leaf is, and it stays red beside type that is Steel Blue. It is
 * decorative — the line beside it carries the meaning — so it is hidden from
 * the accessible tree.
 */
export function MapleLeaf({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`maple ${className}`}
      viewBox="0 0 512 512"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M256 32l-37 69c-4 8-12 7-20 3l-27-14 20 107c4 20-10 20-17 11l-47-52-8 27c-1 4-6 8-13 7l-59-13 16 57c3 13 6 18-4 21l-21 10 103 84c4 3 6 9 5 15l-9 30 98-11c3 0 6 2 6 6l-4 111h30l-4-111c0-4 3-6 6-6l98 11-9-30c-1-6 1-12 5-15l103-84-21-10c-10-3-7-8-4-21l16-57-59 13c-7 1-12-3-13-7l-8-27-47 52c-7 9-21 9-17-11l20-107-27 14c-8 4-16 5-20-3z" />
    </svg>
  );
}
