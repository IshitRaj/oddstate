"""Create the skill ZIP and inspect release archives with standard-library tools."""

import hashlib
import json
import stat
import sys
import tarfile
import zipfile
from pathlib import Path, PurePosixPath


def zip_skill(directory, output):
    with zipfile.ZipFile(output, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for file in sorted(directory.rglob("*")):
            if file.is_symlink():
                raise ValueError(f"Unexpected symlink: {file}")
            if file.is_file():
                name = file.relative_to(directory.parent).as_posix()
                entry = zipfile.ZipInfo(name, (1980, 1, 1, 0, 0, 0))
                entry.create_system = 3
                entry.external_attr = (stat.S_IFREG | 0o644) << 16
                archive.writestr(entry, file.read_bytes(), zipfile.ZIP_DEFLATED)


def archive_files(path):
    if path.suffix == ".tgz":
        with tarfile.open(path, "r:gz") as archive:
            for entry in archive:
                if not entry.isdir():
                    if not entry.isfile():
                        raise ValueError(f"Unexpected archive entry: {entry.name}")
                    with archive.extractfile(entry) as file:
                        yield entry.name, file.read()
    elif path.suffix == ".zip":
        with zipfile.ZipFile(path) as archive:
            for entry in archive.infolist():
                if not entry.is_dir():
                    if not stat.S_ISREG(entry.external_attr >> 16):
                        raise ValueError(f"Unexpected archive entry: {entry.filename}")
                    yield entry.filename, archive.read(entry)
    else:
        raise ValueError(f"Unsupported archive: {path}")


def checked_files(path):
    seen = set()
    for name, content in archive_files(path):
        candidate = PurePosixPath(name)
        if (
            name in seen
            or name != candidate.as_posix()
            or candidate.is_absolute()
            or ".." in candidate.parts
            or "\\" in name
            or ":" in name
        ):
            raise ValueError(f"Invalid archive path: {name}")
        seen.add(name)
        yield name, content


def inspect(path):
    files = {}
    manifest = None
    for name, content in checked_files(path):
        files[name] = {"bytes": len(content), "sha256": hashlib.sha256(content).hexdigest()}
        if name == "package/package.json":
            manifest = json.loads(content)
    print(json.dumps({"files": files, "manifest": manifest}))


if __name__ == "__main__":
    action, path, *rest = sys.argv[1:]
    if action == "zip" and len(rest) == 1:
        zip_skill(Path(path), Path(rest[0]))
    elif action == "inspect" and not rest:
        inspect(Path(path))
    elif action == "manifest" and not rest:
        entries = dict(checked_files(Path(path)))
        sys.stdout.buffer.write(entries["package/package.json"])
    elif action == "unzip" and len(rest) == 1:
        entries = list(checked_files(Path(path)))
        for name, content in entries:
            file = Path(rest[0], name)
            file.parent.mkdir(parents=True, exist_ok=True)
            with file.open("xb") as output:
                output.write(content)
    else:
        sys.exit("Usage: archives.py zip|inspect|manifest|unzip <path> [output]")
