"use client";

import { useState } from "react";
import type { ReactNode } from "react";

import type { EmojiLengthSpecimen } from "./specimen-data";
import styles from "./specimen-bench.module.css";

type MeasureView = "grapheme" | "codePoints" | "codeUnits";

function BranchLines({ activeView }: { activeView: MeasureView | null }) {
  return (
    <div className={styles.branchField} data-reveal-item="" aria-hidden="true">
      <svg
        className={styles.branches}
        data-active={activeView ?? "none"}
        viewBox="0 0 600 72"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          className={styles.branchBase}
          d="M300 0V72M87 72V36H513V72"
          stroke="currentColor"
          strokeWidth="1.25"
          vectorEffect="non-scaling-stroke"
        />
        <path
          className={`${styles.branchActive} ${styles.branchGrapheme}`}
          d="M300 0V36H87V72"
          strokeWidth="1.75"
          vectorEffect="non-scaling-stroke"
        />
        <path
          className={`${styles.branchActive} ${styles.branchCodePoints}`}
          d="M300 0V72"
          strokeWidth="1.75"
          vectorEffect="non-scaling-stroke"
        />
        <path
          className={`${styles.branchActive} ${styles.branchCodeUnits}`}
          d="M300 0V36H513V72"
          strokeWidth="1.75"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <span
        className={`${styles.branchNode} ${styles.nodeCenter}`}
        data-tone={activeView ?? "rest"}
      />
      <span
        className={`${styles.branchNode} ${styles.nodeLeft}`}
        data-lit={activeView === "grapheme"}
      />
      <span
        className={`${styles.branchNode} ${styles.nodeMiddle}`}
        data-lit={activeView === "codePoints"}
      />
      <span
        className={`${styles.branchNode} ${styles.nodeRight}`}
        data-lit={activeView === "codeUnits"}
      />
    </div>
  );
}

