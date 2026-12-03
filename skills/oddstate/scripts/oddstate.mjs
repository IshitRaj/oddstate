import { existsSync } from "node:fs";
import process from "node:process";
import { URL } from "node:url";

const entry = new URL("./runtime/dist/index.js", import.meta.url);

if (existsSync(entry)) {
  await import(entry.href);
} else {
  process.stderr.write(
    "Oddstate CLI snapshot is missing. Install the complete Oddstate skill folder.\n",
  );
  process.exitCode = 1;
}
