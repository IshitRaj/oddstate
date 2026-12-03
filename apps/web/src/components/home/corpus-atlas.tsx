import Link from "next/link";
import { FaultStepIcon } from "@/components/oddstate-icons";
import type { CorpusAtlasData } from "./corpus-atlas-data";
import { CategoryGlyph } from "./domain-glyphs";
import { LuckyCaseRoll } from "./lucky-case-roll";
import styles from "./corpus-atlas.module.css";

export function CorpusAtlas({ atlas }: { atlas: CorpusAtlasData }) {
  const countText = String(atlas.totalCases);
  const countLead = countText.slice(0, -1);
  const countTail = countText.slice(-1);

  return (
    <section
      id="corpus-atlas"
      className={styles.section}
      aria-labelledby="atlas-title"
    >
      <div className={styles.inner}>
        <div className={styles.introColumn}>
          <header className={styles.header} data-reveal-item="">
            <h2 id="atlas-title" className={styles.heading}>
              <span className={styles.countStage}>
                <span className={styles.countMask}>
                  <span className={styles.countAnchor}>
                    <span>{countLead}</span>
                    <span className={styles.countTailSlot}>
                      <span
                        className={styles.countRegister}
                        aria-hidden="true"
                      />
                      <span className={styles.countTailInk}>{countTail}</span>
                    </span>
                  </span>
                </span>
              </span>
              <span className={styles.headingMask}>
                <span className={styles.headingSupport}>verified cases.</span>
              </span>
            </h2>
            <p className={styles.subtitle}>
              Explained with real inputs across seven domains. Start anywhere,
              or open one at random.
            </p>
          </header>

          <LuckyCaseRoll cases={atlas.allCases} />
        </div>

        <nav className={styles.indexColumn} aria-label="Edge case domains">
          <ul className={styles.categoryList}>
            {atlas.categories.map((category) => (
              <li
                key={category.id}
                className={styles.categoryItem}
                data-category-id={category.id}
                data-reveal-item=""
                data-accent={category.accent}
                data-lucky="false"
              >
                <span className={styles.rowRule} aria-hidden="true" />
                <Link
                  className={styles.categoryLink}
                  href={category.categoryUrl}
                  aria-label={`${category.title}, ${category.caseCount} cases`}
                >
                  <span className={styles.iconSlot}>
                    <CategoryGlyph categoryId={category.id} />
                  </span>
                  <span className={styles.titleMask}>
                    <span className={styles.categoryTitle}>
                      {category.title}
                    </span>
                  </span>
                  <span className={styles.rowTail}>
                    <span className={styles.categoryCount}>
                      {category.caseCount}
                    </span>
                    <FaultStepIcon className={styles.rowEscape} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
