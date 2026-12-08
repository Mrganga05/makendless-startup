/* Pure price maths, shared by the browser (live estimate) and the server (re-checks every lead). No React here. */
import { combos, COMBOS_ENABLED, EXTRAS, OPTIONS, REFERRAL, SERVICES, VIDEO_TIERS, type Combo } from "../data/pricing";

export interface Selection {
  /** option id -> quantity (1 for single items) */
  items: Record<string, number>;
  /** extra id -> true */
  extras: Record<string, boolean>;
  /** service id -> "Your requirements" text */
  reqs: Record<string, string>;
  /** the one combo pack picked (its services are NOT added as separate items) */
  combo?: string | null;
}
export const EMPTY: Selection = { items: {}, extras: {}, reqs: {}, combo: null };

export const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
export const unitLabel = (u: string) => (u === "each" ? " each" : u === "month" ? "/month" : u === "issue" ? " per issue" : "");

export interface Line { id: string; name: string; service: string; qty: number; price: number | null; unit: string; total: number; monthly: boolean; delivery: string }
/** One row of the selection drawer. The one-time total and the monthly total are exactly the sums of these rows. */
export interface Row { key: string; kind: "item" | "combo" | "extra" | "discount"; label: string; sub?: string; amount: number | null; monthly: boolean; qty?: number }
export interface Estimate {
  lines: Line[];
  extras: { id: string; name: string; service: string; price: number; monthly: boolean }[];
  count: number;
  oneTime: number;
  monthly: number;
  hasCustom: boolean;
  /** the combo pack picked, and its line */
  combo: Combo | null;
  comboLine: Line | null;
  /** every row of the drawer: items, the combo, extras, then the named discounts (negative) */
  rows: Row[];
  videoCount: number;
  videoPct: number;
  videoDiscount: number;
  /** Next video tier tip, e.g. "Add 1 more video to get 5% off" */
  videoTip: string;
  referralDiscount: number;
  /** Combo nudge, e.g. "Add Logo & Intro Animation to unlock the Launch Pack and save ₹1,795" */
  hint: string;
  delivery: string;
  /** Total line, e.g. "₹10,999 + ₹1,499/month" */
  totalText: string;
  checklist: string[];
}

/** Clean a selection from the browser: only known ids, sane quantities, extras only for services in use. */
export function clean(sel: Partial<Selection> | null | undefined): Selection {
  const items: Record<string, number> = {};
  for (const [id, q] of Object.entries(sel?.items ?? {})) {
    const o = OPTIONS[id];
    if (!o) continue;
    const n = Math.floor(Number(q));
    if (n >= 1) items[id] = o.qty ? Math.min(n, 99) : 1;
  }
  const used = new Set(Object.keys(items).map((id) => OPTIONS[id].service.id));
  const extras: Record<string, boolean> = {};
  for (const [id, on] of Object.entries(sel?.extras ?? {})) if (on && EXTRAS[id] && used.has(EXTRAS[id].service.id)) extras[id] = true;
  const reqs: Record<string, string> = {};
  for (const [id, t] of Object.entries(sel?.reqs ?? {})) if (SERVICES[id] && typeof t === "string" && t.trim()) reqs[id] = t.slice(0, 500);
  const combo = COMBOS_ENABLED && sel?.combo && combos.some((c) => c.id === sel.combo) ? String(sel.combo) : null;
  return { items, extras, reqs, combo };
}

const comboMissing = (c: Combo, items: Record<string, number>) => c.items.filter((i) => (items[i.id] ?? 0) < i.qty);
const longest = (ids: string[]) => ids.map((id) => OPTIONS[id]).filter((o) => o.days !== null).sort((a, b) => (b.days ?? 0) - (a.days ?? 0))[0]?.delivery ?? "";

