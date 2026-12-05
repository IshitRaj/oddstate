import styles from "./contribute-page.module.css";
import motion from "@/components/editorial/page-motion.module.css";

const caseFiles = [
  {
    name: "case.json",
    description:
      "The case details: title, category, sources and verification evidence.",
  },
  {
    name: "README.md",
    description:
      "The explanation: what happens, why it happens and where it matters.",
  },
  {
    name: "fixtures/",
    description:
      "The inputs: small files with the exact bytes needed to reproduce the case.",
  },
  {
    name: "verify.test.mts",
    description:
      "The test: runs the example and checks the behaviour described.",
  },
] as const;

/** An annotated directory showing where a case lives and what each file does. */
export function CaseBlueprint() {
  return (
    <div className={styles.directory}>
      <p className={`${styles.path} ${motion.text}`} data-reveal-item="">
        <code>
          corpus/cases/
          <wbr />
          <span>&lt;category&gt;</span>/<wbr />
          <mark>&lt;case-id&gt;</mark>/
        </code>
      </p>
      <p className={`${styles.pathHelp} ${motion.text}`} data-reveal-item="">
        Choose the category that fits the behaviour. The case ID names your
        example’s directory.
      </p>
      <ul
        className={`${styles.files} ${motion.list}`}
        data-reveal-item=""
        aria-label="Files inside the case directory"
      >
        {caseFiles.map((file) => (
          <li key={file.name}>
            <code>{file.name}</code>
            <p>{file.description}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
