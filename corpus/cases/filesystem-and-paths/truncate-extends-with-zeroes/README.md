# fs.truncate() can grow a file and fill the new bytes with zeros

Calling `truncate()` with length 8 on a four-byte file extends it. The original
prefix stays in place and reads from the additional bytes yield zeros.

## Observed behaviour

Node returned all four original bytes followed by four zeros. Truncating the
same file to length 2 then left only the first two bytes.

## Application considerations

Check the requested size before using truncate as a cleanup operation for a
partial binary write. Extending a file to the expected size can make an
incomplete record pass a size check while its unwritten fields read as zero.
