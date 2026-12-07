/** NEXT_DIST lets a dev server and a production build run side by side without sharing a cache folder. */
/* htmlLimitedBots: every visitor gets the page title and description inside <head> (no streamed metadata on dynamic pages like /contact) */
export default { reactStrictMode: true, poweredByHeader: false, htmlLimitedBots: /.*/, distDir: process.env.NEXT_DIST || ".next",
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
