"use client";
/* Combo packs: the cards are one component (ComboList), used for all six packs on /studios and for three of them
   in "Popular packages" on the homepage. "Add this pack" selects everything inside the pack. All data: data/pricing.ts. */
import { combos, COPY } from "../../data/pricing";
import { inr } from "../../lib/pricing";
import { Eyebrow, KineticHeading } from "../ui";
import { useSelection } from "./state";

export function ComboList({ ids, className = "" }: { ids?: string[]; className?: string }) {
  const { sel, addCombo, removeCombo } = useSelection();
  const list = ids ? ids.map((id) => combos.find((c) => c.id === id)).filter((c): c is (typeof combos)[number] => !!c) : combos;
  return (
    <ul className={`svc-combos ${className}`}>
      {list.map((c) => {
        const has = sel.combo === c.id;
        return (
          <li key={c.id} id={`combo-${c.id}`} className="svc-combo" data-applied={has}>
            <div className="svc-combo-top">
              {c.tag ? <span className="svc-tag">{c.tag}</span> : <span />}
            </div>
            <h3 className="svc-combo-name">{c.name}</h3>
            <p className="svc-combo-inside">{c.inside}</p>
            <p className="svc-combo-price">
              <b>{inr(c.price)}{c.monthly ? "/month" : ""}</b> <s aria-label={`Normal price ${inr(c.normal)}${c.monthly ? " a month" : ""}`}>{inr(c.normal)}{c.monthly ? "/month" : ""}</s>
            </p>
            <p className="svc-combo-save">Save {inr(c.save)}</p>
            {/* one pack at a time: picking another replaces it; "✓ Added" removes it (Remove on hover, × on phones) */}
            <button type="button" className="for-btn for-btn-primary svc-combo-btn sel-btn" onClick={() => (has ? removeCombo() : addCombo(c))} aria-pressed={has} aria-label={has ? `Remove ${c.name}` : undefined}>
              {has ? <><span className="sel-on">✓ Added</span><span className="sel-rm">Remove</span><span className="sel-x" aria-hidden="true">×</span></> : "Add this pack"}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export default function ComboPacks() {
  return (
    <section id="combos" data-tone="light" aria-labelledby="combo-title" className="bg-white px-4 py-20 text-dark sm:px-6 md:px-8 md:py-28">
      <div className="mx-auto max-w-7xl">
        <Eyebrow tone="light">Save more</Eyebrow>
        <KineticHeading id="combo-title" text="Combo packs" className="mt-4 text-[clamp(2rem,6vw,3.6rem)] font-extrabold leading-tight tracking-tight" />
        <ComboList className="mt-10 md:mt-12" />
        <p className="mt-8 max-w-3xl text-[15px] leading-relaxed text-muted-dark">{COPY.smallChanges}</p>
      </div>
    </section>
  );
}
