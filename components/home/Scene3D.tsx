"use client";
/* The live 3D scene of the hero. Three devices, one above each studio card:
     CREATE  a phone playing a REAL reel (raw clip wipes to the finished edit), a film ring of its real frames turns around it
     BUILD   a laptop running a REAL client website; the page is built from 3D blocks in front of you, then it is live
     GROW    a phone with a SAMPLE feed ad (GROW is Beta); enquiries pop out of it
   Screens are real textures on real 3D bodies, so things can pass in front of and behind them.
   Which device is in front, the pointer and the card positions arrive through the `live` ref (no React work per frame). */
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { fpsBounds, useDpr } from "../perf";
import { T, mixHex, rgbaOf } from "../../lib/tokens";

export type Live = { focus: number; since: number; turned: number; dir: number; px: number; py: number; spin: number; scroll: number };
type Props = { live: React.RefObject<Live>; play: boolean; active: boolean; compact: boolean; onReady: () => void };

const ACC = [T.cyan, T.violet, T.lavender];
const GL = { antialias: true, alpha: true, powerPreference: "default" } as const;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const out = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const damp = (a: number, b: number, l: number, dt: number) => a + (b - a) * (1 - Math.exp(-l * dt));

/* ---------- geometry ---------- */
function rounded(w: number, h: number, r: number) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function slab(w: number, h: number, d: number, r: number, b = Math.min(0.014, d / 4)) {
  const g = new THREE.ExtrudeGeometry(rounded(w - 2 * b, h - 2 * b, r), { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 14 });
  g.center();
  return g;
}
function Slab({ w, h, d, r, children, ...rest }: { w: number; h: number; d: number; r: number; children?: React.ReactNode } & Record<string, unknown>) {
  const g = useMemo(() => slab(w, h, d, r), [w, h, d, r]);
  return <mesh geometry={g} {...rest}>{children}</mesh>;
}

/* ---------- textures ----------
   Every screen texture is kept in display space (no colour conversion) and drawn by the Screen shader. */
const image = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
function canvasTexture(w: number, h: number, draw?: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw?.(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}
const redraw = (t: THREE.CanvasTexture, draw: (g: CanvasRenderingContext2D) => void) => { draw((t.image as HTMLCanvasElement).getContext("2d")!); t.needsUpdate = true; };
const font = (kind: "syne" | "text") => getComputedStyle(document.documentElement).getPropertyValue(`--font-${kind}`) || "sans-serif";
function pill(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); }
function cover(g: CanvasRenderingContext2D, im: HTMLImageElement, x: number, y: number, w: number, h: number, r = 0) {
  const k = Math.max(w / im.width, h / im.height), sw = w / k, sh = h / k;
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.clip(); g.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, x, y, w, h); g.restore();
}

/* A muted looping video as a texture. The still is shown until the video really plays. */
function useVideoTexture(src: string, still: string, play: boolean) {
  const still$ = useMemo(() => { const t = new THREE.TextureLoader().load(still); t.anisotropy = 4; return t; }, [still]);
  const tex = useRef<THREE.Texture>(still$);
  const vid = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    const v = document.createElement("video");
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = "none"; v.crossOrigin = "anonymous"; /* the file loads on the first play */
    vid.current = v;
    const on = () => {
      if (tex.current !== still$) return;
      const t = new THREE.VideoTexture(v); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false;
      tex.current = t;
    };
    v.addEventListener("playing", on);
    return () => { v.removeEventListener("playing", on); v.pause(); v.removeAttribute("src"); v.load(); if (tex.current !== still$) tex.current.dispose(); tex.current = still$; };
  }, [src, still$]);
  useEffect(() => { const v = vid.current; if (!v) return; if (play) { if (!v.getAttribute("src")) { v.preload = "auto"; v.src = src; } v.play().catch(() => {}); } else v.pause(); }, [play, src]);
  return { tex, vid };
}

