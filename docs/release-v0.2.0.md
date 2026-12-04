# Oddstate v0.2.0

This release reviews all 80 cases across seven categories. It adds focused
examples and clearer explanations of where the behaviour shows up in real
code. The date-only case compares the three timestamp inputs directly,
the SQLite window case shows the totals for tied rows, and the UTF-8 case
shows how to reuse a decoder across chunks.

Several cases now distinguish states that are easy to confuse. A locked
Fetch body can still have `bodyUsed` set to false. An empty SQLite sum differs
from a charge and refund that add up to zero. A multipart upload’s filename
can differ from the form field name.

The website, core library, CLI and agent skill use the same corpus. Existing
case IDs, 177 fixture files, reproduction commands and recorded verification
evidence carry forward. The public package APIs and Node.js 24 minimum are
the same.
