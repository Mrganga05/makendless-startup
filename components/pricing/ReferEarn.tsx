"use client";
/* "Refer and earn": a unique code per referrer (same WhatsApp number = same code), share on WhatsApp or copy.
   Used on the /refer page. */
import Link from "next/link";
import SuccessScreen from "../SuccessScreen";
import { useState } from "react";
import { COPY, REFERRAL, referralRule } from "../../data/pricing";
import { trackPixel } from "../MetaPixel";
import { SETTINGS, whatsappShare } from "../../data/settings";
import { normalizePhone } from "../../lib/referral";

/* for a referrer, "what happens next" is about their link (amounts from data/pricing.ts) */
const REFER_STEPS = [
  "Share your link with a business or creator.",
  `They get ₹${REFERRAL.discount} off their first order of ₹${REFERRAL.minTotal.toLocaleString("en-IN")} or more.`,
  `You get ₹${REFERRAL.credit} off your next order once they have paid.`,
];

export default function ReferEarn({ standalone = false, titleAs }: { standalone?: boolean; titleAs?: "h1" | "h2" | "h3" }) {
  const Title = titleAs ?? (standalone ? "h2" : "h3");
  const [step, setStep] = useState<"start" | "form" | "done">("start");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [hp, setHp] = useState("");
  const [err, setErr] = useState("");
  const [fieldErr, setFieldErr] = useState<{ name?: string; phone?: string }>({});
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const [reference, setReference] = useState("");
  const [copied, setCopied] = useState(false);
  const link = `${SETTINGS.siteUrl}/?ref=${code}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fe: typeof fieldErr = {};
    if (name.trim().length < 2) fe.name = "Please enter your name.";
    if (!normalizePhone(phone)) fe.phone = "Please enter a 10-digit WhatsApp number.";
    setFieldErr(fe); setErr("");
    if (fe.name || fe.phone) { document.getElementById(fe.name ? "ref-name" : "ref-phone")?.focus(); return; }
    setBusy(true);
    try {
      const r = await fetch("/api/referral", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, whatsapp: phone, hp }) });
      const d = (await r.json()) as { code?: string; error?: string; ref?: string };
      if (!r.ok || !d.code) throw new Error(d.error || "");
      setCode(d.code); setReference(d.ref || ""); setStep("done");
      trackPixel("Lead");
    } catch (x) {
      setErr((x as Error).message || "We couldn't create your link right now. Please try again in a minute.");
    } finally { setBusy(false); }
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked: the link is visible to copy by hand */ }
  };

  /* after the link is made: the same success screen as every form, with the code, Copy and Share */
  if (step === "done") {
    return (
      <div id="refer" className="svc-refer-card scroll-mt-24 text-dark" data-tone="light">
        <SuccessScreen name={name} reference={reference} title="Your referral code" steps={REFER_STEPS} waText={`Hi MAKENDLESS, I just got my referral code ${code}.`}>
          <p className="text-[clamp(1.2rem,4.6vw,1.6rem)] font-extrabold tracking-wide [overflow-wrap:anywhere]">{code}</p>
          <p className="mt-2 break-all rounded-xl bg-paper px-4 py-3 text-[15px] font-semibold">{link}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button type="button" className="for-btn for-btn-secondary" onClick={copy}>{copied ? "✓ Copied" : "Copy link"}</button>
            <a className="for-btn for-btn-primary" href={whatsappShare(COPY.referShare(link))} target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>
          </div>
        </SuccessScreen>
      </div>
    );
  }
  return (
    <div id="refer" role="region" aria-labelledby="refer-title" className={`svc-refer scroll-mt-24 ${standalone ? "" : "mt-10 md:mt-14"}`}>
      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-14">
        <div>
          <p className="section-label">Referrals</p>
          <Title id="refer-title" className="mt-3 text-[clamp(1.9rem,5.5vw,3rem)] font-extrabold leading-tight text-white">Refer and earn</Title>
          <p className="mt-3 text-[clamp(1.25rem,3.4vw,1.75rem)] font-extrabold leading-snug"><span className="pac-accent">You get ₹{REFERRAL.credit}. Your friend gets ₹{REFERRAL.discount}.</span></p>
          <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-white/90">Share your link with a business or creator. When they start a project, they get ₹{REFERRAL.discount} off their first order and you get ₹{REFERRAL.credit} off your next one, {referralRule()}. No limit on referrals.</p>
        </div>
        <div className="svc-refer-card" data-tone="light">
          {step === "start" && (
            <button type="button" className="for-btn for-btn-primary for-btn-lg w-full" onClick={() => setStep("form")}>Get my referral link</button>
          )}
          {step === "form" && (
            <form onSubmit={submit} noValidate className="grid gap-4">
              <div>
                <label htmlFor="ref-name" className="svc-h4">Your name</label>
                <input id="ref-name" className="for-field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} aria-invalid={!!fieldErr.name} aria-describedby={fieldErr.name ? "ref-name-err" : undefined} />
                {fieldErr.name && <p id="ref-name-err" className="for-error mt-1 text-sm font-semibold">{fieldErr.name}</p>}
              </div>
              <div>
                <label htmlFor="ref-phone" className="svc-h4">WhatsApp number</label>
                <input id="ref-phone" className="for-field" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="10-digit number" maxLength={16} aria-invalid={!!fieldErr.phone} aria-describedby={fieldErr.phone ? "ref-phone-err" : undefined} />
                {fieldErr.phone && <p id="ref-phone-err" className="for-error mt-1 text-sm font-semibold">{fieldErr.phone}</p>}
              </div>
              <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={hp} onChange={(e) => setHp(e.target.value)} />
              {err && <p className="for-error text-sm font-semibold" role="alert">{err}</p>}
              <button type="submit" className="for-btn for-btn-primary for-btn-lg" disabled={busy} data-loading={busy}>{busy ? "Creating…" : "Get my referral link"}</button>
              <p className="text-sm text-muted-dark">We use these details only to reply to you. <Link href="/privacy" className="for-link">Privacy policy</Link></p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
