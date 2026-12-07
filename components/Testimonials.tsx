/* Home page testimonials, right after "Selected work": 1-3 real quotes from data/trust.ts, each tagged with its studio.
   The section stays hidden until at least one testimonial is added there (with the client's OK). */
import { testimonials } from "../data/trust";
import { Eyebrow, KineticHeading } from "./ui";

const TAG = { CREATE: "tag-create", BUILD: "tag-build", GROW: "tag-grow" } as const;

export default function Testimonials() {
  if (!testimonials.length) return null;
  return (
    <section id="testimonials" data-tone="light" aria-labelledby="testimonials-title" className="bg-paper px-4 py-16 text-dark sm:px-6 md:px-8 md:py-24">
      <div className="mx-auto max-w-7xl">
        <Eyebrow tone="light">Testimonials</Eyebrow>
        <KineticHeading id="testimonials-title" text="What clients say" className="text-[clamp(2rem,6vw,3.6rem)] font-extrabold leading-tight tracking-tight" />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.slice(0, 3).map((t) => (
            <li key={t.name + t.quote.slice(0, 12)} className="quote-card">
              <span className={`pill ${TAG[t.service]}`}>{t.service}</span>
              <blockquote className="mt-4 text-[17px] leading-relaxed">&ldquo;{t.quote}&rdquo;</blockquote>
              <p className="mt-4 font-bold">{t.name}<span className="font-medium text-muted-dark"> · {t.business}</span></p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
