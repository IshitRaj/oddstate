import type { Metadata } from "next";
import sys from "@/components/editorial/editorial-system.module.css";
import { ExternalShiftIcon } from "@/components/oddstate-icons";
import { PageShell } from "@/components/shared/page-shell";
import { RegistrationCorners } from "@/components/shared/registration-corners";
import styles from "@/components/tools/tools-index.module.css";
import {
  ToolsStage,
  type ToolStageEntry,
} from "@/components/tools/tools-stage";
import { getCorpusVerificationSummary } from "@/lib/corpus";
import {
  agentSkillZipUrl,
  npmCliUrl,
  npmCoreUrl,
  releaseUrl,
  releaseVersion,
} from "@/lib/routes";

export const metadata: Metadata = {
  title: "Tools | Oddstate",
  description:
    "Use Oddstate in your tests, terminal, TypeScript code or coding agent.",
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
        "Inspect and download exact JSON, text and binary files without losing spaces, bytes or line endings.",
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
      scope: "npm · oddstate · works offline",
      description:
        "Search cases, check test runs and save exact fixture files straight from your terminal.",
      actionLabel: "Open CLI guide",
      prefix: "$",
      snippet: 'npx oddstate search "unicode"',
      copyValue: 'npx oddstate search "unicode"',
      accent: "bubblegum",
    },
    {
      kind: "core",
      href: "/tools/core",
      title: "Core library",
      scope: `npm · @oddstate/core · Node ${summary.minimumNodeMajor}+`,
      description:
        "Import cases, search results and exact fixture files in JavaScript or TypeScript. Works offline with zero dependencies.",
      actionLabel: "Read Core API",
      prefix: "$",
      snippet: "npm install @oddstate/core",
      copyValue: "npm install @oddstate/core",
      accent: "iris",
    },
    {
      kind: "skill",
      href: "/tools/agent-skill",
      title: "Agent skill",
      scope: `${releaseVersion} ZIP · .agents/skills`,
      description:
        "Download the skill ZIP so Codex and other coding agents can check verified edge cases while writing code.",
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
            In your tests, terminal, TypeScript code or coding agent.
          </p>
        </header>

        <ToolsStage entries={entries} />

        <div className={styles.footer} data-reveal-item="">
          <p className={sys.quietNote}>
            Oddstate <code>{releaseVersion}</code> is publicly available on npm
            and GitHub. Packages bundle the corpus snapshot and work offline on
            Node {summary.minimumNodeMajor}+.
          </p>

          <div className={styles.footerLinks}>
            <a
              href={npmCliUrl}
              className={sys.inlineAction}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>oddstate on npm</span>
              <ExternalShiftIcon />
            </a>
            <a
              href={npmCoreUrl}
              className={sys.inlineAction}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>@oddstate/core on npm</span>
              <ExternalShiftIcon />
            </a>
            <a
              href={agentSkillZipUrl}
              className={sys.inlineAction}
              download="oddstate-skill-v0.1.0.zip"
            >
              <span>Skill ZIP</span>
              <ExternalShiftIcon />
            </a>
            <a
              href={releaseUrl}
              className={sys.inlineAction}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>{releaseVersion} release</span>
              <ExternalShiftIcon />
            </a>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
