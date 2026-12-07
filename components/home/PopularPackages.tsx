/* "Popular packages": one card per studio with its real starting price, read from data/pricing.ts (never typed here),
   plus the Creator Pack combo and a link to every service. */
import Link from "next/link";
import { combos, COMBOS_ENABLED, servicesOf, studioFrom, STUDIOS } from "../../data/pricing";
import { inr } from "../../lib/pricing";
import { Arrow } from "../ui";

const ORDER = ["create", "build", "grow"] as const;

/** Lowest monthly GROW plan from the GROW data, if a price is set there. */
function growFrom() {
  const prices = (STUDIOS.grow.planned ?? []).map((p) => (p.price ? Number(String(p.price).replace(/[^\d]/g, "")) : 0)).filter((n) => n > 0);
  return prices.length ? Math.min(...prices) : null;
}

export default function PopularPackages() {
  const creator = COMBOS_ENABLED ? combos.find((c) => c.id === "creator") : undefined;
  return (
    <section id="packages" data-tone="dark" aria-labelledby="packages-title" className="pkgs bg-ink px-5 text-light md:px-8">
      <div className="mx-auto max-w-[76rem]">
        <p className="section-label">Prices</p>
        <h2 id="packages-title" className="home-h2">Popular packages</h2>
        <ul className="pkgs-grid">
          {ORDER.map((id) => {
            const s = STUDIOS[id];
            const from = studioFrom(id);
            const g = id === "grow" ? growFrom() : null;
            const items = id === "grow" ? (s.planned ?? []).map((p) => p.title) : servicesOf(id).map((x) => x.name);
            return (
              <li key={id} className={`pkgs-card pkgs-${id}`}>
                <p className="pkgs-verb">{s.verb}{s.beta && <span className="pill tag-grow">Beta</span>}</p>
                <h3 className="pkgs-name">{s.name}</h3>
                <p className="pkgs-price">{from !== null ? <>From <b>{inr(from)}</b></> : g ? <>Monthly plans from <b>{inr(g)}</b>/month</> : <b>Monthly plans</b>}</p>
                <ul className="pkgs-items">{items.slice(0, 3).map((t) => <li key={t}>{t}</li>)}</ul>
                <Link href={s.href} className="pkgs-link">See {s.verb} services <Arrow /></Link>
              </li>
            );
          })}
        </ul>
        <div className="pkgs-foot">
          {creator && (
            <p className="pkgs-combo"><span className="pill tag-create">Combo</span> <b>{creator.name}</b>: {creator.inside}. <b>{inr(creator.price)}{creator.monthly ? "/month" : ""}</b> (you save {inr(creator.save)})</p>
          )}
          <Link href="/studios" className="btn btn-secondary btn-dark">See all services <Arrow /></Link>
        </div>
      </div>
    </section>
  );
}
