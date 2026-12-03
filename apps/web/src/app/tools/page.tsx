import type { Metadata } from "next";
import { ProgressiveDisclosure } from "@/components/editorial/editorial-primitives";
import sys from "@/components/editorial/editorial-system.module.css";
import { CodeBlock } from "@/components/shared/code-block";
import { PageShell } from "@/components/shared/page-shell";
import { RegistrationCorners } from "@/components/shared/registration-corners";
import styles from "@/components/tools/tools-index.module.css";
import {
  ToolsStage,
  type ToolStageEntry,
} from "@/components/tools/tools-stage";
import { getCorpusVerificationSummary } from "@/lib/corpus";

export const metadata: Metadata = {
  title: "Tools | Oddstate",
  description:
    "Use Oddstate in your tests, terminal, TypeScript code, or coding agent.",
};

export default function ToolsPage() {
  const summary = getCorpusVerificationSummary();
  const countText = String(summary.totalCases);
  const countLead = countText.slice(0, -1);
  const countTail = countText.slice(-1);
  const { json, text, binary } = summary.fixtureFormats;

  const entries: readonly ToolStageEntry[] = [
    {
      kind: "fixtures",
      href: "/tools/fixtures",
      title: "Fixtures",
      scope: `${summary.totalFixtures} files · ${json} json · ${text} text · ${binary} binary`,
      description:
        "Inspect and download exact JSON, text, and binary files without losing whitespace, bytes, or line endings.",
      actionLabel: `Browse ${summary.totalFixtures} fixtures`,
      prefix: "input.json",
      snippet: '{ "dateOnly": "2024-01-15" }',
      copyValue: '{ "dateOnly": "2024-01-15" }',
      accent: "glacier",
    },
    {
      kind: "cli",
      href: "/tools/cli",
      title: "CLI",
      scope: "offline terminal · --json & raw byte export",
      description:
        "Search cases offline, inspect recorded test runs, and save exact fixture files straight from your terminal.",
      actionLabel: "Open CLI guide",
      prefix: "$",
      snippet: "oddstate fixture date-only-utc date-inputs -o date-inputs.json",
      copyValue:
        "oddstate fixture date-only-utc date-inputs -o date-inputs.json",
      accent: "bubblegum",
    },
    {
      kind: "core",
      href: "/tools/core",
      title: "Core library",
      scope: `Node ${summary.minimumNodeMajor}+ · browser search entry point`,
      description:
        "A typed JavaScript library running synchronously from an in-memory snapshot, plus a small browser search entry point.",
      actionLabel: "Read Core API",
      prefix: "ts",
      snippet:
        'import { getCase, getFixture, searchCases } from "@oddstate/core";',
      copyValue:
        'import { getCase, getFixture, searchCases } from "@oddstate/core";',
      accent: "iris",
    },
    {
      kind: "skill",
      href: "/tools/agent-skill",
      title: "Agent skill",
      scope: "local .agents/skills folder",
      description:
        "Install a local skill folder so Codex and other coding agents can check verified edge cases while writing code.",
      actionLabel: "Set up agent skill",
      prefix: "codex",
      snippet:
        "$oddstate Check whether our TextDecoder loop needs a split-chunk test.",
      copyValue:
        "$oddstate Check whether our TextDecoder loop needs a split-chunk test.",
      accent: "charcoal",
    },
  ];

  return (
    <PageShell activeRoute="tools">
      <div className={styles.page}>
        <header className={styles.stage}>
          <RegistrationCorners />

          <h1 className={styles.heading}>
            <span className={styles.headingLine}>
              <span className={styles.mask}>
                <span className={styles.rise}>
                  <span className={styles.headingLead}>Four ways to use</span>
                </span>
              </span>
            </span>
            <span className={`${styles.headingLine} ${styles.headingReturn}`}>
              <span className={styles.mask}>
                <span className={`${styles.rise} ${styles.riseReturn}`}>
                  <span className={styles.headingLead}>the same </span>
                  <span className={styles.inlineCount}>
                    <span>{countLead}</span>
                    <span className={styles.countTail}>{countTail}</span>
                  </span>{" "}
                  cases<span className={styles.headingDot}>.</span>
                </span>
              </span>
            </span>
          </h1>

          <p className={styles.lead}>
            In your tests, terminal, TypeScript code, or coding agent.
          </p>
        </header>

        <ToolsStage entries={entries} />

        <div className={styles.footer} data-reveal-item="">
          <p className={sys.quietNote}>
            <code>@oddstate/core</code> and <code>oddstate</code> are currently
            built from a local repository checkout and have not been published
            to npm yet.
          </p>

          <ProgressiveDisclosure
            title="Build from a local checkout"
            meta={`Node ${summary.minimumNodeMajor}+`}
          >
            <CodeBlock
              code={
                "pnpm install --frozen-lockfile\npnpm --filter oddstate... build\nnode packages/cli/dist/index.js --help"
              }
              label="shell"
              accent="glacier"
              tone="dark"
            />
          </ProgressiveDisclosure>
        </div>
      </div>
    </PageShell>
  );
}
