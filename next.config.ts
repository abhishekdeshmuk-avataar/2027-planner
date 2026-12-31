import type { NextConfig } from "next";

const headers = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "same-origin" },
];

const config: NextConfig = {
  distDir: process.env.NEXT_DIST || ".next",
  poweredByHeader: false,
  outputFileTracingIncludes: { "/**": ["db/supabase-ca.crt"] }, // the database certificate travels with every page and route
  turbopack: { root: __dirname },
  headers: async () => [{ source: "/:path*", headers }],
};

export default config;
