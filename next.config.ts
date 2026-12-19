import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Two root layouts (English and Spanish, each with its own <html lang>), so the 404 for unknown addresses lives in
  // app/global-not-found.tsx.
  experimental: { globalNotFound: true },
  partialPrefetching: true,
  turbopack: {
    root: "/Users/mellamputi_vedhanth/Hackathons",
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
