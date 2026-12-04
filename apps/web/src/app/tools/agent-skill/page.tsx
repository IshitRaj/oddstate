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
import { releaseUrl } from "@/lib/routes";

import { staticPageMetadata } from "@/lib/seo";

export const metadata = staticPageMetadata("/tools/agent-skill");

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
            Download the Oddstate skill so Codex and other coding agents can
            check verified edge cases and save exact test fixtures offline on
            Node 24+.
          </p>
        </header>

        <SteppedDivider />

        <div className={sys.articleFlow}>
          <section className={sys.editorialSection}>
            <h2 className={sys.sectionTitle} data-reveal-item="">
              Download the skill
            </h2>
            <p className={sys.prose} data-reveal-item="">
              Under Assets in the latest GitHub release, download the Oddstate
              skill ZIP. Use the SHA256SUMS file from the same release to verify
              your download.
            </p>
            <div className={styles.skillDownloadRow} data-reveal-item="">
              <a href={releaseUrl} className={styles.skillDownloadBtn}>
                <span>Get the skill ZIP on GitHub</span>
                <FaultStepIcon />
              </a>
            </div>
          </section>

          <section className={sys.editorialSection}>
            <h2 className={sys.sectionTitle} data-reveal-item="">
              Unzip into your skills folder
            </h2>
            <p className={sys.prose} data-reveal-item="">
              Extract the <code>oddstate/</code> folder from the ZIP into{" "}
              <code>.agents/skills/</code> inside your project, or into{" "}
              <code>~/.agents/skills/</code> to use it across all projects. Run
              the example from your project root. Replace the example ZIP
              filename with the path to your download.
            </p>
            <CodeBlock
              code={
                'mkdir -p .agents/skills\nunzip "/path/to/oddstate-skill.zip" -d .agents/skills'
              }
              label="shell"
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
              Mention <code>$oddstate</code> in Codex when working with dates,
              UTF-8, SQL or URLs, or test the bundled script directly from your
              terminal:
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
                To update to a newer release, download the latest ZIP from
                GitHub, move your existing <code>oddstate/</code> folder aside
                and extract the new one so the script and corpus snapshot stay
                in sync.
              </p>
              <p className={sys.prose}>
                You can also verify the ZIP checksum against{" "}
                <code>SHA256SUMS</code> on the{" "}
                <a href={releaseUrl} target="_blank" rel="noopener noreferrer">
                  GitHub release page <ExternalShiftIcon />
                </a>
                . An empty search only covers the installed snapshot. See the{" "}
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
