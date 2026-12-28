import assert from "node:assert/strict";
import { test } from "node:test";

import { searchCases } from "@oddstate/core";
import { searchCases as browserSearch } from "@oddstate/core/search";

const reviewQueries = [
  ["why does await forEach not wait", "array-foreach-async"],
  ["map parseInt NaN", "array-map-parseint"],
  ["JSON.stringify BigInt", "json-bigint-stringify"],
  ["JSON lines", "json-lines-parse"],
  ["regex test alternates", "regex-test-lastindex"],
  ["date in 1970", "date-unix-seconds"],
  ["SQLite integer division", "sqlite-integer-division"],
  ["URLSearchParams full URL", "url-search-params-full-url"],
  ["path basename Windows", "path-windows-basename"],
  ["why does fetch not throw on 404", "fetch-http-error"],
  ["CSV quoted newlines", "csv-quoted-newline"],
  ["birthday off by one", "date-only-utc"],
  ["cron runs twice during DST", "dst-repeated-local-time"],
  ["DST spring forward nonexistent time", "lord-howe-dst-gap"],
  ["add one day daylight saving", "calendar-day-across-dst"],
  ["setMonth skips February", "date-set-utc-month-overflow"],
  ["emoji character count", "emoji-grapheme-length"],
  ["base URL missing version", "relative-url-trailing-slash"],
  ["URLSearchParams turns plus into space", "form-query-repeated-keys"],
  [
    "URLSearchParams serialization changes %20 to +",
    "search-params-reserialisation",
  ],
  ["forward multiple cookies", "multiple-set-cookie-headers"],
  ["JSON duplicate property names reviver", "json-duplicate-keys"],
  ["JSON.parse 9007199254740993", "json-integer-precision"],
  ["PATCH undefined vs null", "json-stringify-undefined"],
  ["UTF-8 U+FFFD chunks", "utf8-split-sequence"],
  ["JSON unexpected token BOM", "utf8-bom-textdecoder"],
  ["UTF-8 byte length", "utf8-byte-length"],
  ["Turkish case folding", "turkish-locale-lowercase"],
  ["Unicode normalization NFC", "unicode-normalized-keys"],
  ["query-serialisation-results", "search-params-reserialisation"],
  ["JSON.parse", "json-duplicate-keys"],
  ["SQL NULL unique constraint", "sqlite-unique-allows-multiple-nulls"],
] as const;

// These queries were chosen separately from the independent review.
const additionalQueries = [
  ["How can I tell a 404 Response from a network failure?", "fetch-http-error"],
  ["CSV records with embedded CRLF", "csv-quoted-newline"],
  ["Why did my birthday display a day early?", "date-only-utc"],
  ["repeated 01:30 offsetless timestamp", "dst-repeated-local-time"],
  ["23 elapsed hours for a daily reminder", "calendar-day-across-dst"],
  [
    "what happens when January 31 moves to February",
    "date-set-utc-month-overflow",
  ],
  ["joined emoji grapheme clusters", "emoji-grapheme-length"],
  ["What happens to an undefined array entry?", "json-stringify-undefined"],
  ["NFC lookup with composed keys", "unicode-normalized-keys"],
  ["TextDecoder keeps the leading byte order mark", "utf8-bom-textdecoder"],
  ["resolved-endpoints", "relative-url-trailing-slash"],
  ["why is the expires date split on a comma", "multiple-set-cookie-headers"],
  ["string character length differs from bytes", "utf8-byte-length"],
  ["lowercasing dotted I for Turkish indexes", "turkish-locale-lowercase"],
] as const;

const unrelatedQueries = [
  "quasar orbital period",
  "how to bake sourdough",
  "Java equals hashCode contract",
  "SQL NULL bitmap index compression",
  "Rust string ownership borrowing",
  "Python daylight saving pytz ambiguity",
  "JavaScript JSON Schema arrays",
  "HTTP 404 nginx configuration",
  "JavaScript Map weak references",
  "Unicode emoji font rendering",
  "How do I fix it?",
  "C++ move constructor",
];

test("review queries rank their intended case first", () => {
  for (const [query, expectedId] of reviewQueries) {
    const results = searchCases(query);
    assert.equal(results[0]?.id, expectedId, query);
    assert.deepEqual(browserSearch(query), results, query);
  }
});

test("search preserves recall for a separate set of queries", () => {
  const missed: string[] = [];

  for (const [query, expectedId] of additionalQueries) {
    if (searchCases(query)[0]?.id !== expectedId) {
      missed.push(query);
    }
  }

  assert.ok(missed.length <= 1, `Missed: ${missed.join(", ")}`);
});

test("search limits results for unrelated queries with some overlapping terms", () => {
  const falsePositives = unrelatedQueries.filter(
    (query) => searchCases(query).length > 0,
  );
  assert.ok(
    falsePositives.length <= 1,
    `Unexpected matches: ${falsePositives.join(", ")}`,
  );
});
