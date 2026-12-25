import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import { unstable_readConfig } from "wrangler";

const dev = process.env.NODE_ENV === "development";

/*
 * The CMS (admin/). `next dev` reads its local databases and bucket (.wrangler/state/v3, the ones the dashboard writes
 * to) through the "local" block of wrangler.jsonc. A build has the CMS when wrangler.jsonc has its databases at the
 * top level, or with CMS_ENV=local; without them the pages are built ahead with the content in src/.
 */
if (dev) initOpenNextCloudflareForDev({ environment: "local" });
const cmsEnv = dev ? "local" : process.env.CMS_ENV;
const cmsOn = unstable_readConfig({ config: "wrangler.jsonc", env: cmsEnv }, { hideWarnings: true }).d1_databases.some((d) => d.binding === "CONTENT_DB");

/*
 * Security headers for every response Next.js serves. Static files on
 * Cloudflare get the same set from public/_headers.
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

/*
 * Framing: only this site may show its pages in a frame, except a Preview link (?preview=…), which the dashboard opens
 * in one. Such a link is a draft, so it is kept out of search engines too. CMS_ADMIN_ORIGIN, read when the site is
 * built, replaces the dashboard's address once it has its own domain.
 */
const adminOrigins = [process.env.CMS_ADMIN_ORIGIN?.replace(/\/+$/, "") || "https://bsl-admin.hello-aaf.workers.dev", ...(cmsEnv === "local" ? ["http://localhost:5174"] : [])];
const previewHeaders = [
  { key: "Content-Security-Policy", value: `frame-ancestors 'self' ${adminOrigins.join(" ")}` },
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  env: { CMS_ON: cmsOn ? "1" : "" },
  // The root layout sits under [lang], so unmatched addresses need their own document (src/app/global-not-found.tsx).
  experimental: { globalNotFound: true },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/:path*", missing: [{ type: "query", key: "preview" }], headers: [{ key: "X-Frame-Options", value: "SAMEORIGIN" }] },
      { source: "/:path*", has: [{ type: "query", key: "preview" }], headers: previewHeaders },
    ];
  },
  // Separate output dir for local production previews; leave unset for the Cloudflare build.
  distDir: process.env.NEXT_DIST_DIR || ".next",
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
