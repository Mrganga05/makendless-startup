import type { Metadata } from "next";
import ReferEarn from "../../components/pricing/ReferEarn";
import { ButtonLink, Arrow } from "../../components/ui";
import { REFERRAL } from "../../data/pricing";
import { NUMBERS } from "../../data/owner";
import { loadContent } from "../../lib/content";
import { inr } from "../../lib/pricing";
import { pageMeta } from "../../lib/site";

export const metadata: Metadata = pageMeta(
  "Refer and earn",
  `Refer a business or creator to MAKENDLESS. They get ${inr(REFERRAL.discount)} off their first project and you get ${inr(REFERRAL.credit)} off your next one, on projects of ${inr(REFERRAL.minTotal)} or more.`,
  "/refer",
);

/* Every amount comes from REFERRAL in data/pricing.ts; the credit validity from data/owner.ts. */
const STEPS = [
  { title: "Get your link", text: "Enter your name and WhatsApp number to get your own referral link." },
  { title: "Share it with a business or creator", text: "Send it on WhatsApp or copy it. They use it when they start a project." },
  { title: `You both get ${inr(REFERRAL.discount)} off`, text: `They get ${inr(REFERRAL.discount)} off their first order and you get ${inr(REFERRAL.credit)} off your next one.` },
];
const TERMS = [
  `For projects of ${inr(REFERRAL.minTotal)} or more.`,
  `Your ${inr(REFERRAL.credit)} discount is applied on your next order, once the new client has paid.`,
  "No limit: refer as many businesses and creators as you like.",
];
const FAQS = [
  { q: "Who can I refer?", a: "Any business or creator who could use our videos, websites or digital marketing. Share your link with them; the offer applies when they start a project with it." },
  { q: `When do I get my ${inr(REFERRAL.credit)}?`, a: `When the client you referred starts a project of ${inr(REFERRAL.minTotal)} or more and has paid, you get ${inr(REFERRAL.credit)} off your next order. Credits stay valid for ${NUMBERS.creditMonths} months.` },
  { q: "Is there a limit?", a: `No. There is no limit on referrals: every new client you refer gives you ${inr(REFERRAL.credit)} off your next order.` },
];

export default async function Page() {
  await loadContent();
  return (
    <>
      <section data-tone="dark" className="pac-band relative isolate overflow-hidden bg-violet px-4 pb-16 pt-28 text-light sm:px-6 md:px-8 md:pb-24 md:pt-36">
        <div className="mx-auto max-w-7xl"><ReferEarn standalone titleAs="h1" /></div>
      </section>

      <section data-tone="light" aria-labelledby="refer-how" className="bg-paper px-5 text-dark md:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="section-label">How it works</p>
          <h2 id="refer-how" className="home-h2">Three steps to {inr(REFERRAL.discount)} off.</h2>
          <ol className="pro-compact refer-steps">
            {STEPS.map((s, i) => (
              <li key={s.title} className="pro-card">
                <span className="pro-num tabular-nums" aria-hidden="true">0{i + 1}</span>
                <h3 className="pro-title">{s.title}</h3>
                <p className="pro-text">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section data-tone="dark" aria-label="Terms and questions" className="bg-surface-2 px-5 text-light md:px-8">
        <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="section-label">Terms</p>
            <h2 className="home-h2">The terms</h2>
            <ul className="refer-terms">
              {TERMS.map((t) => <li key={t}>{t}</li>)}
            </ul>
            <div className="mt-10 flex flex-wrap gap-3">
              <ButtonLink href="/start-project">Start a project <Arrow /></ButtonLink>
            </div>
          </div>
          <div>
            <p className="section-label">Questions</p>
            <h2 className="home-h2">Good to know</h2>
            <div className="refer-faq">
              {FAQS.map((f) => (
                <details key={f.q}>
                  <summary><h3>{f.q}</h3></summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