export function SpecimenDiagram({
  specimen,
  caseLink,
}: {
  specimen: EmojiLengthSpecimen;
  caseLink: ReactNode;
}) {
  const [hoveredView, setHoveredView] = useState<MeasureView | null>(null);
  const [pinnedView, setPinnedView] = useState<MeasureView | null>(null);
  const activeView = pinnedView ?? hoveredView;

  function handleBlockClick(view: MeasureView) {
    if (pinnedView === view) {
      setPinnedView(null);
      setHoveredView(null);
      return;
    }

    setPinnedView(view);
  }

  function handleStageReset() {
    setPinnedView(null);
    setHoveredView(null);
  }

  return (
    <>
      <div
        className={styles.diagram}
        data-view={activeView ?? "rest"}
        onMouseLeave={() => setHoveredView(null)}
      >
        <div
          className={styles.specimenStage}
          data-reveal-item=""
          data-expanded={
            activeView === "codePoints" || activeView === "codeUnits"
          }
        >
          <span className={styles.stageReticle} aria-hidden="true">
            <span className={`${styles.cropCorner} ${styles.cropTL}`} />
            <span className={`${styles.cropCorner} ${styles.cropTR}`} />
            <span className={`${styles.cropCorner} ${styles.cropBL}`} />
            <span className={`${styles.cropCorner} ${styles.cropBR}`} />
          </span>

          {activeView === "codePoints" ? (
            <button
              type="button"
              className={styles.unpackedButton}
              aria-label="Reset view to joined emoji"
              onClick={handleStageReset}
            >
              <span className={styles.codePointRow}>
                {specimen.codePoints.map((part, index) => (
                  <span
                    key={`${part.hex}-${index}`}
                    className={styles.codePointPart}
                    style={{ ["--part-index" as string]: index }}
                    data-joiner={part.isJoiner}
                  >
                    <span className={styles.partSymbol}>{part.symbol}</span>
                    <span className={styles.partHex}>{part.hex}</span>
                  </span>
                ))}
              </span>
            </button>
          ) : activeView === "codeUnits" ? (
            <button
              type="button"
              className={styles.unpackedButton}
              aria-label="Reset view to joined emoji"
              onClick={handleStageReset}
            >
              <span className={styles.utf16Row}>
                {specimen.utf16Groups.map((group, groupIndex) => (
                  <span
                    key={`group-${groupIndex}`}
                    className={styles.utf16Group}
                    style={{ ["--part-index" as string]: groupIndex }}
                    data-pair={group.isSurrogatePair}
                  >
                    {group.units.map((unit) => (
                      <span
                        key={`${unit.hex}-${unit.stripIndex}`}
                        className={styles.utf16Unit}
                      >
                        {unit.hex}
                      </span>
                    ))}
                  </span>
                ))}
              </span>
            </button>
          ) : (
            <button
              type="button"
              className={styles.emojiButton}
              data-framed={activeView === "grapheme"}
              aria-label={`Featured emoji ${specimen.emoji}. Select any length below to inspect its pieces.`}
              onClick={handleStageReset}
            >
              <span className={styles.emojiGlyph}>{specimen.emoji}</span>
            </button>
          )}
        </div>

        <BranchLines activeView={activeView} />

        <div
          className={styles.blocks}
          role="group"
          aria-label="Three ways to measure the same emoji"
        >
          {/* 1: Single unbroken Glacier monolith */}
          <button
            type="button"
            className={styles.blockButton}
            style={{ ["--block-index" as string]: 0 }}
            data-reveal-item=""
            data-tone="glacier"
            data-active={activeView === "grapheme"}
            aria-pressed={pinnedView === "grapheme"}
            onMouseEnter={() => setHoveredView("grapheme")}
            onFocus={() => setHoveredView("grapheme")}
            onBlur={() => setHoveredView(null)}
            onClick={() => handleBlockClick("grapheme")}
          >
            <span className={`${styles.sculptureBox} ${styles.monolithBox}`}>
              <span className={styles.monolithMarkTL} aria-hidden="true" />
              <span className={styles.monolithMarkBR} aria-hidden="true" />
              <span className={`${styles.count} ${styles.countMonolith}`}>
                {specimen.graphemeCount}
              </span>
            </span>
            <span className={styles.labelMask}>
              <span className={styles.label}>Grapheme</span>
            </span>
          </button>

          {/* 4: Four distinct Bubblegum quadrants assembling inward and expanding on hover */}
          <button
            type="button"
            className={styles.blockButton}
            style={{ ["--block-index" as string]: 1 }}
            data-reveal-item=""
            data-tone="bubblegum"
            data-active={activeView === "codePoints"}
            aria-pressed={pinnedView === "codePoints"}
            onMouseEnter={() => setHoveredView("codePoints")}
            onFocus={() => setHoveredView("codePoints")}
            onBlur={() => setHoveredView(null)}
            onClick={() => handleBlockClick("codePoints")}
          >
            <span className={`${styles.sculptureBox} ${styles.quadrantBox}`}>
              <span className={styles.quadrantGrid} aria-hidden="true">
                {specimen.codePoints.map((part, index) => (
                  <span
                    key={`quad-${part.shortHex}`}
                    className={styles.quadrantSlot}
                    data-quad={index}
                  >
                    <span
                      className={styles.quadrantTile}
                      data-quad={index}
                      data-joiner={part.isJoiner}
                    >
                      <span className={styles.quadCode}>{part.shortHex}</span>
                    </span>
                  </span>
                ))}
              </span>
              <span className={`${styles.count} ${styles.countBubblegum}`}>
                {specimen.codePointCount}
              </span>
            </span>
            <span className={styles.labelMask}>
              <span className={styles.label}>Code points</span>
            </span>
          </button>

          {/* 7: Seven Electric Iris strips rising sequentially in their 2 + 2 + 1 + 2 rhythm */}
          <button
            type="button"
            className={styles.blockButton}
            style={{ ["--block-index" as string]: 2 }}
            data-reveal-item=""
            data-tone="iris"
            data-active={activeView === "codeUnits"}
            aria-pressed={pinnedView === "codeUnits"}
            onMouseEnter={() => setHoveredView("codeUnits")}
            onFocus={() => setHoveredView("codeUnits")}
            onBlur={() => setHoveredView(null)}
            onClick={() => handleBlockClick("codeUnits")}
          >
            <span className={`${styles.sculptureBox} ${styles.stripsBox}`}>
              <span className={styles.stripGroups} aria-hidden="true">
                {specimen.utf16Groups.map((group, groupIndex) => (
                  <span
                    key={`strip-group-${groupIndex}`}
                    className={styles.stripGroup}
                    data-group={groupIndex}
                    data-pair={group.isSurrogatePair}
                  >
                    {group.units.map((unit) => (
                      <span
                        key={`strip-${unit.hex}-${unit.stripIndex}`}
                        className={styles.irisStrip}
                        style={{
                          ["--strip-index" as string]: unit.stripIndex,
                        }}
                      />
                    ))}
                  </span>
                ))}
              </span>
              <span className={`${styles.count} ${styles.countIris}`}>
                {specimen.codeUnitCount}
              </span>
            </span>
            <span className={styles.labelMask}>
              <span className={styles.label}>UTF-16 units</span>
            </span>
          </button>
        </div>
      </div>

      <footer className={styles.foot} data-reveal-item="">
        <output
          className={styles.caption}
          aria-live="polite"
          aria-atomic="true"
        >
          {activeView === "grapheme" ? (
            <>
              <code>Intl.Segmenter</code> sees one visible character.
            </>
          ) : activeView === "codePoints" ? (
            <>
              <code>[...&quot;{specimen.emoji}&quot;].length</code> counts four
              code points.
            </>
          ) : activeView === "codeUnits" ? (
            <>
              <code>&quot;{specimen.emoji}&quot;.length</code> counts seven
              UTF-16 units.
            </>
          ) : (
            "One emoji. Three different lengths."
          )}
        </output>

        {caseLink}
      </footer>
    </>
  );
}
