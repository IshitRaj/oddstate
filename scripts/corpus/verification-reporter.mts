import { writeSync } from "node:fs";
import type { TestEvent } from "node:test/reporters";
import { inspect } from "node:util";

export async function readTestOutcome(events: AsyncIterable<TestEvent>) {
  let filePassed = false;
  let passed = false;
  let diagnostics = "";

  for await (const event of events) {
    if (event.type === "test:fail") {
      const { name, details } = event.data;
      diagnostics += `${name}\n${inspect(details.error)}\n`;
    }

    if (event.type === "test:stdout" || event.type === "test:stderr") {
      diagnostics += event.data.message;
    }

    // Bound diagnostic output even if a reproducer logs heavily.
    if (diagnostics.length > 32_768) {
      diagnostics = diagnostics.slice(-32_768);
    }

    if (event.type === "test:summary") {
      const { counts, file, success } = event.data;
      const testsPassed =
        success &&
        counts.passed > 0 &&
        counts.skipped === 0 &&
        counts.todo === 0;

      // Node emits only a cumulative summary for its synthetic result for a testless file.
      if (file) {
        filePassed = testsPassed;
      } else {
        passed = filePassed && testsPassed;
      }
    }
  }

  return { passed, diagnostics: diagnostics.trimEnd() };
}

export default async function* reportVerification(
  events: AsyncIterable<TestEvent>,
) {
  const { passed, diagnostics } = await readTestOutcome(events);

  if (passed) {
    writeSync(3, "verified\n");
  } else if (diagnostics) {
    yield `${diagnostics}\n`;
  }
}
