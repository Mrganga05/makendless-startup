/* Runs a task once per page load: at the visitor's first scroll, tap, key press or mouse move, or 3.5 s after the
   page has loaded, whichever comes first. Used to download the analytics scripts (Meta Pixel, Google Analytics),
   so they never slow down the first seconds of a visit. Their events are queued until then, so none are lost.
   (One download per document is the point: the scripts stay loaded during in-site navigation.) */
let queue: (() => void)[] | null = null;
let done = false;

export function afterSettle(task: () => void) {
  if (typeof window === "undefined") return;
  if (done) { task(); return; }
  if (!queue) { queue = []; arm(); }
  queue.push(task);
}

function arm() {
  const kick = ["pointerdown", "pointermove", "keydown", "scroll", "touchstart", "wheel"] as const;
  let timer = 0;
  const go = () => {
    if (done) return;
    done = true;
    kick.forEach((e) => window.removeEventListener(e, go));
    window.clearTimeout(timer);
    const list = queue || []; queue = null;
    list.forEach((t) => { try { t(); } catch { /* a blocked script must not break the page */ } });
  };
  kick.forEach((e) => window.addEventListener(e, go, { passive: true }));
  const later = () => { timer = window.setTimeout(go, 3500); };
  if (document.readyState === "complete") later(); else window.addEventListener("load", later, { once: true });
}
