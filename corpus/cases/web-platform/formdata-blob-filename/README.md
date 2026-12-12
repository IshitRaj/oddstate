# FormData gives an unnamed Blob the filename blob

Appending a plain `Blob` to `FormData` gives the uploaded file the name `blob`.
Pass a third argument to `append` when the receiver should see a filename such
as `daily.csv`.

## The CSV arrives without its extension

An export tool generates CSV in memory. A `Blob` holds the bytes and their media
type, here `text/csv`. It has no filename. The first argument to `append` names
the form field, which is how the receiver finds the upload.

Run `node example.mjs` with Node.js 24+. The request is built and read locally
without sending an upload.

```js
const csv = new Blob(["id,total\n1,42\n"], { type: "text/csv" });
for (const named of [false, true]) {
  const form = new FormData();
  if (named) {
    form.append("report", csv, "daily.csv");
  } else {
    form.append("report", csv);
  }
  const request = new Request("https://example.test/upload", {
    method: "POST",
    body: form,
  });
  const parsed = await request.formData();
  const file = parsed.get("report");
  console.log(file.name, file.type, (await file.text()) === (await csv.text()));
}
// blob text/csv true
// daily.csv text/csv true
```

## What travels with the CSV?

A multipart request gives each field its own section. For a bare blob the form
creates a file entry and supplies the default name. The third argument changes
the filename in that section. The two `true` results show that the CSV text
survived both uploads unchanged.

Supply a name when users download the file later or the receiver expects an
extension. A filename alone cannot tell you whether the contents
[parse correctly as CSV](https://oddstate.dev/cases/csv-quoted-newline).
