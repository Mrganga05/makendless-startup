"use client";
/* Home hero and the three studio cards are ONE section.
   Left: the heading and two buttons of the same width. Right: one colour panel with ONE live 3D device.
   Clicking a card changes the whole theme (colour, device, request note, film strip). The card's "Enter the ... studio" line,
   or a second click on the card that is already on, opens the studio page. Phones: swipe or tap the cards. */
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import Gateway from "../studios/Gateway";
import type { StudioId } from "../../data/pricing";
import type { Live } from "./Scene3D";
import { lowPowerDevice } from "../perf";
import { T, mixHex, rgbaOf } from "../../lib/tokens";

const load3D = () => import("./Scene3D");
const Scene3D = dynamic(load3D, { ssr: false, loading: () => null });
const TURN_MS = 8000;

/* The first-screen pictures (the "poster" of the showcase) are drawn into <canvas> by this small inline script,
   which runs while the page is still loading, so they show without waiting for the app code. A canvas is not an
   image for the browser's "largest paint" measure, so the H1 and the hero text count as the first big paint.
   File choice works like srcset: the 720px version when that is sharp enough for this screen.
   The first picture loads at once (high priority); the other two 3 s after the page has loaded. */
const STILLS_JS = `(function(){var d=window.devicePixelRatio||1,w=window.innerWidth,need=(w<=1023?w-24:1088)*d;document.querySelectorAll(".hx-stills canvas[data-src]").forEach(function(c,i){var s=c.getAttribute("data-src");if(need<=720)s=s.replace(".webp","-720.webp");var im=new Image();im.decoding="async";if(!i)im.fetchPriority="high";im.onload=function(){c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext("2d").drawImage(im,0,0)};if(!i){im.src=s;return}var later=function(){setTimeout(function(){im.src=s},3000)};if(document.readyState==="complete")later();else window.addEventListener("load",later,{once:true})})})();`;

const THEMES = [
  { color: T.cyan, note: "I recorded a one hour podcast. I need reels from it.", tag: "Real clip, real edit", strip: "Real projects", still: "/home/hx-create.webp", film: ["podcast-to-reel", "documentary", "hook-retention", "fast-paced", "minimal"] },
  { color: T.violet, note: "Our products are only on WhatsApp. We need a proper website.", tag: "Real client website", strip: "Real client website", still: "/home/hx-build.webp", film: ["sevenhills", "studio", "makendless", "sevenhills", "studio", "makendless"] },
  { color: T.lavender, note: "Small café near the bus stand. We want table bookings.", tag: "Sample ad", strip: "Sample ad", still: "/home/hx-grow.webp", film: ["fast-paced", "minimal", "hook-retention", "documentary"] },
] as const;

export type HeroCard = { id: StudioId; verb: string; name: string; href: string; beta: boolean; from?: string; services: { name: string; from?: string }[] };
export type HeroQuote = { quote: string; name: string };

function hasWebGL() {
  try {
    const c = document.createElement("canvas"), g = c.getContext("webgl2");
    g?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!g;
  } catch { return false; }
}

/* the request, written letter by letter (words never break) */
function Ink({ text, write }: { text: string; write: boolean }) {
  let n = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className={write ? "hx-ink" : undefined}>
        {text.split(" ").map((w, i) => <span key={i} className="hx-w">{[...w].map((c, k) => <i key={k} style={{ animationDelay: `${(0.24 + 0.015 * n++).toFixed(3)}s` }}>{c}</i>)}{" "}</span>)}
      </span>
    </>
  );
}

