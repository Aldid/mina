# Photo safety

Status: implemented and verified

Protect the current unsaved photo/report before opening a replacement scan or discarding the photo. Protect unsaved photos/reports and session diary before a new session. Offer explicit save-and-continue, continue without saving, and cancel. A failed save must keep the pending action and in-memory data. Saved photos need no replacement prompt. Clearing the text journal must not clear the separate photo session.

Read valid archive records even if another record is malformed. Expose unreadable count to the UI, preserve unreadable raw records, keep true IndexedDB errors distinct, and retain the existing raw-record archive limit. Do not automatically save/delete photos or introduce network processing.

Acceptance: mixed/all-invalid archives, preserved malformed raw data and quota; pending-save sequencing/failure; current vs archived report drafts; cancel/save/discard in mobile UI; all six languages; complete existing tests, types and iOS static export.

Verification details: see verification.md. Physical iPhone installation/testing remains separate. The browser verifies the prompt/cancel/continue-to-scan flows; successful/failed writes and continuation ordering are covered by the isolated storage tests.
