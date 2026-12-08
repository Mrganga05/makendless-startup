"use client";
/* Right side of "Made for what you're building": what the customer writes to us (pencil handwriting) and what we make of it.
   Real reels and a real client website where we have them; anything invented is marked Example. Styles: app/styles/made.css (.mf-*) */
import { useEffect, useRef, useState } from "react";
import type { SolutionId } from "../../data/solutions";
import { T, mixHex, rgbaOf } from "../../lib/tokens";

/** A muted clip that loops only the part from..from+len. Plays while it is on screen; stays on its poster with reduced motion. */
export function Loop({ src, poster, from = 0, len = 0 }: { src: string; poster?: string; from?: number; len?: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const v = ref.current; if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seek = () => { if (from && v.currentTime < from) v.currentTime = from; };
    const step = () => { if (len && v.currentTime > from + len) v.currentTime = from; };
    const shown = () => setOn(true);
    v.addEventListener("loadedmetadata", seek); v.addEventListener("timeupdate", step); v.addEventListener("playing", shown);
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting && !v.getAttribute("src")) { v.src = src; v.preload = "auto"; } }, { rootMargin: "600px 0px" });
    near.observe(v);
    let inView = false;
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (e.isIntersecting) { if (!v.getAttribute("src")) v.src = src; v.play().catch(() => {}); } else v.pause(); }, { threshold: 0.05 });
    io.observe(v);
    /* back from another tab, or the page restored by the browser's Back/Forward cache: play again if on screen */
    const resume = () => { if (!document.hidden && inView) v.play().catch(() => {}); };
    document.addEventListener("visibilitychange", resume); window.addEventListener("pageshow", resume);
    return () => { near.disconnect(); io.disconnect(); v.removeEventListener("loadedmetadata", seek); v.removeEventListener("timeupdate", step); v.removeEventListener("playing", shown); document.removeEventListener("visibilitychange", resume); window.removeEventListener("pageshow", resume); };
  }, [src, from, len]);
  /* the poster is a real picture under the video, so the panel is never blank; the video fades in once it plays */
  return (
    <span className="loop">
      {poster && <img src={poster} alt="" width={270} height={480} loading="lazy" decoding="async" />}
      <video ref={ref} muted loop playsInline preload="none" tabIndex={-1} className={on ? "is-on" : undefined} />
    </span>
  );
}
export const Note = ({ text }: { text: string }) => <><div className="mf-note hand"><span>{text}</span><small>Example request</small></div><svg className="mf-arrow" viewBox="0 0 120 80" aria-hidden="true"><path pathLength={1} d="M8 12C14 52 44 70 100 58" /><path pathLength={1} d="M86 46l16 11-13 15" /></svg></>;
export const Get = ({ children }: { children: React.ReactNode }) => <p className="mf-get"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5.5 5.5L20 7" /></svg><span>{children}</span></p>;