export default function Hero({ cards, quote }: { cards: HeroCard[]; quote?: HeroQuote }) {
  const root = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), list = useRef<HTMLUListElement>(null), panel = useRef<HTMLDivElement>(null), noteEl = useRef<HTMLDivElement>(null);
  const live = useRef<Live>({ focus: 0, since: 0, turned: 0, dir: 1, px: 0, py: 0, spin: 0, scroll: 0 });
  const [focus, setFocus] = useState(0);
  const [words, setWords] = useState(0); // the note changes a moment after the theme
  const [wrote, setWrote] = useState(false);
  const [on3d, setOn3d] = useState(false);
  const [compact, setCompact] = useState(false);
  const [ready, setReady] = useState(false);
  const [seen, setSeen] = useState(true);
  const [paused, setPaused] = useState(false);
  const cur = useRef(0), calm = useRef(false), touched = useRef(false), over = useRef(false), skipScroll = useRef(0), noteTimer = useRef(0);

  /* the new colour opens as a circle from the card */
  const pour = useCallback((i: number) => {
    const p = panel.current, li = list.current?.children[i]; if (!p || !li) return;
    const color = THEMES[i].color;
    if (calm.current) { p.style.background = color; return; }
    const r = p.getBoundingClientRect(), b = li.getBoundingClientRect();
    const x = Math.min(r.width, Math.max(0, b.left + b.width / 2 - r.left)), y = b.top - r.top + 40;
    const R = Math.hypot(Math.max(x, r.width - x), Math.max(Math.abs(y), Math.abs(r.height - y))) + 20;
    const circle = (bg: string, delay: number, duration: number) => {
      const d = document.createElement("div"); d.className = "hx-wash"; d.style.cssText = `background:${bg};left:${x}px;top:${y}px`;
      p.insertBefore(d, p.querySelector(".hx-light"));
      return d.animate([{ transform: "scale(0)" }, { transform: `scale(${R / 296})` }], { duration, delay, easing: "cubic-bezier(.4,.05,.15,1)", fill: "both" }).finished.then(() => d);
    };
    void Promise.all([circle(`color-mix(in srgb, ${color} 55%, var(--white))`, 0, 900), circle(color, 110, 1000)]).then(([a, c]) => { a.remove(); p.style.background = color; requestAnimationFrame(() => c.remove()); }).catch(() => {});
  }, []);

  const show = useCallback((i: number) => {
    if (cur.current === i) return;
    const l = live.current, now = performance.now();
    l.dir = Math.sign(i - cur.current) || 1; l.focus = i; l.turned = now; l.since = now + 1300; /* finished work first, then how it was made */
    cur.current = i; setFocus(i); pour(i);
    window.clearTimeout(noteTimer.current);
    if (calm.current) { setWords(i); return; }
    noteEl.current?.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-18px) rotate(-5deg)" }], { duration: 220, easing: "ease-in", fill: "forwards" });
    noteTimer.current = window.setTimeout(() => {
      setWrote(true); setWords(i);
      const n = noteEl.current; if (!n) return;
      n.getAnimations().forEach((a) => a.cancel());
      n.animate([{ opacity: 0, transform: "translateY(-34px) rotate(7deg) scale(1.06)" }, { opacity: 1, transform: "translateY(3px) rotate(-1deg)", offset: 0.62 }, { opacity: 1, transform: "none" }], { duration: 560, easing: "cubic-bezier(.3,.7,.25,1)" });
    }, 225);
  }, [pour]);

  /* phones: bring a card to the middle of its row */
  const centre = useCallback((i: number) => {
    const ul = list.current; if (!ul || ul.scrollWidth <= ul.clientWidth + 4) return;
    const li = ul.children[i] as HTMLElement;
    skipScroll.current = performance.now() + 900;
    ul.scrollTo({ left: li.offsetLeft - (ul.clientWidth - li.offsetWidth) / 2, behavior: calm.current ? "auto" : "smooth" });
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)"), rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const size = () => setCompact(mq.matches);
    size(); mq.addEventListener("change", size); calm.current = rm.matches;
    /* very weak devices (2 cores, 2 GB, data saver) show the still pictures; the 3D also steps back to them if it cannot keep up */
    /* the 3D (a large script) starts at the first touch, scroll, key or mouse move, or 4 s after the page has loaded,
       so it never slows the first paint or the first tap; until then the still pictures (same devices) are shown */
    let idle = 0, wait = 0, gone = false;
    const kick = ["pointermove", "pointerdown", "touchstart", "wheel", "scroll", "keydown"] as const;
    const go = () => { if (gone) return; void load3D(); setOn3d(true); };
    const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number };
    const start = () => { kick.forEach((e) => window.removeEventListener(e, start)); window.clearTimeout(wait); idle = w.requestIdleCallback ? w.requestIdleCallback(go, { timeout: 1500 }) : w.setTimeout(go, 300); };
    const later = () => { kick.forEach((e) => window.addEventListener(e, start, { passive: true })); wait = window.setTimeout(start, 4000); };
    if (!rm.matches && !lowPowerDevice() && hasWebGL()) { if (document.readyState === "complete") later(); else window.addEventListener("load", later, { once: true }); } else if (rm.matches) setPaused(true);
    return () => { gone = true; window.removeEventListener("load", later); kick.forEach((e) => window.removeEventListener(e, start)); window.clearTimeout(wait); window.cancelIdleCallback?.(idle); window.clearTimeout(idle); mq.removeEventListener("change", size); window.clearTimeout(noteTimer.current); };
  }, []);
  const onReady = useCallback(() => { live.current.since = performance.now() + 900; setReady(true); }, []);
  const onSlow = useCallback(() => { setReady(false); window.setTimeout(() => setOn3d(false), 600); }, []);

  /* pointer, drag, scroll, visibility */
  useEffect(() => {
    const el = stage.current; if (!el) return;
    let down = false, x0 = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch" && !down) return;
      live.current.px = (e.clientX / window.innerWidth) * 2 - 1; live.current.py = -((e.clientY / window.innerHeight) * 2 - 1);
      if (down) { live.current.spin = Math.max(-3.4, Math.min(3.4, live.current.spin + (e.clientX - x0) * 0.011)); x0 = e.clientX; }
    };
    const start = (e: PointerEvent) => { if (!(e.target as HTMLElement).closest("a,button")) { down = true; x0 = e.clientX; touched.current = true; } };
    const end = () => { down = false; };
    const scroll = () => { live.current.scroll = Math.min(1, window.scrollY / window.innerHeight); };
    window.addEventListener("pointermove", move, { passive: true }); el.addEventListener("pointerdown", start);
    window.addEventListener("pointerup", end); window.addEventListener("pointercancel", end); window.addEventListener("scroll", scroll, { passive: true });
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.02 }); io.observe(el);
    const hero = root.current!, away = new IntersectionObserver(([e]) => hero.toggleAttribute("data-away", e.intersectionRatio < 0.75), { threshold: 0.75 }); away.observe(hero);
    return () => { window.removeEventListener("pointermove", move); el.removeEventListener("pointerdown", start); window.removeEventListener("pointerup", end); window.removeEventListener("pointercancel", end); window.removeEventListener("scroll", scroll); io.disconnect(); away.disconnect(); };
  }, []);

  /* the theme changes by itself until someone touches a card */
  useEffect(() => {
    if (!seen || paused) return;
    const id = setInterval(() => { if (touched.current || over.current || document.hidden) return; const i = (cur.current + 1) % 3; centre(i); show(i); }, TURN_MS);
    return () => clearInterval(id);
  }, [seen, paused, show, centre]);

  const cardOf = (t: EventTarget) => { const li = (t as HTMLElement).closest(".stu-item"); return li && list.current ? [...list.current.children].indexOf(li) : -1; };
  const onClick = (e: React.MouseEvent) => {
    const i = cardOf(e.target); if (i < 0) return;
    touched.current = true;
    /* keyboard, screen readers, new-tab clicks and the "Enter the studio" line always open the page */
    if (e.detail === 0 || e.metaKey || e.ctrlKey || e.shiftKey || cur.current === i || (e.target as HTMLElement).closest(".stu-cta")) return;
    e.preventDefault(); centre(i); show(i);
  };
  const onSwipe = () => {
    const ul = list.current; if (!ul || performance.now() < skipScroll.current) return;
    const mid = ul.scrollLeft + ul.clientWidth / 2;
    [...ul.children].forEach((c, i) => { const li = c as HTMLElement; if (Math.abs(li.offsetLeft + li.offsetWidth / 2 - mid) < li.offsetWidth * 0.35) show(i); });
  };

  const t = THEMES[words], play = seen && !paused;
  return (
    <section ref={root} id="studios" data-tone="dark" data-focus={focus} data-ready={ready} data-still={paused} className="h3 hx" aria-labelledby="hero-title">
      <div className="hx-tint" aria-hidden="true"><i /><i /><i /></div>
      <div className="hx-in">
        <div className="hx-l">
          <div className="hx-lock">
            {/* the three words are the three studios: the open card's word takes its colour */}
            <h1 id="hero-title" className="hx-h"><span><i className="hx-k0">Create.</i> </span><span><i className="hx-k1">Build.</i> <i className="hx-k2">Grow.</i></span></h1>
            <p className="hx-who">Videos that get watched. Websites that get enquiries. Ads that bring customers. <b>One team. Fixed prices. No surprises.</b></p>
            <div className="hx-cta">
              <Link href="/start-project" className="hx-b1">Start a project</Link>
              <a href="#work" className="hx-b2">See our work</a>
            </div>
            {quote && <figure className="hx-quote"><blockquote>“{quote.quote}”</blockquote><figcaption>{quote.name}</figcaption></figure>}
          </div>
        </div>

        <div className="hx-right">
          <div ref={panel} className="hx-panel" aria-hidden="true">
            <div className="hx-light" />
            <div className="hx-film">
              {THEMES.map((th, i) => <div key={i} className={i === focus ? "on" : i > focus ? "below" : ""}><p>{[...th.film, ...th.film].map((f, k) => <img key={k} src={`/home/f-${f}.webp`} width={300} height={467} alt="" loading="lazy" decoding="async" draggable={false} />)}</p></div>)}
            </div>
          </div>
          <div ref={stage} className="hx-stage">
            <div className="hx-stills" aria-hidden="true">{THEMES.map((th, i) => <canvas key={i} data-src={th.still} className={i === focus ? "on" : ""} />)}</div>
            {/* paints the pictures into the canvases as soon as this HTML arrives, before any app code runs */}
            <script dangerouslySetInnerHTML={{ __html: STILLS_JS }} />
            <div className="hx-canvas" role="img" aria-label="A live 3D device showing our work: a reel we edited, a website we built or a sample ad.">
              {on3d && <Scene3D live={live} play={play && focus === 0} active={play} compact={compact} onReady={onReady} onSlow={onSlow} />}
            </div>
            <span className="hx-strip" key={`s${words}`}>{t.strip}</span>
            <div ref={noteEl} className="hx-note"><q><Ink key={words} text={t.note} write={wrote} /></q><small>Example request</small></div>
            <svg key={`a${words}`} className="hx-arrow" viewBox="0 0 120 80" aria-hidden="true"><path pathLength={1} d="M8 12C14 52 44 70 100 58" /><path pathLength={1} d="M86 46l16 11-13 15" /></svg>
            <div className="hx-foot">
              <button type="button" className="hx-pause" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
                <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">{paused ? <path d="M4.5 2.5v11l9-5.5z" /> : <path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" />}</svg>
                <span className="sr-only">{paused ? "Play the animation" : "Pause the animation"}</span>
              </button>
              <span key={`t${words}`} className="hx-tag">{t.tag}</span>
            </div>
          </div>
        </div>

        <ul ref={list} className="stu-list h3-cards" onClickCapture={onClick} onScroll={onSwipe} onPointerDown={() => { touched.current = true; skipScroll.current = 0; }}
          onPointerOver={() => { over.current = true; }} onPointerLeave={() => { over.current = false; }}
          onFocus={(e) => { if ((e.target as HTMLElement).matches(":focus-visible")) { const i = cardOf(e.target); if (i >= 0) { touched.current = true; show(i); } } }}>
          {cards.map((c, i) => <Gateway key={c.id} {...c} index={i} level={2} />)}
        </ul>
        <div className="hx-dots" aria-hidden="true"><i /><i /><i /></div>
        {/* phones: the open studio's way in, under the three small cards */}
        {cards[focus] && <Link href={cards[focus].href} className="hx-enter">Enter the {cards[focus].verb} studio<i aria-hidden="true">→</i></Link>}
      </div>
    </section>
  );
}