/* ---------- one lit screen: "after" left of the wipe, "before" right of it ---------- */
const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FRAG = `
uniform sampler2D tA, tB; uniform float wipe, asp, rad, sheen, dim, gain; uniform vec4 fitA, fitB; uniform vec3 edge; varying vec2 vUv;
void main(){
  vec2 p = (vUv - .5) * vec2(asp, 1.), q = abs(p) - vec2(asp, 1.) * .5 + rad;
  float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - rad, a = 1. - smoothstep(-fwidth(d) * 1.2, 0., d);
  if (a < .01) discard;
  vec3 A = texture2D(tA, (vUv - .5) * fitA.xy + .5 + fitA.zw).rgb, B = texture2D(tB, (vUv - .5) * fitB.xy + .5 + fitB.zw).rgb;
  A = min(A * gain, 1.);
  vec3 c = mix(B, A, step(vUv.x, wipe));
  float x = (vUv.x - wipe) * asp;
  c = mix(c, vec3(1.), (1. - smoothstep(.004, .008, abs(x))) * step(.002, wipe) * step(wipe, .998));
  c += edge * exp(-abs(x) * 16.) * .55 * step(.002, wipe) * step(wipe, .998);
  c += .10 * smoothstep(.34, 0., abs(vUv.x * .8 + vUv.y * .5 - sheen));
  gl_FragColor = vec4(c * dim, a);
}`;
type ScreenU = { tA: THREE.IUniform; tB: THREE.IUniform; wipe: THREE.IUniform<number>; sheen: THREE.IUniform<number>; dim: THREE.IUniform<number>; gain: THREE.IUniform<number>; fitA: THREE.IUniform<THREE.Vector4>; fitB: THREE.IUniform<THREE.Vector4>; asp: THREE.IUniform<number>; rad: THREE.IUniform<number>; edge: THREE.IUniform<THREE.Color> };
function useScreen(asp: number, rad: number, edge: string) {
  return useMemo(() => {
    const blank = new THREE.DataTexture(new Uint8Array([8, 10, 24, 255]), 1, 1); blank.needsUpdate = true;
    const c = new THREE.Color(); c.setStyle(edge, THREE.LinearSRGBColorSpace);
    const u: ScreenU = { tA: { value: blank }, tB: { value: blank }, wipe: { value: 1 }, sheen: { value: 0.3 }, dim: { value: 1 }, gain: { value: 1 }, fitA: { value: new THREE.Vector4(1, 1, 0, 0) }, fitB: { value: new THREE.Vector4(1, 1, 0, 0) }, asp: { value: asp }, rad: { value: rad }, edge: { value: c } };
    return new THREE.ShaderMaterial({ uniforms: u as unknown as { [k: string]: THREE.IUniform }, vertexShader: VERT, fragmentShader: FRAG, transparent: true });
  }, [asp, rad, edge]);
}
const U = (m: THREE.ShaderMaterial) => m.uniforms as unknown as ScreenU;

/* Wipe of the device in front: 0 -> 1 over 2.1 s, starting .7 s after it stepped forward. Everyone else shows the finished side. */
function wipeFor(i: number, l: Live, now: number) {
  if (l.focus !== i) return 1;
  const t = (now - l.since) / 1000;
  return t < 0.35 ? 1 - out(t / 0.35) : ease(clamp((t - 0.9) / 2.1));
}

/* ---------- one device: turns in from one side, floats, can be dragged, turns away to the other ---------- */
const REST = [{ ry: 0.2, rx: 0.02 }, { ry: -0.14, rx: 0.12 }, { ry: -0.2, rx: 0.02 }];
const back = (t: number) => 1 + 2.1 * Math.pow(t - 1, 3) + 1.1 * Math.pow(t - 1, 2);
function Column({ i, live, compact, children }: { i: number; live: React.RefObject<Live>; compact: boolean; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null), mv = useRef({ turned: -1, from: 0, to: i === 0 ? 0 : 1, p: i === 0 ? 0 : 1 }), born = useRef(0);
  const { size } = useThree();
  const dark = useRef<THREE.MeshBasicMaterial>(null);
  const shade = useMemo(() => canvasTexture(128, 128, (c) => { const k = c.createRadialGradient(64, 64, 8, 64, 64, 64); k.addColorStop(0, rgbaOf(T.navy800, 0.62)); k.addColorStop(0.5, rgbaOf(T.navy800, 0.28)); k.addColorStop(1, "transparent"); c.fillStyle = k; c.fillRect(0, 0, 128, 128); }), []);
  useFrame(({ clock }, rawDt) => {
    const m = g.current; if (!m) return;
    const l = live.current!, dt = Math.min(rawDt, 0.05), t = clock.elapsedTime, now = performance.now(), v = mv.current;
    if (!born.current) { born.current = now; v.turned = l.turned; v.to = v.p = l.focus === i ? 0 : 1; }
    if (v.turned !== l.turned) { /* a card was chosen */
      v.turned = l.turned; const on = l.focus === i;
      if (on && Math.abs(v.p) > 0.97) v.p = l.dir;
      if (on || Math.abs(v.p) < 0.97) { v.from = v.p; v.to = on ? 0 : -l.dir; } else v.from = v.to = v.p;
    }
    const k = l.focus === i ? clamp((now - v.turned - 240) / 1000) : clamp((now - v.turned) / 400);
    v.p = v.from === v.to ? v.to : l.focus === i ? v.from + (v.to - v.from) * back(k) : v.from + (v.to - v.from) * k * k * (1.4 - 0.4 * k);
    if (l.turned === 0) v.p = v.to;
    const age = out((now - born.current) / 1000), p = v.p, off = Math.abs(p) > 0.985;
    /* for the first moments hidden devices stay in the scene at almost zero size, so the first click has nothing left to load */
    m.visible = !off || now - born.current < 4000;
    const wide = size.width / size.height, lap = Math.min(1, wide / 1.36), idle = Math.sin(t * 0.55 + i * 1.7);
    /* phones: in a tall panel (narrower than it is high) the note sits ABOVE the device, so the device is centred, a little
       smaller, and fills the band between the note and the bottom label (as the still pictures do); in a wide panel it moves
       right to leave the note its corner */
    const tall = compact && wide < 1, side = compact ? (tall ? clamp((wide - 0.7) / 0.3) : Math.min(1, 1.25 / wide + 0.1)) : 1;
    /* tablets (a wide, low panel): the laptop is a little smaller and lower, below the note (the still picture matches) */
    const flat = compact && !tall ? clamp((wide - 1) / 0.3) : 0;
    const y0 = compact ? (tall ? [-0.32, -0.56 - (1 - wide) * 0.9, -0.32][i] : [-0.12, -0.56 - flat * 0.12, -0.12][i]) : [0.02, 0.02, 0][i];
    m.position.set((compact ? [1.02, 0.08, 1.02][i] * side : [0, -0.12, 0.02][i]) + p * (compact ? 1.7 : 2.3), y0 + Math.sin(t * 0.9 + i * 2.1) * 0.045 - (1 - age) * 0.5 - l.scroll * 0.5, -Math.abs(p) * 1.3);
    m.rotation.y = damp(m.rotation.y, REST[i].ry + idle * 0.1 + l.px * 0.24 + l.spin, 8, dt); m.rotation.x = damp(m.rotation.x, REST[i].rx + Math.sin(t * 0.43 + i) * 0.03 - l.py * 0.12, 6, dt); m.rotation.z = Math.sin(t * 0.37 + i * 2) * 0.014 - p * 0.06;
    const s = compact ? [tall ? 0.94 : 1.36, Math.min(1.22 * lap, 1.22 - flat * 0.24), tall ? 0.94 : 1.36][i] : [1.36, 1.16 * lap, 1.36][i];
    m.scale.setScalar(off ? 0.0001 : s * (1 - 0.42 * Math.pow(Math.abs(p), 1.6)));
    if (dark.current) dark.current.opacity = clamp(1 - Math.abs(p) * 2.6);
    if (off) m.position.set(0, 0, 0); else m.rotation.y -= p * 1.12;
  });
  return <group ref={g}>{children}<mesh position={[0.12, -0.3, -0.7]} scale={i === 1 ? [5.2, 3.6, 1] : [2.7, 4, 1]} renderOrder={-1}><planeGeometry /><meshBasicMaterial ref={dark} map={shade} transparent depthWrite={false} toneMapped={false} /></mesh></group>;
}

