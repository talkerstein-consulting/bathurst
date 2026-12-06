import { ChevronLeft } from "lucide-react";
import { Cta } from "./cta";
import { TopBar } from "./topbar";

/**
 * The shell every placeholder route shares: the same header the home page
 * carries, one honest line about what is not built, and a working way back
 * (D06 — every page has a visible back control).
 */
export function Stub({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <>
      <TopBar />

      <div className="shell shell--bar">
        <main className="col">
          <section className="stub">
            <h2>{title}</h2>
            <p>{body}</p>
            <Cta as="a" href="/" label="Back to the home page">
              <ChevronLeft className="glyph sm" aria-hidden="true" />
              Back
            </Cta>
          </section>
        </main>
      </div>
    </>
  );
}
