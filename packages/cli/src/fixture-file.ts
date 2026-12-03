import {
  closeSync,
  fstatSync,
  lstatSync,
  openSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";

export function writeNewFile(path: string, content: string | Uint8Array) {
  const destination = JSON.stringify(path);
  const alreadyExists = `Destination ${destination} already exists.`;
  let file: number | undefined;

  try {
    // Windows may open a dangling junction even with exclusive creation.
    if (!lstatSync(path, { throwIfNoEntry: false })) {
      file = openSync(path, "wx");
    }
  } catch (error) {
    if (!(error instanceof Error)) {
      throw error;
    }

    if ("code" in error && error.code === "EEXIST") {
      throw new Error(alreadyExists, {
        cause: error,
      });
    }

    throw new Error(`Could not create ${destination}. ${error.message}`, {
      cause: error,
    });
  }

  if (file === undefined) {
    throw new Error(alreadyExists);
  }

  // A junction created between the path check and open must never be cleaned up as a partial export.
  try {
    if (!fstatSync(file).isFile()) {
      throw new Error(alreadyExists);
    }
  } catch (error) {
    closeSync(file);
    throw error;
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
