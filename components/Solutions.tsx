"use client";
/* Homepage section 4 — "Solutions For You". A light, editorial service-discovery section:
   pick a customer type, the stage wipes to that customer's scene and the recommended services change. */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { solutions } from "../data/solutions";
import { studios } from "../data/studios";
import { Arrow, ButtonLink, Reveal, useInView, useReducedMotion, useTabs } from "./ui";
import { combos, COMBOS_ENABLED, serviceTitle } from "../data/pricing";
import { inr } from "../lib/pricing";
/* Audience -> combo pack line (Part 5): shown only while combo packs are switched on. */
const PACK_ID: Record<string, string> = { creator: "creator", local: "local-business", startup: "launch", store: "growth" };
const pack = (id: string) => combos.find((c) => c.id === PACK_ID[id]);
import Scene from "./home/MadeScenes";

const studioOf = (id: string) => studios.find((s) => s.id === id)!;
const DOT: Record<string, string> = { create: "bg-create", build: "bg-build", grow: "bg-grow" };
const SCENE_ALT: Record<string, string> = {
  creator: "A raw podcast recording and the three captioned reels we cut from it.",
  local: "Example: a café booking website, a promo reel and a WhatsApp booking confirmation.",
  startup: "Example: a pencil sketch becoming a launch page, with a motion graphics video next to it.",
  store: "A real client website with its product catalogue on a laptop and a phone, and a sample enquiry.",
};
const WIPE_MS = 820;

