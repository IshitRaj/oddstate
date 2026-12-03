import styles from "./registration-corners.module.css";

/**
 * The hero's registration corners: a Glacier-marked corner top left and an
 * Electric Iris-marked corner bottom right. The parent must be positioned.
 */
export function RegistrationCorners() {
  return (
    <>
      <svg
        className={`${styles.corner} ${styles.start}`}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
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
        className={`${styles.corner} ${styles.end}`}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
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
    </>
  );
}
