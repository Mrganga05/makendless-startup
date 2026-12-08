import Hero from "../components/home/Hero";
import { studioFromText, studioServices } from "../components/Studios";
import { studios } from "../data/studios";
import { testimonials } from "../data/trust";
import TrustStrip from "../components/home/TrustStrip";
import PopularPackages from "../components/home/PopularPackages";
import ReferStrip from "../components/home/ReferStrip";
import WhyUs from "../components/home/WhyUs";
import SelectedWork from "../components/work/SelectedWork";
import Solutions from "../components/Solutions";
import ProcessFaq from "../components/ProcessFaq";
import FinalCta from "../components/FinalCta";
import Testimonials from "../components/Testimonials";
import { loadContent } from "../lib/content";

export default async function Home() {
  await loadContent();
  /* hero + the three studio cards are one section */
  const cards = studios.map((s) => ({ id: s.id, verb: s.verb, name: s.name, href: s.href, beta: !!s.beta, from: studioFromText(s.id), services: s.id === "build" ? ["Business websites", "Apps & AI assistants", "Automation & website care"].map((name) => ({ name })) : studioServices(s.id, (s.planned ?? []).map((x) => x.title)) }));
  const review = testimonials[0];
  return (
    <>
      <Hero cards={cards} quote={review && review.quote.length <= 110 ? { quote: review.quote, name: review.name } : undefined} />
      <TrustStrip />
      <SelectedWork />
      {/* hidden until data/trust.ts has a testimonial */}
      <Testimonials />
      <Solutions />
      <PopularPackages />
      <WhyUs />
      <ProcessFaq />
      <FinalCta />
      <ReferStrip />
    </>
  );
}
