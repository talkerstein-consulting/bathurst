/**
 * One source for the navigation, read by the bar's titles row.
 *
 * These are the sections of the outline, in the order the page runs them.
 * Every destination is an anchor on that one page: the site has no second
 * route yet, so the navigation moves you down it rather than away.
 */
export type NavSection = { href: string; label: string };

export const NAV: NavSection[] = [
  /* Visibility, "your site" and "what it does" are ONE stage now, not three
     bands, so there is one destination for all of them. A second or third
     title pointing at the same anchor would be a title that does nothing. */
  { href: "#visibility", label: "Get Found" },
  { href: "#included", label: "What's Included" },
  { href: "#clients", label: "Our Clients" },
];
