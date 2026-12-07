/* Directly under the hero cards: the numbers from data/trust.ts in one row (2 x 2 on phones). Hidden while the list is empty. */
import { stats } from "../../data/trust";

export default function TrustStrip() {
  if (!stats.length) return null;
  return (
    <section data-tone="dark" aria-label="MAKENDLESS in numbers" className="trust bg-ink px-5 text-light md:px-8">
      <ul className="trust-list mx-auto max-w-7xl">
        {stats.slice(0, 4).map((s) => (
          <li key={s.label}><b>{s.value}</b><span>{s.label}</span></li>
        ))}
      </ul>
    </section>
  );
}
