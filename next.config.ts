import type { NextConfig } from "next";

const securityHeaders = [
  // Block other sites from framing the app (clickjacking on /admin, /login).
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // Ignored by browsers over plain http (localhost); enforces HTTPS once deployed.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Lets a verification build run next to `npm run dev` without sharing the .next folder.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  experimental: {
    // Admin product form uploads up to 10 photos (max 8 MB each, validated in the action).
    serverActions: { bodySizeLimit: "50mb" },
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io" },
    ],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
