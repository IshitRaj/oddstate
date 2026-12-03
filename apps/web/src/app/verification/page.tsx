import type { Metadata } from "next";
import Link from "next/link";
import { ProgressiveDisclosure } from "@/components/editorial/editorial-primitives";
import sys from "@/components/editorial/editorial-system.module.css";
import { CategoryGlyph } from "@/components/home/domain-glyphs";
import { FaultStepIcon } from "@/components/oddstate-icons";
import { CodeBlock } from "@/components/shared/code-block";
import { CopyButton } from "@/components/shared/copy-button";
import { PageShell } from "@/components/shared/page-shell";
import { RegistrationCorners } from "@/components/shared/registration-corners";
import styles from "@/components/verification/verification-page.module.css";
import { getCorpusVerificationSummary } from "@/lib/corpus";

export const metadata: Metadata = {
  title: "Verification | Oddstate",
  description:
    "How Oddstate checks every case with a real test before any package or site build succeeds.",
};

export default function VerificationPage() {
  const summary = getCorpusVerificationSummary();
  const maxDomainCases = Math.max(
    1,
    ...summary.domains.map((domain) => domain.caseCount),
  );
  const countText = String(summary.totalCases);
  const countLead = countText.slice(0, -1);
  const countTail = countText.slice(-1);

  return (
    <PageShell activeRoute="none">
      <div className={styles.page}>
        <header className={styles.stage}>
          <RegistrationCorners />

          <h1 className={styles.heading}>
            <span className={styles.headingLine}>
              <span className={styles.mask}>
                <span className={styles.rise}>
                  <span className={styles.headingLead}>Every case</span>
                </span>
              </span>
            </span>
            <span className={`${styles.headingLine} ${styles.headingReturn}`}>
              <span className={styles.mask}>
                <span className={`${styles.rise} ${styles.riseReturn}`}>
                  <span className={styles.headingLead}>is </span>
                  <span className={styles.verifiedWord}>
                    <span className={styles.verifiedPlate} aria-hidden="true" />
                    <span className={styles.verifiedInk}>verified</span>
                  </span>
                  <span className={styles.headingDot}>.</span>
                </span>
              </span>
            </span>
          </h1>

          <p className={styles.lead}>
            Nothing is taken on trust. Every case has a runnable test that must
            pass before the website, core library, or CLI can build.
          </p>
        </header>

        <section
          className={styles.proofStrip}
          data-reveal-item=""
          aria-label="Recorded corpus verification summary"
        >
          <div className={styles.proofRow}>
            <p className={styles.proofRatio}>
              <span className={styles.ratioFigure}>
                <span>{countLead}</span>
                <span className={styles.ratioTail}>{countTail}</span>
              </span>
              <span className={styles.ratioSlash} aria-hidden="true">
                /
              </span>
              <span className={styles.ratioTotal}>{summary.totalCases}</span>
              <span className={styles.ratioLabel}>passing tests</span>
            </p>

            <dl className={styles.proofCounts}>
              <div>
                <dt>fixtures</dt>
                <dd>{summary.totalFixtures}</dd>
              </div>
              <div>
                <dt>references</dt>
                <dd>{summary.totalReferences}</dd>
              </div>
              <div>
                <dt>domains</dt>
                <dd>{summary.domainCount}</dd>
              </div>
            </dl>
          </div>

          <p className={styles.proofMeta}>
            <span>
              Node {summary.nodeVersions.join(", ")} ·{" "}
              {summary.platforms.join(", ")}
            </span>
            <span>Recorded {summary.latestDate}</span>
          </p>
        </section>

        <section
          className={styles.statementBand}
          aria-labelledby="recorded-vs-local"
        >
          <h2
            id="recorded-vs-local"
            className={styles.statement}
            data-reveal-item=""
          >
            <span className={styles.statementLine}>
              <span className={styles.statementMuted}>
                A recorded run only proves
              </span>
            </span>
            <span className={styles.statementLine}>
              <span className={styles.statementMuted}>what passed </span>
              <span className={styles.thereWord}>
                <span className={styles.therePlate} aria-hidden="true" />
                there
              </span>
              <span className={styles.headingDot}>.</span>
            </span>
            <span className={styles.statementLine}>
              Run it on your own machine.
            </span>
          </h2>

          <p className={styles.statementNote} data-reveal-item="">
            Each case records its Node version, OS, architecture, and{" "}
            <code>tzdata</code> (
            {summary.tzdataVersions.join(", ") || "recorded per run"}) from a
            passing run. Re-running all {summary.totalCases} tests locally never
            silently overwrites that record.
          </p>

          <div className={styles.commandLine} data-reveal-item="">
            <span className={styles.commandText}>
              <span className={styles.commandPip} aria-hidden="true" />
              <span className={styles.commandPrompt} aria-hidden="true">
                $
              </span>
              <code>pnpm corpus:verify</code>
            </span>
            <CopyButton
              value="pnpm corpus:verify"
              label="Copy"
              ariaLabel="Copy pnpm corpus:verify"
            />
          </div>

          <div className={styles.detailsWrap} data-reveal-item="">
            <ProgressiveDisclosure
              title="How isolated local runs work"
              meta="TZ only"
            >
              <p className={sys.prose}>
                Each test runs in its own isolated Node child process with only
                its declared <code>TZ</code> (or <code>Etc/UTC</code>) and basic
                OS temp variables. Parent secrets, shell settings, and{" "}
                <code>PATH</code> are left out, and empty or skipped tests fail.
              </p>
              <CodeBlock
                code={`pnpm corpus:validate
pnpm corpus:verify --case lord-howe-dst-gap`}
                label="shell"
                accent="glacier"
                tone="dark"
              />
              <p className={sys.quietNote}>
                External pull requests include contributor code. Review test
                files and imports before running them, or use a disposable VM or
                container.
              </p>
            </ProgressiveDisclosure>
          </div>
        </section>

        <section
          className={styles.ledgerSection}
          aria-labelledby="domain-ledger-heading"
        >
          <div className={styles.ledgerHeader} data-reveal-item="">
            <h2 id="domain-ledger-heading" className={styles.sectionHeading}>
              Breakdown by domain
            </h2>
            <span className={styles.ledgerMeta}>
              {summary.domainCount} domains · Node {summary.minimumNodeMajor}+
            </span>
          </div>

          <ul className={styles.domainList}>
            {summary.domains.map((domain) => (
              <li
                key={domain.id}
                className={styles.domainRow}
                data-accent={domain.accent}
                data-reveal-item=""
              >
                <Link href={domain.href} className={styles.domainLink}>
                  <span className={styles.domainGlyph}>
                    <CategoryGlyph categoryId={domain.id} />
                  </span>
                  <span className={styles.domainTitle}>{domain.title}</span>
                  <span className={styles.barTrack} aria-hidden="true">
                    <span
                      className={styles.barFill}
                      style={{
                        width: `${Math.round((domain.caseCount / maxDomainCases) * 100)}%`,
                      }}
                    />
                  </span>
                  <span className={styles.domainStats}>
                    {domain.caseCount} cases · {domain.fixtureCount} fixtures
                  </span>
                  <FaultStepIcon className={styles.domainArrow} />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <div className={styles.actions} data-reveal-item="">
          <Link href="/explore" className={sys.inlineAction}>
            <span>Explore cases</span>
            <FaultStepIcon />
          </Link>
          <Link href="/contribute" className={sys.inlineAction}>
            <span>Contribute a case</span>
            <FaultStepIcon />
          </Link>
          <Link href="/guides/content-standard" className={sys.inlineAction}>
            <span>Content standard</span>
            <FaultStepIcon />
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
