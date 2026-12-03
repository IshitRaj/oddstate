"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { FaultStepIcon } from "@/components/oddstate-icons";
import { CopyButton } from "@/components/shared/copy-button";
import { ToolEmblem, type ToolKind } from "./tool-emblems";
import styles from "./tools-index.module.css";

export interface ToolStageEntry {
  kind: ToolKind;
  href: string;
  title: string;
  scope: string;
  description: string;
  actionLabel: string;
  prefix: string;
  snippet: string;
  copyValue: string;
  accent: "glacier" | "bubblegum" | "iris" | "charcoal";
}

/**
 * Interactive monumental tool selector: one focused tool at a time with
 * full server-rendered panels for no-JS progressive enhancement.
 */
export function ToolsStage({
  entries,
}: {
  entries: readonly ToolStageEntry[];
}) {
  const [activeKind, setActiveKind] = useState<ToolKind>(
    entries[0]?.kind ?? "fixtures",
  );
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function handleTabKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let nextIndex: number | null = null;

    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = (index + 1) % entries.length;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = (index - 1 + entries.length) % entries.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = entries.length - 1;
    }

    if (nextIndex === null) {
      return;
    }

    event.preventDefault();
    const target = entries[nextIndex];

    if (target) {
      setActiveKind(target.kind);
      tabRefs.current[nextIndex]?.focus();
    }
  }

  return (
    <section
      className={styles.stageGrid}
      aria-label="Oddstate tools"
      data-reveal-item=""
    >
      <div
        className={styles.selector}
        role="tablist"
        aria-label="Choose a tool"
      >
        {entries.map((entry, index) => {
          const isActive = entry.kind === activeKind;

          return (
            <button
              key={entry.kind}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`tool-tab-${entry.kind}`}
              aria-selected={isActive}
              aria-controls={`tool-panel-${entry.kind}`}
              tabIndex={isActive ? 0 : -1}
              className={styles.selectorItem}
              data-accent={entry.accent}
              onClick={() => setActiveKind(entry.kind)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              <span className={styles.selectorBar} aria-hidden="true" />
              <span className={styles.selectorLabel}>{entry.title}</span>
            </button>
          );
        })}
      </div>

      <div className={styles.panels}>
        {entries.map((entry) => {
          const isActive = entry.kind === activeKind;

          return (
            <div
              key={entry.kind}
              id={`tool-panel-${entry.kind}`}
              role="tabpanel"
              aria-labelledby={`tool-tab-${entry.kind}`}
              hidden={!isActive}
              className={styles.panel}
              data-accent={entry.accent}
            >
              <span className={styles.panelRule} aria-hidden="true" />

              <div className={styles.panelHead}>
                <ToolEmblem kind={entry.kind} className={styles.panelEmblem} />
                <div className={styles.panelMeta}>
                  <h2 className={styles.noscriptTitle}>{entry.title}</h2>
                  <span className={styles.panelScope}>{entry.scope}</span>
                </div>
              </div>

              <p className={styles.panelDesc}>{entry.description}</p>

              <div className={styles.snippetLine}>
                <div className={styles.snippetBody}>
                  <span className={styles.snippetPrefix} aria-hidden="true">
                    {entry.prefix}
                  </span>
                  <code className={styles.snippetCode}>{entry.snippet}</code>
                </div>
                <CopyButton
                  value={entry.copyValue}
                  label="Copy"
                  ariaLabel={`Copy ${entry.title} snippet`}
                />
              </div>

              <Link href={entry.href} className={styles.panelAction}>
                <span>{entry.actionLabel}</span>
                <FaultStepIcon />
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
