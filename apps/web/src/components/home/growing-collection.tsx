"use client";

import { useState } from "react";
import styles from "./open-source-closing.module.css";

type SpecimenKind =
  | "neutral-notch"
  | "glacier-split"
  | "bubblegum-shear"
  | "charcoal-tilt"
  | "iris-spark"
  | "glacier-nested"
  | "bubblegum-corner"
  | "charcoal-dot";

interface ShelfSpecimen {
  index: number;
  kind: SpecimenKind;
  added: boolean;
}

const baseVariants: readonly [
  SpecimenKind,
  SpecimenKind,
  SpecimenKind,
  SpecimenKind,
] = ["neutral-notch", "glacier-split", "bubblegum-shear", "charcoal-tilt"];

const addedVariants: readonly [
  SpecimenKind,
  SpecimenKind,
  SpecimenKind,
  SpecimenKind,
] = ["iris-spark", "glacier-nested", "bubblegum-corner", "charcoal-dot"];

const maxVisibleSpecimens = 7;

function SpecimenTile({ kind }: { kind: SpecimenKind }) {
  if (kind === "neutral-notch") {
    return (
      <span
        className={`${styles.tile} ${styles.tileNeutral}`}
        aria-hidden="true"
      >
        <span className={styles.neutralNotch} />
      </span>
    );
  }

  if (kind === "glacier-split") {
    return (
      <span
        className={`${styles.tile} ${styles.tileGlacier}`}
        aria-hidden="true"
      >
        <span className={styles.glacierRule} />
      </span>
    );
  }

  if (kind === "bubblegum-shear") {
    return (
      <span className={`${styles.tile} ${styles.tileShear}`} aria-hidden="true">
        <span className={styles.shearTop} />
        <span className={styles.shearBottom} />
      </span>
    );
  }

  if (kind === "charcoal-tilt") {
    return (
      <span
        className={`${styles.tile} ${styles.tileCharcoalTilt}`}
        aria-hidden="true"
      >
        <span className={styles.charcoalPip} />
      </span>
    );
  }

  if (kind === "iris-spark") {
    return (
      <span
        className={`${styles.tile} ${styles.tileIrisSpark}`}
        aria-hidden="true"
      >
        <span className={styles.irisSparkDot} />
      </span>
    );
  }

  if (kind === "glacier-nested") {
    return (
      <span
        className={`${styles.tile} ${styles.tileGlacierNested}`}
        aria-hidden="true"
      >
        <span className={styles.nestedCore} />
      </span>
    );
  }

  if (kind === "bubblegum-corner") {
    return (
      <span
        className={`${styles.tile} ${styles.tileBubblegumCorner}`}
        aria-hidden="true"
      >
        <span className={styles.cornerMark} />
      </span>
    );
  }

  return (
    <span
      className={`${styles.tile} ${styles.tileCharcoalDot}`}
      aria-hidden="true"
    >
      <span className={styles.charcoalIrisDot} />
    </span>
  );
}

export function GrowingCollection({ totalCases }: { totalCases: number }) {
  const [addedCount, setAddedCount] = useState(0);

  const currentTotal = totalCases + addedCount;
  const nextIndex = currentTotal + 1;

  const allTailSpecimens: ShelfSpecimen[] = [
    ...baseVariants.map((kind, offset) => ({
      index: totalCases - (baseVariants.length - 1) + offset,
      kind,
      added: false,
    })),
    ...Array.from({ length: addedCount }, (_, offset) => {
      const variant =
        addedVariants[offset % addedVariants.length] ?? "iris-spark";

      return {
        index: totalCases + 1 + offset,
        kind: variant,
        added: true,
      };
    }),
  ];

  const visibleSpecimens = allTailSpecimens.slice(-maxVisibleSpecimens);

  function handleAddSpecimen() {
    setAddedCount((count) => count + 1);
  }

  function handleReset() {
    setAddedCount(0);
  }

  return (
    <div
      className={styles.collectionStage}
      data-reveal-item=""
      data-added-count={addedCount}
      data-contributed={addedCount > 0 ? "true" : "false"}
    >
      <div className={styles.shelfTrack}>
        <div
          className={styles.shelfRow}
          role="group"
          aria-label={`Oddstate corpus tail showing cases leading up to ${currentTotal} and an open slot for case ${nextIndex}`}
        >
          {/* Quiet receding archive ticks representing earlier cases in the corpus */}
          <div className={styles.archiveLead} aria-hidden="true">
            <span className={styles.archiveTicks}>
              <span className={styles.archiveTick} data-depth="0" />
              <span className={styles.archiveTick} data-depth="1" />
              <span className={styles.archiveTick} data-depth="2" />
              <span className={styles.archiveTick} data-depth="3" />
              <span className={styles.archiveTick} data-depth="4" />
            </span>
            <span className={styles.slotIndex}>01&hellip;</span>
          </div>

          {visibleSpecimens.map((specimen, position) => (
            <div
              key={specimen.index}
              className={styles.specimenSlot}
              data-added={specimen.added ? "true" : "false"}
              style={{ ["--slot-order" as string]: position }}
            >
              <span className={styles.tileFrame}>
                <SpecimenTile kind={specimen.kind} />
              </span>
              <span className={styles.slotIndex}>{specimen.index}</span>
            </div>
          ))}

          {/* Interactive open slot: clicking places a new odd state into the shelf and extends the collection */}
          <div className={styles.openSlot}>
            <button
              type="button"
              className={styles.addTileButton}
              onClick={handleAddSpecimen}
              aria-label={`Place case ${nextIndex} into the collection preview`}
            >
              <svg
                className={styles.addPlusIcon}
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="square"
                aria-hidden="true"
              >
                <path d="M9 3.5v11M3.5 9h11" />
              </svg>
            </button>
            <span className={styles.openIndex} aria-hidden="true">
              Add {nextIndex}
            </span>
          </div>
        </div>

        <span className={styles.shelfBaseline} aria-hidden="true" />
      </div>

      <div className={styles.shelfStatus} aria-live="polite">
        {addedCount > 0 ? (
          <>
            <span className={styles.statusText}>
              <strong className={styles.statusNumber}>{currentTotal}</strong> in
              the collection.
            </span>
            <button
              type="button"
              className={styles.resetButton}
              onClick={handleReset}
            >
              Reset
            </button>
          </>
        ) : (
          <span className={styles.statusHint}>
            {totalCases} verified cases. Room for {nextIndex}.
          </span>
        )}
      </div>
    </div>
  );
}
