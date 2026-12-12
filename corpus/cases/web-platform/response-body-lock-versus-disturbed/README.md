# Why Response.text() can fail when bodyUsed is false

`response.bodyUsed` can be `false` even when `response.text()` rejects.
Acquiring a reader locks the stream immediately. The flag only tells you whether
reading or cancellation has started.

## A logger borrows the body

A logger might acquire a reader before handing a response to a parser. The
logger now has exclusive access even if it hasn’t read a byte. A read or
cancellation marks the stream as “disturbed”. That is the state `bodyUsed`
reports.

Run `node example.mjs` with Node.js 24+. Each response is constructed locally.
The two flags on each line are `bodyUsed` followed by `locked`.

```js
async function inspect(response) {
  console.log(response.bodyUsed, response.body.locked);
  try {
    console.log(await response.text());
  } catch (error) {
    console.log(error.name);
  }
}

const fresh = new Response("ready");
const reader = fresh.body.getReader();
await inspect(fresh);
reader.releaseLock();
await inspect(fresh);

const consumed = new Response("ready");
const other = consumed.body.getReader();
await other.read();
other.releaseLock();
await inspect(consumed);
// false true
// TypeError
// false false
// ready
// true false
// TypeError
```

## Releasing a reader cannot rewind the stream

The first attempt fails because the reader still holds the lock. No read has
started, so releasing the lock lets `text` succeed. In the second response a
read has already taken place. Releasing that lock leaves `bodyUsed` true.

Give one component responsibility for reading the body. A helper that only
borrows a reader should release it even on failure and tell the caller if it
read anything. If two consumers need the bytes, plan for
[how split streams finish or cancel](https://oddstate.dev/cases/readable-stream-tee-cancellation)
before either starts reading.
