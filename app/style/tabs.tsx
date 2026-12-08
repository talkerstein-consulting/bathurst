"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

/**
 * The two views of the system, in the guide's own bar.
 *
 *   /style        the rules, checked live
 *   /style/front  the rules USED — a front page rebuilt out of the modules
 *   /style/spec   the same rules, rendered PORTABLY (no stylesheet of its own)
 *
 * They are tabs and not sections because they answer different questions. The
 * rules page says what the system allows; the front page says whether what it
 * allows is enough to build a real one, which is the only test that finds a
 * missing module.
 */
const TABS = [
  ["/style", "The rules"],
  ["/style/front", "The front page"],
  ["/style/spec", "The spec"],
] as const;

export function Tabs() {
  const here = usePathname();
  return (
    <nav className="sg-tabs" aria-label="Views">
      {TABS.map(([href, label]) => (
        <Link key={href} href={href} aria-current={here === href ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}

