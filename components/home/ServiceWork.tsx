"use client";
/* Opened service page (/create, /build, /grow): the services on the left, what you send and what you get on the right. */
import { useState } from "react";
import { ButtonLink, Arrow, useInView, useTabs } from "../ui";
import ServiceScene from "./ServiceScenes";

export type WorkItem = { id: string; name: string; line: string; from?: string };
const TONE: Record<string, string> = { create: "creator", build: "startup", grow: "store" };

export default function ServiceWork({ studio, items }: { studio: string; items: WorkItem[] }) {
  const [idx, setIdx] = useState(0);
  const tabs = useTabs(items.length, idx, setIdx);
  const [stage, seen] = useInView<HTMLDivElement>({ threshold: 0.05 });
  const it = items[idx];
  if (!it) return null;
  return (
    <section id="see" data-tone="light" data-sol={TONE[studio]} aria-labelledby="see-title" className="sol-root sw relative overflow-hidden bg-white px-5 py-14 text-dark md:px-8 md:py-20">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <h2 id="see-title" className="home-h2">What you send. <span className="sol-accent">What you get.</span></h2>
          <p className="max-w-sm text-pretty text-base leading-relaxed text-muted-dark md:text-lg">Pick a service. Real work where we have it, and clearly marked examples where we don&apos;t.</p>
        </div>
        <div className="mt-8 grid gap-5 md:mt-10 lg:grid-cols-[17.5rem_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[19.5rem_minmax(0,1fr)] xl:gap-14">
          <div {...tabs.list("Services")} className="grid grid-cols-2 gap-1 self-start rounded-2xl bg-paper-2 p-1 md:grid-cols-3 lg:block lg:rounded-none lg:bg-transparent lg:p-0" data-n={items.length}>
            {items.map((x, i) => (
              <button key={x.id} type="button" {...tabs.tab(i)} className="sol-tab flex w-full items-center justify-center px-2 text-center lg:justify-start lg:gap-4 lg:px-5 lg:text-left">
                <span className="sol-tab-bar" aria-hidden="true" />
                <span className="hidden text-xs font-bold tabular-nums tracking-[0.14em] opacity-70 lg:block" aria-hidden="true">0{i + 1}</span>
                <span className="min-w-0 lg:flex-1">
                  <span className="block text-sm font-bold leading-tight lg:pr-3 lg:text-[18px] lg:font-extrabold xl:text-[20px]">{x.name}</span>
                  <span className="mt-1 hidden text-[13px] font-semibold leading-snug text-muted-dark lg:block">{x.line}</span>
                </span>
                <Arrow className="sol-tab-arrow hidden lg:block" />
              </button>
            ))}
          </div>
          <div {...tabs.panel(idx)} className="min-w-0">
            <div ref={stage} className={seen ? "" : "sol-paused"}>
              <div className="sol-stage aspect-[4/5] rounded-[1.25rem] sm:aspect-[4/3] md:rounded-[1.5rem] lg:aspect-[16/10]"><div key={it.id} className="sol-layer sw-in" role="img" aria-label={`${it.name}: an example request and what we make of it.`}><div aria-hidden="true"><ServiceScene id={it.id} /></div></div></div>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
              <p className="text-base md:text-lg"><b>{it.name}</b>{it.from ? <span className="text-muted-dark"> · {it.from}</span> : null}</p>
              <ButtonLink href={`#${it.id}`} tone="light">See options and prices <Arrow /></ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