/* ---------- bodies ---------- */
function PhoneBody({ tone }: { tone: string }) {
  return (
    <>
      <Slab w={1.34} h={2.72} d={0.15} r={0.21}><meshStandardMaterial color={tone} metalness={1} roughness={0.22} /></Slab>
      <Slab w={1.27} h={2.65} d={0.02} r={0.185} position={[0, 0, 0.07]}><meshPhysicalMaterial color={T.navy900} roughness={0.06} clearcoat={1} metalness={0.3} /></Slab>
      <Slab w={0.5} h={0.52} d={0.06} r={0.12} position={[-0.34, 0.98, -0.085]}><meshStandardMaterial color={T.mutedLight} metalness={1} roughness={0.3} /></Slab>
      {[[-0.45, 1.09], [-0.23, 1.09], [-0.45, 0.87]].map(([x, y], k) => <mesh key={k} position={[x, y, -0.12]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.085, 0.085, 0.04, 24]} /><meshStandardMaterial color={T.navy900} metalness={0.8} roughness={0.12} /></mesh>)}
      {([[0.676, 0.5, 0.36], [-0.676, 0.62, 0.2], [-0.676, 0.3, 0.28]] as const).map(([x, y, h], k) => <mesh key={k} position={[x, y, 0]}><boxGeometry args={[0.02, h, 0.055]} /><meshStandardMaterial color={mixHex(T.navy900, T.mutedDark, 0.25)} metalness={1} roughness={0.3} /></mesh>)}
      <Slab w={0.34} h={0.092} d={0.006} r={0.045} position={[0, 1.2, 0.089]}><meshBasicMaterial color={T.navy900} /></Slab>
    </>
  );
}

