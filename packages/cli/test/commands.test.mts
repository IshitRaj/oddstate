import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import {
  getCase,
  getRelatedCases,
  listCases,
  listCategories,
  searchCases,
} from "@oddstate/core";

import { isolatedCli } from "./run-cli.mts";

const { directory, executable, json, run } = isolatedCli();

test("global and command help describe the installed executable", () => {
  const help = run([]).stdout;
  assert.deepEqual(run(["-h"]).stdout, help);
  assert.deepEqual(run(["--json", "--help"]).stdout, help);
  assert.match(help.toString("utf8"), /oddstate <command> \[options\]/);
  assert.match(
    help.toString("utf8"),
    /evidence\s+Read the recorded verification/,
  );
  assert.match(
    run(["fixture", "--help"]).stdout.toString("utf8"),
    /--output <file>/,
  );
  const searchHelp = run(["--help", "search"]).stdout.toString("utf8");
  assert.match(searchHelp, /--node-major <major>.*verification floor/);
  assert.match(searchHelp, /evidence <case-id>.*recorded run/);

  if (process.platform !== "win32") {
    const result = spawnSync(executable, ["--help"], {
      cwd: directory,
      timeout: 10_000,
    });
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stderr.toString("utf8"));
    assert.deepEqual(result.stdout, help);
  }
});

test("list and categories produce readable text and stable ordered arrays", () => {
  assert.deepEqual(json(["list"]), listCases());
  assert.deepEqual(json(["categories"]), listCategories());
  const filters = { category: "dates-and-times", nodeMajor: 24 };
  assert.deepEqual(
    json(["list", "--category=dates-and-times", "--node-major", "24"]),
    listCases(filters),
  );

  const { stdout } = run(["list", "--category", "dates-and-times"]);
  assert.match(stdout.toString("utf8"), /date-only-utc.*\[dates-and-times\]/);
  assert.match(
    run(["categories"]).stdout.toString("utf8"),
    /text-and-encoding\s+Text and encoding/,
  );
});

test("search keeps core relevance order and supports query words, filters and --", () => {
  assert.deepEqual(json(["search", "line", "feed"]), searchCases("line feed"));
  assert.deepEqual(
    json([
      "search",
      "sequence",
      "--category",
      "text-and-encoding",
      "--node-major=24",
    ]),
    searchCases("sequence", { category: "text-and-encoding", nodeMajor: 24 }),
  );
  assert.deepEqual(
    json(["search", "--", "-sequence"]),
    searchCases("-sequence"),
  );
});

test("show, evidence and related expose the appropriate core data", () => {
  const id = "date-only-utc";
  const edgeCase = getCase(id);
  assert.ok(edgeCase);
  assert.deepEqual(json(["show", id]), {
    ...edgeCase,
    reproduction: {
      testPath: "corpus/cases/dates-and-times/date-only-utc/verify.test.mts",
      command: "pnpm corpus:verify --case date-only-utc",
    },
  });
  assert.deepEqual(json(["evidence", id]), {
    id,
    compatibility: edgeCase.compatibility,
    verification: edgeCase.verification,
  });
  assert.deepEqual(json(["related", id]), getRelatedCases(id));

  const { stdout } = run(["show", id]);
  const description = stdout.toString("utf8");
  assert.ok(description.includes(edgeCase.markdown));
  assert.match(description, /Fixtures\n\s+date-inputs/);
  assert.match(description, /References\n/);
  assert.match(
    description,
    /Related cases\n\s+calendar-day-across-dst\n\s+dst-repeated-local-time/,
  );
  assert.match(description, /Reproduce from the repository root/);
  assert.match(
    description,
    /corpus\/cases\/dates-and-times\/date-only-utc\/verify\.test\.mts/,
  );
  assert.match(description, /pnpm corpus:verify --case date-only-utc/);

  const evidence = run(["evidence", id]).stdout.toString("utf8");
  assert.match(evidence, /Recorded verification for date-only-utc/);
  assert.match(evidence, /Time zone\s+America\/Los_Angeles/);
  assert.match(evidence, /Reproducer requires Node 24 or newer/);
});

test("empty lists are successful in both output formats", () => {
  assert.deepEqual(json(["list", "--category", "missing-category"]), []);
  assert.deepEqual(json(["list", "--node-major", "23"]), []);
  assert.deepEqual(json(["search", "sequen"]), []);
  assert.equal(
    run(["search", "sequen"]).stdout.toString("utf8"),
    "No cases found. Try fewer words, an API name or broader filters.\n",
  );
});

test("a case without related links returns an empty list in both formats", () => {
  const standalone = isolatedCli();
  const snapshot = join(
    standalone.directory,
    "node_modules",
    "@oddstate",
    "core",
    "dist",
    "corpus-data.js",
  );
  writeFileSync(
    snapshot,
    'export const corpus = { cases: [{ metadata: { id: "standalone" } }] };\n',
  );

  assert.deepEqual(standalone.json(["related", "standalone"]), []);
  assert.equal(
    standalone.run(["related", "standalone"]).stdout.toString("utf8"),
    "No related cases found.\n",
  );
});

test("invalid invocations exit 2 and keep diagnostics off stdout", () => {
  const invalid: [string[], RegExp][] = [
    [["--json"], /A command is required/],
    [["constructor"], /Unknown command/],
    [["list", "extra"], /no positional arguments/],
    [["categories", "extra"], /no positional arguments/],
    [["search", "  "], /non-empty query/],
    [["evidence"], /exactly one case ID/],
    [["show", "date-only-utc", "extra"], /exactly one case ID/],
    [["fixture", "date-only-utc"], /requires a case ID and a fixture ID/],
    [["list", "--typo"], /Unknown option/],
    [["list", "--category"], /argument missing/],
    [["list", "--category="], /requires a category ID/],
    [
      ["list", "--node-major=24", "--node-major=25"],
      /specified more than once/,
    ],
    [["list", "--node-major=0x18"], /positive safe integer/],
    [["list", "--node-major=-1"], /positive safe integer/],
    [["list", "--node-major=9007199254740992"], /positive safe integer/],
    [
      ["show", "date-only-utc", "--category=dates-and-times"],
      /requires list or search/,
    ],
    [["categories", "--output=test"], /requires the fixture command/],
  ];

  for (const [args, message] of invalid) {
    const { stderr } = run(args, 2);
    assert.match(stderr, message, args.join(" "));
    assert.match(stderr, /oddstate --help/);
  }
});

test("unknown cases exit 3 for case-specific commands", () => {
  for (const command of ["show", "evidence", "related"]) {
    const result = run([command, "unknown-case", "--json"], 3);
    assert.match(result.stderr, /Case "unknown-case" was not found/);
  }
});

test("help stays available when core is missing and commands report the load failure", () => {
  const core = join(directory, "node_modules", "@oddstate", "core");
  const hiddenCore = join(directory, "core-backup");
  renameSync(core, hiddenCore);
  try {
    assert.match(run(["--help"]).stdout.toString("utf8"), /Usage/);
    assert.match(run(["list", "--json"], 1).stderr, /@oddstate\/core/);
  } finally {
    renameSync(hiddenCore, core);
  }
});
