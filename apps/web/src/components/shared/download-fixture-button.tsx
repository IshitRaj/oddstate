"use client";

import styles from "./shared.module.css";

function DownloadIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <path d="M7 2v7.25" />
      <path d="m4.25 6.75 2.75 2.75 2.75-2.75" />
      <path d="M2.25 11.75h9.5" />
    </svg>
  );
}

/** Triggers a browser download of the exact original fixture bytes. */
export function DownloadFixtureButton({
  filename,
  base64Content,
  format,
  label = "Download",
}: {
  filename: string;
  base64Content: string;
  format: "json" | "text" | "binary";
  label?: string;
}) {
  function handleDownload() {
    const raw = window.atob(base64Content);
    const bytes = new Uint8Array(raw.length);

    for (let i = 0; i < raw.length; i += 1) {
      bytes[i] = raw.charCodeAt(i);
    }

    const mimeType =
      format === "json"
        ? "application/json"
        : format === "text"
          ? "text/plain;charset=utf-8"
          : "application/octet-stream";

    const blob = new Blob([bytes], { type: mimeType });
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = filename;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => {
      URL.revokeObjectURL(objectUrl);
    }, 1000);
  }

  return (
    <button
      type="button"
      className={styles.copyButton}
      onClick={handleDownload}
      aria-label={`Download ${filename}`}
    >
      <DownloadIcon />
      <span>{label}</span>
    </button>
  );
}
