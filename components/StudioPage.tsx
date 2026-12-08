import Link from "next/link";
import { GROW_PRICING, GROW_STATUS, cardPriceText, servicesOf, startingFrom, studios, type StudioId, type StudioKey } from "../data/pricing";
import { inr } from "../lib/pricing";
import { SETTINGS, whatsappTo } from "../data/settings";
import { hasScene } from "./home/serviceIds";
import ServiceWork from "./home/ServiceWork";
import { processFor } from "../data/process";
import { BuildWorld, CreateWorld, GrowWorld } from "./studios/Worlds";
import Packages from "./Packages";
import { PricingRegion } from "./pricing/state";
import RecentWork from "./work/RecentWork";
import { Arrow, BetaBadge, ButtonLink, DemoCaption, Eyebrow, KineticHeading, Reveal } from "./ui";

/* Division page (/create, /build, /grow). One template, three identities: accent colour, hero world and
   surface tint all come from the studio id. /create and /build have ONE services section: the price selector. Styling is Tailwind tokens only; the hero worlds reuse the
   homepage gateway visuals (styled in app/styles/studios.css). */

const LOOK: Record<StudioId, { text: string; dot: string; ring: string; heroBg: string; stage: string; chip: string }> = {
  create: { text: "text-create", dot: "bg-create", ring: "ring-create/40", heroBg: "radial-gradient(55% 60% at 80% 40%, color-mix(in srgb, var(--cyan) 15%, transparent), transparent 70%)", stage: "bg-[var(--navy-900)]", chip: "bg-create/15 text-create" },
  build: { text: "text-build", dot: "bg-build", ring: "ring-build/40", heroBg: "radial-gradient(55% 60% at 80% 40%, color-mix(in srgb, var(--violet) 15%, transparent), transparent 70%)", stage: "bg-[color-mix(in_srgb,_var(--violet)_50%,_var(--navy-900))]", chip: "bg-build/15 text-violet" },
  grow: { text: "text-grow", dot: "bg-grow", ring: "ring-grow/40", heroBg: "radial-gradient(55% 60% at 80% 40%, color-mix(in srgb, var(--lavender) 15%, transparent), transparent 70%)", stage: "bg-[image:var(--grad-grow)]", chip: "bg-grow/25 text-grow" },
};

export function StudioWorld({ id, className = "" }: { id: StudioId; className?: string }) {
  const world = id === "create" ? <CreateWorld /> : id === "build" ? <BuildWorld /> : <GrowWorld />;
  return (
    <div className={`stu-${id} ${className}`} aria-hidden="true">
      <div className={`stu-stage !m-0 !h-full !rounded-2xl ${LOOK[id].stage}`} style={{ overflow: "hidden" }}>{world}</div>
    </div>
  );
}

