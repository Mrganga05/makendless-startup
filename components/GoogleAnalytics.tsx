"use client";
/* Google Analytics 4. Loads only when NEXT_PUBLIC_GA_ID is set (Vercel → Environment Variables), never on /admin.
   Page views: counted ONCE each, by GA itself: the config sends the first one when the page loads, and GA4's
   "page changes based on browser history events" (Enhanced measurement, on by default) sends one for every
   client-side navigation. No manual page_view here, so nothing is counted twice.
   The other events (Lead, Contact, ViewContent) come through trackPixel() in MetaPixel.tsx (sent to Meta and Google). */
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { afterSettle } from "../lib/after-settle";

/* GA4 Measurement ID only ("G-XXXXXXX"). Anything else (a GTM container "GTM-…", an old "UA-…" id) is ignored.
   The script is Google's GA4 tag (gtag.js); no Google Tag Manager container is used. */
const RAW = (process.env.NEXT_PUBLIC_GA_ID || "").trim();
const ID = /^G-[A-Z0-9]{4,}$/i.test(RAW) ? RAW.toUpperCase() : "";
type W = Window & { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void };

/* the queue exists from the start, so events sent before the script arrives (a Lead, a first ViewContent) are kept */
if (typeof window !== "undefined" && ID && !location.pathname.startsWith("/admin") && !(window as W).gtag) {
  const w = window as W;
  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag() { (w.dataLayer as unknown[]).push(arguments); }; // eslint-disable-line prefer-rest-params
  w.gtag("js", new Date());
  w.gtag("config", ID); // sends the page_view of the first page
}
let loaded = false;
function load() {
  if (loaded) return;
  loaded = true;
  /* the dataLayer queue keeps every event; the GA4 script downloads once the page has settled */
  afterSettle(() => {
    const s = document.createElement("script");
    s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ID)}`;
    document.head.appendChild(s);
  });
}

export default function GoogleAnalytics() {
  const path = usePathname() || "/";
  const off = !ID || path.startsWith("/admin");
  useEffect(() => {
    if (off) return;
    load();
  }, [path, off]);
  return null;
}