/* ---------- CREATE ---------- */
const REEL = { edit: "/hero/reel-edit.mp4", raw: "/hero/reel-raw.mp4", editStill: "/hero/reel-edit.webp", rawStill: "/hero/reel-raw.webp" };
function Film({ compact }: { compact: boolean }) {
  const tex = useMemo(() => { const t = canvasTexture(7 * 150, 256); t.wrapS = THREE.RepeatWrapping; t.repeat.set(2, 1); t.colorSpace = THREE.SRGBColorSpace; return t; }, []);
  useEffect(() => {
    let dead = false;
    Promise.all([0, 1, 2, 3, 4, 5, 6].map((i) => image(`/home/edit-${i}.webp`))).then((ims) => {
      if (dead) return;
      redraw(tex, (g) => {
        g.fillStyle = T.navy900; g.fillRect(0, 0, 1050, 256);
        ims.forEach((im, i) => cover(g, im, i * 150 + 7, 38, 136, 180, 8));
        g.globalCompositeOperation = "destination-out";
        for (let x = 6; x < 1050; x += 25) { g.beginPath(); g.roundRect(x, 11, 14, 16, 4); g.roundRect(x, 229, 14, 16, 4); g.fill(); }
        g.globalCompositeOperation = "source-over";
      });
    }).catch(() => {});
    return () => { dead = true; };
  }, [tex]);
  const geo = useMemo(() => new THREE.CylinderGeometry(1.24, 1.24, 0.6, 96, 1, true), []);
  useFrame((_, dt) => { tex.offset.x = (tex.offset.x - Math.min(dt, 0.05) * 0.055) % 1; });
  return (
    <group rotation={[0.25, 0, -0.13]} position={[0, -0.86, 0]} scale={compact ? 0.74 : 0.88}>
      <mesh geometry={geo}><meshBasicMaterial map={tex} alphaTest={0.4} side={THREE.FrontSide} toneMapped={false} /></mesh>
      <mesh geometry={geo}><meshBasicMaterial map={tex} color={T.mutedLight} alphaTest={0.4} side={THREE.BackSide} toneMapped={false} /></mesh>
    </group>
  );
}
function Create({ live, play, compact }: { live: React.RefObject<Live>; play: boolean; compact: boolean }) {
  const edit = useVideoTexture(REEL.edit, REEL.editStill, play), raw = useVideoTexture(REEL.raw, REEL.rawStill, play);
  const A = 1.2 / 2.58, mat = useScreen(A, 0.062, ACC[0]);
  useEffect(() => { const k = A / (9 / 16); U(mat).fitA.value.set(k, 1, 0, 0); U(mat).fitB.value.set(k, 1, 0, 0); }, [mat, A]);
  useEffect(() => {
    const id = setInterval(() => { const e = edit.vid.current, r = raw.vid.current; if (e && r && Math.abs(e.currentTime - r.currentTime) > 0.14 && r.readyState > 1) r.currentTime = e.currentTime; }, 700);
    return () => clearInterval(id);
  }, [edit.vid, raw.vid]);
  const icon = useRef<THREE.Group>(null);
  const tri = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-0.13, -0.19); s.lineTo(0.2, 0); s.lineTo(-0.13, 0.19); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 6 }); g.center(); return g; }, []);
  useFrame(({ clock }) => {
    const u = U(mat), l = live.current!;
    u.tA.value = edit.tex.current; u.tB.value = raw.tex.current; u.wipe.value = wipeFor(0, l, performance.now()); u.sheen.value = 0.5 + l.px * 0.6;
    const t = clock.elapsedTime;
    if (icon.current) { icon.current.position.set((compact ? 0.66 : 0.94) + Math.sin(t * 0.8) * 0.05, 1.0 + Math.sin(t * 1.1) * 0.08, 0.34); icon.current.rotation.set(0.12, -0.5 + Math.sin(t * 0.9) * 0.35, 0); }
  });
  return (
    <Column i={0} live={live} compact={compact}>
      <PhoneBody tone={T.mutedDark} />
      <mesh position={[0, 0, 0.085]} material={mat}><planeGeometry args={[1.2, 2.58]} /></mesh>
      <Film compact={compact} />
      <group ref={icon}><mesh geometry={tri}><meshStandardMaterial color={T.cyan} metalness={0.15} roughness={0.22} emissive={mixHex(T.cyan, T.navy700, 0.5)} emissiveIntensity={0.5} /></mesh></group>
    </Column>
  );
}

