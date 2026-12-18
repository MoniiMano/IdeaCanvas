import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Board dates and browser storage are computed per visit, so pages are not cached shells.
  cacheComponents: false,
  partialPrefetching: false,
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
