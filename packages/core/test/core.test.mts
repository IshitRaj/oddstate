import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import {
  getCase,
  getFixture,
  getRelatedCases,
  listCases,
  listCategories,
  searchCases,
} from "@oddstate/core";
import type { CaseSummary, EdgeCase } from "@oddstate/core";
import { searchCases as searchBrowserCorpus } from "@oddstate/core/search";

function caseIds(cases: CaseSummary[]) {
  return cases.map(({ id }) => id);
}

test("browser search preserves offline scoring, filters and result independence", () => {
  for (const query of [
    "",
    "line feed",
    "sequence",
    "decoding",
    "cafe\u0301",
    "node",
    "no match expected",
  ]) {
    const filters = { category: "text-and-encoding", nodeMajor: 24 };
    assert.deepEqual(searchBrowserCorpus(query), searchCases(query));
    assert.deepEqual(
      searchBrowserCorpus(query, filters),
      searchCases(query, filters),
    );
  }
  assert.throws(() => searchBrowserCorpus("", { nodeMajor: 0 }), RangeError);
  const [match] = searchBrowserCorpus("precision");
  assert.ok(match);
  match.id = "changed";
  assert.equal(
    searchBrowserCorpus("precision")[0]?.id,
    "json-integer-precision",
  );
});

test("retrieves an exact case with Markdown, fixture descriptors and verification evidence", () => {
  const edgeCase: EdgeCase | undefined = getCase("date-only-utc");

  assert.ok(edgeCase);
  assert.equal(edgeCase.category, "dates-and-times");
  assert.equal(
    edgeCase.markdown,
    readFileSync(
      new URL(
        "../../../corpus/cases/dates-and-times/date-only-utc/README.md",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  assert.equal(edgeCase.references[0]?.kind, "specification");
  assert.deepEqual(
    edgeCase.fixtures.map(({ role }) => role),
    ["input", "expected"],
  );
  assert.equal(edgeCase.compatibility.runtime, "node");
  assert.equal(edgeCase.compatibility.minimumMajor, 24);
  assert.equal(edgeCase.verification.timeZone, "America/Los_Angeles");
  assert.match(edgeCase.verification.evidence.nodeVersion, /^\d+\.\d+\.\d+$/);
  assert.ok(edgeCase.verification.evidence.tzdataVersion);
});

test("lists categories and case summaries in stable order and combines filters", () => {
  assert.ok(listCategories().some(({ id }) => id === "dates-and-times"));
  const cases = listCases();
  const ids = caseIds(cases);
  assert.deepEqual(ids, [...ids].sort());
  assert.deepEqual(Object.keys(cases[0] ?? {}).sort(), [
    "category",
    "id",
    "summary",
    "title",
  ]);

  const dates = cases.filter(({ category }) => category === "dates-and-times");
  const dateIds = caseIds(dates);
  assert.ok(dateIds.includes("date-only-utc"));
  assert.deepEqual(
    caseIds(listCases({ category: "dates-and-times" })),
    dateIds,
  );
  assert.deepEqual(
    caseIds(listCases({ category: "dates-and-times", nodeMajor: 24 })),
    dateIds,
  );
  assert.deepEqual(
    listCases({ category: "dates-and-times", nodeMajor: 23 }),
    [],
  );
  assert.deepEqual(listCases({ category: "missing-category" }), []);
});

test("looks up direct related cases in declared order and handles unknown IDs", () => {
  assert.deepEqual(caseIds(getRelatedCases("date-only-utc")), [
    "calendar-day-across-dst",
    "dst-repeated-local-time",
  ]);
  assert.deepEqual(caseIds(getRelatedCases("lord-howe-dst-gap")), [
    "dst-repeated-local-time",
    "calendar-day-across-dst",
  ]);
  assert.deepEqual(caseIds(getRelatedCases("json-integer-precision")), [
    "sqlite-numeric-affinity-leading-zero",
    "float32-nodata-sentinel-rounding",
  ]);

  for (const id of [
    "",
    "DATE-ONLY-UTC",
    "../date-only-utc",
    "constructor",
    "unknown-case",
  ]) {
    assert.equal(getCase(id), undefined);
    assert.equal(getFixture(id, "date-inputs"), undefined);
    assert.deepEqual(getRelatedCases(id), []);
  }
  assert.equal(getFixture("date-only-utc", "input.json"), undefined);
  assert.equal(getFixture("date-only-utc", "toString"), undefined);
});

test("serves original JSON and text and gives callers independent binary buffers", () => {
  const json = getFixture("json-integer-precision", "number-literals");
  assert.ok(json && json.format === "json");
  assert.equal(json.file, "input.json");
  assert.match(json.content, /"rounded": 9007199254740993,/);

  const text = getFixture("form-query-repeated-keys", "raw-query");
  assert.ok(text && text.format === "text");
  assert.deepEqual(new URLSearchParams(text.content).getAll("tag"), [
    "red tea",
    "red+tea",
    "green",
  ]);

  const binary = getFixture("utf8-split-sequence", "first-chunk");
  assert.ok(binary && binary.format === "binary");
  assert.deepEqual(binary.content, new Uint8Array([0x41, 0xf0, 0x9f]));
  binary.content[0] = 0;
  assert.deepEqual(
    getFixture("utf8-split-sequence", "first-chunk")?.content,
    new Uint8Array([0x41, 0xf0, 0x9f]),
  );
});

test("caller mutations leave future lookups, relationship lists and searches intact", () => {
  const edgeCase = getCase("date-only-utc");
  assert.ok(edgeCase);
  edgeCase.id = "changed";
  edgeCase.references.length = 0;
  edgeCase.relatedCases?.pop();
  edgeCase.verification.evidence.nodeVersion = "0.0.0";
  const [category] = listCategories();
  assert.ok(category);
  category.id = "changed";

  const freshCase = getCase("date-only-utc");
  assert.equal(freshCase?.id, "date-only-utc");
  assert.ok(freshCase.references[0]);
  assert.notEqual(freshCase.verification.evidence.nodeVersion, "0.0.0");
  assert.deepEqual(caseIds(getRelatedCases("date-only-utc")), [
    "calendar-day-across-dst",
    "dst-repeated-local-time",
  ]);
  assert.notEqual(listCategories()[0]?.id, "changed");
  assert.equal(searchCases("date-only")[0]?.id, "date-only-utc");
});

test("search matches all distinct terms across Markdown and metadata", () => {
  assert.deepEqual(caseIds(searchCases("  LINE-feed feed  ")), [
    "utf8-split-sequence",
  ]);
  const composedMatches = caseIds(searchCases("CAFÉ"));
  assert.ok(composedMatches.includes("unicode-normalized-keys"));
  assert.deepEqual(caseIds(searchCases("cafe\u0301")), composedMatches);
  assert.deepEqual(caseIds(searchCases("utf8 feed")), ["utf8-split-sequence"]);

  for (const query of ["", "  -!?  ", "sequenc", "precision nonexistent"]) {
    assert.deepEqual(searchCases(query), []);
  }
});

test("search ranks a title match ahead of a Markdown-only match with an earlier ID", () => {
  const matches = caseIds(searchCases("date"));
  const titleMatch = matches.indexOf("date-only-utc");
  const markdownMatch = matches.indexOf("calendar-day-across-dst");
  assert.ok(titleMatch >= 0 && markdownMatch > titleMatch);
});

test("search breaks ties by ID", () => {
  // This shared Markdown heading gives matches the same search weight.
  const ids = caseIds(searchCases("observed behaviour"));
  assert.ok(ids.length > 1);
  assert.deepEqual(ids, [...ids].sort());
});

test("search shares listing filters and both reject invalid Node majors", () => {
  assert.deepEqual(
    caseIds(
      searchCases("textdecoder", {
        category: "text-and-encoding",
        nodeMajor: 24,
      }),
    ),
    ["utf8-bom-textdecoder", "utf8-split-sequence"],
  );
  assert.deepEqual(
    searchCases("sequence", { category: "dates-and-times" }),
    [],
  );
  assert.deepEqual(searchCases("sequence", { nodeMajor: 23 }), []);

  for (const nodeMajor of [0, -1, 24.5, NaN, Infinity]) {
    assert.throws(() => listCases({ nodeMajor }), RangeError);
    assert.throws(() => searchCases("", { nodeMajor }), RangeError);
  }
});