export function estimate(input: Selection, referral = false): Estimate {
  const sel = clean(input);
  const lines: Line[] = Object.entries(sel.items).map(([id, qty]) => {
    const o = OPTIONS[id];
    return { id, name: o.name, service: o.service.name, qty, price: o.price, unit: o.unit, total: (o.price ?? 0) * qty, monthly: o.unit === "month", delivery: o.delivery };
  });
  const extras = Object.keys(sel.extras).map((id) => ({ id, name: EXTRAS[id].name, service: EXTRAS[id].service.name, price: EXTRAS[id].price, monthly: !!EXTRAS[id].monthly }));

  /* The combo pack picked: one line at its pack price (its services are not counted again). */
  const combo = sel.combo ? combos.find((c) => c.id === sel.combo) ?? null : null;
  const comboLine: Line | null = combo ? { id: `combo:${combo.id}`, name: combo.name, service: "Combo pack", qty: 1, price: combo.price, unit: combo.monthly ? "month" : "one", total: combo.price, monthly: !!combo.monthly, delivery: longest(combo.items.map((i) => i.id)) } : null;

  let oneTime = 0, monthly = 0;
  for (const l of [...lines, ...(comboLine ? [comboLine] : [])]) l.monthly ? (monthly += l.total) : (oneTime += l.total);
  for (const x of extras) x.monthly ? (monthly += x.price) : (oneTime += x.price);

  /* Video quantity discount (data/pricing.ts VIDEO_TIERS): CREATE videos picked one by one (not those inside a pack). */
  let videoCount = 0, videoValue = 0;
  for (const [id, qty] of Object.entries(sel.items)) {
    const o = OPTIONS[id];
    if (!o.video || o.price === null) continue;
    videoCount += qty; videoValue += qty * o.price;
  }
  const videoPct = VIDEO_TIERS.find((t) => videoCount >= t.min)?.pct ?? 0;
  const videoDiscount = Math.round((videoValue * videoPct) / 100);
  oneTime -= videoDiscount;
  const next = [...VIDEO_TIERS].reverse().find((t) => videoCount < t.min);
  const gap = next ? next.min - videoCount : 0;
  const videoTip = next ? `Add ${gap}${videoCount ? " more" : ""} video${gap > 1 ? "s" : ""} to get ${next.pct}% off` : `${videoPct}% off applied`;

  /* Referral (data/pricing.ts REFERRAL): off the order when it reaches the minimum. */
  const referralDiscount = referral && oneTime + monthly >= REFERRAL.minTotal ? REFERRAL.discount : 0;
  const refFromOneTime = oneTime >= referralDiscount;
  if (referralDiscount) refFromOneTime ? (oneTime -= referralDiscount) : (monthly -= referralDiscount);

  /* Tip: the services picked are all inside a pack that costs less. */
  let hint = "";
  if (!combo && COMBOS_ENABLED) {
    const fits = combos.filter((c) => comboMissing(c, sel.items).length === 0).sort((a, b) => b.save - a.save)[0];
    if (fits) hint = `These are all in the ${fits.name}: pick it instead and save ${inr(fits.save)}`;
  }

  /* The drawer rows: their sums are the totals above. */
  const rows: Row[] = [
    ...lines.map((l) => ({ key: l.id, kind: "item" as const, label: l.name, sub: l.service, qty: l.qty, amount: l.price === null ? null : l.total, monthly: l.monthly })),
    ...(combo && comboLine ? [{ key: comboLine.id, kind: "combo" as const, label: combo.name, sub: `${combo.inside}. Combo saving ${inr(combo.save)} (normal price ${inr(combo.normal)}${combo.monthly ? "/month" : ""})`, amount: combo.price, monthly: !!combo.monthly }] : []),
    ...extras.map((x) => ({ key: `extra:${x.id}`, kind: "extra" as const, label: x.name, sub: `Extra · ${x.service}`, amount: x.price, monthly: x.monthly })),
    ...(videoDiscount ? [{ key: "discount:video", kind: "discount" as const, label: `Video discount (${videoPct}% off ${videoCount} videos)`, amount: -videoDiscount, monthly: false }] : []),
    ...(referralDiscount ? [{ key: "discount:referral", kind: "discount" as const, label: "Referral discount", amount: -referralDiscount, monthly: !refFromOneTime }] : []),
  ];

  /* Est. delivery: the longest delivery among selected items. */
  const delivery = longest([...lines.map((l) => l.id), ...(combo ? combo.items.map((i) => i.id) : [])]) || (lines.length ? "Custom quote" : "");

  const hasCustom = lines.some((l) => l.price === null);
  const parts = [oneTime > 0 ? inr(oneTime) : "", monthly > 0 ? `${inr(monthly)}/month` : ""].filter(Boolean);
  const totalText = parts.length ? parts.join(" + ") + (hasCustom ? " + custom quote" : "") : hasCustom ? "Custom quote" : inr(0);

  /* "What we need from you": every selected service's list, option extras, duplicates removed. */
  const seen = new Set<string>(), checklist: string[] = [];
  const add = (t: string) => { const k = t.toLowerCase(); if (!seen.has(k)) { seen.add(k); checklist.push(t); } };
  for (const id of [...lines.map((l) => l.id), ...(combo ? combo.items.map((i) => i.id) : [])]) { OPTIONS[id].service.need.forEach(add); OPTIONS[id].need?.forEach(add); }

  return { lines, extras, count: lines.length + (combo ? 1 : 0) + extras.length, oneTime, monthly, hasCustom, combo, comboLine, rows, videoCount, videoPct, videoDiscount, videoTip, referralDiscount, hint, delivery, totalText, checklist };
}
