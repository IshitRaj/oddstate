import type { Metadata } from "next";
import Link from "next/link";
import {
  BackLink,
  ProgressiveDisclosure,
  SteppedDivider,
} from "@/components/editorial/editorial-primitives";
import sys from "@/components/editorial/editorial-system.module.css";
import { ExternalShiftIcon, FaultStepIcon } from "@/components/oddstate-icons";
import { CodeBlock } from "@/components/shared/code-block";
import { PageShell } from "@/components/shared/page-shell";
import styles from "@/components/tools/tools.module.css";

export const metadata: Metadata = {
  title: "Agent skill | Oddstate",
  description:
    "Install the local Oddstate skill so Codex and other coding agents can look up edge cases and save fixtures offline.",
};

export default function AgentSkillToolPage() {
  return (
    <PageShell activeRoute="tools">
      <div className={sys.pageNarrow}>
        <BackLink href="/tools" label="Tools" />

        <header data-reveal-item="">
          <h1 className={sys.displayTitle}>
            Oddstate for{" "}
            <span className={sys.glacierUnderline}>coding agents</span>
            <span className={sys.irisPeriod}>.</span>
          </h1>
          <p className={sys.lead}>
            Copy a local skill folder into your project so Codex and other
            coding agents can check verified edge cases and save exact test
            fixtures offline with Node 24+.
          </p>
        </header>

        <SteppedDivider />

        <div className={sys.articleFlow}>
          <section className={sys.editorialSection}>
            <h2 className={sys.sectionTitle} data-reveal-item="">
              Prepare the checkout
            </h2>
            <p className={sys.prose} data-reveal-item="">
              From a trusted Oddstate checkout on Node 24 or newer, install the
              workspace dependencies. The installer checks every case before
              building the snapshot.
            </p>
            <CodeBlock
              code={"pnpm install --frozen-lockfile"}
              label="Oddstate checkout"
              accent="iris"
              reveal
            />
          </section>

          <section className={sys.editorialSection}>
            <h2 className={sys.sectionTitle} data-reveal-item="">
              Install the skill
            </h2>
            <p className={sys.prose} data-reveal-item="">
              Run the installer from the project where you want to use it. Codex
              picks up <code>.agents/skills</code> per project, or{" "}
              <code>~/.agents/skills</code> for all projects.
            </p>
            <CodeBlock
              code='node "/path/to/Oddstate/scripts/install-oddstate-skill.mts" .agents/skills'
              prompt="$"
              accent="glacier"
              wrap
              reveal
            />
          </section>

          <section className={sys.editorialSection}>
            <h2 className={sys.sectionTitle} data-reveal-item="">
              Use it while coding
            </h2>
            <p className={sys.prose} data-reveal-item="">
              Mention <code>$oddstate</code> in Codex when working near dates,
              UTF-8, SQL, or URLs, or call the installed script from your shell:
            </p>
            <CodeBlock
              code="$oddstate Check whether our TextDecoder loop needs a split-chunk regression test."
              label="Codex"
              accent="bubblegum"
              wrap
              reveal
            />
            <CodeBlock
              code={`node .agents/skills/oddstate/scripts/oddstate.mjs search "TextDecoder split chunks" --json
node .agents/skills/oddstate/scripts/oddstate.mjs show utf8-split-sequence --json`}
              label="Shell"
              accent="iris"
              tone="dark"
              wrap
              reveal
            />
          </section>

          <section className={sys.editorialSection}>
            <ProgressiveDisclosure title="Updating the skill & limits" reveal>
              <p className={sys.prose}>
                Each install is a standalone copy and will not overwrite an
                existing <code>oddstate</code> folder. To update after pulling
                changes, rebuild the CLI, move the old folder aside, and run the
                installer again.
              </p>
              <p className={sys.prose}>
                An empty search only means the installed snapshot has no match.
                See the{" "}
                <a
                  href="https://agentskills.io/specification"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Agent Skills specification
                </a>{" "}
                <ExternalShiftIcon /> and{" "}
                <a
                  href="https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Codex local skill guide
                </a>{" "}
                <ExternalShiftIcon />.
              </p>
            </ProgressiveDisclosure>
          </section>
        </div>

        <nav
          className={styles.nextToolRow}
          aria-label="Adjacent tools"
          data-reveal-item=""
        >
          <Link href="/tools/core" className={sys.inlineAction}>
            <span>Core library</span>
            <FaultStepIcon />
          </Link>
          <Link href="/explore" className={sys.inlineAction}>
            <span>Explore cases</span>
            <FaultStepIcon />
          </Link>
        </nav>
      </div>
    </PageShell>
  );
}
