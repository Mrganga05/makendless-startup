"use client";
/* Shared selection (CREATE + BUILD services, extras, ONE combo pack) and the visitor's referral.
   Saved in localStorage, so a refresh or the /start-project page keeps it.
   Every removal (a chip, an "✓ Added" button, the drawer's ×, Clear all, a combo replaced by another) shows a
   5-second "Undo" toast. The drawer ("View selection") lists every row with its price; the total is their sum. */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { combos, EXTRAS, OPTIONS, REFERRAL, type Combo } from "../../data/pricing";
import { EMPTY, estimate, inr, type Selection } from "../../lib/pricing";

type Ref = { code: string; name: string } | null;
interface Ctx {
  sel: Selection;
  ready: boolean;
  ref: Ref;
  setRef: (r: Ref) => void;
  toggle: (id: string) => void;
  setQty: (id: string, n: number) => void;
  toggleExtra: (id: string) => void;
  setReq: (service: string, text: string) => void;
  /** picks this pack; another pack already picked is replaced (with Undo) */
  addCombo: (c: Combo) => void;
  removeCombo: () => void;
  removeItem: (id: string) => void;
  removeExtra: (id: string) => void;
  /** "Clear all" (with Undo) */
  clear: () => void;
  /** after a successful send: empty, no toast */
  reset: () => void;
  openDrawer: () => void;
}
const C = createContext<Ctx | null>(null);
export const useSelection = () => useContext(C)!;

const SEL_KEY = "mk:sel", REF_KEY = "mk:ref", BANNER_KEY = "mk:ref-banner";
const read = <T,>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) || sessionStorage.getItem(k) || "null") as T; } catch { return null; } };
const write = (k: string, v: unknown) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage off */ } };
const isEmpty = (s: Selection) => !Object.keys(s.items).length && !Object.values(s.extras).some(Boolean) && !s.combo;
const comboName = (id?: string | null) => combos.find((c) => c.id === id)?.name ?? "the pack";

