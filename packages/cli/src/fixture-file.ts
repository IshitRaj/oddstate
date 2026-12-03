import { closeSync, openSync, unlinkSync, writeFileSync } from "node:fs";

export function writeNewFile(path: string, content: string | Uint8Array) {
  const destination = JSON.stringify(path);
  let file: number;

  try {
    // Exclusive creation protects both existing files and symlinks during concurrent exports.
    file = openSync(path, "wx");
  } catch (error) {
    if (!(error instanceof Error)) {
      throw error;
    }

    if ("code" in error && error.code === "EEXIST") {
      throw new Error(`Destination ${destination} already exists.`, {
        cause: error,
      });
    }

    throw new Error(`Could not create ${destination}. ${error.message}`, {
      cause: error,
    });
  }

  try {
    try {
      writeFileSync(file, content);
    } finally {
      closeSync(file);
    }
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);

    // Remove the incomplete export only after exclusive creation succeeded.
    try {
      unlinkSync(path);
    } catch (cleanupError) {
      const cleanup =
        cleanupError instanceof Error
          ? cleanupError.message
          : String(cleanupError);
      throw new Error(
        `Could not write ${destination}. ${reason} Could not remove the incomplete file. ${cleanup}`,
        { cause: cleanupError },
      );
    }

    throw new Error(`Could not write ${destination}. ${reason}`, {
      cause: error,
    });
  }
}
