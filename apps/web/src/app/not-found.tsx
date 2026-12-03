import type { Metadata } from "next";
import Link from "next/link";
import sys from "@/components/editorial/editorial-system.module.css";
import styles from "@/components/editorial/not-found.module.css";
import { FaultStepIcon } from "@/components/oddstate-icons";
import { PageShell } from "@/components/shared/page-shell";

export const metadata: Metadata = {
  title: "Page not found | Oddstate",
  description:
    "This path does not match any case, category or guide in Oddstate.",
  robots: { index: false },
};

export default function NotFoundPage() {
  return (
    <PageShell activeRoute="none">
      <div className={styles.page}>
        <div className={styles.copy} data-reveal-item="">
          <p className={styles.codeLine} aria-label="404">
            <span>4</span>
            <span className={styles.shiftedDigit}>0</span>
            <span>4</span>
          </p>
          <h1 className={styles.heading}>Off the edge of the map.</h1>
          <p className={styles.description}>
            This route does not match any verified case, category or guide in
            the Oddstate corpus.
          </p>
          <div className={styles.actions}>
            <Link href="/explore" className={sys.inlineAction}>
              <span>Explore cases</span>
              <FaultStepIcon />
            </Link>
            <Link href="/" className={sys.inlineAction}>
              <span>Home</span>
              <FaultStepIcon />
            </Link>
            <Link href="/tools" className={sys.inlineAction}>
              <span>Tools</span>
              <FaultStepIcon />
            </Link>
            <Link href="/guides" className={sys.inlineAction}>
              <span>Guides</span>
              <FaultStepIcon />
            </Link>
          </div>
        </div>

        <figure className={styles.plate} data-reveal-item="" aria-hidden="true">
          <div className={styles.plateInner}>
            <div className={styles.plateGrid}>
              <span className={styles.cell} />
              <span className={styles.cell} />
              <span className={styles.cell} />
              <span className={styles.cellMissing} />
              <span className={styles.cellShifted} />
              <span className={styles.cell} />
              <span className={styles.cell} />
              <span className={styles.cell} />
              <span className={styles.cell} />
              <span className={styles.cell} />
              <span className={styles.cell} />
              <span className={styles.cell} />
            </div>
            <figcaption className={styles.plateCaption}>
              getCase(requestedPath) === undefined
            </figcaption>
          </div>
        </figure>
      </div>
    </PageShell>
  );
}
