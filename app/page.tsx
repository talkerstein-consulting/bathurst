import { TopBar } from "@/components/tcg/topbar";
import { Stage } from "@/components/tcg/stage";
import { Sections } from "@/components/tcg/sections";
import { Footer } from "@/components/tcg/footer";
import { PaperIntro } from "@/components/tcg/paper-intro";
import { PinnedCta } from "@/components/tcg/pinned-cta";
import { BarOnScroll } from "@/components/tcg/bar-on-scroll";
import { ClippyChat } from "@/components/tcg/clippy-chat";
import "./solution.css";
import "./stage.css";
import "./sections.css";
import "./clients.css";
import "./footer.css";
import "./assessment.css";

/**
 * The home page.
 *
 * The first three sections of the outline — the hero, Visibility, and the
 * digital storefront — are no longer three bands. They are ONE pinned stage
 * (components/tcg/stage.tsx): the h1 leaves, the film shrinks to its own
 * centre, a phone grows from that same centre, and the heading morphs twice
 * while the phone changes what it is showing. 04 to 07 follow as ordinary
 * bands (components/tcg/sections.tsx), ending on the postcard.
 *
 * app/solution.css is still imported, and is now carrying ONE thing: the
 * .phone block, the device chrome both faces are drawn in. The band it was
 * written for is gone.
 *
 * WIREFRAME. Headings and body copy are the outline's. The pictures in 05 and
 * the client shots in 06 are still labelled empty boxes, because none has been
 * chosen — that, and only that, is what makes this a wireframe.
 */
export default function Home() {
  return (
    <>
      {/* The desk the paper spins onto is <html>'s own background while the
          intro runs (app/globals.css); there is no layer for it, because a
          layer loses to the canvas. .sheet is a plain wrapper until <html>
          carries data-intro. */}
      <PaperIntro />
      <div className="sheet">
        <TopBar />
        <main>
          <Stage />
          <Sections />
        </main>
        {/* Full bleed, so it sits outside the page's column — the same place
            it has in the 309 build it came from. */}
        <Footer />
        {/* The fixed furniture is INSIDE the sheet on purpose: while the
            paper is small and off the desk, the bar and the pinned ask
            belong to the paper, not to the window. */}
        <PinnedCta />
        <BarOnScroll />
        <ClippyChat />
      </div>
    </>
  );
}
