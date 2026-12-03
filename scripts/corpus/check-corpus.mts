import { fileURLToPath } from "node:url";
import { isDeepStrictEqual, parseArgs } from "node:util";

import { loadCaseToVerify, loadCorpus } from "./load-corpus.mts";
import { verifyCases } from "./verify-cases.mts";

const defaultRoot = fileURLToPath(new URL("../../corpus/", import.meta.url));

try {
  const { values } = parseArgs({
    options: {
      verify: { type: "boolean" },
      case: { type: "string" },
      json: { type: "boolean" },
      root: { type: "string" },
    },
  });
  if ((values.case !== undefined || values.json) && !values.verify) {
    throw new Error("--case and --json require verification");
  }
  if (values.json && values.case === undefined) {
    throw new Error("--json requires --case <id>");
  }

  const root = values.root ?? defaultRoot;
  if (!values.verify) {
    const { cases, categories } = loadCorpus(root);
    console.log(
      `Validated ${cases.length} cases across ${categories.length} categories.`,
    );
  } else {
    const load = () =>
      values.case === undefined
        ? loadCorpus(root).cases
        : [loadCaseToVerify(root, values.case)];
    const cases = load();
    const results = await verifyCases(cases, values.json);
    if (results.length !== cases.length) {
      process.exitCode = 1;
    } else {
      if (!isDeepStrictEqual(cases, load())) {
        throw new Error(
          "Corpus changed during verification. Retry with stable inputs.",
        );
      }
      if (values.json) {
        console.log(JSON.stringify(results[0], null, 2));
      }
    }
  }
} catch (error) {
  if (!(error instanceof Error)) {
    throw error;
  }
  console.error(error.message);
  process.exitCode = 1;
}
