interface IconProps {
  className?: string | undefined;
}

/** Stepped fault vector replacing generic right arrows across Oddstate surfaces. */
export function FaultStepIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <path d="M2.5 12.5h5v-5h9.25" />
      <path d="M13 3.75 16.75 7.5 13 11.25" />
    </svg>
  );
}

/** Split-bracket escape glyph for external links, echoing Oddstate's offset brand mark. */
export function ExternalShiftIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <path d="M9.5 4.5H4.5v11h11v-5" />
      <path d="M10.5 9.5 16 4" />
      <path d="M12.25 4H16v3.75" />
    </svg>
  );
}

/** Precision search lens with a subtle Oddstate stem gap and inner reticle mark. */
export function OddSearchIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="square"
      aria-hidden="true"
    >
      <circle cx="8.75" cy="8.75" r="5.25" />
      <path d="M8.75 6.5v1.1" strokeWidth="1.4" />
      <path d="m14.1 14.1 3.15 3.15" />
    </svg>
  );
}

/** Four-point geometric spark star crafted for Oddstate's GitHub star control. */
export function OddStarIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      width="14"
      height="14"
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <path d="M9 1.8 10.9 7.1 16.2 9 10.9 10.9 9 16.2 7.1 10.9 1.8 9 7.1 7.1Z" />
    </svg>
  );
}

/** Minimal GitHub mark paired with the live star count. */
export function OddGitHubIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2C6.48 2 2 6.58 2 12.24c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-1.04-.01-1.89-2.78.62-3.37-1.2-3.37-1.2-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.3.1-2.72 0 0 .84-.28 2.75 1.05A9.38 9.38 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.42.2 2.46.1 2.72.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.25 10.25 0 0 0 22 12.24C22 6.58 17.52 2 12 2Z" />
    </svg>
  );
}

/** Split-centre close cross echoing Oddstate's broken-symmetry geometry. */
export function OddCloseIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="square"
      aria-hidden="true"
    >
      <path d="m6 6 4.2 4.2M13.8 13.8 18 18M18 6l-4.2 4.2M10.2 13.8 6 18" />
    </svg>
  );
}

/** Compact stepped jump glyph used inline between entered and resolved timestamps. */
export function JumpGlyphIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      width="20"
      height="12"
      viewBox="0 0 22 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <path d="M1 8.5h6v-5h12.2" />
      <path d="M16.5 1 19.2 3.5 16.5 6" />
    </svg>
  );
}
