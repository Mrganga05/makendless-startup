import { T, mixHex, rgbaOf } from "../lib/tokens";
/* MAKENDLESS brand marks.
   The signature "E": a spine plus three bars in the studio colours — CREATE (aqua), BUILD (violet), GROW (lilac).
   The three studios are literally built into the name. Used in the wordmark (both Es) and as the app icon. */

type EProps = { className?: string; mono?: boolean };

/** The studio "E" glyph. Sized in em so it sits in running text at cap height. */
export function EGlyph({ className = "", mono = false }: EProps) {
  return (
    <svg viewBox="0 0 92 100" className={`inline-block h-[0.72em] w-auto align-baseline ${className}`} aria-hidden="true" focusable="false">
      <rect x="0" y="0" width="22" height="100" rx="4" fill="currentColor" />
      <rect x="0" y="0" width="92" height="22" rx="4" fill={mono ? "currentColor" : T.cyan} />
      <rect x="30" y="39" width="54" height="22" rx="4" fill={mono ? "currentColor" : T.violet} />
      <rect x="0" y="78" width="92" height="22" rx="4" fill={mono ? "currentColor" : T.lavender} />
    </svg>
  );
}

/** The MAKENDLESS logo: the mark (a browser window, an M with a play button, a growth arrow) and the name, from the owner's logo files
    in public/brand. Sized in em; the navy version shows on light backgrounds (app/styles/brand.css). */
export function Wordmark({ className = "", tagline = false }: EProps & { tagline?: boolean }) {
  return (
    <span className={`mk-logo ${className}`} role="img" aria-label="MAKENDLESS">
      <span className="mk-mark"><img src="/brand/mark.svg" width={1011} height={582} alt="" /></span>
      <span className="mk-text">
        <span className="mk-word"><img className="mk-l" src="/brand/word-dark.svg" width={1154} height={106} alt="" /><img className="mk-d" src="/brand/word-light.svg" width={1154} height={106} alt="" /></span>
        {tagline && <span className="mk-tag" aria-hidden="true">CREATE <b>→</b> BUILD <b>→</b> GROW</span>}
      </span>
    </span>
  );
}

/** Square app mark: the studio E on ink. */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="MAKENDLESS">
      <rect width="64" height="64" rx="15" fill={T.navy800} />
      <g transform="translate(17 15) scale(0.34)">
        <rect x="0" y="0" width="22" height="100" rx="4" fill={T.white} />
        <rect x="0" y="0" width="92" height="22" rx="4" fill={T.cyan} />
        <rect x="30" y="39" width="54" height="22" rx="4" fill={T.violet} />
        <rect x="0" y="78" width="92" height="22" rx="4" fill={T.lavender} />
      </g>
    </svg>
  );
}
