import Link from "next/link";
import { CategoryGlyph } from "@/components/home/domain-glyphs";
import {
  FaultStepIcon,
  OddCloseIcon,
  OddSearchIcon,
} from "@/components/oddstate-icons";
import { RegistrationCorners } from "@/components/shared/registration-corners";
import { isCategoryId } from "@/lib/routes";
import type { ExploreData } from "./explore-data";
import { ExploreDiscovery } from "./explore-discovery";
import { ExploreDieIcon } from "./explore-domain-glyph";
import styles from "./explore-page.module.css";

function AllDomainsGlyph() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
    >
      <rect x="2.5" y="2.5" width="5" height="5" rx="1" fill="#4145F5" />
      <rect x="10.5" y="2.5" width="5" height="5" rx="1" fill="#B7E9E1" />
      <rect x="2.5" y="10.5" width="5" height="5" rx="1" fill="#FF9FD2" />
      <rect x="10.5" y="10.5" width="5" height="5" rx="1" fill="#1C1C1C" />
    </svg>
  );
}

export function ExploreWorkbench({ data }: { data: ExploreData }) {
  const countText = String(data.totalCases);
  const countLead = countText.slice(0, -1);
  const countTail = countText.slice(-1);

  return (
    <div className={styles.page} id="curiosity-shelf">
      <header className={styles.header}>
        <div className={styles.titleRow}>
          <h1 className={styles.heading}>
            <span className={styles.headingLine}>
              <span className={styles.mask}>
                <span className={`${styles.rise} ${styles.riseLead}`}>
                  <span className={styles.headingLead}>Find something</span>
                </span>
              </span>
            </span>
            <span className={`${styles.headingLine} ${styles.headingReturn}`}>
              <span className={`${styles.mask} ${styles.maskReturn}`}>
                <span className={`${styles.rise} ${styles.riseReturn}`}>
                  <span className={styles.offRegister}>
                    <span className={styles.registerPlate} aria-hidden="true" />
                    <span className={styles.registerInk}>un</span>
                  </span>
                  expected<span className={styles.headingDot}>.</span>
                </span>
              </span>
            </span>
          </h1>

          <button
            type="button"
            className={styles.surprise}
            data-shelf-random
            aria-controls="collection-results"
            disabled
          >
            <ExploreDieIcon />
            <span>Surprise me</span>
          </button>
        </div>

        <div className={styles.console} data-shelf-console>
          <RegistrationCorners />

          <div className={styles.searchRow}>
            <form
              className={styles.search}
              role="search"
              aria-label="Search the collection"
              data-shelf-search
            >
              <OddSearchIcon className={styles.searchIcon} />
              <label className={styles.srOnly} htmlFor="collection-search">
                Search cases by API, error or symptom
              </label>
              <input
                id="collection-search"
                name="q"
                type="search"
                placeholder="Search by API, error or symptom"
                autoComplete="off"
                spellCheck={false}
                disabled
                aria-controls="collection-results"
              />
              <button
                type="button"
                className={styles.clearButton}
                data-shelf-clear
                aria-label="Clear search"
                hidden
              >
                <OddCloseIcon />
              </button>
              <kbd className={styles.shortcutHint} aria-hidden="true">
                /
              </kbd>
            </form>

            <p className={styles.countStamp} aria-hidden="true">
              <span className={styles.countFigure} data-shelf-count-number>
                <span>{countLead}</span>
                <span className={styles.countTail}>{countTail}</span>
              </span>
              <span className={styles.countLabel} data-shelf-count-label>
                cases
              </span>
            </p>
          </div>

          <nav
            id="category-options"
            className={styles.domains}
            aria-label="Filter cases by category"
            data-shelf-categories
          >
            <button
              type="button"
              className={styles.domain}
              data-category=""
              data-accent="iris"
              aria-pressed="true"
              aria-controls="collection-results"
            >
              <span className={styles.domainGlyph}>
                <AllDomainsGlyph />
              </span>
              <span className={styles.domainLabel}>Everything</span>
              <span className={styles.domainCount}>{data.totalCases}</span>
            </button>
            {data.categories.map((category) => (
              <button
                type="button"
                className={styles.domain}
                key={category.id}
                data-category={category.id}
                data-accent={category.accent}
                aria-pressed="false"
                aria-controls="collection-results"
              >
                <span className={styles.domainGlyph}>
                  {isCategoryId(category.id) ? (
                    <CategoryGlyph categoryId={category.id} />
                  ) : null}
                </span>
                <span className={styles.domainLabel}>{category.title}</span>
                <span className={styles.domainCount}>
                  {category.cases.length}
                </span>
              </button>
            ))}
          </nav>

          <div className={styles.domainNotes}>
            <div className={styles.domainNotesInner}>
              {data.categories.map((category) => (
                <p
                  className={styles.domainNote}
                  key={category.id}
                  data-domain-note={category.id}
                  hidden
                >
                  <span>{category.description}</span>
                  <Link href={category.categoryUrl}>
                    <span>Domain page</span>
                    <FaultStepIcon />
                  </Link>
                </p>
              ))}
            </div>
          </div>
        </div>
      </header>

      <section
        className={styles.collection}
        id="collection"
        aria-labelledby="collection-heading"
      >
        <h2 id="collection-heading" className={styles.srOnly}>
          Browse the collection
        </h2>
        <div className={styles.collectionLayout}>
          <div className={styles.browse}>
            <p
              className={styles.srOnly}
              role="status"
              aria-live="polite"
              aria-atomic="true"
              data-shelf-status
            >
              Showing 8 of {data.totalCases} cases
            </p>
            <ul className={styles.caseList} id="collection-results">
              {data.allCases.map((item, index) => (
                <li
                  key={item.id}
                  data-case-id={item.id}
                  data-reveal-item="offscreen"
                  hidden={index >= 8}
                >
                  <Link href={item.caseUrl} className={styles.caseLink}>
                    <span>
                      <span className={styles.caseCategory}>
                        {item.categoryTitle}
                      </span>
                      <span className={styles.caseTitle}>{item.title}</span>
                      <span className={styles.caseSummary}>{item.summary}</span>
                    </span>
                    <FaultStepIcon />
                  </Link>
                </li>
              ))}
            </ul>
            <div className={styles.empty} data-shelf-empty hidden>
              <h3>Nothing matches that query.</h3>
              <p>
                Try a broader term, such as &ldquo;Unicode&rdquo;,
                &ldquo;fetch&rdquo; or &ldquo;date&rdquo;, or reset the active
                filter.
              </p>
            </div>
            <button
              className={styles.showMore}
              type="button"
              data-shelf-more
              data-reveal-item=""
            >
              Show more
            </button>
          </div>
        </div>
        <noscript>
          <style>{`[data-shelf-console], [data-shelf-more], [data-shelf-random], #collection-results { display: none; }`}</style>
          <p className={styles.noscriptNote}>
            Interactive search requires JavaScript. Browse every category and
            case directly below.
          </p>
          {data.categories.map((category) => (
            <details key={category.id} className={styles.fallbackCategory} open>
              <summary>
                <Link href={category.categoryUrl}>{category.title}</Link> (
                {category.cases.length})
              </summary>
              <ul>
                {category.cases.map((item) => (
                  <li key={item.id}>
                    <Link href={item.caseUrl}>{item.title}</Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </noscript>
      </section>
      <ExploreDiscovery
        cases={data.allCases.map(({ id, category, caseUrl }) => ({
          id,
          category,
          caseUrl,
        }))}
        categories={data.categories.map(({ id, title, categoryUrl }) => ({
          id,
          title,
          categoryUrl,
        }))}
      />
    </div>
  );
}