export default function StudioPage({ id }: { id: StudioId }) {
  const s = studios.find((x) => x.id === id)!;
  const L = LOOK[id];
  const others = studios.filter((x) => x.id !== id);
  const beta = !!s.beta;
  /* CREATE and BUILD have one services section: the price selector (services, options, free items, prices).
     GROW (beta) lists its three service cards with monthly prices, then the combo and terms. */
  const planned = s.planned ?? [];
  const steps = processFor(id);
  /* GROW: every "I'm interested" opens the Start a project form (contact brief) with GROW selected. */
  const interested = `/contact?service=${id}`;
  return (
    <>
      {/* HERO — dark, division world on the right */}
      <section data-tone="dark" className="relative isolate overflow-hidden bg-ink px-5 pb-16 pt-28 text-light md:px-8 md:pb-24 md:pt-36">
        <div className="pointer-events-none absolute inset-0 -z-10" style={{ background: L.heroBg }} />
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          <div className="min-w-0">
            <nav aria-label="Breadcrumb" className="text-sm text-muted">
              <Link href="/studios" className="inline-flex min-h-11 items-center hover:text-white">Studios</Link>
              <span className="mx-2" aria-hidden="true">/</span>
              <span className="text-light">{s.verb}</span>
            </nav>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <p className={`text-sm font-extrabold tracking-[0.35em] ${L.text}`}>{s.verb}</p>
              {beta && <BetaBadge />}
            </div>
            <KineticHeading as="h1" text={s.name} className="mt-3 text-[clamp(2.4rem,9vw,5.2rem)] font-extrabold leading-[0.98] tracking-tight lg:text-[min(4.6vw,4.2rem)]" />
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[color:var(--muted-dark)]">{s.lead || s.tagline}</p>
            {beta && (
              <p className="mt-5 max-w-xl rounded-2xl border border-grow/40 bg-grow/10 p-4 text-[15px] leading-relaxed text-light">
                {GROW_STATUS}. Prices are monthly, paid in advance; ad spend is paid separately to Meta/Google. No results are promised.
              </p>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={beta ? interested : "/start-project"}>{beta ? "I'm interested" : "Start a project"} <Arrow /></ButtonLink>
              <ButtonLink href="#services" variant="secondary">See services</ButtonLink>
            </div>
          </div>
          <Reveal kind="clip-down" className="min-w-0">
            <div className="relative">
              <StudioWorld id={id} className="h-[300px] sm:h-[380px] lg:h-[460px]" />
              <DemoCaption kind={beta ? "illustrative" : "concept"} studio={id} className="absolute bottom-4 left-4" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* WHAT YOU SEND, WHAT YOU GET — every service of this studio with its real work (or a marked example) */}
      <ServiceWork studio={id} items={(beta
        ? planned.map((c) => ({ id: c.id, name: c.title, line: c.price ?? "", from: undefined as string | undefined }))
        : servicesOf(id as StudioKey).map((x) => ({ id: x.id, name: x.name, line: x.line, from: (x.id === "website-care" ? cardPriceText(x) : `From ${inr(startingFrom(x))}`) as string | undefined }))).filter((x) => hasScene(x.id))} />

      {/* SERVICES — CREATE / BUILD: "Services and prices", the selector for this studio only */}
      {!beta && <PricingRegion><Packages studio={id as StudioKey} /></PricingRegion>}

      {/* RECENT WORK — real reels (CREATE) or live websites (BUILD), from data/work.ts */}
      {(id === "create" || id === "build") && <RecentWork studio={id} />}

      {/* SERVICES — GROW (beta): service cards with monthly prices, combo and terms */}
      {beta && (
        <section id="services" data-tone="light" className="scroll-mt-16 bg-paper px-5 py-20 text-dark md:px-8 md:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:items-end">
              <div>
                <Eyebrow tone="light">Services and prices</Eyebrow>
                <KineticHeading text={`${GROW_STATUS}.`} className="mt-4 text-[clamp(2rem,6vw,3.6rem)] font-extrabold leading-tight tracking-tight" />
              </div>
              <p className="max-w-xl text-[17px] leading-relaxed text-muted-dark lg:justify-self-end">
                Monthly plans for small businesses, paid monthly in advance. Ad spend is paid separately to Meta/Google.
              </p>
            </div>

            <ol className="mt-12 grid gap-5">
              {planned.map((c, i) => (
                <li key={c.id} id={c.id} className="scroll-mt-24">
                  <Reveal kind={i % 2 ? "fade" : "wipe-right"}>
                    <article className="group grid overflow-hidden rounded-2xl bg-white ring-1 ring-line transition duration-300 hover:shadow-[0_30px_70px_-45px_color-mix(in srgb, var(--navy-700) 55%, transparent)] lg:grid-cols-[1.15fr_1fr]">
                      {/* what it is */}
                      <div className="flex flex-col p-6 sm:p-8">
                        <div className="flex min-h-4 items-center gap-3">
                          <span className="pill inline-flex w-fit uppercase bg-[color:var(--lavender-ink)] text-white">Beta</span>
                        </div>
                        <h3 className="mt-5 text-2xl font-extrabold leading-tight sm:text-[1.9rem]">{c.title}</h3>
                        {c.price && <p className="mt-2 text-xl font-extrabold tabular-nums text-[color:var(--lavender-ink)]">{c.price}</p>}
                        <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-muted-dark">{c.summary}</p>
                        <p className="mt-5 rounded-2xl bg-paper px-4 py-3 text-[15px] leading-relaxed">
                          <span className="font-bold">Made for: </span><span className="text-muted-dark">{c.forWho}</span>
                        </p>
                        <div className="mt-auto flex flex-wrap items-center gap-3 pt-7">
                          <ButtonLink href={`${interested}&need=${c.id}`} tone="light">I&apos;m interested <Arrow /></ButtonLink>
                        </div>
                      </div>
                      {/* what is inside */}
                      <div className="grid content-start gap-7 border-t border-line bg-paper/60 p-6 sm:grid-cols-2 sm:p-8 lg:border-l lg:border-t-0 lg:grid-cols-1">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-dark">What&apos;s included</p>
                          <ul className="mt-3 space-y-2.5 text-[15px]">
                            {c.items.map((it) => (<li key={it} className="flex gap-3"><span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${L.dot}`} />{it}</li>))}
                          </ul>
                          {c.priceNote && <p className="mt-4 text-[14px] leading-relaxed text-muted-dark">{c.priceNote}</p>}
                        </div>
                      </div>
                    </article>
                  </Reveal>
                </li>
              ))}
            </ol>

            <Reveal kind="fade">
              <div className="mt-5 grid overflow-hidden rounded-2xl bg-white ring-1 ring-line lg:grid-cols-[1.15fr_1fr]">
                <div className="flex flex-col p-6 sm:p-8">
                  <span className="pill inline-flex w-fit uppercase bg-[color:var(--lavender-ink)] text-white">Beta</span>
                  <h3 className="mt-5 text-2xl font-extrabold leading-tight sm:text-[1.9rem]">{GROW_PRICING.combo.title}</h3>
                  <p className="mt-2 text-xl font-extrabold tabular-nums text-[color:var(--lavender-ink)]">{GROW_PRICING.combo.price}</p>
                  <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-muted-dark">{GROW_PRICING.combo.text}</p>
                  <div className="mt-auto flex flex-wrap items-center gap-3 pt-7">
                    <ButtonLink href={`${interested}&need=meta-google-ads,social-media`} tone="light">I&apos;m interested <Arrow /></ButtonLink>
                  </div>
                </div>
                <div className="border-t border-line bg-paper/60 p-6 sm:p-8 lg:border-l lg:border-t-0">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-dark">Good to know</p>
                  <ul className="mt-3 space-y-2.5 text-[15px]">
                    {GROW_PRICING.terms.map((t) => (<li key={t} className="flex gap-3"><span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${L.dot}`} />{t}</li>))}
                  </ul>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* HOW IT RUNS — dark */}
      <section data-tone="dark" className="bg-surface-2 px-5 py-20 text-light md:px-8 md:py-28">
        <div className="mx-auto max-w-7xl">
          <Eyebrow>How a project runs</Eyebrow>
          <KineticHeading text="From brief" accent={beta ? "to report." : "to delivery."} className="mt-4 text-[clamp(2rem,6vw,3.6rem)] font-extrabold leading-tight tracking-tight" />
          <ol className="mt-12 grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((p, i) => (
              <li key={p.n} className="bg-surface-2 p-6 md:p-8">
                <Reveal kind="mask-up" delay={i * 0.08}>
                  <p className={`text-sm font-extrabold tabular-nums tracking-[0.2em] ${L.text}`}>{p.n}</p>
                  <h3 className="mt-3 text-2xl font-extrabold">{p.title}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted">{p.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
          {s.inputs && s.inputs.length > 0 && !beta && (
            <p className="mt-8 text-[15px] text-muted">To get started it helps to have: <span className="font-semibold text-light">{s.inputs.join(" · ")}</span>.</p>
          )}
        </div>
      </section>

      {/* NEXT — light, CTA + other studios */}
      <section data-tone="light" className="bg-paper px-5 py-20 text-dark md:px-8 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div>
            <KineticHeading text={beta ? "Interested in GROW?" : "Have something in mind?"} className="text-[clamp(2rem,6vw,3.6rem)] font-extrabold leading-tight tracking-tight" />
            <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-muted-dark">
              {beta ? "Tell us about your business and we'll reply on WhatsApp with a plan and the monthly price." : "Tell us what you're building, or pick your services and see the price and delivery time straight away."}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {/* the same two ways to start on every studio page */}
              <ButtonLink href={beta ? interested : "/start-project"} tone="light">Start a project <Arrow /></ButtonLink>
              {whatsappTo(SETTINGS.whatsappMessage) && <a href={whatsappTo(SETTINGS.whatsappMessage)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-light">Chat on WhatsApp</a>}
            </div>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-dark">Other studios</p>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {others.map((o) => (
                <li key={o.id}>
                  <Link href={o.href} className="group flex min-h-16 items-center justify-between gap-4 py-3">
                    <span>
                      <span className={`text-xs font-extrabold tracking-[0.3em] ${o.id === "create" ? "text-[color:var(--cyan-ink)]" : o.id === "build" ? "text-violet" : "text-[color:var(--lavender-ink)]"}`}>{o.verb}</span>
                      <span className="block text-xl font-extrabold">{o.name}{o.beta && <>{" "}<span className="ml-1 align-middle text-xs font-bold uppercase tracking-widest text-[color:var(--lavender-ink)]">Beta</span></>}</span>
                    </span>
                    <Arrow className="transition-transform group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
