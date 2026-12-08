"use client";
/* True once the card's slider (or the card itself) comes within 600px of the screen, vertically. Cards that sit to the
   side inside a horizontal slider never "intersect" on their own, so the slider is watched instead: every picture in it
   is ready before the visitor swipes. Runs on every mount (first load, in-site navigation, Back). */
import { useEffect, useState, type RefObject } from "react";

export function useNear(ref: RefObject<Element | null>, margin = "600px 0px") {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current?.closest(".slider") || ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setNear(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return near;
}
