import Link from "next/link";
import {
  ExternalShiftIcon,
  FaultStepIcon,
  OddGitHubIcon,
} from "@/components/oddstate-icons";
import { GrowingCollection } from "./growing-collection";
import type { OpenSourceData } from "./open-source-data";
import styles from "./open-source-closing.module.css";

export function OpenSourceClosing({ data }: { data: OpenSourceData }) {
  return (
    <section
      id="open-source"
      className={styles.section}
      aria-labelledby="open-source-title"
    >
      <div className={styles.inner}>
        <div
          className={styles.topRuleWrap}
          data-reveal-item=""
          aria-hidden="true"
        >
          <span className={styles.topRule} />
        </div>

        <div className={styles.stage}>
          <header className={styles.header} data-reveal-item="">
            <h2 id="open-source-title" className={styles.heading}>
              <span className={styles.headingMask}>
                <span className={styles.headingLineTop}>
                  <span className={styles.headingCuriosity}>Curiosity</span>
                </span>
              </span>
              <span className={styles.headingMask}>
                <span className={styles.headingLineBottom}>
                  <span className={styles.headingVerb}>is</span>{" "}
                  <span className={styles.headingOpenWord}>open</span>{" "}
                  <span className={styles.headingSource}>source.</span>
                </span>
              </span>
            </h2>

            <p className={styles.summary}>
              No team finds every quirk alone. Explore Oddstate, improve a case
              or add yours.
            </p>
          </header>

          <GrowingCollection totalCases={data.totalCases} />

          <div className={styles.actionsReveal} data-reveal-item="">
            <div className={styles.actions}>
              <a className={styles.githubAction} href={data.repositoryUrl}>
                <OddGitHubIcon className={styles.githubIcon} />
                <span>View on GitHub</span>
                <ExternalShiftIcon className={styles.actionEscape} />
              </a>

              <Link className={styles.contributeLink} href={data.contributeUrl}>
                <span>Contribute a case</span>
                <FaultStepIcon className={styles.contributeIcon} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
