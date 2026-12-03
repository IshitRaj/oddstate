import Link from "next/link";
import { FaultStepIcon } from "@/components/oddstate-icons";
import type { EmojiLengthSpecimen } from "./specimen-data";
import { SpecimenDiagram } from "./specimen-diagram";
import styles from "./specimen-bench.module.css";

export function SpecimenBench({ specimen }: { specimen: EmojiLengthSpecimen }) {
  return (
    <section
      id="specimen-bench"
      className={styles.section}
      aria-labelledby="specimen-title"
    >
      <div className={styles.inner}>
        <span
          className={`${styles.marginTick} ${styles.marginTickLeft}`}
          data-reveal-item=""
          aria-hidden="true"
        />
        <span
          className={`${styles.marginTick} ${styles.marginTickRight}`}
          data-reveal-item=""
          aria-hidden="true"
        />

        <header className={styles.header} data-reveal-item="">
          <h2 id="specimen-title" className={styles.heading}>
            <span className={styles.headingLineMask}>
              <span className={styles.headingLead}>
                Things aren&rsquo;t always
              </span>
            </span>
            <span className={styles.headingLineMask}>
              <span className={styles.headingAccent}>what they seem.</span>
            </span>
          </h2>

          <p className={styles.summary}>
            One character can look like one thing and measure as seven.
          </p>
        </header>

        <SpecimenDiagram
          specimen={specimen}
          caseLink={
            <Link
              className={styles.caseLink}
              href={specimen.caseUrl}
              aria-label="Find out why the emoji grapheme length differs"
            >
              <span>Find out why</span>
              <FaultStepIcon className={styles.caseLinkIcon} />
            </Link>
          }
        />
      </div>
    </section>
  );
}
