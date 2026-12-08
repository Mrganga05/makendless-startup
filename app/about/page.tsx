import type { Metadata } from "next";
import { loadContent } from "../../lib/content";
import Link from "next/link";
import PageShell from "../../components/PageShell";
import { ButtonLink, Arrow, BetaBadge, Eyebrow, KineticHeading, Reveal } from "../../components/ui";
import { SETTINGS, whatsappTo } from "../../data/settings";
import { pageMeta } from "../../lib/site";

export const metadata: Metadata = pageMeta("About", "Who MAKENDLESS is: one studio in India for videos, websites and automation, with fixed prices and one point of contact.", "/about", { keywords: ["about MAKENDLESS", "creative and technology studio", "video editing studio India", "website studio India", "CREATE BUILD GROW"] });

const pillars = [
  { verb: "CREATE", label: "Video Editing", href: "/create", text: "Reels and Shorts, YouTube videos, ads, podcasts, and motion graphics like logo animations, intros and thumbnails." },
  { verb: "BUILD", label: "Websites and Technology", href: "/build", text: "Business websites, online stores, booking websites, WhatsApp automation, AI Assistant, AI software and mobile apps." },
  { verb: "GROW", label: "Digital Marketing", href: "/grow", text: "Meta ads, social media and local marketing. Beta · taking first clients." },
];

const fair = [
  { title: "Fixed prices on our website", text: "No hidden quotes, and the same quality for every client." },
  { title: "Small expert team", text: "No big office or agency overheads, so you pay for the work, not the office." },
  { title: "Small changes are always free", text: "Text, images, colors and small fixes." },
  { title: "One studio for everything", text: "Videos, websites and automation work together, and combo packs save you more." },
];

const steps = [
  { n: "01", title: "Discover", text: "Pick your services on our website and tell us your requirements." },
  { n: "02", title: "Confirm", text: "We confirm the final price and delivery time on WhatsApp. You pay a 50% advance to start." },
  { n: "03", title: "Create", text: "Our team edits, builds, or both, and keeps you updated." },
  { n: "04", title: "Deliver", text: "You review the work, we make your revisions, and you pay the balance to get the final files or go live." },
];

function Buttons({ center = false }: { center?: boolean }) {
  return (
    <div className={`mt-7 flex flex-wrap gap-3 ${center ? "justify-center" : ""}`}>
      <ButtonLink href="/start-project">Start a project <Arrow /></ButtonLink>
      <ButtonLink href={whatsappTo(SETTINGS.whatsappMessage) || "/contact"} variant="secondary">Chat on WhatsApp</ButtonLink>
    </div>
  );
}

