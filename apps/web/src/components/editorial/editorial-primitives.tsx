import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./editorial-system.module.css";

export function BackArrowIcon() {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <path d="M15 6.5h-4.5v5H3.25" />
      <path d="M6.25 8.5 3.25 11.5l3 3" />
    </svg>
  );
}

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className={styles.backLink}>
      <BackArrowIcon />
      <span>{label}</span>
    </Link>
  );
}

export function GrainHighlight({
  children,
  tone = "glacier",
}: {
  children: ReactNode;
  tone?: "glacier" | "bubblegum";
}) {
  return (
    <span className={styles.grainMark}>
      <span className={styles.grainPlate} data-tone={tone} aria-hidden="true" />
      {children}
    </span>
  );
}

export function SteppedDivider() {
  return (
    <div
      className={styles.steppedDivider}
      data-reveal-item=""
      aria-hidden="true"
    >
      <span className={styles.dividerHigh} />
      <span className={styles.dividerStep} />
      <span className={styles.dividerLow} />
    </div>
  );
}

export function NumeralStamp({
  value,
  caption,
  tone = "glacier",
  dataAttr,
}: {
  value: number;
  caption: string;
  tone?: "glacier" | "bubblegum";
  dataAttr?: string | undefined;
}) {
  const digits = String(value);
  const lead = digits.slice(0, -1);
  const tail = digits.slice(-1);

  return (
    <span
      className={styles.numeralStamp}
      data-reveal-item=""
      data-shelf-stamp={dataAttr}
    >
      <span className={styles.numeralFigure}>
        {lead ? <span>{lead}</span> : null}
        <span className={styles.numeralTail} data-tone={tone}>
          {tail}
        </span>
      </span>
      <span className={styles.numeralCaption}>{caption}</span>
    </span>
  );
}

export function ProgressiveDisclosure({
  title,
  meta,
  defaultOpen = false,
  reveal = false,
  children,
}: {
  title: string;
  meta?: string | undefined;
  defaultOpen?: boolean;
  reveal?: boolean;
  children: ReactNode;
}) {
  return (
    <details
      className={styles.disclosure}
      open={defaultOpen}
      data-reveal-item={reveal ? "" : undefined}
    >
      <summary className={styles.disclosureSummary}>
        <span>{title}</span>
        <span className={styles.disclosureMeta}>
          {meta ? <span>{meta}</span> : null}
          <span className={styles.disclosurePlus} aria-hidden="true">
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="square"
            >
              <path d="M7 2v10M2 7h10" />
            </svg>
          </span>
        </span>
      </summary>
      <div className={styles.disclosureBody}>{children}</div>
    </details>
  );
}

/** Tiny inline Oddstate visual glyphs sitting naturally inside prose. */
export function InlineGlyph({
  kind,
}: {
  kind: "clock" | "bytes" | "null" | "brackets" | "spark" | "terminal";
}) {
  switch (kind) {
    case "clock": {
      return (
        <span className={styles.inlineGlyph} aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="#1C1C1C" strokeWidth="1.25" />
            <path d="M8 2a6 6 0 0 1 6 6H8V2Z" fill="#FF9FD2" />
            <path d="M8 4.8V8l2.2 1.4" stroke="#1C1C1C" strokeWidth="1.25" />
          </svg>
        </span>
      );
    }
    case "bytes": {
      return (
        <span className={styles.inlineGlyph} aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="2" y="3.5" width="4.5" height="9" fill="#B7E9E1" />
            <rect x="7.4" y="2" width="1.4" height="12" fill="#4145F5" />
            <rect
              x="10"
              y="3.5"
              width="4"
              height="9"
              stroke="#1C1C1C"
              strokeWidth="1.2"
            />
          </svg>
        </span>
      );
    }
    case "null": {
      return (
        <span className={styles.inlineGlyph} aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="2.5" y="3" width="4.5" height="10" fill="#B7E9E1" />
            <rect
              x="9"
              y="3"
              width="4.5"
              height="10"
              stroke="#1C1C1C"
              strokeWidth="1.2"
              strokeDasharray="2 2"
            />
          </svg>
        </span>
      );
    }
    case "brackets": {
      return (
        <span className={styles.inlineGlyph} aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M5 3H2.5v10H5M11 3h2.5v10H11"
              stroke="#1C1C1C"
              strokeWidth="1.35"
            />
            <rect
              x="6.2"
              y="6.2"
              width="3.6"
              height="3.6"
              transform="rotate(14 8 8)"
              fill="#4145F5"
            />
          </svg>
        </span>
      );
    }
    case "terminal": {
      return (
        <span className={styles.inlineGlyph} aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="2" y="3" width="12" height="10" rx="1.5" fill="#FF9FD2" />
            <path
              d="m5 6 2.5 2L5 10M8.5 10h2.5"
              stroke="#1C1C1C"
              strokeWidth="1.35"
            />
          </svg>
        </span>
      );
    }
    case "spark": {
      return (
        <span className={styles.inlineGlyph} aria-hidden="true">
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
            <rect
              x="4"
              y="4.5"
              width="7"
              height="7"
              transform="rotate(13 7.5 8)"
              fill="#B7E9E1"
            />
            <circle cx="12.5" cy="3.5" r="1.6" fill="#4145F5" />
          </svg>
        </span>
      );
    }
  }
}
