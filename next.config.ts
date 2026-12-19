import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

const cspDirectives = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "script-src 'self' 'unsafe-inline'" + (isProd ? "" : " 'unsafe-eval'"),
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.hirzexa.com",
  "media-src 'self' blob:",
  "frame-src 'self'",
  ...(isProd ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(self), geolocation=(), payment=(), usb=()",
  },
  {
    key: "Content-Security-Policy",
    value: cspDirectives,
  },
];

const noStoreHeaders = [
  {
    key: "Cache-Control",
    value: "private, no-store, no-cache, max-age=0, must-revalidate",
  },
  {
    key: "Pragma",
    value: "no-cache",
  },
];

const nextConfig: NextConfig = {
  // Locale metadata is inexpensive; include it in the initial head for every client.
  htmlLimitedBots: /.*/,
  distDir: process.env.NEXT_DIST_DIR || ".next",
  poweredByHeader: false,
  async rewrites() {
    // Separate Next application. Never proxy customer requests into /admin.
    // Explicitly match both bare /admin.flow (dotted path) and /admin.flow/:path*.
    // On Vercel, proxy to the dedicated Flow portal origin (never hirzexa.com itself,
    // which would cause an infinite 508 Loop Detected rewrite).
    const configuredPortalOrigin = (process.env.FLOW_ADMIN_ORIGIN || "").trim().replace(/\/+$/, "");
    const portalOrigin =
      configuredPortalOrigin && configuredPortalOrigin !== "https://hirzexa.com" && configuredPortalOrigin !== "https://www.hirzexa.com"
        ? configuredPortalOrigin
        : process.env.VERCEL === "1"
          ? "https://hirzexa-flow-admin.vercel.app"
          : "http://127.0.0.1:3002";
    return {
      beforeFiles: [
        { source: "/admin.flow", destination: `${portalOrigin}/admin.flow` },
        { source: "/admin.flow/:path*", destination: `${portalOrigin}/admin.flow/:path*` },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      ...["/services", "/engineering", "/expertise", "/solutions", "/applications", "/work"].map(source => ({ source, destination: "/business", permanent: true })),
      ...["/technology", "/ai-architect", "/products/aegis-ai"].map(source => ({ source, destination: "/lab", permanent: true })),
      { source: "/products", destination: "/", permanent: true },
      ...[
        ["/partnerships", "Partnerships & Collaborations"],
        ["/investors", "Investors & Fundraising"],
        ["/billing", "Finance & Billing"],
        ["/orders", "Orders & Purchasing"],
        ["/legal", "Legal Matters"],
      ].map(([source, category]) => ({ source, destination: `/contact?category=${encodeURIComponent(category)}`, permanent: true })),
    ];
  },
  images: {
    dangerouslyAllowSVG: false,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        source: "/admin/:path*",
        headers: noStoreHeaders,
      },
      {
        source: "/admin.flow",
        headers: [
          ...noStoreHeaders,
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
      {
        source: "/admin.flow/:path*",
        headers: [
          ...noStoreHeaders,
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
      {
        source: "/api/admin/:path*",
        headers: noStoreHeaders,
      },
      {
        source: "/api/applications/:path*",
        headers: noStoreHeaders,
      },
      {
        source: "/api/metrics",
        headers: noStoreHeaders,
      },
    ];
  },
};

export default nextConfig;
