# A locked Response body can be unusable while bodyUsed is false

Acquiring a reader from `response.body` locks the stream. Fetch prohibits body
consumption methods while the stream is locked. `bodyUsed` reflects whether the
stream has been read from or cancelled, which is a separate condition.

## Observed behaviour

Node rejected `text()` with `TypeError` while the unread reader held the lock.
Releasing that reader let `text()` return the full text. Reading from a second
response and releasing its lock left `bodyUsed` true and `text()` still
rejected.

## Application considerations

Give one component ownership of reading a response body. Code that borrows a
reader should release it and communicate whether it consumed bytes, since
checking `bodyUsed` alone misses an outstanding lock.
