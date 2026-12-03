import Link from "next/link";
import { FaultStepIcon } from "@/components/oddstate-icons";
import type { VerifiedProofData } from "./verified-proof-data";
import styles from "./verified-proof.module.css";

interface MatrixCell {
  index: number;
  row: number;
  domainIndex: number;
  isDomainLead: boolean;
}

const matrixColumns = 10;

function buildVerificationMatrix(
  domainCounts: readonly number[],
): MatrixCell[] {
  const cells: MatrixCell[] = [];
  let index = 0;

  for (let domainIndex = 0; domainIndex < domainCounts.length; domainIndex++) {
    const count = domainCounts[domainIndex] ?? 0;

    for (let offset = 0; offset < count; offset++) {
      cells.push({
        index,
        row: Math.floor(index / matrixColumns),
        domainIndex,
        isDomainLead: offset === 0,
      });
      index += 1;
    }
  }

  return cells;
}

export function VerifiedProof({ proof }: { proof: VerifiedProofData }) {
  const matrixCells = buildVerificationMatrix(proof.domainReproducerCounts);

  return (
    <section
      id="verified-proof"
      className={styles.section}
      aria-labelledby="verified-title"
    >
      <div className={styles.inner}>
        {/* Architectural Charcoal proof plate anchoring the 80 passing reproducers and runtime record */}
        <figure
          className={styles.proofPlate}
          data-reveal-item=""
          aria-label={`${proof.passingReproducers} of ${proof.totalCases} passing reproducers across ${proof.domainCount} domains, recorded on ${proof.runtimeLabel} (${proof.platformLabel})`}
        >
          <div className={styles.plateHeader}>
            <div className={styles.plateScore}>
              <span className={styles.scoreMask}>
                <span className={styles.scoreValue}>
                  <span>{proof.passingReproducers}</span>
                  <span className={styles.scoreDenom}>/{proof.totalCases}</span>
                </span>
              </span>
            </div>

            <div className={styles.plateStatus}>
              <span className={styles.statusTitle}>
                <span className={styles.statusPip} aria-hidden="true" />
                <span>Passing reproducers</span>
              </span>
              <span className={styles.statusSub}>
                {proof.domainCount} domains verified
              </span>
            </div>
          </div>

          {/* Complete 10 × 8 matrix: every single corpus case standing verified, domain leads marked in Pure White */}
          <div className={styles.matrix} aria-hidden="true">
            {matrixCells.map((cell) => (
              <span
                key={`cell-${cell.index}`}
                className={styles.cellSlot}
                style={{ ["--cell-row" as string]: cell.row }}
              >
                <span
                  className={styles.cell}
                  data-lead={cell.isDomainLead ? "true" : "false"}
                  data-domain={cell.domainIndex}
                />
              </span>
            ))}
          </div>

          <figcaption className={styles.plateFooter}>
            <div className={styles.runtimeGroup}>
              <span className={styles.runtimeCaption}>Recorded runtime</span>
              <span className={styles.runtimeValue}>{proof.runtimeLabel}</span>
            </div>
            <span className={styles.platformValue}>{proof.platformLabel}</span>
          </figcaption>
        </figure>

        {/* Connected editorial statement and primary references ledger poised cleanly on the right */}
        <div className={styles.editorialColumn}>
          <header className={styles.header} data-reveal-item="">
            <h2 id="verified-title" className={styles.heading}>
              <span className={styles.headingMask}>
                <span className={styles.headingLineTop}>Every case</span>
              </span>
              <span className={styles.headingMask}>
                <span className={styles.headingLineBottom}>
                  <span className={styles.headingVerb}>is</span>{" "}
                  <span className={styles.headingTested}>tested</span>
                  <span className={styles.headingPeriod}>.</span>
                </span>
              </span>
            </h2>

            <p className={styles.summary}>
              Nothing is taken on trust. Every case runs and cites its
              specification.
            </p>
          </header>

          <div className={styles.referencesBlock} data-reveal-item="">
            <span className={styles.referencesRule} aria-hidden="true" />

            <div className={styles.referencesRow}>
              <span className={styles.referencesCountMask}>
                <span className={styles.referencesCount}>
                  <span>{proof.referenceCount}</span>
                  <span className={styles.irisPip} aria-hidden="true" />
                </span>
              </span>

              <div className={styles.referencesMeta}>
                <span className={styles.referencesLabel}>
                  Primary references
                </span>
                <span className={styles.referencesAuthorities}>
                  {proof.authorities.join(", ")}
                </span>
              </div>
            </div>

            <Link
              className={styles.verifyLink}
              href={proof.verificationDocsUrl}
              aria-label="Read how Oddstate verifies cases"
            >
              <span>How we verify cases</span>
              <FaultStepIcon className={styles.verifyIcon} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
