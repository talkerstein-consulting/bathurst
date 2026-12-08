import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The preview pane loads the page from 127.0.0.1, not localhost; without this
  // Next blocks every dev chunk (CSS + JS) and the page renders unstyled.
  allowedDevOrigins: ["127.0.0.1"],
  cacheComponents: true,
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
