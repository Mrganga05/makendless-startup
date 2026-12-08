"use client";
/* One picture per service: what the customer writes to us, and what we make of it. Same layout as "Made for what you're building".
   Real work where we have it (data/work.ts); everything else carries an Example / Sample tag. Styles: app/styles/made.css */
import { servicesOf } from "../../data/pricing";
import { SETTINGS } from "../../data/settings";
import { inr } from "../../lib/pricing";
import { SERVICES, type ServiceId } from "./serviceIds";
import { Creator, Get, Loop, Note, Store } from "./MadeScenes";
import { T, mixHex, rgbaOf } from "../../lib/tokens";

const Bar = ({ text }: { text: string }) => <div className="mf-bar"><i /><i /><i /><em>{text}</em></div>;
const Frame = ({ tone, note, get, tag, children }: { tone: string; note: string; get: string; tag: string; children: React.ReactNode }) => (
  <div className={`mf mf-${tone}`}><Note text={note} /><div className="mf-art" aria-hidden="true">{children}</div><Get>{get}</Get><em className="mf-tag">{tag}</em></div>
);

const Long = () => (
  <Frame tone="creator" note="One hour of raw talking. I need a YouTube video people can follow." get="Clean cuts, chapters and titles." tag="Real clip, example layout">
    <div className="mf-win"><Bar text="YouTube video" />
      <div className="ms-long"><Loop src="/hero/reel-raw.mp4" poster="/home/raw-2.webp" /><p>{["Intro", "Story", "Main idea", "Ending"].map((c, i) => <s key={c} style={{ ["--i" as string]: i }}><img loading="lazy" decoding="async" width={270} height={480} src={`/home/raw-${i + 1}.webp`} alt="" />{c}</s>)}</p></div>
    </div>
    <div className="mf-phone"><Loop src="/hero/reel-edit.mp4" poster="/home/edit-2.webp" /></div>
  </Frame>
);
const Motion = () => (
  <Frame tone="startup" note="We need a video with moving text and icons for our launch." get="A storyboard first, then the moving video." tag="Real motion graphics reel, example storyboard">
    <div className="mf-win"><Bar text="Storyboard" />
      <div className="ms-board">
        <div><svg viewBox="0 0 100 80" aria-hidden="true"><path pathLength={1} d="M6 44C20 8 46 8 40 34S8 62 26 66 84 10 66 16 44 70 70 64 88 44 96 30" /></svg><b>The problem</b></div>
        <div><svg viewBox="0 0 100 80" aria-hidden="true"><path pathLength={1} d="M6 62C30 62 34 22 58 22H94" /><path pathLength={1} d="M80 8l15 14-15 14" /></svg><b>The change</b></div>
        <div><svg viewBox="0 0 100 80" aria-hidden="true"><circle pathLength={1} cx="50" cy="40" r="32" /><path pathLength={1} d="M34 41l12 12 22-25" /></svg><b>The result</b></div>
        <div><svg viewBox="0 0 100 80" aria-hidden="true"><rect pathLength={1} x="10" y="22" width="80" height="34" rx="17" /><path pathLength={1} d="M34 39h32" /></svg><b>One button</b></div>
      </div>
    </div>
    <div className="mf-phone"><Loop src="/work/reels/motion-graphics.mp4" poster="/work/reel-motion-graphics.webp" /></div>
  </Frame>
);
const Automation = () => (
  <Frame tone="startup" note="Orders come on WhatsApp all day. I copy each one by hand." get="Each order moves by itself, and you get a message." tag="Example workflow">
    <div className="mf-win"><Bar text="Order workflow" />
      <ol className="ms-flow">{["New order on WhatsApp", "Added to your order sheet", "Payment link sent", "Customer gets the update"].map((t, i) => <li key={t} style={{ ["--i" as string]: i }}><i />{t}</li>)}</ol>
    </div>
    <div className="mf-phone"><div className="ms-chat"><p>2 veg bowls please</p><p className="me">Thank you. Pay here to confirm.</p><p>Paid</p><p className="me">Confirmed. Ready at 7:30 pm.</p></div></div>
    <div className="mf-wa"><i /><span><b>WhatsApp</b>New order, paid</span></div>
  </Frame>
);
/* prices come from data/pricing.ts, so the example chat never shows an old price */
const site = (id: string) => servicesOf("build").find((x) => x.id === "websites")?.options.find((o) => o.id === id);
const answer = (id: string) => { const o = site(id); return o && o.price !== null ? `A ${o.name} is ${inr(o.price)}. Delivery is ${o.delivery}.` : "Our team will send you a quote."; };
const Assistant = () => (
  <Frame tone="local" note="Customers ask the same questions, even at night." get="An assistant that answers and takes the enquiry." tag="Our own assistant on this site, example chat">
    <div className="mf-win"><Bar text="MAKENDLESS Assistant" />
      <div className="ms-chat big"><p>How much is a landing page?</p><p className="me">{answer("landing-page")}</p><p>And a booking website?</p><p className="me">{answer("booking-website")}</p></div>
    </div>
    <div className="mf-phone"><img loading="lazy" decoding="async" width={260} height={443} src="/home/mob-makendless.webp" alt="" /></div>
  </Frame>
);
const Saas = () => (
  <Frame tone="store" note="I have an idea for a software product. Where do I start?" get="A first version with login, dashboard and payments." tag="Example product">
    <div className="mf-win"><Bar text="app.yourproduct.in" />
      <div className="ms-dash"><nav><i /><i /><i /><i /></nav><div><b>Overview</b><p>{[38, 54, 46, 70, 62, 88].map((h, i) => <i key={i} style={{ height: `${h}%`, ["--i" as string]: i }} />)}</p><ul><li>Accounts<s /></li><li>Projects<s /></li><li>Billing<s /></li></ul></div></div>
    </div>
    <div className="mf-phone"><div className="ms-dash small"><div><b>Overview</b><p>{[46, 70, 88].map((h, i) => <i key={i} style={{ height: `${h}%`, ["--i" as string]: i }} />)}</p><ul><li>Accounts<s /></li><li>Billing<s /></li></ul></div></div></div>
    <div className="mf-wa join"><i /><span><b>New sign-up</b>Account created</span></div>
  </Frame>
);
const Apps = () => (
  <Frame tone="local" note="Our customers order by phone call. We want our own app." get="One app for Android and iPhone." tag="Example app">
    <div className="mf-reels">
      {[["Menu", "/home/bowl.webp", "Fresh bowl", "Add"], ["Cart", "/home/dosa.webp", "2 items", "Pay"], ["Order", "", "On the way", "Call"]].map(([a, img, t, b], k) => (
        <div key={a} className="mf-phone" style={{ ["--i" as string]: k }}><div className="ms-app"><b>{a}</b>{img ? <img loading="lazy" decoding="async" width={720} height={600} src={img} alt="" /> : <svg viewBox="0 0 120 120" aria-hidden="true"><path d="M0 80 120 40M36 0l18 120" stroke={T.white} strokeWidth="9" /><path d="M60 78c-12-16-18-25-18-35a18 18 0 0 1 36 0c0 10-6 19-18 35Z" fill={T.violet} /><circle cx="60" cy="43" r="7" fill={T.white} /></svg>}<em>{t}</em><u>{b}</u></div></div>
      ))}
    </div>
  </Frame>
);
const Care = () => (
  <Frame tone="store" note="Our website is slow and some buttons stopped working." get="Fixed, updated and kept running." tag="Our own website, sample message">
    <div className="mf-win"><Bar text={new URL(SETTINGS.siteUrl).host} /><div className="mf-shop"><img loading="lazy" decoding="async" width={720} height={1350} src="/home/site-makendless.webp" alt="" /></div></div>
    <div className="mf-phone"><img loading="lazy" decoding="async" width={260} height={443} src="/home/mob-makendless.webp" alt="" /></div>
    <div className="mf-wa shop"><i /><span><b>Website Care</b>Contact form fixed</span></div>
  </Frame>
);
const Ads = () => (
  <Frame tone="local" note="Small café near the bus stand. We want more orders." get="Ads made, set up and checked every week." tag="Sample ads (GROW is in Beta)">
    <div className="mf-win"><Bar text="Your café · Sponsored" /><div className="mf-cafe ms-ad"><img loading="lazy" decoding="async" width={720} height={600} src="/home/bowl.webp" alt="" /><div><b>Fresh bowls, made today.</b><p><s>Near you</s><s>Open now</s></p><u>Order now</u></div></div></div>
    <div className="mf-phone"><img loading="lazy" decoding="async" width={720} height={600} src="/home/dosa.webp" alt="" /><div className="ms-story"><b>Hot dosas till 11 pm</b><em>Order on WhatsApp</em></div></div>
    <div className="mf-wa"><i /><span><b>New enquiry</b>Is the bowl available?</span></div>
  </Frame>
);
const Social = () => (
  <Frame tone="startup" note="We never know what to post, so we post nothing." get="A month of posts, planned and published." tag="Sample plan (GROW is in Beta)">
    <div className="mf-win"><Bar text="December posts" /><div className="ms-cal">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ ["--i" as string]: i }} className={[1, 11, 18].includes(i) ? "a" : [4, 14, 22].includes(i) ? "b" : [9, 25].includes(i) ? "c" : undefined} />)}</div></div>
    <div className="mf-phone"><img loading="lazy" decoding="async" width={720} height={600} src="/home/bowl.webp" alt="" /><div className="ms-story"><b>New bowl this week</b><em>Your café</em></div></div>
  </Frame>
);
const Local = () => (
  <Frame tone="local" note="People nearby can't find our shop on the map." get="A complete Google profile and a simple report." tag="Sample profile (GROW is in Beta)">
    <div className="mf-win"><Bar text="Map search" /><div className="ms-map"><svg viewBox="0 0 330 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="330" height="190" fill={mixHex(T.mutedDark, T.white, 0.15)} /><path d="M0 112 330 70M96 0l34 190M230 0l-16 190" stroke={T.white} strokeWidth="13" /><path d="M140 112l82-8 -6 86h-64z" fill={T.cyan} /><g className="ms-pin"><path d="M168 112c-20-26-28-40-28-56a28 28 0 0 1 56 0c0 16-8 30-28 56Z" fill={T.violet} /><circle cx="168" cy="56" r="11" fill={T.white} /></g></svg><p><b>Your café</b><em>Open now</em><u>Call</u><u>Directions</u></p></div></div>
    <div className="mf-phone"><img loading="lazy" decoding="async" width={720} height={600} src="/home/dosa.webp" alt="" /><div className="ms-story"><b>Your café</b><em>Photos, timings, menu</em></div></div>
  </Frame>
);

const SCENES: Record<ServiceId, () => React.ReactNode> = { "short-videos": Creator, "long-videos": Long, "motion-graphics": Motion, websites: Store, automation: Automation, "ai-assistants": Assistant, saas: Saas, apps: Apps, "website-care": Care, "meta-google-ads": Ads, "social-media": Social, "local-presence": Local };

export default function ServiceScene({ id }: { id: string }) {
  if (!(SERVICES as readonly string[]).includes(id)) return null;
  const S = SCENES[id as ServiceId];
  return <S />;
}
