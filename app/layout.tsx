import type { Metadata, Viewport } from "next";
import { Figtree, Kalam, Syne } from "next/font/google";
import "./globals.css";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import { SelectionProvider } from "../components/pricing/state";
import { HOME_DESCRIPTION, HOME_TITLE, SITE_NAME, SITE_URL } from "../lib/site";
import WhatsAppFloat from "../components/WhatsAppFloat";
import ChatWidget from "../components/ChatWidget";
import PublicChrome from "../components/PublicChrome";
import MetaPixel from "../components/MetaPixel";
import ContentBoot from "../components/ContentBoot";
import { loadContent } from "../lib/content";
import { structuredData } from "../lib/schema";

const syne = Syne({ subsets: ["latin"], variable: "--font-syne", display: "swap", adjustFontFallback: false });
/* used only inside the home hero */
const figtree = Figtree({ subsets: ["latin", "latin-ext"], variable: "--font-fig", display: "swap" });
const kalam = Kalam({ subsets: ["latin"], weight: "400", variable: "--font-kalam", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: HOME_TITLE, template: `%s | ${SITE_NAME}` },
  description: HOME_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: ["MAKENDLESS", "creative and technology studio India", "video editing", "website development", "WhatsApp automation", "AI Assistant", "fixed prices"],
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: { type: "website", siteName: SITE_NAME, title: HOME_TITLE, description: HOME_DESCRIPTION, url: "/", locale: "en_IN" },
  twitter: { card: "summary_large_image", title: HOME_TITLE, description: HOME_DESCRIPTION },
};
export const viewport: Viewport = { themeColor: "#0c1024", width: "device-width", initialScale: 1 };

/* Website content (prices, FAQ, work, reviews) comes from the database: pages refresh at most every 60 s. */
export const revalidate = 60;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { c, s } = await loadContent();
  return (
    <html lang="en" className={`${syne.variable} ${figtree.variable} ${kalam.variable}`}>
      <body>
        <noscript><style>{`.rv-mask-up>.rv-inner,.kh-inner{transform:none!important}.rv-wipe-right,.rv-clip-down{clip-path:none!important}.rv-scale-in,.rv-fade{opacity:1!important;transform:none!important}`}</style></noscript>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:font-bold focus:text-black">Skip to content</a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData()) }} />
        <ContentBoot c={c} s={s}>
          <PublicChrome><Nav /></PublicChrome>
          <SelectionProvider><main id="main">{children}</main><WhatsAppFloat /><ChatWidget /></SelectionProvider>
          <PublicChrome><Footer /></PublicChrome>
          <MetaPixel />
        </ContentBoot>
      </body>
    </html>
  );
}