export function Creator() {
  return (
    <div className="mf mf-creator">
      <Note text="I recorded a one hour podcast. I need reels from it." />
      <div className="mf-art" aria-hidden="true">
        <div className="mf-strip">{[0, 1, 2, 3, 4, 5, 6, 0, 1, 2, 4, 6].map((i, k) => <img width={270} height={480} key={k} src={`/home/raw-${i}.webp`} alt="" loading="lazy" decoding="async" />)}<b className="c1" /><b className="c2" /><b className="c3" /><i /></div>
        <div className="mf-reels">
          {([[0, 4.3, 0], [4.6, 4.2, 2], [9.1, 4.4, 5]] as const).map(([f, l, p], k) => <div key={k} className="mf-phone" style={{ ["--i" as string]: k }}><Loop src="/hero/reel-edit.mp4" poster={`/home/edit-${p}.webp`} from={f} len={l} /></div>)}
        </div>
      </div>
      <Get>Three reels, cut, coloured and captioned.</Get>
      <em className="mf-tag">Real clip, real edit</em>
    </div>
  );
}
function Local() {
  return (
    <div className="mf mf-local">
      <Note text="Small café near the bus stand. We want table bookings." />
      <div className="mf-art" aria-hidden="true">
        <div className="mf-win">
          <div className="mf-bar"><i /><i /><i /><em>yourcafe.in</em></div>
          <div className="mf-cafe">
            <img loading="lazy" decoding="async" width={720} height={600} src="/home/bowl.webp" alt="" />
            <div><b>Table for two?</b><p><s>6:30</s><s className="on">7:00</s><s>7:30</s></p><u>Book a table</u></div>
          </div>
          <svg className="mf-cur" viewBox="0 0 20 24" aria-hidden="true"><path d="M2 1v18l5-4 3 7 3-1.4-3-6.8h7z" fill={T.white} stroke={T.navy800} strokeWidth="1.6" strokeLinejoin="round" /></svg>
        </div>
        <div className="mf-phone"><Loop src="/home/cafe.mp4" poster="/home/bowl.webp" /></div>
        <div className="mf-wa"><i /><span><b>WhatsApp</b>Table for 2, 7:00 pm. Confirmed.</span></div>
      </div>
      <Get>A booking website, a promo reel and WhatsApp replies.</Get>
      <em className="mf-tag">Example site, real restaurant reel</em>
    </div>
  );
}
function Startup() {
  return (
    <div className="mf mf-startup">
      <Note text="We launch next month. Nobody understands our idea yet." />
      <div className="mf-art" aria-hidden="true">
        <div className="mf-win">
          <div className="mf-bar"><i /><i /><i /><em>yourapp.in</em></div>
          <div className="mf-launch"><b>Your idea, in one clear line.</b><p>What it does, who it is for, and one button to join.</p><u>Join the launch list</u><div><s>What</s><s>Who</s><s>Why</s></div></div>
          <div className="mf-wire"><img loading="lazy" decoding="async" width={512} height={320} src="/home/sk-web-b.svg" alt="" /></div><i className="mf-line" />
        </div>
        <div className="mf-phone mf-film">
          <div><svg viewBox="0 0 100 80" aria-hidden="true"><path pathLength={1} d="M6 44C20 8 46 8 40 34S8 62 26 66 84 10 66 16 44 70 70 64 88 44 96 30" /></svg><b>Today it looks like this.</b></div>
          <div><svg viewBox="0 0 100 80" aria-hidden="true"><path pathLength={1} d="M6 62C30 62 34 22 58 22H94" /><path pathLength={1} d="M80 8l15 14-15 14" /></svg><b>Your idea makes it simple.</b></div>
          <div><svg viewBox="0 0 100 80" aria-hidden="true"><circle pathLength={1} cx="50" cy="40" r="32" /><path pathLength={1} d="M34 41l12 12 22-25" /></svg><b>Join the launch.</b></div>
        </div>
        <div className="mf-wa join"><i /><span><b>New sign-up</b>Joined the launch list</span></div>
      </div>
      <Get>A launch page and a video that explains it.</Get>
      <em className="mf-tag">Example page and video</em>
    </div>
  );
}
export function Store() {
  return (
    <div className="mf mf-store">
      <Note text="Our products are only on WhatsApp. We need a proper website." />
      <div className="mf-art" aria-hidden="true">
        <div className="mf-win">
          <div className="mf-bar"><i /><i /><i /><em>sevenhillsglobalpvtltd.com</em></div>
          <div className="mf-shop"><img loading="lazy" decoding="async" width={720} height={1350} src="/home/site-sevenhills.webp" alt="" /><img loading="lazy" decoding="async" width={760} height={929} src="/home/catalogue.webp" alt="" /></div>
        </div>
        <div className="mf-phone"><img loading="lazy" decoding="async" width={260} height={443} src="/home/mob-sevenhills.webp" alt="" /></div>
        <div className="mf-wa shop"><i /><span><b>New enquiry</b>Please send the price list</span></div>
      </div>
      <Get>A catalogue people can browse and enquire from.</Get>
      <em className="mf-tag">Real client website, sample message</em>
    </div>
  );
}
export default function MadeScene({ id }: { id: SolutionId }) {
  return id === "creator" ? <Creator /> : id === "local" ? <Local /> : id === "startup" ? <Startup /> : <Store />;
}
