import type { Metadata } from "next";
import { loadContent } from "../../lib/content";
import StudioPage from "../../components/StudioPage";
import { pageMeta } from "../../lib/site";
import { GROW_STATUS, STUDIOS } from "../../data/pricing";
const plans = (STUDIOS.grow.planned ?? []).map((p) => `${p.title} ${p.price ?? ""}`.trim()).join(", ");
export const metadata: Metadata = pageMeta("GROW — Digital marketing (Beta)", `GROW digital marketing by MAKENDLESS, ${GROW_STATUS}. Fixed monthly prices, paid in advance: ${plans}. Ad spend paid separately.`, "/grow", { keywords: ["GROW digital marketing", "Meta ads management", "Google Ads management", "social media management", "local marketing India"] });
export default async function Page() { await loadContent(); return <StudioPage id="grow" />; }
