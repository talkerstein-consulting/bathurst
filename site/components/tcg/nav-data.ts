/**
 * One source for the navigation, read by the page bar, the sticky bar and the
 * megamenu, so the three can never drift apart.
 *
 * These are the Bathurst campaign's own sections (app/page.tsx), in the order
 * the page runs. Every destination is an anchor on that one page: the campaign
 * has no second route, so the navigation moves you down it rather than away.
 */
export type NavSection = {
  href: string;
  label: string;
  children: Array<[string, string]>;
};

export const NAV: NavSection[] = [
  {
    href: "#solution",
    label: "What you get",
    children: [
      ["#solution", "Professional design"],
      ["#solution", "Services & products"],
      ["#solution", "Customer inquiries"],
      ["#solution", "Local visibility"],
    ],
  },
  {
    href: "#who",
    label: "Who it’s for",
    children: [
      ["#who", "Cafés & restaurants"],
      ["#who", "Personal services"],
      ["#who", "Retail & specialty shops"],
      ["#who", "Local service businesses"],
    ],
  },
  {
    href: "#how",
    label: "How it works",
    children: [
      ["#how", "Tell us about your business"],
      ["#how", "We build your website"],
      ["#how", "Review and launch"],
    ],
  },
  {
    /* The client map is in the hero now, not a section of its own, so there is no
       `#footprint` to send anyone to. What is left under this heading is the claim
       the map was evidence for. */
    href: "#local",
    label: "The neighbourhood",
    children: [
      ["#local", "Along the corridor"],
    ],
  },
  {
    href: "#pricing",
    label: "Pricing",
    children: [
      ["#pricing", "Starter"],
      ["#pricing", "Business"],
      ["#pricing", "Storefront"],
    ],
  },
];
