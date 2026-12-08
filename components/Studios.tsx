/* Studio card helpers shared by the homepage hero and /studios: service rows with prices and the "From" price. */
import { cardPriceText, growFrom, servicesOf, STUDIOS, studioFrom, type StudioId } from "../data/pricing";
import { inr } from "../lib/pricing";

/* CREATE and BUILD cards list the current priced services; GROW lists its three monthly plans with their prices. */
export const studioServices = (id: StudioId, fallback: string[]): { name: string; from?: string }[] => {
  const list = servicesOf(id);
  if (list.length) return list.map((s) => ({ name: s.name, from: cardPriceText(s) }));
  const plans = STUDIOS[id].planned ?? [];
  return plans.length ? plans.map((p) => ({ name: p.title, from: p.price })) : fallback.map((name) => ({ name }));
};
/** "From ₹399" for a studio (lowest price in data/pricing.ts); GROW: "From ₹7,999/month" (its lowest monthly plan). */
export const studioFromText = (id: StudioId) => {
  if (id === "grow") { const g = growFrom(); return g === null ? undefined : `From ${inr(g)}/month`; }
  const n = studioFrom(id); return n === null ? undefined : `From ${inr(n)}`;
};
