"use client";

import Link from "next/link";
import { useState } from "react";
import { ExternalShiftIcon, FaultStepIcon } from "@/components/oddstate-icons";
import { CopyButton } from "@/components/shared/copy-button";
import { DownloadFixtureButton } from "@/components/shared/download-fixture-button";
import type { SerializedFixture } from "@/lib/corpus";
import styles from "./case-page.module.css";

type BenchTab = "fixtures" | "reproducer" | "evidence" | "usage";

interface EvidenceSummary {
  date: string;
  nodeVersion: string;
  platform: string;
  architecture: string;
  minimumMajor: number;
  timeZone?: string | undefined;
  tzdataVersion?: string | undefined;
  notes?: string | undefined;
}

function visualizeWhitespace(text: string): string {
  return text
    .replace(/\uFEFF/g, "[BOM]")
    .replace(/\r\n/g, "␍␊\n")
    .replace(/\t/g, "→   ")
    .replace(/\u00A0/g, "[NBSP]")
    .replace(/\u200B/g, "[ZWSP]")
    .replace(/\u180E/g, "[MVS]")
    .replace(/ /g, "·");
}

function formatByteCount(bytes: number): string {
  return `${bytes} ${bytes === 1 ? "byte" : "bytes"}`;
}

/**
 * Progressive workbench keeping complete fixtures, reproducer test,
 * verification details and CLI/Core snippets neatly tucked until needed.
 */
