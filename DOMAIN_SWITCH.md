# Moving MAKENDLESS to its own domain (e.g. makendless.com)

In the code, the site address comes from ONE setting: `NEXT_PUBLIC_SITE_URL`. Every absolute link uses it:
canonical tags, sitemap, robots.txt, share images (Open Graph / Twitter), structured data (JSON-LD), referral
and share links, WhatsApp share text, new-lead email links to /admin and the web manifest.
When it is set to a real domain, the production `*.vercel.app` address sends visitors there with a permanent
301 redirect (preview deployments are never redirected).

Do these steps in this order when the domain is ready.

## 1. Vercel
- [ ] Project → Settings → **Domains** → add `makendless.com` and `www.makendless.com`; follow Vercel's DNS steps at your registrar. Pick one as primary (e.g. `makendless.com`) and let Vercel redirect the other to it.
- [ ] Wait until both show **Valid configuration** and the HTTPS certificate is issued.
- [ ] Project → Settings → **Environment Variables** → set `NEXT_PUBLIC_SITE_URL` = `https://makendless.com` (Production; no slash at the end).
- [ ] **Redeploy** the latest production deployment (the address is read at build time).
- [ ] Check: open `https://makendless.vercel.app` → it should land on `https://makendless.com` (301). View the page source: the canonical tag shows the new domain.

## 2. Supabase (login for /admin)
- [ ] Authentication → URL Configuration → **Site URL** = `https://makendless.com`.
- [ ] **Redirect URLs** → add `https://makendless.com/admin` (keep the old one until the switch is done, then remove it).
- [ ] Test: /admin → Forgot password → the email link opens the new domain.

## 3. Resend (new-lead email alerts)
- [ ] Resend → Domains → add `makendless.com` and add the DNS records it shows (SPF, DKIM).
- [ ] After it shows **Verified**, set `LEAD_ALERT_FROM` in Vercel, e.g. `MAKENDLESS <alerts@makendless.com>`, and redeploy.
- [ ] Send a test lead from the website and check the email arrives, with the /admin link on the new domain.

## 4. Google Analytics 4
- [ ] Admin → Data streams → your web stream → edit the **Stream URL** to `https://makendless.com`.
- [ ] Keep **Enhanced measurement → Page views → "Page changes based on browser history events"** switched ON (the site relies on it to count in-site navigation).
- [ ] Admin → Data streams → Configure tag settings → **List unwanted referrals**: nothing needed; the redirect keeps visits in one session.

## 5. Meta (Pixel and ads)
- [ ] Business settings → Brand safety → **Domains** → add `makendless.com` and verify it (DNS TXT record or the meta-tag method).
- [ ] Events Manager → your Pixel → Settings → **Allow traffic** for the new domain if you use a domain allow-list.
- [ ] Update the website link on any ads, the Facebook page and the Instagram bio.

## 6. Google Search Console
- [ ] Add a **Domain property** for `makendless.com` (DNS TXT verification).
- [ ] Submit the sitemap: `https://makendless.com/sitemap.xml`.
- [ ] In the old `makendless.vercel.app` property (if you have one): Settings → **Change of address** → the new domain.

## 7. Everything else
- [ ] Instagram bio, WhatsApp Business profile, email signature, business cards, Google Business Profile: the new link.
- [ ] The referral links people already shared keep working: the old address redirects with the `?ref=` code kept.
