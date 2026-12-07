import type { Metadata } from "next";
import ReferEarn from "../../components/pricing/ReferEarn";
import { REFERRAL } from "../../data/pricing";
import { loadContent } from "../../lib/content";
import { inr } from "../../lib/pricing";
import { pageMeta } from "../../lib/site";

export const metadata: Metadata = pageMeta(
  "Refer and earn",
  `Refer a business or creator to MAKENDLESS. They get ${inr(REFERRAL.discount)} off their first project and you get ${inr(REFERRAL.credit)} off your next one, on projects of ${inr(REFERRAL.minTotal)} or more.`,
  "/refer",
);

export default async function Page() {
  await loadContent();
  return (
    <section data-tone="dark" className="pac-band relative isolate overflow-hidden bg-violet px-4 pb-16 pt-28 text-light sm:px-6 md:px-8 md:pb-24 md:pt-36">
      <div className="mx-auto max-w-7xl"><ReferEarn standalone /></div>
    </section>
  );
}
