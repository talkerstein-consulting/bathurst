import type { Metadata } from "next";
import { SystemVisualizer } from "@/lib/design/SystemVisualizer";
import { Tabs } from "../tabs";
import "../style.css";

export const metadata: Metadata = {
  title: "The spec — TCG design system",
  description:
    "The portable visualizer: the whole system rendered from lib/design/system.ts with no stylesheet of its own.",
  robots: { index: false, follow: false },
};

/**
 * /style/spec — the SAME system, rendered portably.
 *
 * /style checks this build. This renders the system itself: SystemVisualizer
 * imports React, lib/design/system.ts and lib/design/tokens.ts and nothing
 * else, injects its own `:root` from tokensCss(), and would look exactly like
 * this dropped into a project with no CSS at all. That is what makes it the
 * thing to hand to another front end, and what makes this route a test of it —
 * if the generated tokens have stopped matching globals.css, this page is
 * where it shows.
 *
 * The route is this build's (the tab bar and style.css are); the component
 * underneath it is not.
 */
export default function Spec() {
  return (
    <>
      <div className="sg-spec-tabs">
        <Tabs />
      </div>
      <SystemVisualizer />
    </>
  );
}
