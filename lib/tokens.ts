/* The design tokens for code that cannot read CSS variables (the 3D scene, canvas drawings, SVG attributes, the web manifest).
   Same values as app/styles/tokens.css: change both together. */
export const T = {
  navy900: "#080B1A", navy800: "#0C1024", navy700: "#13172B",
  white: "#F6F8FF", lightBg: "#F6F7FC", mutedDark: "#A4AAC7", mutedLight: "#5A6082",
  cyan: "#22D3EE", violet: "#6F45F6", lavender: "#C7A6FF",
  whatsapp: "#25D366", error: "#C2183A", success: "#0F6B4B", warning: "#FFC857",
} as const;

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c: number[]) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

/** `p` of colour a, the rest colour b (same as CSS color-mix in srgb). */
export function mixHex(a: string, b: string, p: number) {
  const x = rgb(a), y = rgb(b);
  return hex(x.map((v, i) => v * p + y[i] * (1 - p)));
}
/** A token made see-through, for canvas and the 3D scene. */
export function rgbaOf(a: string, alpha: number) {
  const [r, g, b] = rgb(a);
  return `rgba(${r},${g},${b},${alpha})`;
}
export const GRAD = {
  brand: `linear-gradient(135deg, ${T.cyan}, ${T.violet})`,
} as const;
