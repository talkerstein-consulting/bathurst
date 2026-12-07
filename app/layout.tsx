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

const TITLE = "TCG — Bathurst";
const DESCRIPTION =
  "The essentials a Bathurst business needs online: a site, the services on it, and a way to be found.";

export const metadata: Metadata = {
  /* Absolute URLs are built off this. Without it the og:image below resolves
     relative and most scrapers drop it. Set NEXT_PUBLIC_SITE_URL in the
     deploy environment; localhost is only the fallback for `next dev`. */
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: TITLE,
  description: DESCRIPTION,
  /* THE LINK PREVIEW. This page is shared phone-to-phone — texted, sent in
     WhatsApp, posted — far more than it is typed in. Until now it had no
     og:* at all, so every one of those shares rendered as a bare grey URL
     with no picture and no sentence. The card is the first thing most of
     this page's mobile traffic ever sees.

     The picture itself is NOT listed here. It is app/opengraph-image.webp,
     and Next's file convention emits its url, width, height and type from
     the file on disk — so the declared size can never drift from the real
     one. Its alt is app/opengraph-image.alt.txt. */
  openGraph: {
    type: "website",
    siteName: "Talkerstein Consulting Group",
    locale: "en_CA",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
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