/* ---------- BUILD ---------- */
const SITE = { big: "/work/site-sevenhills-desktop.webp", small: "/home/site-sevenhills.webp" };
/* the blocks of the page: x, y, w, h on the screen (screen is 3.1 x 1.94 incl. the bar) */
const BLOCKS: { p: [number, number]; s: [number, number]; c: string; from: [number, number, number, number] }[] = [
  { p: [-0.02, 0.66], s: [2.78, 0.17], c: T.lavender, from: [0.2, 1.3, 1.1, 0.5] },
  { p: [-0.68, 0.22], s: [1.36, 0.46], c: T.violet, from: [-1.5, 0.75, 1.3, -0.6] },
  { p: [0.82, 0.12], s: [1.06, 0.68], c: T.cyan, from: [1.6, 0.5, 1.2, 0.7] },
  { p: [-1.02, -0.16], s: [0.66, 0.18], c: T.violet, from: [-1.6, -0.35, 1.5, 0.4] },
  { p: [-0.98, -0.64], s: [0.86, 0.42], c: T.lavender, from: [-1.2, -1.15, 1.4, -0.5] },
  { p: [0, -0.64], s: [0.86, 0.42], c: T.lavender, from: [0.1, -1.35, 1.7, 0.2] },
  { p: [0.98, -0.64], s: [0.86, 0.42], c: T.lavender, from: [1.5, -1.0, 1.3, 0.6] },
];
function Blocks({ live }: { live: React.RefObject<Live> }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const geos = useMemo(() => BLOCKS.map((b) => slab(b.s[0], b.s[1], 0.06, Math.min(0.06, b.s[1] / 3), 0.012)), []);
  useFrame(({ clock }) => {
    const l = live.current!, t = (performance.now() - l.since) / 1000, on = l.focus === 1;
    refs.current.forEach((m, i) => {
      if (!m) return;
      const b = BLOCKS[i];
      /* in front: fly in, snap on to the page, melt into the live site as the wipe passes. Otherwise: out of sight */
      const k = on ? ease(clamp((t - 0.05 - i * 0.07) / 0.75)) : 0;
      const gone = on ? clamp((t - 1.05 - ((b.p[0] + 1.5) / 3) * 1.9) / 0.35) : 1;
      const born = on ? clamp(t * 4 - i * 0.2) : 0;
      m.visible = born > 0.01 && gone < 0.99;
      const f = b.from, hover = Math.sin(clock.elapsedTime * 1.4 + i) * 0.03 * (1 - k);
      m.position.set(f[0] + (b.p[0] - f[0]) * k, f[1] + (b.p[1] - f[1]) * k + hover, f[2] + (0.045 - f[2]) * k);
      m.rotation.set(f[3] * 0.5 * (1 - k), f[3] * (1 - k), f[3] * 0.3 * (1 - k));
      m.scale.setScalar(Math.max(0.001, born * (1 - gone * 0.4)));
      const mat = m.material as THREE.MeshStandardMaterial;
      mat.opacity = 1 - gone;
    });
  });
  return <>{BLOCKS.map((b, i) => <mesh key={i} ref={(m) => { refs.current[i] = m; }} geometry={geos[i]} visible={false} renderOrder={2}><meshStandardMaterial color={b.c} metalness={0.1} roughness={0.3} transparent depthWrite={false} emissive={b.c} emissiveIntensity={0.22} /></mesh>)}</>;
}
function Keys() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => slab(0.17, 0.15, 0.03, 0.03, 0.006), []);
  useEffect(() => {
    const m = ref.current; if (!m) return;
    const o = new THREE.Object3D(); let n = 0;
    for (let r = 0; r < 5; r++) for (let c = 0; c < 13; c++) { o.position.set(-1.2 + c * 0.2, 0.36 - r * 0.18, 0); o.updateMatrix(); m.setMatrixAt(n++, o.matrix); }
    m.instanceMatrix.needsUpdate = true;
  }, []);
  return <instancedMesh ref={ref} args={[geo, undefined, 65]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.056, -0.3]}><meshStandardMaterial color={T.navy700} roughness={0.5} metalness={0.2} /></instancedMesh>;
}
function Build({ live, compact }: { live: React.RefObject<Live>; compact: boolean }) {
  const site = useMemo(() => { const t = new THREE.TextureLoader().load(compact ? SITE.small : SITE.big); t.anisotropy = 8; return t; }, [compact]);
  const roll = useRef(0);
  const W = 3.1, H = 1.78, mat = useScreen(W / H, 0.02, T.lavender);
  const wire = useMemo(() => canvasTexture(992, 570, (g) => { g.fillStyle = T.lightBg; g.fillRect(0, 0, 992, 570); }), []);
  const bar = useMemo(() => canvasTexture(1240, 65), []);
  useEffect(() => {
    U(mat).tB.value = wire;
    U(mat).gain.value = 1.22;
    const paint = () => redraw(bar, (g) => {
      g.fillStyle = T.navy700; g.fillRect(0, 0, 1240, 65);
      [T.error, T.warning, T.success].forEach((c, i) => { g.beginPath(); g.arc(36 + i * 34, 33, 11, 0, 7); g.fillStyle = c; g.fill(); });
      pill(g, 160, 9, 560, 47, 14, T.navy800); g.fillStyle = mixHex(T.mutedDark, T.white, 0.2); g.font = `600 33px ${font("text")}`; g.textBaseline = "middle"; g.fillText("sevenhillsglobalpvtltd.com", 182, 35);
    });
    paint(); document.fonts?.ready.then(paint).catch(() => {});
    image("/home/sk-web-a.svg").then((im) => redraw(wire, (g) => { g.fillStyle = T.lightBg; g.fillRect(0, 0, 992, 570); g.globalAlpha = 0.55; g.drawImage(im, 0, 0, 992, 620); g.globalAlpha = 1; })).catch(() => {});
  }, [mat, wire, bar, H, W]);
  const cur = useRef<THREE.Mesh>(null);
  const arrow = useMemo(() => { const s = new THREE.Shape(); [[0, 0], [0, -0.42], [0.1, -0.33], [0.17, -0.48], [0.24, -0.45], [0.17, -0.3], [0.31, -0.29]].forEach(([x, y], k) => (k ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.016, bevelThickness: 0.016, bevelSegments: 3 }); }, []);
  useFrame(({ clock }) => {
    const u = U(mat), l = live.current!, t = clock.elapsedTime;
    u.tA.value = site; u.wipe.value = wipeFor(1, l, performance.now()); u.sheen.value = 0.55 + l.px * 0.5;
    /* scroll: hero of the client's site, then down to their products and back */
    const inFront = l.focus === 1, since = (performance.now() - l.since) / 1000, want = inFront ? ease(clamp((since - 2.9) / 1.5)) : 0.5 - 0.5 * Math.cos(clamp(((t * 0.11) % 1) * 1.6) * Math.PI * 2);
    roll.current = damp(roll.current, want, 3.2, 0.016);
    u.fitA.value.set(1, 0.306, 0, 0.347 - roll.current * 0.505);
    if (cur.current) { cur.current.position.set(0.78 + Math.sin(t * 0.7) * 0.42, -0.42 + Math.cos(t * 0.9) * 0.22, 0.34); cur.current.rotation.set(-0.1, 0.25 + Math.sin(t * 0.6) * 0.25, 0); }
  });
  return (
    <Column i={1} live={live} compact={compact}>
      <group position={[0, 0.42, -0.1]} rotation={[-0.1, 0, 0]}>
        <Slab w={3.28} h={2.12} d={0.08} r={0.11}><meshStandardMaterial color={T.white} metalness={0.5} roughness={0.3} /></Slab>
        <Slab w={3.2} h={2.04} d={0.012} r={0.085} position={[0, 0, 0.038]}><meshPhysicalMaterial color={T.navy900} roughness={0.08} clearcoat={1} /></Slab>
        <mesh position={[0, 0.893, 0.048]}><planeGeometry args={[W, 0.162]} /><meshBasicMaterial map={bar} toneMapped={false} /></mesh>
        <mesh position={[0, -0.077, 0.048]} material={mat}><planeGeometry args={[W, H]} /></mesh>
        <Blocks live={live} />
        <mesh ref={cur} geometry={arrow} scale={0.8}><meshStandardMaterial color={T.white} metalness={0.1} roughness={0.25} emissive={T.violet} emissiveIntensity={0.15} /></mesh>
      </group>
      <group position={[0, -0.66, 0.98]} rotation={[0.1, 0, 0]}>
        <Slab w={3.28} h={2.02} d={0.11} r={0.13} rotation={[-Math.PI / 2, 0, 0]}><meshStandardMaterial color={T.lightBg} metalness={0.22} roughness={0.38} /></Slab>
        <mesh position={[0, 0.057, -0.3]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.8, 0.96]} /><meshStandardMaterial color={T.navy900} roughness={0.8} /></mesh>
        <Keys />
        <mesh position={[0, 0.058, 0.6]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.0, 0.56]} /><meshStandardMaterial color={mixHex(T.mutedDark, T.lightBg, 0.3)} metalness={0.3} roughness={0.35} /></mesh>
      </group>
    </Column>
  );
}

