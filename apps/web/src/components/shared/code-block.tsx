import { CopyButton } from "./copy-button";
import styles from "./shared.module.css";

export function CodeBlock({
  code,
  label,
  tone = "light",
  prompt,
  wrap = false,
  reveal = false,
}: {
  code: string;
  label?: string | undefined;
  accent?: "iris" | "glacier" | "bubblegum";
  tone?: "light" | "dark";
  prompt?: string | undefined;
  wrap?: boolean;
  reveal?: boolean;
}) {
  const isSingleLine = !code.includes("\n") && prompt !== undefined;

  return (
    <div
      className={`${styles.codeBlock} ${tone === "dark" ? styles.codeBlockDark : ""}`}
      data-reveal-item={reveal ? "" : undefined}
    >
      {label ? (
        <div className={styles.codeHeader}>
          <span className={styles.codeMeta}>{label}</span>
          <CopyButton value={code} tone={tone} ariaLabel={`Copy ${label}`} />
        </div>
      ) : null}

      {isSingleLine ? (
        <div className={styles.codeInlineRow}>
          <div
            className={`${styles.codeInlineCommand} ${wrap ? styles.codeInlineCommandWrap : ""}`}
          >
            <span className={styles.codePrompt} aria-hidden="true">
              {prompt}
            </span>
            <code>{code}</code>
          </div>
          {!label ? (
            <CopyButton value={code} tone={tone} ariaLabel="Copy command" />
          ) : null}
        </div>
      ) : (
        <pre className={`${styles.codePre} ${wrap ? styles.codePreWrap : ""}`}>
          <code>{code}</code>
        </pre>
      )}
    </div>
  );
}
