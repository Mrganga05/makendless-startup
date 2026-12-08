/* SERVER ONLY. Referral rules: real code, not your own number, one referral discount per client (by WhatsApp). */
import { findOne } from "./db";
import { CODE_RE, displayFirst, normalizeCode, normalizePhone } from "./referral";

/** Codes switched off in /admin (kept in app_settings "inactive_codes", comma separated: no database change needed). */
export async function inactiveCodes(): Promise<Set<string>> {
  const r = await findOne("app_settings", "key", "inactive_codes").catch(() => null);
  return new Set(String(r?.value || "").split(",").map((x) => x.trim()).filter(Boolean));
}

export type RefCheck = { valid: true; code: string; name: string } | { valid: false; reason: "invalid" | "own" | "used" };

export async function checkReferral(rawCode: string, rawPhone?: string): Promise<RefCheck> {
  const code = normalizeCode(rawCode);
  if (!CODE_RE.test(code)) return { valid: false, reason: "invalid" };
  const row = await findOne("referral_codes", "code", code);
  if (!row) return { valid: false, reason: "invalid" };
  if ((await inactiveCodes()).has(code)) return { valid: false, reason: "invalid" };
  const phone = normalizePhone(rawPhone || "");
  if (phone) {
    if (row.referrer_whatsapp === phone) return { valid: false, reason: "own" };
    if (await findOne("referral_uses", "new_client_whatsapp", phone)) return { valid: false, reason: "used" };
  }
  return { valid: true, code, name: displayFirst(String(row.referrer_name || "")) };
}