export default function Solutions() {
  const [idx, setIdx] = useState(0);
  const [out, setOut] = useState<{ i: number; dir: 1 | -1; key: number } | null>(null);
  const reduced = useReducedMotion();
  const idxRef = useRef(0);
  const [headRef, headIn] = useInView<HTMLHeadingElement>({ once: true });
  const [stageRef, stageIn] = useInView<HTMLDivElement>({ threshold: 0.05 });

  const select = useCallback((i: number) => {
    const from = idxRef.current;
    if (i === from) return;
    idxRef.current = i;
    setOut(reduced ? null : { i: from, dir: i > from ? 1 : -1, key: Date.now() });
    setIdx(i);
  }, [reduced]);

  useEffect(() => {
    if (!out) return;
    const t = setTimeout(() => setOut(null), WIPE_MS);
    return () => clearTimeout(t);
  }, [out]);

  const tabs = useTabs(solutions.length, idx, select);
  const s = solutions[idx];
  const primary = studioOf(s.primary);

  return (
    <section id="solutions" data-tone="light" data-sol={s.id} aria-labelledby="sol-title" className="sol-root relative overflow-hidden bg-white px-5 py-14 text-dark md:px-8 md:py-20">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div>
                        <h2 ref={headRef} id="sol-title" aria-label="Made for what you're building." className={`sol-h2 home-h2 ${headIn ? "sol-in" : ""}`}>
              <span aria-hidden="true"><span>Made for what</span></span>{" "}
              <span aria-hidden="true"><span className="sol-accent">you&apos;re building.</span></span>
            </h2>
          </div>
          <Reveal kind="fade" delay={0.2} className="max-w-sm lg:pb-2">
            <p className="text-pretty text-base leading-relaxed text-muted-dark md:text-lg">Pick the one closest to you. See what we would make for it, and which of our services fit.</p>
          </Reveal>
        </div>

        <div className="mt-8 grid gap-5 md:mt-10 lg:grid-cols-[17.5rem_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[19.5rem_minmax(0,1fr)] xl:gap-14">
          {/* selector: segmented control on phones/tablets, editorial rail on desktop */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div {...tabs.list("Customer type")} className="grid grid-cols-2 gap-1 rounded-2xl bg-paper-2 p-1 md:grid-cols-4 lg:block lg:rounded-none lg:bg-transparent lg:p-0">
              {solutions.map((x, i) => (
                <button key={x.id} type="button" {...tabs.tab(i)} className="sol-tab flex w-full items-center justify-center px-2 text-center lg:justify-start lg:gap-4 lg:px-5 lg:py-5 lg:text-left">
                  <span className="sol-tab-bar" aria-hidden="true" />
                  <span className="hidden text-xs font-bold tabular-nums tracking-[0.14em] opacity-70 lg:block" aria-hidden="true">0{i + 1}</span>
                  <span className="min-w-0 lg:flex-1">
                    <span className="block whitespace-nowrap text-sm font-bold lg:whitespace-normal lg:pr-3 lg:text-[18px] lg:font-extrabold lg:leading-tight xl:text-[21px]">{x.label}</span>
                    <span className="mt-1 hidden text-[13px] font-semibold leading-snug text-muted-dark lg:block">{x.hint}</span>
                  </span>
                  <Arrow className="sol-tab-arrow hidden lg:block" />
                </button>
              ))}
            </div>
            <p className="mt-6 hidden text-sm leading-relaxed text-muted-dark lg:block">
              Building something else?{" "}
              <Link href="/contact" className="inline-flex min-h-11 items-center gap-1.5 font-bold text-dark underline decoration-violet decoration-2 underline-offset-4 hover:text-violet">Tell us about it <Arrow /></Link>
            </p>
          </div>

          <div {...tabs.panel(idx)} className="min-w-0">
            {/* stage */}
            {/* visibility is measured on this unclipped wrapper: the Reveal below starts fully clipped, which hid the stage from the observer */}
            <div ref={stageRef} className={stageIn ? "" : "sol-paused"}>
            <Reveal kind="clip-down">
              <div className="sol-stage aspect-[4/5] rounded-[1.25rem] sm:aspect-[4/3] md:rounded-[1.5rem] lg:aspect-[16/10]">
                <div role="img" aria-label={SCENE_ALT[s.id]} className="absolute inset-0">
                  <div aria-hidden="true">
                    {out ? <div key={`o${out.key}`} className="sol-layer sol-layer-out" data-dir={out.dir}><Scene id={solutions[out.i].id} /></div> : null}
                    <div key={`i${s.id}`} className={`sol-layer ${out ? "sol-layer-in" : ""}`} data-dir={out?.dir}><Scene id={s.id} /></div>
                    {out ? <div key={`e${out.key}`} className="sol-edge" data-dir={out.dir} /> : null}
                  </div>
                </div>
                
              </div>
            </Reveal>
            </div>

            {/* copy */}
            <div key={`c${s.id}`} className="sol-swap mt-6 grid gap-x-12 gap-y-5 md:mt-7 md:grid-cols-2 md:items-start">
              <div style={{ ["--i" as string]: 0 }}>
                <h3 className="text-balance text-[1.35rem] font-bold leading-[1.15] tracking-[-0.01em] xl:text-[1.65rem]">{s.headline}</h3>
                <p className="mt-3 text-base leading-relaxed text-muted-dark">{s.blurb}</p>
              </div>
              <div style={{ ["--i" as string]: 1 }}>
                <div className="flex flex-wrap gap-3">
                  <ButtonLink href="/start-project" tone="light" className="max-[400px]:flex-1 max-[400px]:px-4">Start a Project</ButtonLink>
                  <ButtonLink href={primary.href} variant="secondary" tone="light" className="max-[400px]:flex-1 max-[400px]:px-4">Explore Services<span className="sr-only">: {primary.verb}, {primary.name}</span> <Arrow /></ButtonLink>
                </div>
                <ul key={`s${s.id}`} className="mf-links" aria-label={`Services for a ${s.label.toLowerCase()}`}>
              {[...s.services, ...(s.later ? [s.later] : [])].map((sv) => (
                <li key={sv.id}><Link href={sv.studio === "grow" ? "/grow" : `/${sv.studio}#${sv.id}`}><i className={DOT[sv.studio]} aria-hidden="true" />{serviceTitle(sv.id)}{sv.studio === "grow" ? <em>Beta</em> : null}</Link></li>
              ))}
              {COMBOS_ENABLED && pack(s.id) && <li><a href={`/studios#combo-${pack(s.id)!.id}`} className="mf-pack">{pack(s.id)!.name}: {inr(pack(s.id)!.price)}{pack(s.id)!.monthly ? "/month" : ""}</a></li>}
            </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