export function SelectionProvider({ children }: { children: React.ReactNode }) {
  const [sel, setSel] = useState<Selection>(EMPTY);
  const [ref, setRefState] = useState<Ref>(null);
  const [ready, setReady] = useState(false);
  const [banner, setBanner] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [toast, setToast] = useState<{ msg: string; prev: Selection } | null>(null);
  const now = useRef(sel); now.current = sel;
  const timer = useRef(0);

  useEffect(() => {
    const s = read<Selection>(SEL_KEY);
    if (s?.items) setSel({ items: s.items, extras: s.extras || {}, reqs: s.reqs || {}, combo: s.combo ?? null });
    const r = read<Ref>(REF_KEY);
    if (r?.code) { setRefState(r); setBanner(read<boolean>(BANNER_KEY) !== false); }
    setReady(true);
    /* ?ref=CODE: check it is real, then remember it. Unknown codes do nothing. */
    const code = new URLSearchParams(window.location.search).get("ref");
    if (code) {
      fetch(`/api/referral/check?code=${encodeURIComponent(code)}`).then((x) => x.json()).then((d: { valid: boolean; code?: string; name?: string }) => {
        if (!d.valid || !d.code) return;
        const v = { code: d.code, name: d.name || "A friend" };
        setRefState(v); write(REF_KEY, v); setBanner(true); write(BANNER_KEY, true);
      }).catch(() => {});
    }
  }, []);
  useEffect(() => { if (ready) write(SEL_KEY, sel); }, [ready, sel]);

  /* every change that removes something keeps the previous selection for 5 s, for "Undo" */
  const change = useCallback((next: (s: Selection) => Selection, removed?: string) => {
    const prev = now.current, after = next(prev);
    setSel(after);
    if (removed) {
      window.clearTimeout(timer.current);
      setToast({ msg: removed, prev });
      timer.current = window.setTimeout(() => setToast(null), 5000);
    }
  }, []);
  const undo = useCallback(() => { if (toast) { setSel(toast.prev); setToast(null); window.clearTimeout(timer.current); } }, [toast]);

  const setRef = useCallback((r: Ref) => { setRefState(r); write(REF_KEY, r); }, []);
  const toggle = useCallback((id: string) => {
    const on = !!now.current.items[id];
    change((s) => { const items = { ...s.items }; if (items[id]) delete items[id]; else items[id] = 1; return { ...s, items }; }, on ? `Removed ${OPTIONS[id]?.name ?? "item"}` : undefined);
  }, [change]);
  const setQty = useCallback((id: string, n: number) => {
    change((s) => { const items = { ...s.items }; if (n < 1) delete items[id]; else items[id] = Math.min(99, n); return { ...s, items }; }, n < 1 ? `Removed ${OPTIONS[id]?.name ?? "item"}` : undefined);
  }, [change]);
  const removeItem = useCallback((id: string) => change((s) => { const items = { ...s.items }; delete items[id]; return { ...s, items }; }, `Removed ${OPTIONS[id]?.name ?? "item"}`), [change]);
  const toggleExtra = useCallback((id: string) => {
    const on = !!now.current.extras[id];
    change((s) => ({ ...s, extras: { ...s.extras, [id]: !s.extras[id] } }), on ? `Removed ${EXTRAS[id]?.name ?? "extra"}` : undefined);
  }, [change]);
  const removeExtra = useCallback((id: string) => change((s) => ({ ...s, extras: { ...s.extras, [id]: false } }), `Removed ${EXTRAS[id]?.name ?? "extra"}`), [change]);
  const setReq = useCallback((service: string, text: string) => setSel((s) => ({ ...s, reqs: { ...s.reqs, [service]: text.slice(0, 500) } })), []);
  const addCombo = useCallback((c: Combo) => {
    const old = now.current.combo;
    if (old === c.id) return;
    change((s) => ({ ...s, combo: c.id }), old ? `Replaced ${comboName(old)} with ${c.name}` : undefined);
  }, [change]);
  const removeCombo = useCallback(() => { const old = now.current.combo; if (old) change((s) => ({ ...s, combo: null }), `Removed ${comboName(old)}`); }, [change]);
  const clear = useCallback(() => { if (!isEmpty(now.current)) change(() => ({ ...EMPTY, reqs: now.current.reqs }), "Cleared your selection"); }, [change]);
  const reset = useCallback(() => { setSel(EMPTY); setToast(null); setDrawer(false); }, []);
  const openDrawer = useCallback(() => setDrawer(true), []);

  const value = useMemo(() => ({ sel, ready, ref, setRef, toggle, setQty, toggleExtra, setReq, addCombo, removeCombo, removeItem, removeExtra, clear, reset, openDrawer }),
    [sel, ready, ref, setRef, toggle, setQty, toggleExtra, setReq, addCombo, removeCombo, removeItem, removeExtra, clear, reset, openDrawer]);
  return (
    <C.Provider value={value}>
      {banner && ref && (
        <div className="svc-invite" role="status">
          <p>🎁 {ref.name} invited you. You get {inr(REFERRAL.discount)} off your first order.</p>
          <button type="button" aria-label="Close" onClick={() => { setBanner(false); write(BANNER_KEY, false); }}>×</button>
        </div>
      )}
      {children}
      {drawer && <SelectionDrawer close={() => setDrawer(false)} />}
      <div className="sel-toast-wrap" aria-live="polite">
        {toast && (
          <div className="sel-toast" role="status">
            <span>{toast.msg}.</span>
            <button type="button" onClick={undo}>Undo</button>
          </div>
        )}
      </div>
    </C.Provider>
  );
}

