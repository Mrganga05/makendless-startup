/* Slim referral line between the final call to action and the footer. Full details and the link generator are on /refer. */
import Link from "next/link";
import { REFERRAL } from "../../data/pricing";
import { inr } from "../../lib/pricing";

export default function ReferStrip() {
  return (
    <section data-tone="dark" aria-label="Refer and earn" className="refer-strip bg-violet px-5 text-light md:px-8">
      <div className="mx-auto flex max-w-[76rem] flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <p className="refer-strip-text">Refer a business. You both get {inr(REFERRAL.discount)} off.</p>
        <Link href="/refer" className="btn btn-primary btn-dark">Get my referral link</Link>
      </div>
    </section>
  );
}
