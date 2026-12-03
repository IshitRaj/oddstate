"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./shared.module.css";

function CopyIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <rect x="4.5" y="4.5" width="7.5" height="7.5" />
      <path d="M9.5 4.5V2H2v7.5h2.5" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="13"
      height="13"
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

export function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  ariaLabel,
  tone = "light",
}: {
  value: string;
  label?: string;
  copiedLabel?: string;
  ariaLabel?: string | undefined;
  tone?: "light" | "dark";
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    if (typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }

      timerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch {
      // Clipboard writes may be declined in restricted contexts.
    }
  }

  return (
    <>
      <button
        type="button"
        className={`${styles.copyButton} ${tone === "dark" ? styles.copyButtonDark : ""}`}
        data-copied={copied}
        aria-label={ariaLabel ?? (copied ? copiedLabel : label)}
        onClick={() => {
          void handleCopy();
        }}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
        <span>{copied ? copiedLabel : label}</span>
      </button>
      <output className={styles.srOnly} aria-live="polite" aria-atomic="true">
        {copied ? `${label} complete.` : ""}
      </output>
    </>
  );
}
