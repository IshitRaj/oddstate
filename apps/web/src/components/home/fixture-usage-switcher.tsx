"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";

import { FaultStepIcon } from "@/components/oddstate-icons";
import styles from "./fixture-transfer.module.css";

export type UsageInterfaceId = "fixtures" | "cli" | "core";

export interface UsageInterfaceEntry {
  id: UsageInterfaceId;
  title: string;
  description: string;
  prefix: string;
  snippet: string;
  copyValue: string;
  linkLabel: string;
  linkHref: string;
  accent: "glacier" | "bubblegum" | "iris";
  icon: ReactNode;
}

function CopyGlyph({ className }: { className?: string | undefined }) {
  return (
    <svg
      className={className}
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <rect x="4.5" y="4.5" width="7.5" height="7.5" />
      <path d="M9.5 4.5V2H2v7.5h2.5" />
    </svg>
  );
}

function CopiedCheckGlyph({ className }: { className?: string | undefined }) {
  return (
    <svg
      className={className}
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <path d="m2.6 7.4 2.8 2.8 6-6.2" />
    </svg>
  );
}

export function FixtureUsageSwitcher({
  entries,
}: {
  entries: readonly [
    UsageInterfaceEntry,
    UsageInterfaceEntry,
    UsageInterfaceEntry,
  ];
}) {
  const [activeId, setActiveId] = useState<UsageInterfaceId>("fixtures");
  const [hasSwitched, setHasSwitched] = useState(false);
  const [copiedId, setCopiedId] = useState<UsageInterfaceId | null>(null);
  const detailStripRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const copyTimerRef = useRef<number | null>(null);

  const activeEntry =
    entries.find((entry) => entry.id === activeId) ?? entries[0];

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  function handleSelect(nextId: UsageInterfaceId) {
    if (
      nextId !== activeId &&
      detailStripRef.current?.dataset.reveal === "visible"
    ) {
      setHasSwitched(true);
    }

    setActiveId(nextId);
  }

  function handleTabKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % entries.length;
    } else if (event.key === "ArrowLeft") {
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
      if (
        target.id !== activeId &&
        detailStripRef.current?.dataset.reveal === "visible"
      ) {
        setHasSwitched(true);
      }

      setActiveId(target.id);
      tabRefs.current[nextIndex]?.focus();
    }
  }

  async function handleCopy(entry: UsageInterfaceEntry) {
    if (typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }

    try {
      await navigator.clipboard.writeText(entry.copyValue);
      setCopiedId(entry.id);

      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }

      copyTimerRef.current = window.setTimeout(() => {
        setCopiedId(null);
      }, 1800);
    } catch {
      // Clipboard writes can be declined by browser permissions; leave state quiet.
    }
  }

  return (
    <>
      <div className={styles.tracksBand} data-reveal-item="">
        <span className={styles.bandRule} aria-hidden="true" />

        <div
          className={styles.tracks}
          role="tablist"
          aria-label="Ways to use Oddstate in your project"
        >
          {entries.map((entry, index) => {
            const isActive = entry.id === activeEntry.id;

            return (
              <div
                key={entry.id}
                className={styles.trackSlot}
                style={{ ["--track-index" as string]: index }}
              >
                <button
                  ref={(element) => {
                    tabRefs.current[index] = element;
                  }}
                  id={`usage-tab-${entry.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`usage-panel-${entry.id}`}
                  tabIndex={isActive ? 0 : -1}
                  className={styles.trackButton}
                  data-active={isActive}
                  onClick={() => handleSelect(entry.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                >
                  <span className={styles.activeRule} aria-hidden="true" />
                  <span className={styles.emblemFrame}>{entry.icon}</span>
                  <span className={styles.trackTitle}>{entry.title}</span>
                  <span className={styles.trackDescription}>
                    {entry.description}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        <p className={styles.mobileDescription}>{activeEntry.description}</p>
      </div>

      {/* Render all three panels into static HTML so search crawlers and no-JS visitors receive every example and link. */}
      <div
        ref={detailStripRef}
        id="usage-detail-panel"
        className={styles.detailStrip}
        data-reveal-item=""
      >
        <span className={styles.detailRuleTop} aria-hidden="true" />

        {entries.map((entry) => {
          const isActive = entry.id === activeEntry.id;
          const isCopied = copiedId === entry.id;

          return (
            <div
              key={entry.id}
              id={`usage-panel-${entry.id}`}
              role="tabpanel"
              aria-labelledby={`usage-tab-${entry.id}`}
              hidden={!isActive}
              className={styles.detailContent}
              data-switched={hasSwitched}
            >
              <div className={styles.snippetReveal}>
                <div className={styles.snippetGroup}>
                  <span
                    className={styles.accentSquare}
                    data-accent={entry.accent}
                    aria-hidden="true"
                  />
                  <span className={styles.snippetPrefix}>{entry.prefix}</span>
                  <code className={styles.snippetCode}>{entry.snippet}</code>
                </div>
              </div>

              <div className={styles.actionsReveal}>
                <div className={styles.detailActions}>
                  <button
                    type="button"
                    className={styles.copyButton}
                    onClick={() => {
                      void handleCopy(entry);
                    }}
                    aria-label={
                      isCopied
                        ? `Copied ${entry.title} example`
                        : `Copy ${entry.title} example`
                    }
                  >
                    {isCopied ? (
                      <CopiedCheckGlyph className={styles.copyIcon} />
                    ) : (
                      <CopyGlyph className={styles.copyIcon} />
                    )}
                    <span>{isCopied ? "Copied" : "Copy"}</span>
                  </button>

                  <span className={styles.actionDivider} aria-hidden="true" />

                  <Link
                    className={styles.docsLink}
                    href={entry.linkHref}
                    aria-label={entry.linkLabel}
                  >
                    <span>{entry.linkLabel}</span>
                    <FaultStepIcon className={styles.docsIcon} />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}

        <span className={styles.detailRuleBottom} aria-hidden="true" />

        <output className={styles.srOnly} aria-live="polite" aria-atomic="true">
          {copiedId === activeEntry.id
            ? `Copied ${activeEntry.copyValue} to clipboard.`
            : ""}
        </output>
      </div>
    </>
  );
}
