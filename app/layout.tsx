import type { Metadata, Viewport } from "next";
import { Jost } from "next/font/google";
import { GrungeDefs } from "@/components/tcg/grunge";
import "./globals.css";

/* Jost is the body face; Cheltenham and Slowly Signature are self-hosted in
   globals.css because they are licensed files, not Google fonts. */
const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-jost",
});

export const metadata: Metadata = {
  title: "TCG — Bathurst",
  description:
    "The essentials a Bathurst business needs online: a site, the services on it, and a way to be found.",
};

export const viewport: Viewport = {
  themeColor: "#F3F7F3",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={jost.variable}>
      <body>
        {/* The grunge filter every printed rule and drawn line references as
            url(#grunge). It must exist exactly once per document. */}
        <GrungeDefs />
        {children}
        {/* The paper grain, over the whole site. Last in the body so it is over
            everything without having to out-rank anything, and inert: it takes
            no clicks and is not in the accessible tree. app/globals.css. */}
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  );
}
