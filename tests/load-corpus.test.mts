import assert from "node:assert/strict";
import {
  mkdirSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import {
  CorpusValidationError,
  loadCorpus,
} from "../scripts/corpus/load-corpus.mts";
import {
  createTestCorpus,
  exampleCategory,
  exampleMetadata,
  recordTestScenario,
  writeJson,
  writeTestCase,
} from "./corpus-test-data.mts";

test("loads cases in global ID order across categories without evaluating verification code", (context) => {
  const root = createTestCorpus(context);
  const earlierCategory = { ...exampleCategory, id: "alpha-category" };
  writeJson(join(root, "categories.json"), [exampleCategory, earlierCategory]);

  const second = exampleMetadata("second-case");
  second.category = earlierCategory.id;
  second.relatedCases = ["first-case"];
  writeTestCase(root, second.id, second, earlierCategory.id);
  const firstDirectory = writeTestCase(root, "first-case");

  const corpus = loadCorpus(root);

  assert.deepEqual(corpus.categories, [exampleCategory, earlierCategory]);
  assert.deepEqual(
    corpus.cases.map(({ metadata }) => metadata.id),
    ["first-case", "second-case"],
  );
  assert.equal(
    corpus.cases[0]?.markdown,
    "# Example case\n\nExample explanation.\n",
  );
  assert.equal(
    corpus.cases[0]?.testFile,
    join(firstDirectory, "verify.test.mts"),
  );
  assert.deepEqual(corpus.cases[1]?.metadata, second);
});

test("rejects a case placed in another registered category's directory", (context) => {
  const root = createTestCorpus(context);
  const otherCategory = { ...exampleCategory, id: "other-category" };
  writeJson(join(root, "categories.json"), [exampleCategory, otherCategory]);
  const metadata = exampleMetadata("misplaced-case");
  metadata.category = otherCategory.id;
  writeTestCase(root, metadata.id, metadata);

  assert.throws(() => loadCorpus(root), {
    message:
      /example-category[/\\]misplaced-case[/\\]case\.json: category: Must match category directory "example-category"/,
  });
});

test("rejects duplicate case IDs across category directories", (context) => {
  const root = createTestCorpus(context);
  const otherCategory = { ...exampleCategory, id: "other-category" };
  writeJson(join(root, "categories.json"), [exampleCategory, otherCategory]);
  const firstPath = writeTestCase(root, "shared-case");

  const metadata = exampleMetadata("shared-case");
  metadata.category = otherCategory.id;
  const secondPath = writeTestCase(
    root,
    metadata.id,
    metadata,
    otherCategory.id,
  );

  assert.throws(
    () => loadCorpus(root),
    (error: unknown) => {
      assert.ok(error instanceof CorpusValidationError);
      const firstFile = join(firstPath, "case.json");
      const secondFile = join(secondPath, "case.json");
      assert.ok(
        error.message.includes(
          `${secondFile}: id: Duplicate case ID "shared-case" also declared in ${firstFile}`,
        ),
      );

      return true;
    },
  );
});

test("rejects legacy flat cases and unregistered category directories", (context) => {
  const root = createTestCorpus(context);
  const flatCase = writeTestCase(root, "flat-case");
  renameSync(flatCase, join(root, "cases", "flat-case"));
  mkdirSync(join(root, "cases", "unregistered-category"));

  assert.throws(
    () => loadCorpus(root),
    (error: unknown) => {
      assert.ok(error instanceof CorpusValidationError);
      assert.match(
        error.message,
        /flat-case: Unknown category directory "flat-case"/,
      );
      assert.match(
        error.message,
        /unregistered-category: Unknown category directory "unregistered-category"/,
      );

      return true;
    },
  );
});

test("retains validated fixture text and binary bytes without reserialization", (context) => {
  const root = createTestCorpus(context);
  const metadata = exampleMetadata("fixtures");
  metadata.fixtures.push({
    id: "chunk",
    file: "chunk.bin",
    format: "binary",
    role: "input",
    description: "Raw bytes.",
  });
  const caseDirectory = writeTestCase(root, metadata.id, metadata);
  const input = '{\r\n  "integer": 9007199254740993\r\n}\r\n';
  const bytes = Buffer.from([0x00, 0xff]);
  writeFileSync(join(caseDirectory, "fixtures", "input.json"), input);
  writeFileSync(join(caseDirectory, "fixtures", "chunk.bin"), bytes);
  recordTestScenario(caseDirectory, metadata);

  const [edgeCase] = loadCorpus(root).cases;

  assert.ok(edgeCase);
  assert.equal(edgeCase.fixtureContents.get("input"), input);
  assert.deepEqual(edgeCase.fixtureContents.get("chunk"), bytes);
});

test("reports malformed JSON, invalid fields and required files together", (context) => {
  const root = createTestCorpus(context);
  const broken = writeTestCase(root, "broken-json");
  const invalid = writeTestCase(root, "invalid-metadata");
  writeFileSync(join(broken, "case.json"), "{");
  writeFileSync(join(invalid, "README.md"), "\n   \n");
  rmSync(join(invalid, "verify.test.mts"));
  writeJson(join(invalid, "case.json"), {
    ...exampleMetadata("invalid-metadata"),
    category: 12,
  });

  assert.throws(
    () => loadCorpus(root),
    (error: unknown) => {
      assert.ok(error instanceof CorpusValidationError);
      assert.match(error.message, /broken-json[/\\]case\.json: Invalid JSON/);
      assert.match(
        error.message,
        /invalid-metadata[/\\]README\.md: File must contain non-blank text/,
      );
      assert.match(
        error.message,
        /invalid-metadata[/\\]verify\.test\.mts: Missing required file/,
      );
      assert.match(error.message, /invalid-metadata[/\\]case\.json: category:/);
      return true;
    },
  );
});

test("reports an empty cases directory and malformed category registry", (context) => {
  const root = createTestCorpus(context);
  writeJson(join(root, "categories.json"), []);

  assert.throws(
    () => loadCorpus(root),
    (error: unknown) => {
      assert.ok(error instanceof CorpusValidationError);
      assert.match(error.message, /categories\.json: \(root\):/);
      assert.match(
        error.message,
        /cases: Expected at least one case directory/,
      );
      return true;
    },
  );
});

test("keeps relationships resolvable when a linked case has an incomplete explanation", (context) => {
  const root = createTestCorpus(context);
  const first = exampleMetadata("first-case");
  first.relatedCases = ["second-case"];
  writeTestCase(root, first.id, first);
  const secondDirectory = writeTestCase(root, "second-case");
  rmSync(join(secondDirectory, "README.md"));

  assert.throws(
    () => loadCorpus(root),
    (error: unknown) => {
      assert.ok(error instanceof CorpusValidationError);
      assert.match(
        error.message,
        /second-case[/\\]README\.md: Missing required file/,
      );
      assert.doesNotMatch(error.message, /Unknown case "second-case"/);
      return true;
    },
  );
});

test("reports duplicate IDs, unknown categories and invalid case relationships", (context) => {
  const root = createTestCorpus(context);
  writeJson(join(root, "categories.json"), [exampleCategory, exampleCategory]);
  const metadata = exampleMetadata("first-case");
  metadata.category = "unknown-category";
  metadata.relatedCases = ["first-case", "missing-case", "missing-case"];
  writeTestCase(root, "first-case", metadata);
  writeTestCase(root, "second-case", exampleMetadata("first-case"));

  assert.throws(
    () => loadCorpus(root),
    (error: unknown) => {
      assert.ok(error instanceof CorpusValidationError);
      assert.match(
        error.message,
        /categories\.json: 1\.id: Duplicate category ID "example-category"/,
      );
      assert.match(
        error.message,
        /second-case[/\\]case\.json: id: Must match directory name "second-case"/,
      );
      assert.match(
        error.message,
        /second-case[/\\]case\.json: id: Duplicate case ID "first-case"/,
      );
      assert.match(
        error.message,
        /first-case[/\\]case\.json: category: Unknown category "unknown-category"/,
      );
      assert.match(
        error.message,
        /relatedCases\.0: A case cannot reference itself/,
      );
      assert.match(
        error.message,
        /relatedCases\.1: Unknown case "missing-case"/,
      );
      assert.match(
        error.message,
        /relatedCases\.2: Duplicate related case "missing-case"/,
      );
      return true;
    },
  );
});

test("reports inconsistent fixture declarations and invalid fixture content", (context) => {
  const root = createTestCorpus(context);
  const metadata = exampleMetadata("broken-fixtures");
  metadata.fixtures = [
    {
      id: "duplicate",
      file: "input.json",
      format: "json",
      role: "expected",
      description: "Broken JSON.",
    },
    {
      id: "duplicate",
      file: "input.json",
      format: "binary",
      role: "expected",
      description: "Wrong format.",
    },
    {
      id: "text",
      file: "invalid.txt",
      format: "text",
      role: "expected",
      description: "Invalid UTF-8.",
    },
    {
      id: "missing",
      file: "missing.bin",
      format: "binary",
      role: "expected",
      description: "Absent bytes.",
    },
  ];
  const directory = writeTestCase(root, "broken-fixtures", metadata);
  const fixtures = join(directory, "fixtures");
  writeFileSync(join(fixtures, "input.json"), "{bad}");
  writeFileSync(join(fixtures, "invalid.txt"), Uint8Array.of(0xff));
  writeFileSync(join(fixtures, "unlisted.txt"), "Unlisted input\n");

  assert.throws(
    () => loadCorpus(root),
    (error: unknown) => {
      assert.ok(error instanceof CorpusValidationError);
      assert.match(
        error.message,
        /fixtures: Declare at least one input fixture/,
      );
      assert.match(
        error.message,
        /fixtures\.1\.id: Duplicate fixture ID "duplicate"/,
      );
      assert.match(
        error.message,
        /fixtures\.1\.file: Duplicate fixture filename "input\.json"/,
      );
      assert.match(
        error.message,
        /fixtures\.1\.file: binary fixtures must end in \.bin/,
      );
      assert.match(error.message, /input\.json: Invalid JSON/);
      assert.match(error.message, /invalid\.txt: Expected valid UTF-8 text/);
      assert.match(error.message, /missing\.bin: Missing required file/);
      assert.match(
        error.message,
        /unlisted\.txt: Fixture is missing from case\.json/,
      );
      return true;
    },
  );
});

test("requires exact filenames and regular files for declared fixtures", (context) => {
  const root = createTestCorpus(context);
  const metadata = exampleMetadata("file-types");
  metadata.fixtures.push({
    id: "extra",
    file: "extra.txt",
    format: "text",
    role: "input",
    description: "A fixture with different casing on disk.",
  });
  const directory = writeTestCase(root, "file-types", metadata);
  const fixtures = join(directory, "fixtures");
  rmSync(join(fixtures, "input.json"));
  mkdirSync(join(fixtures, "input.json"));
  writeFileSync(join(fixtures, "EXTRA.TXT"), "An unlisted fixture\n");

  assert.throws(
    () => loadCorpus(root),
    (error: unknown) => {
      assert.ok(error instanceof CorpusValidationError);
      assert.match(error.message, /input\.json: Expected a regular file/);
      assert.match(
        error.message,
        /EXTRA\.TXT: Fixture is missing from case\.json/,
      );
      assert.match(error.message, /extra\.txt: Missing required file/);
      return true;
    },
  );
});

test("rejects a case directory symlink without following it", (context) => {
  const root = createTestCorpus(context);
  const directory = writeTestCase(root, "regular-case");
  symlinkSync(
    directory,
    join(root, "cases", exampleCategory.id, "linked-case"),
    "junction",
  );

  assert.throws(() => loadCorpus(root), {
    message: /linked-case: Expected a case directory/,
  });
});

test("rejects a category directory symlink without following it", (context) => {
  const root = createTestCorpus(context);
  const linkedCategory = { ...exampleCategory, id: "linked-category" };
  writeJson(join(root, "categories.json"), [exampleCategory, linkedCategory]);
  writeTestCase(root, "regular-case");
  const cases = join(root, "cases");
  symlinkSync(
    join(cases, exampleCategory.id),
    join(cases, linkedCategory.id),
    "junction",
  );

  assert.throws(() => loadCorpus(root), {
    message: /linked-category: Expected a category directory/,
  });
});

test("checks recorded runtime compatibility and time-zone evidence", (context) => {
  const root = createTestCorpus(context);
  const metadata = exampleMetadata("time-zone-case");
  metadata.compatibility.minimumMajor = 25;
  metadata.verification.timeZone = "America/Imaginary_City";
  writeTestCase(root, "time-zone-case", metadata);

  assert.throws(
    () => loadCorpus(root),
    (error: unknown) => {
      assert.ok(error instanceof CorpusValidationError);
      assert.match(
        error.message,
        /verification\.evidence\.nodeVersion: Must be at least Node 25/,
      );
      assert.match(
        error.message,
        /verification\.timeZone: Unrecognised time zone "America\/Imaginary_City"/,
      );
      assert.match(
        error.message,
        /verification\.evidence\.tzdataVersion: Required/,
      );
      return true;
    },
  );
});
