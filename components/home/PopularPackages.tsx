/* "Popular packages": three real combo packs from data/pricing.ts (Starter, Launch, Creator), the same cards and
   "Add this pack" button as on /studios; the selection bar appears while the section is on screen. */
import Link from "next/link";
import { COMBOS_ENABLED } from "../../data/pricing";
import { ComboList } from "../pricing/ComboPacks";
import { PricingRegion } from "../pricing/state";
import { Arrow } from "../ui";

const POPULAR = ["starter", "launch", "creator"];

export default function PopularPackages() {
  if (!COMBOS_ENABLED) return null;
  return (
    <section id="packages" data-tone="dark" aria-labelledby="packages-title" className="pkgs bg-ink px-5 text-light md:px-8">
      <div className="mx-auto max-w-7xl">
        <p className="section-label">Save more</p>
        <h2 id="packages-title" className="home-h2">Popular packages</h2>
        <PricingRegion>
          <ComboList ids={POPULAR} className="pkgs-combos text-dark" />
        </PricingRegion>
        <div className="pkgs-foot">
          <Link href="/studios" className="btn btn-secondary btn-dark">See all services <Arrow /></Link>
        </div>
      </div>
    </section>
  );
}
