import type { Metadata, Viewport } from "next";
import { Kalam } from "next/font/google";
import "./globals.css";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import { SelectionProvider } from "../components/pricing/state";
import { HOME_DESCRIPTION, HOME_TITLE, SITE_NAME, SITE_URL } from "../lib/site";
import WhatsAppFloat from "../components/WhatsAppFloat";
import ChatWidget from "../components/ChatWidget";
import PublicChrome from "../components/PublicChrome";
import MetaPixel from "../components/MetaPixel";
import GoogleAnalytics from "../components/GoogleAnalytics";
import ContentBoot from "../components/ContentBoot";
import { loadContent } from "../lib/content";
import { structuredData } from "../lib/schema";
import { T, mixHex, rgbaOf } from "../lib/tokens";

/* Satoshi (all text) comes from Fontshare, see <head> below; Kalam only writes the handwritten sticky notes */
const kalam = Kalam({ subsets: ["latin"], weight: "400", variable: "--font-kalam", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: HOME_TITLE, template: `%s | ${SITE_NAME}` },
  description: HOME_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: ["MAKENDLESS", "video editing", "website development", "digital marketing", "WhatsApp automation", "AI Assistant", "fixed prices", "India"],
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: { type: "website", siteName: SITE_NAME, title: HOME_TITLE, description: HOME_DESCRIPTION, url: "/", locale: "en_IN" },
  twitter: { card: "summary_large_image", title: HOME_TITLE, description: HOME_DESCRIPTION },
};
export const viewport: Viewport = { themeColor: T.navy900, width: "device-width", initialScale: 1 };

/* Website content (prices, FAQ, work, reviews) comes from the database: pages refresh at most every 60 s. */
export const revalidate = 60;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { c, s } = await loadContent();
  return (
    <html lang="en" className={kalam.variable}>
      <head>
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="" />
        {/* Satoshi files used on every page (400 text, 500 / 700 / 900 headings and buttons), fetched early */}
        <link rel="preload" as="font" type="font/woff2" href="https://cdn.fontshare.com/wf/NWBQYJIM7GCZ5XWD7D26ARB3VDY55ZRT/K63EV2KZIGKLE7RANQ2U42S6SVHU5RJ7/X6XYTKIVDUW7GZTZPZNN4EUM5KH54KHF.woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <noscript><style>{`.rv-mask-up>.rv-inner,.kh-inner{transform:none!important}.rv-wipe-right,.rv-clip-down{clip-path:none!important}.rv-scale-in,.rv-fade{opacity:1!important;transform:none!important}`}</style></noscript>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:font-bold focus:text-black">Skip to content</a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData()) }} />
        <ContentBoot c={c} s={s}>
          <PublicChrome><Nav /></PublicChrome>
          <SelectionProvider><main id="main">{children}</main><WhatsAppFloat /><ChatWidget /></SelectionProvider>
          <PublicChrome><Footer /></PublicChrome>
          <MetaPixel />
          <GoogleAnalytics />
        </ContentBoot>
      </body>
    </html>
  );
}
