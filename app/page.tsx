import Hero from "../components/home/Hero";
import { studioFromText, studioServices } from "../components/Studios";
import { studios } from "../data/studios";
import { REVIEWS } from "../data/work";
import SelectedWork from "../components/work/SelectedWork";
import Solutions from "../components/Solutions";
import { ReferSection } from "../components/pricing/ReferEarn";
import ProcessFaq from "../components/ProcessFaq";
import FinalCta from "../components/FinalCta";
import Testimonials from "../components/Testimonials";
import { loadContent } from "../lib/content";

export default async function Home() {
  await loadContent();
  /* hero + the three studio cards are one section */
  const cards = studios.map((s) => ({ id: s.id, verb: s.verb, name: s.name, href: s.href, beta: !!s.beta, from: studioFromText(s.id) ?? (s.beta ? "Monthly plans" : undefined), services: studioServices(s.id, (s.planned ?? []).map((x) => x.title)) }));
  const review = REVIEWS[0];
  return (
    <>
      <Hero cards={cards} quote={review && review.text.length <= 110 ? { quote: review.text, name: review.name } : undefined} />
      <SelectedWork />
      <Solutions />
      {/* Services and prices live on /create and /build only. */}
      <ReferSection />
      {/* Hidden until the first testimonial is added (data/work.ts REVIEWS or /admin). */}
      <Testimonials />
      <ProcessFaq />
      <FinalCta />
    </>
  );
}
