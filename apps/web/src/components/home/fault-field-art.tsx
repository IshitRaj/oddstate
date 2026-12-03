import styles from "./hero.module.css";

/**
 * Offset architectural corner brackets framing the hero stage without boxing it in.
 */
export function RegistrationFrame() {
  return (
    <div className={styles.registrationField} aria-hidden="true">
      <svg
        className={`${styles.offsetBracket} ${styles.bracketTopLeft}`}
        viewBox="0 0 24 24"
        fill="none"
      >
        <path
          d="M5 1H22M1 6v16"
          stroke="#1C1C1C"
          strokeOpacity="0.26"
          strokeWidth="1.25"
          strokeLinecap="square"
        />
        <rect x="0.5" y="0.5" width="3" height="3" fill="#B7E9E1" />
      </svg>

      <svg
        className={`${styles.offsetBracket} ${styles.bracketBottomRight}`}
        viewBox="0 0 24 24"
        fill="none"
      >
        <path
          d="M2 23h17M23 2v16"
          stroke="#1C1C1C"
          strokeOpacity="0.26"
          strokeWidth="1.25"
          strokeLinecap="square"
        />
        <rect x="20" y="20" width="3.5" height="3.5" fill="#4145F5" />
      </svg>
    </div>
  );
}

/**
 * Quiet horizontal architectural datum rule with a single crisp tectonic step mid-span,
 * visually connecting the editorial stage to the lower action & sculpture row.
 */
export function SteppedDatumRule() {
  return (
    <svg
      className={styles.datumRule}
      viewBox="0 0 1000 18"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M0 4H478V13H1000"
        stroke="#1C1C1C"
        strokeOpacity="0.16"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
      <path
        className={styles.datumAccent}
        d="M478 4V13"
        stroke="#4145F5"
        strokeOpacity="0.65"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
