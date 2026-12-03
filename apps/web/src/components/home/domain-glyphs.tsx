import type { CategoryId } from "./corpus-atlas-data";
import styles from "./corpus-atlas.module.css";

/**
 * Seven bespoke 28x28 architectural category icons combining crisp Charcoal linework
 * with a single signature Digital Curiosity accent mark per domain.
 */
export function CategoryGlyph({ categoryId }: { categoryId: CategoryId }) {
  switch (categoryId) {
    case "dates-and-times": {
      // Clock face with a 30-minute Bubblegum gap sector shifted subtly off-axis.
      return (
        <svg
          className={styles.categoryGlyph}
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M14 4.5a9.5 9.5 0 1 0 9.5 9.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="square"
          />
          <path
            className={styles.glyphAccentShift}
            d="M16.5 4.9A9.5 9.5 0 0 1 23.1 11.5L16.5 11.5Z"
            fill="#FF9FD2"
          />
          <path
            d="M14 9v5l3.5 2.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="square"
          />
        </svg>
      );
    }

    case "text-and-encoding": {
      // Twin character brackets sheared vertically by an Electric Iris multibyte boundary.
      return (
        <svg
          className={styles.categoryGlyph}
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M9.5 6H5.5v16h4M18.5 6h4v16h-4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="square"
          />
          <rect
            className={styles.glyphAccentShift}
            x="13.2"
            y="4"
            width="1.6"
            height="20"
            fill="#4145F5"
          />
          <rect x="8.5" y="12.2" width="3" height="3.6" fill="currentColor" />
          <rect x="16.5" y="12.2" width="3" height="3.6" fill="currentColor" />
        </svg>
      );
    }

    case "data-formats": {
      // Structured document frame with a Glacier precision block stepping cleanly below baseline.
      return (
        <svg
          className={styles.categoryGlyph}
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="4.5"
            y="5.5"
            width="8.5"
            height="8.5"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <rect
            x="4.5"
            y="16.5"
            width="8.5"
            height="6"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <rect
            x="15.5"
            y="5.5"
            width="8"
            height="6"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <rect
            className={styles.glyphAccentShift}
            x="15.5"
            y="14"
            width="8"
            height="8.5"
            fill="#B7E9E1"
          />
        </svg>
      );
    }

    case "web-platform": {
      // URL path rails connected by a crisp diagonal slash and Electric Iris destination node.
      return (
        <svg
          className={styles.categoryGlyph}
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4.5 14h5.5M12 20.5 16 7.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="square"
          />
          <rect
            className={styles.glyphAccentShift}
            x="18"
            y="10.5"
            width="6.5"
            height="7"
            fill="#4145F5"
          />
          <path
            d="M4.5 20.5h4.5"
            stroke="currentColor"
            strokeOpacity="0.35"
            strokeWidth="1.5"
            strokeLinecap="square"
          />
        </svg>
      );
    }

    case "databases": {
      // Three-valued relational cells: solid Glacier, outline Charcoal, dashed NULL void.
      return (
        <svg
          className={styles.categoryGlyph}
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
        >
          <rect
            className={styles.glyphAccentShift}
            x="4"
            y="6.5"
            width="5.5"
            height="15"
            fill="#B7E9E1"
          />
          <rect
            x="11.25"
            y="6.5"
            width="5.5"
            height="15"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <rect
            x="18.5"
            y="6.5"
            width="5.5"
            height="15"
            stroke="currentColor"
            strokeOpacity="0.48"
            strokeWidth="1.4"
            strokeDasharray="2.2 2.2"
          />
        </svg>
      );
    }

    case "filesystem-and-paths": {
      // Open file handle cursor with a Bubblegum trailing tail past the write boundary.
      return (
        <svg
          className={styles.categoryGlyph}
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4.5 9.5H16v9H4.5z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <rect
            className={styles.glyphAccentShift}
            x="17.5"
            y="9.5"
            width="6.5"
            height="9"
            fill="#FF9FD2"
          />
          <path
            d="M16 5.5v17"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="square"
          />
        </svg>
      );
    }

    case "runtime-and-concurrency": {
      // Backing buffer frame enclosing a suspended Electric Iris memory view slice.
      return (
        <svg
          className={styles.categoryGlyph}
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4.5 9.5v9M23.5 9.5v9M4.5 21.5h19"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="square"
          />
          <rect
            className={styles.glyphAccentShift}
            x="8.5"
            y="8"
            width="11"
            height="10"
            fill="#4145F5"
          />
        </svg>
      );
    }
  }
}
