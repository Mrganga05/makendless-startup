/* The one success screen after /start-project, /contact and /refer: check, "Request received.", the name (only when
   it looks like a real first name), a reference number, a summary of what was sent, what happens next, and two buttons. */
import Link from "next/link";
import { SETTINGS, whatsappTo } from "../data/settings";
import { politeFirst } from "../lib/lead-ref";

export const NEXT_STEPS = [
  "We review your request.",
  "We message you on WhatsApp within 24 hours with the final price and timeline.",
  "You pay 50% to start.",
];
const WA_ICON = "M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.1.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3Z";

export default function SuccessScreen({ name, reference, title = "Your request", children, steps = NEXT_STEPS, waText }: {
  name: string; reference?: string; title?: string; children: React.ReactNode; steps?: string[]; waText?: string;
}) {
  const first = politeFirst(name);
  const wa = whatsappTo(waText || (reference ? `Hi MAKENDLESS, my request reference is ${reference}.` : SETTINGS.whatsappMessage));
  return (
    <div className="done" role="status">
      <div className="done-head">
        <span className="done-check" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
        <h2 className="done-title">Request received.</h2>
        <p className="done-thanks">{first ? `Thanks, ${first}.` : "Thanks."}</p>
        {reference && <p className="done-ref">Reference <b className="tabular-nums">{reference}</b></p>}
      </div>
      <div className="done-card">
        <h3 className="done-h3">{title}</h3>
        {children}
      </div>
      <div className="done-card">
        <h3 className="done-h3">What happens next</h3>
        <ol className="done-steps">{steps.map((s, i) => <li key={s}><span className="done-num" aria-hidden="true">{i + 1}</span><span>{s}</span></li>)}</ol>
      </div>
      <div className="done-actions">
        {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="for-btn done-wa"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={WA_ICON} /></svg>Chat on WhatsApp now</a>}
        <Link href="/" className="for-btn for-btn-secondary">Back to home</Link>
      </div>
    </div>
  );
}