export default async function Page() {
  await loadContent();
  return (
    <>
      <PageShell
        eyebrow="About"
        title="Create. Build."
        accent="Grow."
        intro={`MAKENDLESS is a creative and technology studio from India. We edit videos, build websites, and set up automation and AI for creators and businesses at prices that make sense for small teams.`}
        aside={<Buttons />}
      />

      <section data-tone="light" className="bg-paper px-5 py-20 text-dark md:px-8 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <Eyebrow tone="light">Our story</Eyebrow>
            <KineticHeading text="One studio," accent="built for creators and businesses." accentClass="text-violet" className="mt-4 text-[clamp(2rem,5.5vw,3.4rem)] font-extrabold leading-tight tracking-tight" />
          </div>
          <div className="space-y-5 text-[18px] leading-relaxed text-muted-dark">
            <p>Creators and small businesses kept running into the same problem: good agencies were too expensive, and cheap freelancers were hard to trust.</p>
            <p>MAKENDLESS is our answer: one studio for videos, websites and automation, with fixed prices shown on our website and the quality of a real team.</p>
            <p className="font-bold text-dark">The MAKENDLESS Team</p>
          </div>
        </div>

        <div className="mx-auto mt-20 grid max-w-7xl gap-12 border-t border-line pt-20 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <Eyebrow tone="light">The studio</Eyebrow>
            <KineticHeading text="One team," accent="serious craft." accentClass="text-violet" className="mt-4 text-[clamp(2rem,6vw,3.6rem)] font-extrabold leading-tight tracking-tight" />
          </div>
          <div className="space-y-5 text-[18px] leading-relaxed text-muted-dark">
            <p>One team, one point of contact. Every project has one person responsible from start to finish.</p>
          </div>
        </div>
      </section>

      <section data-tone="dark" className="bg-surface-2 px-5 py-20 text-light md:px-8 md:py-28">
        <div className="mx-auto max-w-7xl">
          <Eyebrow>Why our prices are fair</Eyebrow>
          <KineticHeading text="Studio quality," accent="without agency prices." className="mt-4 text-[clamp(2rem,6vw,3.6rem)] font-extrabold leading-tight tracking-tight" />
          <ul className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {fair.map((f) => (
              <li key={f.title} className="border-t border-white/15 pt-6">
                <h3 className="text-xl font-extrabold">{f.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{f.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section data-tone="light" className="bg-paper px-5 py-20 text-dark md:px-8 md:py-28">
        <div className="mx-auto max-w-7xl">
          <Eyebrow tone="light">What we do</Eyebrow>
        </div>
        <ul className="mx-auto mt-8 grid max-w-7xl gap-px overflow-hidden rounded-2xl bg-line md:grid-cols-3">
          {pillars.map((p, i) => (
            <li key={p.verb} className="bg-white p-7 md:p-9">
              <Reveal kind="mask-up" delay={i * 0.08}>
                <p className={`text-3xl font-extrabold tracking-[0.12em] ${p.verb === "CREATE" ? "text-[color:var(--cyan-ink)]" : p.verb === "BUILD" ? "text-violet" : "text-[color:var(--lavender-ink)]"}`}>{p.verb}</p>
                <p className="mt-3 flex flex-wrap items-center gap-2 text-lg font-bold">{p.label}{!p.href && <BetaBadge tone="light" />}</p>
                <p className="mt-3 text-[16px] leading-relaxed text-muted-dark">{p.text}</p>
                {p.href && <Link href={p.href} className="mt-5 inline-flex min-h-11 items-center gap-2 font-bold text-dark hover:text-violet">Explore {p.verb} <Arrow /></Link>}
              </Reveal>
            </li>
          ))}
        </ul>
        <figure className="mx-auto mt-20 max-w-4xl text-center">
          <Eyebrow tone="light">What we believe</Eyebrow>
          <blockquote className="mt-5 text-[clamp(1.4rem,3.2vw,2.2rem)] font-extrabold leading-snug">
            &ldquo;We&rsquo;d rather promise less and deliver well. We only offer what we can do properly, deliver on the dates we give, and tell you the price before we start.&rdquo;
          </blockquote>
        </figure>
      </section>

      <section data-tone="dark" className="bg-surface-2 px-5 py-20 text-light md:px-8 md:py-28">
        <div className="mx-auto max-w-7xl">
          <h2 className="section-label">How we work</h2>
          <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((p) => (
              <li key={p.n} className="border-t border-white/15 pt-6">
                <p className="text-sm font-extrabold tabular-nums tracking-[0.2em] text-aqua-bright">{p.n}</p>
                <h3 className="mt-3 text-2xl font-extrabold">{p.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{p.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-16 border-t border-white/15 pt-10">
            <Eyebrow>Where we work</Eyebrow>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[color:var(--muted-dark)]">Based in India. We work online with clients across India and abroad.</p>
          </div>
        </div>
      </section>

      <section data-tone="dark" className="relative isolate overflow-hidden bg-ink px-5 py-20 text-center text-light md:px-8 md:py-28">
        <div className="pointer-events-none absolute inset-0 -z-10" style={{ background: "radial-gradient(45% 70% at 85% 10%, color-mix(in srgb, var(--violet) 15%, transparent), transparent 70%)" }} />
        <div className="mx-auto max-w-3xl">
          <KineticHeading text="Let's make something" accent="worth remembering." className="text-[clamp(2.2rem,7vw,4.2rem)] font-extrabold leading-[1.02] tracking-tight" />
          <p className="mt-5 text-lg leading-relaxed text-[color:var(--muted-dark)]">Tell us what you&rsquo;re building. We&rsquo;ll reply on WhatsApp within 24 hours.</p>
          <Buttons center />
        </div>
      </section>
    </>
  );
}
