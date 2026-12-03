interface OddstateLogoProps {
  className?: string | undefined;
}

/**
 * Oddstate geometric brand mark reproduced from the canonical proportions.
 * Structural shapes inherit currentColor for light/dark theming; the dot uses Electric Iris.
 */
export function OddstateLogo({ className }: OddstateLogoProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 60 50"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M0 0h17.3v6.8H7.7v36.4h9.6V50H0V0ZM42.7 0H60v50H42.7v-6.8h9.6V6.8h-9.6V0Z"
        fill="currentColor"
      />
      <rect
        x="17.4"
        y="20.4"
        width="19.5"
        height="19.5"
        transform="rotate(13.2 27.15 30.15)"
        fill="currentColor"
      />
      <circle cx="41.7" cy="15.1" r="4.25" fill="var(--color-iris, #4145F5)" />
    </svg>
  );
}
