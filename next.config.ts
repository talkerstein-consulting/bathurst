import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The preview pane loads the page from 127.0.0.1, not localhost; without this
  // Next blocks every dev chunk (CSS + JS) and the page renders unstyled.
  allowedDevOrigins: ["127.0.0.1"],
  cacheComponents: true,
  // THE OLD ASSESSMENT URLS (client, 2026-12-11). The 319 build served its
  // campaign assessment at /check and /check-2, and the emails link there.
  // That build now runs as its own Vercel project, "bathurst-check", deployed
  // from the branch main-before-320-essentials; these send the old links on
  // to it, path and query intact. Temporary (307) so the paths can be taken
  // back later without browsers having cached a permanent redirect.
  async redirects() {
    return [
      { source: "/check", destination: "https://bathurst-check.vercel.app/check", permanent: false },
      { source: "/check-2", destination: "https://bathurst-check.vercel.app/check-2", permanent: false },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