export function CaseDetailBench({
  caseId,
  fixtures,
  reproducerSource,
  reproducerCommand,
  githubUrl,
  evidence,
}: {
  caseId: string;
  fixtures: readonly SerializedFixture[];
  reproducerSource: string;
  reproducerCommand: string;
  githubUrl: string;
  evidence: EvidenceSummary;
}) {
  const [activeTab, setActiveTab] = useState<BenchTab>("fixtures");
  const [selectedFixtureId, setSelectedFixtureId] = useState(
    fixtures[0]?.id ?? "",
  );
  const [showWhitespace, setShowWhitespace] = useState(false);

  const activeFixture =
    fixtures.find((item) => item.id === selectedFixtureId) ?? fixtures[0];

  const fixtureCopyPayload =
    activeFixture?.format === "binary"
      ? activeFixture.hexLines.join("\n")
      : (activeFixture?.textContent ?? "");

  const fixtureDisplay =
    activeFixture?.format === "binary"
      ? activeFixture.hexLines.join("\n")
      : showWhitespace && activeFixture?.textContent !== null
        ? visualizeWhitespace(activeFixture?.textContent ?? "")
        : (activeFixture?.textContent ?? "");

  const primaryFixture =
    fixtures.find((item) => item.role === "input") ?? fixtures[0];
  const cliShow = `oddstate show ${caseId}`;
  const cliExport = primaryFixture
    ? `oddstate fixture ${caseId} ${primaryFixture.id} -o ${primaryFixture.file}`
    : `oddstate show ${caseId}`;
  const coreSnippet = primaryFixture
    ? `import { getCase, getFixture } from "@oddstate/core";\n\nconst edgeCase = getCase("${caseId}");\nconst fixture = getFixture("${caseId}", "${primaryFixture.id}");`
    : `import { getCase } from "@oddstate/core";\n\nconst edgeCase = getCase("${caseId}");`;

  const tabs: ReadonlyArray<{ id: BenchTab; label: string; count?: number }> = [
    { id: "fixtures", label: "Fixtures", count: fixtures.length },
    { id: "reproducer", label: "Test" },
    { id: "evidence", label: "Verification" },
    { id: "usage", label: "Use in code" },
  ];

  const showEncodingMeta =
    activeFixture?.format === "binary" ||
    activeFixture?.lineEndingLabel === "CRLF" ||
    activeFixture?.hasSpecialWhitespace;

  return (
    <section
      id="case-bench"
      className={styles.bench}
      aria-label="Case fixtures, test and verification"
      data-reveal-item=""
    >
      <div className={styles.benchTabBar} role="tablist">
        {tabs.map((tab) => {
          const isSelected = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`bench-tab-${tab.id}`}
              aria-selected={isSelected}
              aria-controls={`bench-panel-${tab.id}`}
              className={styles.benchTab}
              onClick={() => setActiveTab(tab.id)}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined ? (
                <span className={styles.benchTabCount}>{tab.count}</span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Fixtures */}
      <div
        id="bench-panel-fixtures"
        role="tabpanel"
        aria-labelledby="bench-tab-fixtures"
        hidden={activeTab !== "fixtures"}
        className={styles.benchPanel}
      >
        {activeFixture ? (
          <>
            <div className={styles.fixtureBar}>
              <div
                className={styles.fixtureFileList}
                role="group"
                aria-label="Select fixture file"
              >
                {fixtures.map((fixture) => (
                  <button
                    key={fixture.id}
                    type="button"
                    className={styles.fixtureFileBtn}
                    data-active={fixture.id === activeFixture.id}
                    aria-pressed={fixture.id === activeFixture.id}
                    onClick={() => {
                      setSelectedFixtureId(fixture.id);
                      setShowWhitespace(false);
                    }}
                  >
                    {fixture.file}
                  </button>
                ))}
              </div>

              <div className={styles.fixtureQuickActions}>
                {activeFixture.hasSpecialWhitespace &&
                activeFixture.textContent !== null ? (
                  <button
                    type="button"
                    className={styles.subtleToggle}
                    data-active={showWhitespace}
                    onClick={() => setShowWhitespace((prev) => !prev)}
                  >
                    {showWhitespace ? "Raw" : "Show whitespace"}
                  </button>
                ) : null}
                <CopyButton
                  value={fixtureCopyPayload}
                  label={
                    activeFixture.format === "binary" ? "Copy hex" : "Copy"
                  }
                  ariaLabel={
                    activeFixture.format === "binary"
                      ? `Copy hex for ${activeFixture.file}`
                      : `Copy ${activeFixture.file}`
                  }
                />
                <DownloadFixtureButton
                  filename={activeFixture.file}
                  base64Content={activeFixture.base64Content}
                  format={activeFixture.format}
                />
              </div>
            </div>

            <p className={styles.fixtureCaption}>
              {activeFixture.description}
              {showEncodingMeta ? (
                <span className={styles.fixtureStats}>
                  {formatByteCount(activeFixture.byteLength)}
                  {activeFixture.lineEndingLabel === "CRLF" ? " · CRLF" : ""}
                </span>
              ) : null}
            </p>

            <pre className={styles.fixturePre}>
              <code>{fixtureDisplay}</code>
            </pre>
          </>
        ) : null}
      </div>

      {/* Test / Reproducer */}
      <div
        id="bench-panel-reproducer"
        role="tabpanel"
        aria-labelledby="bench-tab-reproducer"
        hidden={activeTab !== "reproducer"}
        className={styles.benchPanel}
      >
        <div className={styles.reproTop}>
          <div className={styles.reproCmdLine}>
            <span className={styles.reproPrompt} aria-hidden="true">
              $
            </span>
            <code>{reproducerCommand}</code>
          </div>
          <div className={styles.fixtureQuickActions}>
            <CopyButton
              value={reproducerCommand}
              label="Copy"
              ariaLabel="Copy verification command"
            />
            <a
              className={styles.subtleExternalLink}
              href={`${githubUrl}/verify.test.mts`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>GitHub</span>
              <ExternalShiftIcon />
            </a>
          </div>
        </div>

        <div className={styles.darkCodePlate}>
          <div className={styles.darkCodeTop}>
            <span className={styles.darkCodePath}>verify.test.mts</span>
            <CopyButton
              value={reproducerSource}
              tone="dark"
              label="Copy"
              ariaLabel="Copy verify.test.mts"
            />
          </div>
          <pre className={styles.darkCodePre}>
            <code>{reproducerSource}</code>
          </pre>
        </div>
      </div>

      {/* Verification */}
      <div
        id="bench-panel-evidence"
        role="tabpanel"
        aria-labelledby="bench-tab-evidence"
        hidden={activeTab !== "evidence"}
        className={styles.benchPanel}
      >
        <div className={styles.evidencePlate}>
          <div className={styles.evidenceInner}>
            <div className={styles.evidenceHead}>
              <span className={styles.evidenceStatus}>Passed</span>
              <span className={styles.evidenceDate}>{evidence.date}</span>
            </div>

            <dl className={styles.evidenceGrid}>
              <div>
                <dt>Node</dt>
                <dd>v{evidence.nodeVersion}</dd>
              </div>
              <div>
                <dt>Platform</dt>
                <dd>
                  {evidence.platform} {evidence.architecture}
                </dd>
              </div>
              <div>
                <dt>Requires</dt>
                <dd>Node {evidence.minimumMajor}+</dd>
              </div>
              {evidence.timeZone ? (
                <div>
                  <dt>Time zone</dt>
                  <dd>{evidence.timeZone}</dd>
                </div>
              ) : null}
              {evidence.tzdataVersion ? (
                <div>
                  <dt>tzdata</dt>
                  <dd>{evidence.tzdataVersion}</dd>
                </div>
              ) : null}
            </dl>

            {evidence.notes ? (
              <p className={styles.evidenceNote}>{evidence.notes}</p>
            ) : null}

            <Link href="/verification" className={styles.evidenceLink}>
              <span>How verification works</span>
              <FaultStepIcon />
            </Link>
          </div>
        </div>
      </div>

      {/* Use in code */}
      <div
        id="bench-panel-usage"
        role="tabpanel"
        aria-labelledby="bench-tab-usage"
        hidden={activeTab !== "usage"}
        className={styles.benchPanel}
      >
        <div className={styles.usageRows}>
          <p className={styles.fixtureCaption}>
            Use an Oddstate release that includes this case and its fixtures.
          </p>
          <div className={styles.usageItem}>
            <div className={styles.usageHead}>
              <span className={styles.usageLabel}>Show this case</span>
              <CopyButton
                value={cliShow}
                ariaLabel="Copy oddstate show command"
              />
            </div>
            <pre className={styles.usageCode}>
              <code>{cliShow}</code>
            </pre>
          </div>

          <div className={styles.usageItem}>
            <div className={styles.usageHead}>
              <span className={styles.usageLabel}>Save fixture</span>
              <CopyButton
                value={cliExport}
                ariaLabel="Copy oddstate fixture command"
              />
            </div>
            <pre className={styles.usageCode}>
              <code>{cliExport}</code>
            </pre>
          </div>

          <div className={styles.usageItem}>
            <div className={styles.usageHead}>
              <span className={styles.usageLabel}>Core library</span>
              <CopyButton
                value={coreSnippet}
                ariaLabel="Copy @oddstate/core code snippet"
              />
            </div>
            <pre className={styles.usageCode}>
              <code>{coreSnippet}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
