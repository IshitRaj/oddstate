import { ExternalShiftIcon, OddGitHubIcon } from "@/components/oddstate-icons";
import { repositoryUrl } from "@/lib/routes";
import styles from "./navigation.module.css";

export function GitHubStarButton({
  compact = false,
  onNavigate,
}: {
  compact?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <a
      className={compact ? styles.githubPillCompact : styles.githubPill}
      href={repositoryUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Oddstate on GitHub"
      onClick={onNavigate}
    >
      <span className={styles.githubIdentity}>
        <OddGitHubIcon className={styles.githubMark} />
        {!compact && <span>GitHub</span>}
        {!compact && <ExternalShiftIcon className={styles.githubEscape} />}
      </span>
    </a>
  );
}
