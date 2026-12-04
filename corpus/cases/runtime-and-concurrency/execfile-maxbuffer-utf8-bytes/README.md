# execFile() maxBuffer counts bytes before decoding stdout

Both `ABCD` and `éBCD` have JavaScript length four. A child writing them to
stdout produces four and five UTF-8 bytes respectively. `execFile()` enforces
`maxBuffer` on bytes even when the caller requests a decoded string.

## Observed behaviour

The ASCII child completed and returned all four characters. The accented child
exceeded the four-byte `maxBuffer` limit. The promisified call rejected with
`ERR_CHILD_PROCESS_STDIO_MAXBUFFER`.

## Application considerations

Set output limits in bytes and handle overflow when a process produces localised
text. For potentially large output, use a streaming child process API and apply
your own limit as you read the chunks.
