import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };

test("the PCAP magic identifies the byte order for the same logical header", () => {
  const fixtures = [
    { file: "big-endian.bin", magic: expected.bigEndianMagic },
    {
      file: "little-endian.bin",
      magic: expected.littleEndianMagicReadAsBigEndian,
    },
  ];

  for (const { file, magic } of fixtures) {
    const bytes = readFileSync(new URL("./fixtures/" + file, import.meta.url));
    assert.equal(bytes.length, 24);
    const header = new DataView(
      bytes.buffer,
      bytes.byteOffset,
      bytes.byteLength,
    );
    const observedMagic = header.getUint32(0);
    assert.equal(observedMagic, magic);
    const littleEndian = observedMagic === 0xd4c3b2a1;

    // PCAP stores the link type in the low 16 bits of a word that also contains flags.
    const linkType = header.getUint32(20, littleEndian) & 0xffff;
    assert.deepEqual(
      {
        major: header.getUint16(4, littleEndian),
        minor: header.getUint16(6, littleEndian),
        snapshotLength: header.getUint32(16, littleEndian),
        linkType,
      },
      expected.header,
    );

    if (littleEndian) {
      assert.equal(header.getUint32(16), expected.wrongSnapshotLength);
    }
  }
});
