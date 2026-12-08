"use client";
import SuccessScreen from "../SuccessScreen";
/* Final "Start a project" page: selection, savings, total, requirements, combined checklist, form, payment terms. */
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { COPY, OPTIONS, REFERRAL, SERVICES } from "../../data/pricing";
import { SETTINGS, whatsappTo } from "../../data/settings";
import { estimate, inr, unitLabel } from "../../lib/pricing";
import { normalizeCode, normalizePhone } from "../../lib/referral";
import { useSelection } from "./state";
import { trackPixel } from "../MetaPixel";

type CodeState = "" | "checking" | "valid" | "invalid" | "own" | "used";
const CODE_MSG: Record<string, string> = { valid: `✓ ${inr(REFERRAL.discount)} off applied`, invalid: "This code isn't valid.", own: "You can't use your own referral code.", used: "This WhatsApp number has already used a referral discount." };

export default function StartProject() {
  const { sel, ready, ref, setRef, reset, openDrawer, removeItem, removeExtra, removeCombo } = useSelection();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [codeState, setCodeState] = useState<CodeState>("");
  const [footage, setFootage] = useState("");
  const [notes, setNotes] = useState("");
  const [hp, setHp] = useState("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "failed">("idle");
  const [done, setDone] = useState<{ name: string; code: string | null; ref: string; rows: ReturnType<typeof estimate>["rows"]; totalText: string } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => { if (ready && ref?.code && !code) setCode(ref.code); }, [ready, ref, code]);

  /* Check the referral code as it is typed (and again once the WhatsApp number is complete). */
  const phoneOk = normalizePhone(phone);
  useEffect(() => {
    const c = normalizeCode(code);
    if (!c) { setCodeState(""); return; }
    setCodeState("checking");
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/referral/check?code=${encodeURIComponent(c)}${phoneOk ? `&whatsapp=${phoneOk}` : ""}`);
        const d = (await r.json()) as { valid: boolean; reason?: string; code?: string; name?: string };
        if (d.valid && d.code) { setCodeState("valid"); if (ref?.code !== d.code) setRef({ code: d.code, name: d.name || "A friend" }); }
        else setCodeState(d.reason === "own" || d.reason === "used" ? d.reason : "invalid");
      } catch { setCodeState("invalid"); }
    }, 400);
    return () => clearTimeout(t);
  }, [code, phoneOk]); // eslint-disable-line react-hooks/exhaustive-deps

  const est = useMemo(() => estimate(sel, codeState === "valid"), [sel, codeState]);
  const hasCreate = est.lines.some((l) => OPTIONS[l.id].service.studio === "create");
  const reqs = Object.entries(sel.reqs).filter(([id, t]) => SERVICES[id] && t.trim());
  /* Prices live on the studio pages: one studio selected -> its page, both or none -> the Services page. */
  const inStudios = Array.from(new Set(est.lines.map((l) => OPTIONS[l.id].service.studio)));
  void inStudios;

  const summary = () => [
    `Hi MAKENDLESS, I'd like to start a project.`, `Name: ${name}`, `WhatsApp: ${phone}`,
    ...est.lines.map((l) => `• ${l.name}${l.qty > 1 ? ` × ${l.qty}` : ""}`), ...(est.comboLine ? [`• ${est.comboLine.name}`] : []), ...est.extras.map((x) => `+ ${x.name}`),
    `Total: ${est.totalText}`, codeState === "valid" ? `Referral code: ${normalizeCode(code)}` : "",
    ...reqs.map(([id, t]) => `${SERVICES[id].name}: ${t}`), footage ? `Link: ${footage}` : "", notes,
  ].filter(Boolean).join("\n");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (name.trim().length < 2) errs.name = "Please enter your name.";
    if (!phoneOk) errs.phone = "Please enter a 10-digit Indian WhatsApp number (it starts with 6, 7, 8 or 9).";
    setErrors(errs);
    if (errs.name || errs.phone) { document.getElementById(errs.name ? "sp-name" : "sp-phone")?.focus(); return; }
    setStatus("sending");
    try {
      const r = await fetch("/api/leads", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "services", selection: sel, name, whatsapp: phone, referralCode: codeState === "valid" ? normalizeCode(code) : "", footageLink: hasCreate ? footage : "", notes, page: document.referrer || "", hp }),
      });
      const d = (await r.json()) as { ok: boolean; referralApplied?: boolean; code?: string | null; ref?: string };
      if (!r.ok || !d.ok) throw new Error("save failed");
      setDone({ name: name.trim(), code: d.referralApplied ? d.code ?? null : null, ref: d.ref || "", rows: est.rows, totalText: est.totalText });
      setStatus("done");
      trackPixel("Lead");
      reset(); setRef(null);
      window.scrollTo({ top: 0 });
    } catch {
      setStatus("failed");
    }
  };

  if (status === "done" && done) {
    return (
      <SuccessScreen name={done.name} reference={done.ref} title="Your selection">
        <ul className="done-list">
          {done.rows.map((r) => <li key={r.key}><span>{r.label}{r.qty && r.qty > 1 ? ` × ${r.qty}` : ""}</span><span>{r.amount === null ? "Custom quote" : `${r.amount < 0 ? "−" : ""}${inr(Math.abs(r.amount))}${r.monthly ? "/month" : ""}`}</span></li>)}
        </ul>
        {done.code && <p className="mt-2 text-sm text-muted-dark">Referral code {done.code} applied.</p>}
        <p className="done-total"><span>Total</span><span>{done.totalText}</span></p>
      </SuccessScreen>
    );
  }

  const wa = whatsappTo(summary());
  return (
    <div className="svc-final">
      <div className="svc-final-main">
        {/* 1. selection */}
        <section aria-labelledby="sp-sel" className="svc-box" data-empty={ready && est.count === 0 ? "true" : undefined}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="sp-sel" className="svc-h2">Your selection</h2>
            {est.count > 0 && <button type="button" className="for-link min-h-11 text-sm" onClick={openDrawer}>Edit selection</button>}
          </div>
          {/* before the saved selection is read, the empty state already holds its place (hidden), so nothing below jumps */}
          {!ready || est.count === 0 ? (
            <div className={`mt-3 ${ready ? "" : "invisible"}`} aria-hidden={ready ? undefined : true}>
              <p className="text-lg font-semibold leading-snug text-dark">You haven&apos;t selected any services yet.</p>
              <p className="mt-1 text-muted-dark">Choose how you&apos;d like to start:</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Link href="/studios" className="for-btn for-btn-primary">Pick services and see prices</Link>
                <Link href="/contact" className="for-btn for-btn-secondary">Not sure? Write us a brief</Link>
              </div>
            </div>
          ) : (
            <ul className="svc-lines">
              {/* every row of the selection, each removable (with Undo); discounts are named and explained in data/pricing.ts */}
              {est.rows.map((r) => (
                <li key={r.key} className={r.kind === "extra" ? "svc-line-extra" : r.kind === "discount" ? "svc-line-discount" : undefined}>
                  <span><b>{r.label}</b>{r.qty && r.qty > 1 ? ` × ${r.qty}` : ""}{r.sub && <small>{r.sub}{r.kind === "item" ? ` · ⏱ ${OPTIONS[r.key]?.delivery ?? ""}` : ""}</small>}</span>
                  <span className="svc-line-end">
                    <span className="tabular-nums">{r.amount === null ? "Custom quote" : `${r.amount < 0 ? "−" : ""}${inr(Math.abs(r.amount))}${r.monthly ? "/month" : ""}`}{r.kind === "item" && r.qty && r.qty > 1 && OPTIONS[r.key]?.price != null && <small>{inr(OPTIONS[r.key].price ?? 0)}{unitLabel(OPTIONS[r.key].unit)}</small>}</span>
                    {r.kind !== "discount" && <button type="button" className="sel-row-x" aria-label={`Remove ${r.label}`} onClick={() => (r.kind === "combo" ? removeCombo() : r.kind === "extra" ? removeExtra(r.key.slice(6)) : removeItem(r.key))}>×</button>}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 2. total (the sum of the rows above) */}
        {est.count > 0 && (
          <section aria-labelledby="sp-total" className="svc-box">
            <h2 id="sp-total" className="svc-h2">Your total</h2>
            <p className="svc-total">{est.totalText}</p>
            <p className="mt-1 font-bold">Est. delivery: {est.delivery}</p>
            <p className="svc-note mt-2">{COPY.delivery}</p>
          </section>
        )}

        {/* 4. requirements */}
        {reqs.length > 0 && (
          <section aria-labelledby="sp-req" className="svc-box">
            <h2 id="sp-req" className="svc-h2">{COPY.requirementsName} per service</h2>
            <dl className="svc-reqs">{reqs.map(([id, t]) => <div key={id}><dt>{SERVICES[id].name}</dt><dd>{t}</dd></div>)}</dl>
          </section>
        )}

        {/* 5. checklist */}
        {est.checklist.length > 0 && (
          <section aria-labelledby="sp-need" className="svc-box">
            <h2 id="sp-need" className="svc-h2">What we need from you</h2>
            <ul className="svc-need">{est.checklist.map((t) => <li key={t}>{t}</li>)}</ul>
          </section>
        )}
      </div>

      {/* 6. form + 7. payment terms */}
      <form onSubmit={submit} noValidate className="svc-form" aria-labelledby="sp-form">
        <h2 id="sp-form" className="svc-h2">Your details</h2>
        <div>
          <label htmlFor="sp-name" className="svc-h4">Your name <span aria-hidden="true">*</span></label>
          <input id="sp-name" className="for-field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} required aria-invalid={!!errors.name} aria-describedby={errors.name ? "sp-name-err" : undefined} />
          {errors.name && <p id="sp-name-err" className="for-error mt-1 text-sm font-semibold">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="sp-phone" className="svc-h4">WhatsApp number <span aria-hidden="true">*</span></label>
          <input id="sp-phone" className="for-field" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="10-digit number" maxLength={16} required aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "sp-phone-err" : undefined} />
          {errors.phone && <p id="sp-phone-err" className="for-error mt-1 text-sm font-semibold">{errors.phone}</p>}
        </div>
        <div>
          <label htmlFor="sp-code" className="svc-h4">Referral code (optional)</label>
          <input id="sp-code" className="for-field" value={code} onChange={(e) => setCode(e.target.value)} autoCapitalize="characters" maxLength={24} placeholder="MKE-NAME-1234" aria-describedby="sp-code-msg" />
          <p id="sp-code-msg" className={`mt-1 min-h-5 text-sm font-semibold ${codeState === "valid" ? "text-[color:var(--success)]" : "for-error"}`} aria-live="polite">{CODE_MSG[codeState] ?? ""}</p>
        </div>
        {hasCreate && (
          <div>
            <label htmlFor="sp-footage" className="svc-h4">Footage or reference link (optional)</label>
            <input id="sp-footage" className="for-field" value={footage} onChange={(e) => setFootage(e.target.value)} placeholder="Google Drive or YouTube link" maxLength={500} inputMode="url" />
          </div>
        )}
        <div>
          <label htmlFor="sp-notes" className="svc-h4">{COPY.requirementsLabel}</label>
          <textarea id="sp-notes" className="for-field for-area-sm" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Deadline, budget, reference websites or videos you like" maxLength={1000} />
        </div>
        <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp-field" value={hp} onChange={(e) => setHp(e.target.value)} />
        <button type="submit" className="for-btn for-btn-primary for-btn-lg" disabled={status === "sending"} data-loading={status === "sending"}>
          {status === "sending" ? <><span className="for-spinner" aria-hidden="true" />Sending…</> : "Start a project"}
        </button>

        {status === "failed" && (
          <div className="for-fail" role="alert">
            <p className="font-bold">Something went wrong. Please WhatsApp us{SETTINGS.whatsapp ? ` at ${SETTINGS.whatsapp}` : ""}.</p>
            <p className="mt-1 text-sm">Your selection is already written in the message.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {wa ? <a className="for-btn for-btn-primary" href={wa} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>
                : <button type="button" className="for-btn for-btn-primary" onClick={async () => { try { await navigator.clipboard.writeText(summary()); setCopied(true); } catch { /* ignore */ } }}>{copied ? "✓ Copied" : "Copy my request"}</button>}
              <button type="submit" className="for-btn for-btn-ghost">Try again</button>
            </div>
          </div>
        )}

        <p className="text-sm text-muted-dark">We use these details only to reply to you. <Link href="/privacy" className="for-link">Privacy policy</Link></p>
        <ul className="svc-terms">{COPY.payment.map((t) => <li key={t}>{t}</li>)}</ul>
      </form>
    </div>
  );
}
