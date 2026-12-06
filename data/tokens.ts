import { T, mixHex, rgbaOf } from "../lib/tokens";
/* JS mirror of the colour tokens in app/globals.css — for Three.js materials, canvas and inline styles ONLY.
   In JSX prefer the Tailwind token classes (bg-ink, text-muted, text-create, ...). Keep both files in sync. */
export const color = {
  ink: T.navy800, inkDeep: T.navy900, surface: T.navy700, surface2: T.navy700,
  paper: T.lightBg, paper2: mixHex(T.mutedDark, T.white, 0.15), line: mixHex(T.navy700, T.lightBg, 0.12),
  violet: T.violet, violetSoft: T.lavender, aqua: T.cyan, aquaBright: T.cyan,
  light: T.white, dark: T.navy700, muted: T.mutedDark, mutedDark: T.mutedLight,
  create: T.cyan, build: T.violet, grow: T.lavender,
} as const;
export const prism = "linear-gradient(115deg, var(--cyan) 0%, var(--violet) 52%, var(--lavender) 100%)";
export const accentOf = { create: color.create, build: color.build, grow: color.grow } as const;
