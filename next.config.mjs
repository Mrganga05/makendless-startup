/** NEXT_DIST lets a dev server and a production build run side by side without sharing a cache folder. */
/* htmlLimitedBots: every visitor gets the page title and description inside <head> (no streamed metadata on dynamic pages like /contact) */
/* Custom domain: when NEXT_PUBLIC_SITE_URL is a real domain (not *.vercel.app), the production *.vercel.app address
   sends every visitor there with a permanent 301. Preview deployments are never redirected. */
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
const toDomain = !!SITE && process.env.VERCEL_ENV === "production" && !/\.vercel\.app$/i.test(new URL(SITE).hostname);

export default { reactStrictMode: true,
  async redirects() {
    return toDomain ? [{ source: "/:path*", has: [{ type: "host", value: "(?<sub>.+)\\.vercel\\.app" }], destination: `${SITE}/:path*`, statusCode: 301 }] : [];
  }, poweredByHeader: false, htmlLimitedBots: /.*/, distDir: process.env.NEXT_DIST || ".next",
  /* The team dashboard and every API stay out of search engines. */
  async headers() {
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    const security = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
    ];
    return [{ source: "/:path*", headers: security }, { source: "/admin", headers: noindex }, { source: "/admin/:path*", headers: noindex }, { source: "/api/:path*", headers: noindex }];
  },
};