/* "View selection": every row with its price and a × button, Clear all, and the total (= the sum of the rows). */
function SelectionDrawer({ close }: { close: () => void }) {
  const { sel, ref, removeItem, removeExtra, removeCombo, clear } = useSelection();
  const est = useMemo(() => estimate(sel, !!ref), [sel, ref]);
  const path = usePathname();
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.focus();
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", k);
    document.documentElement.setAttribute("data-drawer-open", "");
    return () => { document.removeEventListener("keydown", k); document.documentElement.removeAttribute("data-drawer-open"); };
  }, [close]);
  const remove = (key: string) => key.startsWith("combo:") ? removeCombo() : key.startsWith("extra:") ? removeExtra(key.slice(6)) : removeItem(key);
  const money = (n: number | null, monthly: boolean) => (n === null ? "Custom quote" : `${n < 0 ? "−" : ""}${inr(Math.abs(n))}${monthly ? "/month" : ""}`);
  return (
    <div className="sel-drawer-bg" onClick={close}>
      <div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="sel-drawer-title" className="sel-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="sel-drawer-head">
          <h2 id="sel-drawer-title">Your selection</h2>
          <button type="button" className="sel-drawer-close" aria-label="Close" onClick={close}>×</button>
        </div>
        {est.rows.length === 0 ? <p className="sel-drawer-empty">Nothing selected yet.</p> : (
          <>
            <ul className="sel-rows">
              {est.rows.map((r) => (
                <li key={r.key} data-kind={r.kind}>
                  <span className="sel-row-text"><b>{r.label}{r.qty && r.qty > 1 ? ` × ${r.qty}` : ""}</b>{r.sub && <small>{r.sub}</small>}</span>
                  <span className="sel-row-price tabular-nums">{money(r.amount, r.monthly)}</span>
                  {r.kind !== "discount" ? <button type="button" className="sel-row-x" aria-label={`Remove ${r.label}`} onClick={() => remove(r.key)}>×</button> : <span className="sel-row-x" aria-hidden="true" />}
                </li>
              ))}
            </ul>
            <p className="sel-total"><span>Total</span><b className="tabular-nums">{est.totalText}</b></p>
            {est.hint && <p className="sel-hint">{est.hint}</p>}
            <div className="sel-drawer-foot">
              <button type="button" className="for-link" onClick={clear}>Clear all</button>
              {path !== "/start-project" && <Link href="/start-project" className="for-btn for-btn-primary" onClick={close}>Start a project →</Link>}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** Wraps the selector on a studio page (and combo packs on the homepage). The sticky bottom bar shows while this area is on screen and something is selected. */
export function PricingRegion({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "0px 0px -35% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={box}>{children}<SelectionBar show={inView} /></div>;
}

export function SelectionBar({ show }: { show: boolean }) {
  const { sel, ref, openDrawer } = useSelection();
  const est = useMemo(() => estimate(sel, !!ref), [sel, ref]);
  const on = show && est.count > 0;
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    const el = bar.current;
    if (!on || !el) { root.style.setProperty("--svc-bar-h", "0px"); return; }
    const ro = new ResizeObserver(() => root.style.setProperty("--svc-bar-h", `${el.offsetHeight}px`));
    ro.observe(el);
    return () => { ro.disconnect(); root.style.setProperty("--svc-bar-h", "0px"); };
  }, [on]);
  const named = est.rows.filter((r) => r.kind === "discount");
  return (
    <div ref={bar} className="svc-bar" data-on={on} aria-hidden={!on} inert={!on}>
      {/* Drawn only once something is selected: never "Total ₹0 · 0 selected". */}
      {est.count > 0 && <div className="svc-bar-in" role="region" aria-label="Your selection">
        <div className="svc-bar-info">
          <p className="svc-bar-main">
            <span className="svc-bar-total">Total {est.totalText}</span>
            <span className="svc-bar-meta"> · {est.count} selected{est.delivery ? ` · Est. delivery: ${est.delivery}` : ""}</span>
          </p>
          {est.combo && <p className="svc-bar-save">{est.combo.name}: combo saving {inr(est.combo.save)} (included)</p>}
          {named.map((r) => <p key={r.key} className="svc-bar-save">{r.label}: −{inr(Math.abs(r.amount ?? 0))}</p>)}
          {est.hint && <p className="svc-bar-hint">{est.hint}</p>}
        </div>
        <div className="svc-bar-actions">
          <button type="button" className="svc-bar-view" aria-label="View selection" onClick={openDrawer}><span className="svc-bar-view-long">View selection</span><span className="svc-bar-view-short" aria-hidden="true">View</span></button>
          <Link href="/start-project" className="svc-bar-btn">Start a project →</Link>
        </div>
      </div>}
    </div>
  );
}
