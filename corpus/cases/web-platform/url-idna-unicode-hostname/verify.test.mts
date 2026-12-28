import assert from "node:assert/strict";
import { test } from "node:test";
import { domainToUnicode } from "node:url";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("Unicode and Punycode inputs produce the same canonical URL", () => {
  assert.notEqual(input.unicode, input.ascii);
  const unicode = new URL(input.unicode);
  const ascii = new URL(input.ascii);
  const different = new URL(input.distinct);

  assert.equal(unicode.hostname, expected.host);
  assert.equal(unicode.href, expected.href);
  assert.equal(ascii.href, unicode.href);
  assert.equal(unicode.origin, expected.origin);
  assert.equal(ascii.origin, unicode.origin);
  assert.notEqual(different.origin, unicode.origin);
  assert.equal(domainToUnicode(unicode.hostname), expected.display);
});
