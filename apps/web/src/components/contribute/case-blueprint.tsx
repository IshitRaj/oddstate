"use client";

import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import styles from "./contribute-page.module.css";

export interface CaseBlueprintFile {
  id: "fixture" | "test" | "readme" | "metadata";
  fileName: string;
  heading: string;
  summary: string;
  tip: string;
  preview: string;
  accent: "bubblegum" | "charcoal" | "glacier" | "iris";
}

const blueprintFiles: readonly CaseBlueprintFile[] = [
  {
    id: "fixture",
    fileName: "fixtures/input.json",
    heading: "The input",
    summary:
      "Add the smallest file that causes the problem, like a tiny JSON, text, or binary file.",
    tip: "Oddstate does not format this file, so spaces and raw bytes stay the same.",
    preview: `{
  "bare": "q=a+b",
  "encoded": "q=a%2Bb"
}`,
    accent: "bubblegum",
  },
  {
    id: "test",
    fileName: "verify.test.mts",
    heading: "The test",
    summary:
      "Write a small Node test that reads your input file and checks the result.",
    tip: "Make sure the test fails if you change the input back to normal.",
    preview: `test("bare plus decodes as space", () => {
  const input = JSON.parse(readFileSync(file, "utf8"));

  assert.equal(new URLSearchParams(input.bare).get("q"), "a b");
  assert.equal(new URLSearchParams(input.encoded).get("q"), "a+b");
});`,
    accent: "charcoal",
  },
  {
    id: "readme",
    fileName: "README.md",
    heading: "The notes",
    summary:
      "Explain what went in, what came out, and why it happened in plain words.",
    tip: "Keep what the language or tool does separate from your own advice.",
    preview: `# Form query decoding turns a bare plus into a space

The form query parser replaces a bare plus with a space
before percent decoding. An encoded plus decodes to "+".

## Observed behaviour
## Application considerations`,
    accent: "glacier",
  },
  {
    id: "metadata",
    fileName: "case.json",
    heading: "The info",
    summary:
      "Add a short title, pick a topic folder, and link the official docs.",
    tip: "Leave verification empty until your test passes.",
    preview: `{
  "id": "example-case",
  "title": "Form query decoding turns a bare plus into a space",
  "category": "web-platform",
  "references": [{ "kind": "specification", "url": "..." }],
  "verification": {}
}`,
    accent: "iris",
  },
];

/**
 * Interactive preview of the four files inside an Oddstate case folder,
 * grounded in corpus/templates/example-case.
 */
export function CaseBlueprint() {
  const [activeId, setActiveId] = useState<CaseBlueprintFile["id"]>("fixture");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function handleTabKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % blueprintFiles.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + blueprintFiles.length) % blueprintFiles.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = blueprintFiles.length - 1;
    }

    if (nextIndex === null) {
      return;
    }

    event.preventDefault();
    const target = blueprintFiles[nextIndex];

    if (target) {
      setActiveId(target.id);
      tabRefs.current[nextIndex]?.focus();
    }
  }

  return (
    <section
      className={styles.blueprint}
      aria-labelledby="inside-case-heading"
      data-reveal-item=""
    >
      <div className={styles.blueprintHead}>
        <h2 id="inside-case-heading" className={styles.blueprintLabel}>
          Inside one case
        </h2>
        <p className={styles.pathCue}>
          <span>corpus/cases/</span>
          <span className={styles.pathTopic}>&lt;topic&gt;</span>
          <span>/</span>
          <span className={styles.pathCase}>&lt;your-case&gt;</span>
          <span>/</span>
        </p>
      </div>

      <div
        className={styles.fileTabs}
        role="tablist"
        aria-label="Files inside a case folder"
      >
        {blueprintFiles.map((file, index) => {
          const isActive = file.id === activeId;

          return (
            <button
              key={file.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`case-file-tab-${file.id}`}
              aria-selected={isActive}
              aria-controls={`case-file-panel-${file.id}`}
              tabIndex={isActive ? 0 : -1}
              className={styles.fileTab}
              data-accent={file.accent}
              onClick={() => setActiveId(file.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              <span className={styles.tabSwatch} aria-hidden="true" />
              <span>{file.fileName}</span>
            </button>
          );
        })}
      </div>

      <div className={styles.filePanels}>
        {blueprintFiles.map((file) => {
          const isActive = file.id === activeId;

          return (
            <div
              key={file.id}
              id={`case-file-panel-${file.id}`}
              role="tabpanel"
              aria-labelledby={`case-file-tab-${file.id}`}
              hidden={!isActive}
              className={styles.filePanel}
              data-accent={file.accent}
            >
              <div className={styles.panelExplain}>
                <p className={styles.noscriptFile}>{file.fileName}</p>
                <h3 className={styles.panelHeading}>{file.heading}</h3>
                <p className={styles.panelSummary}>{file.summary}</p>
                <p className={styles.panelTip}>{file.tip}</p>
              </div>

              <div className={styles.panelPreview}>
                <span className={styles.previewRule} aria-hidden="true" />
                <pre className={styles.previewCode}>
                  <code>{file.preview}</code>
                </pre>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