/* ---------- GROW (sample content, Beta) ---------- */
function feed(g: CanvasRenderingContext2D, bowl?: HTMLImageElement, dosa?: HTMLImageElement) {
  const S = font("syne"), TF = font("text");
  g.fillStyle = T.white; g.fillRect(0, 0, 480, 2080);
  g.textBaseline = "middle";
  const head = (y: number, name: string, sub: string, c: string) => { g.beginPath(); g.arc(52, y, 26, 0, 7); g.fillStyle = c; g.fill(); g.fillStyle = T.navy700; g.font = `600 25px ${TF}`; g.fillText(name, 92, y - 12); g.fillStyle = T.mutedLight; g.font = `500 21px ${TF}`; g.fillText(sub, 92, y + 17); };
  for (let k = 0; k < 2; k++) {
    const o = k * 1040;
    head(o + 118, "Your café", "Sample ad", mixHex(T.warning, T.navy900, 0.75));
    if (bowl) cover(g, bowl, 0, o + 168, 480, 400); else pill(g, 0, o + 168, 480, 400, 0, mixHex(T.navy900, T.lightBg, 0.1));
    g.fillStyle = T.navy700; g.font = `700 31px ${S}`; g.fillText("Fresh bowls, today", 26, o + 612);
    pill(g, 26, o + 648, 428, 66, 33, T.violet); g.fillStyle = T.white; g.font = `600 27px ${TF}`; g.textAlign = "center"; g.fillText("Order on WhatsApp", 240, o + 682); g.textAlign = "left";
    if (dosa) cover(g, dosa, 26, o + 760, 428, 210, 24); else pill(g, 26, o + 760, 428, 210, 24, T.cyan);
    pill(g, 46, o + 900, 236, 50, 25, rgbaOf(T.white, 0.95)); g.fillStyle = T.navy700; g.font = `600 23px ${TF}`; g.fillText("Open till 11 pm", 72, o + 927);
  }
}
function bubbleTexture(paint: (g: CanvasRenderingContext2D) => void) { const t = canvasTexture(400, 112, paint); t.colorSpace = THREE.SRGBColorSpace; return t; }
function Grow({ live, compact }: { live: React.RefObject<Live>; compact: boolean }) {
  /* tablets (wide, low panel): the map pin comes in from the note's corner, so it is never under the note */
  const flat = useThree((st) => compact && st.size.width >= st.size.height);
  const A = 1.2 / 2.58, mat = useScreen(A, 0.062, ACC[2]);
  const feedT = useMemo(() => { const t = canvasTexture(480, 2080, (g) => feed(g)); t.wrapT = THREE.RepeatWrapping; return t; }, []);
  const plan = useMemo(() => canvasTexture(480, 1032, (g) => { g.fillStyle = T.lightBg; g.fillRect(0, 0, 480, 1032); }), []);
  const bubs = useMemo(() => [bubbleTexture(() => {}), bubbleTexture(() => {})], []);
  useEffect(() => {
    let dead = false;
    U(mat).tA.value = feedT; U(mat).tB.value = plan;
    const paint = (b?: HTMLImageElement, d?: HTMLImageElement) => { if (dead) return; redraw(feedT, (g) => feed(g, b, d)); bubs.forEach((bub, i) => redraw(bub, (g) => { g.clearRect(0, 0, 400, 112); pill(g, 0, 0, 400, 112, 56, T.white); g.beginPath(); g.arc(58, 56, 22, 0, 7); g.fillStyle = i ? T.violet : T.whatsapp; g.fill(); g.fillStyle = T.navy700; g.font = `600 42px ${font("text")}`; g.textBaseline = "middle"; g.fillText(i ? "Table booked" : "New enquiry", 100, 58); })); };
    const go = () => Promise.all([image("/home/bowl.webp"), image("/home/dosa.webp")]).then(([b, d]) => paint(b, d)).catch(() => paint());
    (document.fonts?.ready ?? Promise.resolve()).then(go, go);
    Promise.all([image("/home/sk-post.svg"), image("/home/sk-plan.svg")]).then(([a, b]) => { if (!dead) redraw(plan, (g) => { g.fillStyle = T.lightBg; g.fillRect(0, 0, 480, 1032); g.drawImage(a, 40, 90, 400, 533); g.drawImage(b, 40, 660, 400, 320); }); }).catch(() => {});
    return () => { dead = true; };
  }, [mat, feedT, plan, bubs]);
  const pin = useMemo(() => { const s = new THREE.Shape(); s.moveTo(0, -0.42); s.bezierCurveTo(-0.16, -0.18, -0.28, -0.04, -0.28, 0.13); s.absarc(0, 0.13, 0.28, Math.PI, 0, true); s.bezierCurveTo(0.28, -0.04, 0.16, -0.18, 0, -0.42); const h = new THREE.Path(); h.absarc(0, 0.13, 0.1, 0, Math.PI * 2, false); s.holes.push(h); const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 5, curveSegments: 20 }); g.center(); return g; }, []);
  const heart = useMemo(() => { const s = new THREE.Shape(); s.moveTo(0, -0.26); s.bezierCurveTo(-0.34, -0.02, -0.32, 0.24, -0.15, 0.24); s.bezierCurveTo(-0.06, 0.24, 0, 0.17, 0, 0.12); s.bezierCurveTo(0, 0.17, 0.06, 0.24, 0.15, 0.24); s.bezierCurveTo(0.32, 0.24, 0.34, -0.02, 0, -0.26); const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.05, bevelSegments: 6, curveSegments: 16 }); g.center(); return g; }, []);
  const orbit = useRef<(THREE.Object3D | null)[]>([]), chips = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(({ clock }, dt) => {
    const u = U(mat), l = live.current!, t = clock.elapsedTime;
    u.wipe.value = wipeFor(2, l, performance.now()); u.sheen.value = 0.5 + l.px * 0.6;
    /* the feed scrolls: pause on the ad, glide to the next one (two identical halves, so it loops without a jump) */
    const c = (t * 0.16) % 1, y = ease(clamp((c - 0.45) / 0.55)) * 0.5;
    u.fitA.value.set(1, 0.496, 0, 0.252 - y);
    orbit.current.forEach((o, i) => { if (!o) return; const a = Math.sin(t * 0.45 + i * 1.3) * 0.28; o.position.set((i ? (compact ? 0.56 : 1.0) : flat ? -0.8 : -0.98) + a * 0.3, (compact ? (i ? -0.98 : flat ? 0.72 : 1.02) : i ? -0.35 : 0.82) + Math.sin(t * 0.9 + i) * 0.1, 0.32 + Math.cos(t * 0.6 + i) * 0.12); o.rotation.set(0.1, (i ? -0.3 : 0.4) + Math.sin(t * 0.8 + i * 2) * 0.4, (i ? -0.12 : 0.1)); });
    chips.current.forEach((m, i) => {
      if (!m) return;
      const k = ((t * 0.17 + i * 0.5) % 1), a = out(k / 0.1) * (1 - clamp((k - 0.42) / 0.08));
      m.position.set((i ? (compact ? 0.3 : 0.82) : compact ? -0.7 : -0.84) + Math.sin(t * 0.8 + i) * 0.03, (i ? 0.42 : -0.5) + k * 0.5, 0.34 + a * 0.2);
      m.scale.setScalar(Math.max(0.001, a) * (compact ? 0.74 : 0.8)); m.rotation.y = -0.1 + Math.sin(t * 0.6 + i) * 0.08;
      (m.material as THREE.MeshBasicMaterial).opacity = clamp(a * 1.4) * clamp(u.wipe.value * 4 - 2.6);
    });
    void dt;
  });
  return (
    <Column i={2} live={live} compact={compact}>
      <PhoneBody tone={T.lavender} />
      <mesh position={[0, 0, 0.085]} material={mat}><planeGeometry args={[1.2, 2.58]} /></mesh>
      <mesh ref={(o) => { orbit.current[0] = o; }} geometry={pin}><meshStandardMaterial color={T.violet} metalness={0.2} roughness={0.2} emissive={T.violet} emissiveIntensity={0.4} /></mesh>
      <mesh ref={(o) => { orbit.current[1] = o; }} geometry={heart} scale={0.95}><meshStandardMaterial color={T.violet} metalness={0.2} roughness={0.2} emissive={T.violet} emissiveIntensity={0.35} /></mesh>
      {[0, 1].map((i) => <mesh key={i} ref={(m) => { chips.current[i] = m; }} renderOrder={3}><planeGeometry args={[1.12, 0.314]} /><meshBasicMaterial map={bubs[i]} transparent toneMapped={false} depthWrite={false} /></mesh>)}
    </Column>
  );
}

