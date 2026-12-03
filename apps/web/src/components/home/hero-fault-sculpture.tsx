"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";

import { FaultStepIcon, JumpGlyphIcon } from "@/components/oddstate-icons";
import type { HeroFaultSpecimen } from "./hero-data";
import styles from "./hero.module.css";

const casePageHref = "/cases/lord-howe-dst-gap";

function formatClock(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function HeroFaultSculpture({
  specimen,
}: {
  specimen: HeroFaultSpecimen;
}) {
  const [selectedIndex, setSelectedIndex] = useState<number>(
    specimen.initialIndex,
  );
  const [dragging, setDragging] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const fieldRef = useRef<HTMLDivElement>(null);

  const gapStartIndex = specimen.slatsPerZone;
  const gapEndIndex = specimen.slatsPerZone * 2;
  const maxIndex = specimen.totalSlats - 1;

  const isInGap = selectedIndex >= gapStartIndex && selectedIndex < gapEndIndex;
  const resolvedIndex = isInGap
    ? selectedIndex + specimen.slatsPerZone
    : selectedIndex;

  const enteredMinute =
    specimen.rangeStartMinute + selectedIndex * specimen.stepMinutes;
  const resolvedMinute =
    specimen.rangeStartMinute + resolvedIndex * specimen.stepMinutes;

  const enteredClock = formatClock(enteredMinute);
  const resolvedClock = formatClock(resolvedMinute);

  // Align the jump arc precisely to slat centres across the equal-column track.
  const enteredCenterPercent =
    ((selectedIndex + 0.5) / specimen.totalSlats) * 100;
  const resolvedCenterPercent =
    ((resolvedIndex + 0.5) / specimen.totalSlats) * 100;

  function chooseIndex(nextIndex: number) {
    const clamped = clamp(nextIndex, 0, maxIndex);
    setInteracted(true);
    setSelectedIndex(clamped);
  }

  function indexFromClientX(clientX: number): number {
    const field = fieldRef.current;

    if (!field) {
      return selectedIndex;
    }

    const rect = field.getBoundingClientRect();

    if (rect.width <= 0) {
      return selectedIndex;
    }

    const ratio = clamp((clientX - rect.left) / rect.width, 0, 0.9999);

    return clamp(Math.floor(ratio * specimen.totalSlats), 0, maxIndex);
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    chooseIndex(indexFromClientX(event.clientX));
    fieldRef.current?.focus({ preventScroll: true });
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (dragging) {
      chooseIndex(indexFromClientX(event.clientX));
      return;
    }

    // On desktop hover, glide directly across the sculptural slats without requiring a click.
    if (event.pointerType === "mouse") {
      chooseIndex(indexFromClientX(event.clientX));
    }
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    setDragging(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      chooseIndex(selectedIndex + 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      chooseIndex(selectedIndex - 1);
    } else if (event.key === "PageUp") {
      event.preventDefault();
      chooseIndex(selectedIndex + specimen.slatsPerZone);
    } else if (event.key === "PageDown") {
      event.preventDefault();
      chooseIndex(selectedIndex - specimen.slatsPerZone);
    } else if (event.key === "Home") {
      event.preventDefault();
      chooseIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      chooseIndex(maxIndex);
    }
  }

  const valueDescription = isInGap
    ? `${enteredClock} does not exist in ${specimen.timeZone} and resolves to ${resolvedClock}`
    : `${enteredClock} resolves to ${resolvedClock} in ${specimen.timeZone}`;

  return (
    <figure
      id="fault-line"
      className={styles.sculpture}
      tabIndex={-1}
      data-in-gap={isInGap}
      data-dragging={dragging}
      data-interacted={interacted}
    >
      <div
        ref={fieldRef}
        role="slider"
        tabIndex={0}
        className={styles.slatField}
        aria-label={`Local clock time on 6 October 2024 in ${specimen.timeZone}`}
        aria-valuemin={0}
        aria-valuemax={maxIndex}
        aria-valuenow={selectedIndex}
        aria-valuetext={valueDescription}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
      >
        <div className={styles.arcLane} aria-hidden="true">
          <span
            className={styles.jumpArc}
            style={{
              left: `calc(${enteredCenterPercent}% - 0.75px)`,
              width: `calc(${resolvedCenterPercent - enteredCenterPercent}% + 1.5px)`,
            }}
          />
        </div>

        <div className={styles.slats} aria-hidden="true">
          {Array.from({ length: specimen.totalSlats }, (_, index) => {
            const zone =
              index < gapStartIndex
                ? "before"
                : index < gapEndIndex
                  ? "gap"
                  : "after";
            const isEntered = index === selectedIndex;
            const isLanded = isInGap && index === resolvedIndex;
            const isDirectActive = !isInGap && isEntered;
            const isNear = Math.abs(index - resolvedIndex) === 1 && !isInGap;

            return (
              <span
                key={index}
                className={styles.slatSlot}
                style={{ ["--slat-index" as string]: index }}
                data-zone={zone}
                data-entered={isEntered}
                data-landed={isLanded}
                data-active={isDirectActive}
                data-near={isNear}
              >
                <span className={styles.slat} />
              </span>
            );
          })}
        </div>
      </div>

      <figcaption className={styles.caption}>
        <output
          className={styles.readout}
          aria-live="polite"
          aria-atomic="true"
          aria-label="Resolved local time"
        >
          {isInGap ? (
            <>
              <span className={styles.enteredTime}>{enteredClock}</span>
              <JumpGlyphIcon className={styles.readoutGlyph} />
              <span className={styles.resolvedTime}>{resolvedClock}</span>
            </>
          ) : (
            <span className={styles.matchedTime}>{enteredClock}</span>
          )}
        </output>

        <Link
          className={styles.fixtureLink}
          href={casePageHref}
          aria-label="Read the Lord Howe DST gap case"
        >
          <span>{specimen.locationLabel}</span>
          <FaultStepIcon />
        </Link>
      </figcaption>
    </figure>
  );
}
