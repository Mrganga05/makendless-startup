import { NextResponse } from "next/server";
import { Conflict, findOne, insert } from "../../../lib/db";
import { ipHash, tooMany } from "../../../lib/guard";
import { makeCode, normalizePhone } from "../../../lib/referral";
import { sendLeadAlert } from "../../../lib/alert";
import { leadRef } from "../../../lib/lead-ref";
import { SETTINGS } from "../../../data/settings";

export const dynamic = "force-dynamic";

/* POST /api/referral {name, whatsapp} -> {code}. The same WhatsApp number always gets its existing code back. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { name?: string; whatsapp?: string; hp?: string };
  const name = String(body.name || "").trim().slice(0, 80);
  const whatsapp = normalizePhone(body.whatsapp || "");
  if (body.hp) return NextResponse.json({ error: "rejected" }, { status: 400 });
  if (name.length < 2 || !whatsapp) return NextResponse.json({ error: "Please enter your name and a 10-digit WhatsApp number." }, { status: 400 });
  try {
    const existing = await findOne("referral_codes", "referrer_whatsapp", whatsapp);
    if (existing) return NextResponse.json({ code: existing.code, existing: true });
    const ip = ipHash(req);
    if (await tooMany("referral_codes", ip)) return NextResponse.json({ error: "Too many tries. Please try again in an hour." }, { status: 429 });
    for (let i = 0; i < 6; i++) {
      try {
        const row = await insert("referral_codes", { code: makeCode(name), referrer_name: name, referrer_whatsapp: whatsapp, ip_hash: ip });
        const lead = await insert("leads", { name, whatsapp, form: "Referral", lead_source: "Website", source_page: "/refer", status: "New", total_text: `Referral code ${row.code}`, ip_hash: ip }).catch(() => null);
        const ref = lead ? leadRef(String(lead.id), String(lead.created_at || "")) : "";
        await sendLeadAlert(`New referral sign-up: ${name}`, [`New lead from the referral page (/refer)`, ``, `Name: ${name}`, `WhatsApp: https://wa.me/91${whatsapp}`, `Form: Refer and earn`, `Summary: referral code ${row.code}`, ref ? `Reference: ${ref}` : "", ``, lead ? `Open in admin: ${SETTINGS.siteUrl}/admin?lead=${lead.id}` : `Open in admin: ${SETTINGS.siteUrl}/admin`].filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n"));
        return NextResponse.json({ code: row.code, existing: false, ref });
      } catch (e) {
        if (!(e instanceof Conflict)) throw e;
        const again = await findOne("referral_codes", "referrer_whatsapp", whatsapp);
        if (again) return NextResponse.json({ code: again.code, existing: true });
      }
    }
    throw new Error("Could not create a unique code");
  } catch {
    return NextResponse.json({ error: "We couldn't create your link right now. Please try again in a minute." }, { status: 503 });
  }
}