/* Drives the frames itself: 60 fps on computers, 30 on phones, and none while the page is being scrolled,
   so scrolling always has the main thread to itself. */
let holdUntil = 0; // shared with Rig: frames paused for a scroll are not a slow device
function Driver({ active, cap }: { active: boolean; cap: boolean }) {
  const advance = useThree((s) => s.advance);
  useEffect(() => {
    if (!active) return;
    let id = 0, last = 0, hold = 0;
    holdUntil = performance.now() + 1500; /* the first frames after a pause are not a freeze */
    const vis = () => { holdUntil = performance.now() + 1500; };
    document.addEventListener("visibilitychange", vis);
    const scroll = () => { hold = holdUntil = performance.now() + 180; };
    const loop = (t: number) => {
      id = requestAnimationFrame(loop);
      if (t < hold || (cap && t - last < 30)) return;
      last = t; advance(t / 1000); /* the 3D clock counts in seconds, requestAnimationFrame in milliseconds */
    };
    window.addEventListener("scroll", scroll, { passive: true }); window.addEventListener("touchmove", scroll, { passive: true });
    id = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(id); document.removeEventListener("visibilitychange", vis); window.removeEventListener("scroll", scroll); window.removeEventListener("touchmove", scroll); };
  }, [active, cap, advance]);
  return null;
}

