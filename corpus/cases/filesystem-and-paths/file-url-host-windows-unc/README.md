# Windows mode converts a hosted file URL to a UNC path

Node can turn `file://nas/exports/orders.csv` into `\\nas\exports\orders.csv` in
Windows mode. In POSIX mode, used on systems such as Linux, the same remote host
causes `fileURLToPath` to throw.

## Where did the server name go?

Suppose a manifest lists files for a Windows import job. Taking only the URL's
`pathname` gives `/exports/orders.csv`. The server name `nas` lives in a
separate field. A Windows network path uses the Universal Naming Convention
(UNC). It needs the server `nas` and the shared folder `exports`.

Run `node example.mjs` with Node.js 24+ on any host. Neither conversion opens a
connection.

```js
import { fileURLToPath } from "node:url";

const remote = new URL("file://nas/exports/orders.csv");
const local = new URL("file:///C:/exports/orders.csv");
console.log(remote.pathname); // /exports/orders.csv
console.log(fileURLToPath(remote, { windows: true }));
// \\nas\exports\orders.csv
try {
  fileURLToPath(remote, { windows: false });
} catch (error) {
  console.log(error.code); // ERR_INVALID_FILE_URL_HOST
}
console.log(fileURLToPath(local, { windows: true })); // C:\exports\orders.csv
console.log(fileURLToPath(local, { windows: false })); // /C:/exports/orders.csv
```

## Convert for the machine that will open the file

The local URL has an empty host. Windows interprets `C:` here as a drive, while
POSIX keeps it as part of the path. Select the target platform explicitly when
generating paths for a different system.

Successful conversion only describes a name. It says nothing about whether that
share is available. If the manifest already contains Windows filenames, check
[whether the drive path is absolute](https://oddstate.dev/cases/windows-drive-relative-path)
instead.
