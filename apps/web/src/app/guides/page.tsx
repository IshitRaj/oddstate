import type { Metadata } from "next";
import Link from "next/link";
import styles from "@/components/guides/guides-index.module.css";
import { FaultStepIcon } from "@/components/oddstate-icons";
import { PageShell } from "@/components/shared/page-shell";
import { listGuides } from "@/lib/guides";
import { guidePath } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Guides | Oddstate",
  description:
    "Short reads connecting related software edge cases with practical testing habits.",
};

export default function GuidesIndexPage() {
  const guides = listGuides();

  return (
    <PageShell activeRoute="guides">
      <div className={styles.page}>
        <header className={styles.header}>
          <h1 className={styles.title}>
            <span className={styles.mask}>
              <span className={styles.rise}>
                Guides<span className={styles.titleDot}>.</span>
              </span>
            </span>
          </h1>
          <p className={styles.intro}>
            Short reads connecting edge cases with practical ways to test them.
          </p>
          <div className={styles.headerRule} aria-hidden="true" />
        </header>

        <ul className={styles.list}>
          {guides.map((guide) => (
            <li
              key={guide.slug}
              className={styles.item}
              data-accent={guide.accent}
              data-reveal-item=""
            >
              <Link href={guidePath(guide.slug)} className={styles.link}>
                <div className={styles.body}>
                  <span className={styles.meta}>
                    <span className={styles.swatch} aria-hidden="true" />
                    <span>{guide.readingMinutes} min</span>
                  </span>
                  <h2 className={styles.name}>
                    {guide.title}
                    <FaultStepIcon className={styles.arrow} />
                  </h2>
                  <p className={styles.summary}>{guide.summary}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </PageShell>
  );
}