function Rig({ live, onReady, onSlow, onStall, cap }: { live: React.RefObject<Live>; onReady: () => void; onSlow?: () => void; onStall?: () => void; cap: boolean }) {
  const { camera, gl, scene } = useThree();
  const n = useRef(0);
  /* a device that cannot keep up even at the lowest sharpness gets the still pictures instead (checked every 2 s, after warm-up) */
  const watch = useRef({ t0: 0, frames: 0, bad: 0, gap: false, stalls: 0 });
  const warm = useRef(new Set<THREE.Texture>());
  useFrame((_, dt) => {
    const l = live.current!;
    camera.position.x = damp(camera.position.x, l.px * 0.35, 3, dt); camera.position.y = damp(camera.position.y, 0.35 + l.py * 0.18, 3, dt);
    camera.lookAt(0, 0, 0);
    l.spin = damp(l.spin, 0, 1.6, dt);
    if (n.current === 14 || n.current === 120) void gl.compileAsync(scene, camera).catch(() => {}); /* prepared in the background (parallel shader compile), so the first card click has nothing left to do and the page never stalls */
    if (n.current === 16 || n.current === 122) scene.traverse((o) => { const m = (o as THREE.Mesh).material; for (const x of Array.isArray(m) ? m : m ? [m] : []) for (const t of Object.values(x)) if (t instanceof THREE.Texture && !(t instanceof THREE.VideoTexture)) warm.current.add(t); });
    if (n.current > 16 && n.current % 3 === 0) for (const t of warm.current) { if (!t.image || (t.image as HTMLImageElement).complete === false) continue; warm.current.delete(t); gl.initTexture(t); break; }
    if (n.current++ === 2) onReady();
    const w = watch.current, now = performance.now();
    if (n.current < 200 || !onSlow) return;
    if (!w.t0) { w.t0 = now; w.frames = 0; return; }
    w.frames++; if (dt > 0.5 || document.hidden || now < holdUntil + 400) w.gap = true;
    /* the whole browser stopped drawing for a moment (graphics chip overloaded): first time sharpness drops to 1x, second time the still pictures take over */
    if (dt > 0.7 && !document.hidden && now > holdUntil + 400) { w.stalls++; if (w.stalls === 1) onStall?.(); else { w.stalls = -1e9; onSlow(); } } /* paused for a scroll or a hidden tab: this window does not count */
    if (now - w.t0 < 2000) return;
    const fps = (w.frames * 1000) / (now - w.t0);
    if (!w.gap) w.bad = fps < (cap ? 18 : 24) ? w.bad + 1 : 0;
    w.t0 = now; w.frames = 0; w.gap = false;
    if (w.bad >= 2) { w.bad = -1e9; onSlow(); }
  });
  return null;
}

export default function Scene3D({ live, play, active, compact, onReady, onSlow }: Props & { onSlow?: () => void }) {
  const { dpr, decline, incline, fallback, lowest } = useDpr(1.5);
  /* the scene graph is built once; everything that moves reads the `live` ref */
  return (
    <Canvas camera={{ position: [0, 0.35, 10], fov: 24, near: 1, far: 40 }} dpr={dpr} frameloop="never" gl={GL} style={{ position: "absolute", inset: 0 }}>
      <Driver active={active} cap={compact} />
      <PerformanceMonitor bounds={compact ? () => [18, 28] : fpsBounds} flipflops={4} onDecline={decline} onIncline={incline} onFallback={fallback} />
      <Rig live={live} onReady={onReady} onSlow={onSlow} onStall={lowest} cap={compact} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[2, 5, 6]} intensity={1.9} color={T.white} />
      <directionalLight position={[-3, 8, 2]} intensity={1.1} color={T.lavender} />
      <pointLight position={[-5, 1.5, 3]} color={T.cyan} intensity={2.2} decay={0} />
      <pointLight position={[5, 2, 2]} color={T.violet} intensity={2.4} decay={0} />
      <Environment resolution={compact ? 32 : 64} frames={1}>
        <Lightformer form="rect" intensity={2.4} color={T.white} position={[0, 5, 4]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={3} color={T.violet} position={[6, 1, 1]} rotation-y={-Math.PI / 2} scale={[5, 2, 1]} />
        <Lightformer form="rect" intensity={3} color={T.cyan} position={[-6, 0, 1]} rotation-y={Math.PI / 2} scale={[5, 2, 1]} />
        <Lightformer form="rect" intensity={1.2} color={T.white} position={[0, 1, 8]} scale={[12, 1, 1]} />
        <Lightformer form="rect" intensity={0.6} color={T.navy700} position={[0, -4, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
      </Environment>
      <Create live={live} play={play} compact={compact} />
      <Build live={live} compact={compact} />
      <Grow live={live} compact={compact} />
    </Canvas>
  );
}
