"use client";
/* Google Analytics 4. Loads only when NEXT_PUBLIC_GA_ID is set (Vercel → Environment Variables), never on /admin.
   Page views on every page change; the other events (Lead, Contact, ViewContent) come through trackPixel() in MetaPixel.tsx,
   which sends them to both Meta and Google. */
import { usePathname } from "next/navigation";
import { useEffect } from "react";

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
  w.gtag("config", ID, { send_page_view: false });
}
let loaded = false;
function load() {
  if (loaded) return;
  loaded = true;
  const s = document.createElement("script");
  s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ID)}`;
  document.head.appendChild(s);
}

export default function GoogleAnalytics() {
  const path = usePathname() || "/";
  const off = !ID || path.startsWith("/admin");
  useEffect(() => {
    if (off) return;
    load();
    (window as W).gtag?.("event", "page_view", { page_path: path, page_location: location.href, page_title: document.title });
  }, [path, off]);
  return null;
}
