"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  FaultStepIcon,
  OddCloseIcon,
  OddSearchIcon,
} from "@/components/oddstate-icons";
import { CopyButton } from "@/components/shared/copy-button";
import { DownloadFixtureButton } from "@/components/shared/download-fixture-button";
import type { FixtureCatalogEntry } from "@/lib/corpus";
import styles from "./tools.module.css";

interface CategoryOption {
  id: string;
  title: string;
}

const emptySubscribe = () => () => {};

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

function getPreviewLines(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .filter((line) => line.trim().length > 0)
    .slice(0, 3)
    .map((line) => (line.length > 36 ? `${line.slice(0, 34)}…` : line))
    .join("\n");
}

function getBinaryPreviewBytes(hexLines: readonly string[]): string[] {
  const firstLine = hexLines[0] ?? "";
  const hexSection = firstLine.slice(6, 54).trim();
  return hexSection
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 8)
    .map((byte) => byte.toUpperCase());
}

export function FixtureExplorer({
  fixtures,
  categories,
}: {
  fixtures: readonly FixtureCatalogEntry[];
  categories: readonly CategoryOption[];
}) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [query, setQuery] = useState("");
  const [formatFilter, setFormatFilter] = useState<
    "all" | "json" | "text" | "binary"
  >("all");
  const [inputsOnly, setInputsOnly] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [showWhitespace, setShowWhitespace] = useState(false);
  const [limit, setLimit] = useState(18);
  const gridRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const trimmed = query.trim().toLowerCase();
  const filtered = fixtures.filter((item) => {
    if (formatFilter !== "all" && item.format !== formatFilter) {
      return false;
    }

    if (inputsOnly && item.role !== "input") {
      return false;
    }

    if (categoryFilter !== "all" && item.category !== categoryFilter) {
      return false;
    }

    if (trimmed.length > 0) {
      const haystack =
        `${item.caseId} ${item.caseTitle} ${item.id} ${item.file} ${item.description} ${item.categoryTitle}`.toLowerCase();

      return haystack.includes(trimmed);
    }

    return true;
  });

  const visible = filtered.slice(0, limit);
  const activeIndex = activeKey
    ? filtered.findIndex((item) => `${item.caseId}/${item.id}` === activeKey)
    : -1;
  const activeFixture = activeIndex >= 0 ? filtered[activeIndex] : undefined;
  const modalOpen = Boolean(activeFixture);

  // Arm and reveal dynamically rendered specimen cards as they scroll into view.
  useEffect(() => {
    const grid = gridRef.current;

    if (!grid) {
      return;
    }

    const cards = Array.from(
      grid.querySelectorAll<HTMLElement>("[data-specimen-reveal]"),
    );

    if (cards.length === 0) {
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion || typeof IntersectionObserver === "undefined") {
      for (const card of cards) {
        card.dataset.reveal = "visible";
      }

      return;
    }

    const pending: HTMLElement[] = [];

    for (const card of cards) {
      if (card.dataset.reveal !== "visible") {
        card.dataset.reveal = "armed";
        pending.push(card);
      }
    }

    if (pending.length === 0) {
      return;
    }

    const frames: number[] = [];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting && entry.boundingClientRect.top >= 0) {
            continue;
          }

          const target = entry.target as HTMLElement;
          const frameId = window.requestAnimationFrame(() => {
            target.dataset.reveal = "visible";
          });

          frames.push(frameId);
          observer.unobserve(target);
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -4% 0px" },
    );

    for (const card of pending) {
      observer.observe(card);
    }

    return () => {
      observer.disconnect();

      for (const frameId of frames) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [visible.length, formatFilter, inputsOnly, categoryFilter, trimmed]);

  useEffect(() => {
    if (!modalOpen) {
      return;
    }

    const opener = openerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });

    function keepFocusInDialog(event: KeyboardEvent) {
      if (event.key !== "Tab" || !dialogRef.current) {
        return;
      }

      const dialog = dialogRef.current;
      const controls = dialog.querySelectorAll<HTMLElement>(
        "a[href], button:not([disabled])",
      );
      const first = controls.item(0);
      const last = controls.item(controls.length - 1);
      const active = document.activeElement;

      if (
        !dialog.contains(active) ||
        (event.shiftKey ? active === first : active === last)
      ) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    }

    window.addEventListener("keydown", keepFocusInDialog);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", keepFocusInDialog);
      opener?.focus({ preventScroll: true });
    };
  }, [modalOpen]);

  useEffect(() => {
    if (!activeFixture) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setActiveKey(null);
      } else if (event.key === "ArrowLeft" && activeIndex > 0) {
        event.preventDefault();
        const prev = filtered[activeIndex - 1];
        if (prev) {
          setActiveKey(`${prev.caseId}/${prev.id}`);
          setShowWhitespace(false);
        }
      } else if (
        event.key === "ArrowRight" &&
        activeIndex >= 0 &&
        activeIndex < filtered.length - 1
      ) {
        event.preventDefault();
        const next = filtered[activeIndex + 1];
        if (next) {
          setActiveKey(`${next.caseId}/${next.id}`);
          setShowWhitespace(false);
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeFixture, activeIndex, filtered]);

  function openFixture(
    fixture: FixtureCatalogEntry,
    opener: HTMLButtonElement,
  ) {
    openerRef.current = opener;
    setActiveKey(`${fixture.caseId}/${fixture.id}`);
    setShowWhitespace(false);
  }

  function stepModal(delta: number) {
    const nextIndex = activeIndex + delta;
    const target = filtered[nextIndex];
    if (target) {
      setActiveKey(`${target.caseId}/${target.id}`);
      setShowWhitespace(false);
    }
  }

  const modalNode =
    isClient && activeFixture
      ? createPortal(
          <div
            ref={dialogRef}
            className={styles.modalBackdrop}
            role="dialog"
            aria-modal="true"
            aria-labelledby="fixture-modal-title"
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                setActiveKey(null);
              }
            }}
          >
            <div className={styles.modalDialog}>
              <div
                className={styles.modalTopBar}
                data-format={activeFixture.format}
                aria-hidden="true"
              />

              <div className={styles.modalHeader}>
                <div className={styles.modalTitleGroup}>
                  <h2 id="fixture-modal-title" className={styles.modalFilename}>
                    {activeFixture.file}
                  </h2>
                  <div className={styles.modalMetaLine}>
                    <span>{activeFixture.format}</span>
                    <span>·</span>
                    <span>{activeFixture.role}</span>
                    <span>·</span>
                    <span>
                      {activeFixture.byteLength}{" "}
                      {activeFixture.byteLength === 1 ? "byte" : "bytes"}
                    </span>
                    {activeFixture.lineEndingLabel === "CRLF" ? (
                      <>
                        <span>·</span>
                        <span>CRLF</span>
                      </>
                    ) : null}
                  </div>
                </div>

                <button
                  ref={closeRef}
                  type="button"
                  className={styles.modalCloseBtn}
                  onClick={() => setActiveKey(null)}
                  aria-label="Close fixture details"
                >
                  <OddCloseIcon />
                </button>
              </div>

              <div className={styles.modalBody}>
                <div className={styles.modalContext}>
                  <p className={styles.modalDesc}>
                    {activeFixture.description}
                  </p>
                  <Link
                    href={activeFixture.caseHref}
                    className={styles.modalCaseLink}
                    onClick={() => setActiveKey(null)}
                  >
                    <span>{activeFixture.caseTitle}</span>
                    <FaultStepIcon />
                  </Link>
                </div>

                <div className={styles.modalPayloadStage}>
                  <div className={styles.modalPayloadBar}>
                    <span className={styles.modalPayloadLabel}>
                      {activeFixture.format === "binary"
                        ? "Hex & ASCII bytes"
                        : "Original file contents"}
                    </span>
                    <div className={styles.modalPayloadActions}>
                      {activeFixture.hasSpecialWhitespace &&
                      activeFixture.textContent !== null ? (
                        <button
                          type="button"
                          className={styles.modalToggleBtn}
                          data-active={showWhitespace}
                          onClick={() => setShowWhitespace((prev) => !prev)}
                        >
                          {showWhitespace ? "Raw" : "Show whitespace"}
                        </button>
                      ) : null}
                      <CopyButton
                        value={
                          activeFixture.format === "binary"
                            ? activeFixture.hexLines.join("\n")
                            : (activeFixture.textContent ?? "")
                        }
                        label={
                          activeFixture.format === "binary"
                            ? "Copy hex"
                            : "Copy"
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

                  <pre className={styles.modalPre}>
                    <code>
                      {activeFixture.format === "binary"
                        ? activeFixture.hexLines.join("\n")
                        : showWhitespace && activeFixture.textContent !== null
                          ? visualizeWhitespace(activeFixture.textContent)
                          : (activeFixture.textContent ?? "")}
                    </code>
                  </pre>
                </div>

                <p className={styles.modalDesc}>
                  If your CLI version lacks this fixture, download it here.
                </p>
                <div className={styles.modalCliStrip}>
                  <code className={styles.modalCliCode}>
                    oddstate fixture {activeFixture.caseId} {activeFixture.id}{" "}
                    -o {activeFixture.file}
                  </code>
                  <CopyButton
                    value={`oddstate fixture ${activeFixture.caseId} ${activeFixture.id} -o ${activeFixture.file}`}
                    label="Copy CLI"
                    ariaLabel="Copy CLI export command"
                  />
                </div>
              </div>

              <div className={styles.modalFooter}>
                <button
                  type="button"
                  className={styles.modalNavBtn}
                  disabled={activeIndex <= 0}
                  onClick={() => stepModal(-1)}
                >
                  ← Previous
                </button>
                <span className={styles.modalNavCount}>
                  {activeIndex + 1} / {filtered.length}
                </span>
                <button
                  type="button"
                  className={styles.modalNavBtn}
                  disabled={activeIndex >= filtered.length - 1}
                  onClick={() => stepModal(1)}
                >
                  Next →
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div>
      <div className={styles.fixtureSearchBar}>
        <OddSearchIcon className={styles.fixtureSearchIcon} />
        <input
          type="search"
          className={styles.fixtureSearchInput}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setLimit(18);
          }}
          placeholder="Search fixtures, cases or files…"
          aria-label="Filter fixtures"
        />
      </div>

      <div className={styles.fixtureControlsRow}>
        <div
          className={styles.formatTabs}
          role="group"
          aria-label="Filter by format"
        >
          {(["all", "json", "text", "binary"] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              className={styles.formatTab}
              data-active={formatFilter === fmt}
              aria-pressed={formatFilter === fmt}
              onClick={() => {
                setFormatFilter(fmt);
                setLimit(18);
              }}
            >
              {fmt === "all" ? "All" : fmt.toUpperCase()}
            </button>
          ))}
        </div>

        <div className={styles.formatSecondary}>
          <button
            type="button"
            className={styles.minimalToggle}
            data-active={inputsOnly}
            aria-pressed={inputsOnly}
            onClick={() => {
              setInputsOnly((prev) => !prev);
              setLimit(18);
            }}
          >
            Inputs only
          </button>

          <select
            className={styles.minimalSelect}
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setLimit(18);
            }}
            aria-label="Filter fixtures by domain"
          >
            <option value="all">All domains</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.title}
              </option>
            ))}
          </select>

          <span className={styles.fixtureCountLine}>
            {filtered.length} {filtered.length === 1 ? "file" : "files"}
          </span>
        </div>
      </div>

      {visible.length === 0 ? (
        <p style={{ padding: "40px 0", color: "var(--color-muted)" }}>
          No files match that filter. Try clearing the search or picking a
          different format.
        </p>
      ) : (
        <div className={styles.specimenGrid} ref={gridRef}>
          {visible.map((fixture, index) => {
            const key = `${fixture.caseId}/${fixture.id}`;
            const bytePreview =
              fixture.format === "binary"
                ? getBinaryPreviewBytes(fixture.hexLines)
                : [];

            return (
              <button
                key={key}
                type="button"
                className={styles.specimenCard}
                data-format={fixture.format}
                data-specimen-reveal=""
                style={{ ["--card-col" as string]: index % 3 }}
                onClick={(event) => openFixture(fixture, event.currentTarget)}
              >
                <span className={styles.specimenTop}>
                  <span className={styles.specimenFile}>{fixture.file}</span>
                  <span className={styles.specimenBytes}>
                    {fixture.byteLength} B
                  </span>
                </span>

                {fixture.format === "binary" ? (
                  <span className={styles.specimenByteChips} aria-hidden="true">
                    {bytePreview.map((byte, index) => (
                      <span
                        key={`${key}-b-${index}`}
                        className={styles.specimenByteChip}
                      >
                        {byte}
                      </span>
                    ))}
                  </span>
                ) : (
                  <span className={styles.specimenPeek} aria-hidden="true">
                    {getPreviewLines(fixture.textContent ?? "")}
                  </span>
                )}

                <span className={styles.specimenCase}>{fixture.caseTitle}</span>
              </button>
            );
          })}
        </div>
      )}

      {limit < filtered.length ? (
        <button
          type="button"
          className={styles.loadMoreBtn}
          onClick={() => setLimit((prev) => prev + 18)}
        >
          Show more ({filtered.length - limit} left)
        </button>
      ) : null}

      {modalNode}
    </div>
  );
}
