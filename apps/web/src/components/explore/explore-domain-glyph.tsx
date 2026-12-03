/** Tactile die glyph matching Oddstate's Surprise me control. */
export function ExploreDieIcon({
  className,
}: {
  className?: string | undefined;
}) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="2.75"
        y="2.75"
        width="14.5"
        height="14.5"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect x="6.25" y="6.25" width="2.4" height="2.4" fill="currentColor" />
      <rect x="11.35" y="11.35" width="2.4" height="2.4" fill="currentColor" />
      <circle cx="12.55" cy="7.45" r="1.55" fill="#B7E9E1" />
    </svg>
  );
}
