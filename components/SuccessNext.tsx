/* What every form shows after a successful send (/start-project, /contact, /refer):
   what happens next, a WhatsApp button and a way back home. Number and message: data/owner.ts. */
import Link from "next/link";
import { SETTINGS, whatsappTo } from "../data/settings";

export default function SuccessNext({ note = "We'll message you on WhatsApp within 24 hours.", secondary = false, className = "mt-8" }: { note?: string; secondary?: boolean; className?: string }) {
  const wa = whatsappTo(SETTINGS.whatsappMessage);
  return (
    <div className={className}>
      <p className="text-base font-semibold text-dark"><span className="text-muted-dark">What happens next: </span>{note}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className={`for-btn ${secondary ? "for-btn-secondary" : "for-btn-primary"}`}>Chat on WhatsApp now</a>}
        <Link href="/" className="for-link inline-flex min-h-11 items-center font-semibold">Back to home</Link>
      </div>
    </div>
  );
}
