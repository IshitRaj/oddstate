import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { buildSnapshot } from "./build-snapshot.mts";

try {
  const { values } = parseArgs({
    options: { root: { type: "string" }, "out-dir": { type: "string" } },
  });

  await buildSnapshot(
    values.root ?? fileURLToPath(new URL("../../corpus/", import.meta.url)),
    values["out-dir"] ??
      fileURLToPath(new URL("../../packages/core/dist/", import.meta.url)),
  );
} catch (error) {
  if (!(error instanceof Error)) {
    throw error;
  }

  console.error(error.message);
  process.exitCode = 1;
}
