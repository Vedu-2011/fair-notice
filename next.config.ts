import type { NextConfig } from "next";
import { SECURITY_HEADERS } from "./lib/security-headers";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: async () => [{ source: "/:path*", headers: [...SECURITY_HEADERS] }],
  cacheComponents: true,
  // Two root layouts (English and Spanish, each with its own <html lang>), so the 404 for unknown addresses lives in
  // app/global-not-found.tsx.
  experimental: { globalNotFound: true },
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
