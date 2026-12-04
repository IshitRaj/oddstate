# A locked Response body can be unusable while bodyUsed is false

Acquiring a reader from `response.body` locks the stream. Fetch’s body methods,
such as `text()` and `json()`, reject when the stream is locked or when a read
or cancellation has disturbed it. `bodyUsed` reports only the disturbed state.

## Observed behaviour

Node’s `text()` behaved differently in three states.

- Reader acquired, with no read: `bodyUsed` was false and `text()` rejected.
- Unread reader released: `bodyUsed` was false and `text()` returned the text.
- Reader read and then released: `bodyUsed` stayed true and `text()` rejected.

The rejected calls both produced `TypeError`.

## Application considerations

Give one component ownership of reading a response body. Code that borrows a
reader should release it and communicate whether it started reading or
cancelled the stream. Checking `bodyUsed` alone misses an outstanding lock.
