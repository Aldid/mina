# Photo safety verification

- Full `npm test` passed after the storage/guard fix: 28 photo-flow cases plus the existing care, journal, capture, provider-contract and localization suites. Seven new photo safety/archive regressions were added to the existing photo-flow suite.
- New archive tests cover mixed valid/invalid entries, all-invalid archives, optional unknown metadata/report fallback, raw data preservation after reads/new saves, and the raw 20-record limit.
- Guard tests exercise a current draft while another archive item is selected, changed reports on saved photos, reset vs replacement scope, canonical report comparison after storage normalization, delayed saves, partial failure, successful retry, and continuation only after all writes.
- Final `npm run build:ios` passed after the last source/catalog edit, including compilation and TypeScript checking. Exported offline assets were synchronized to the iOS project. `npm run check:ios` and `git diff --check` passed.
- Browser 390 × 844 using the public Matplotlib Grace Hopper fixture: captured a local result with no automatic persistence; the header and new-photo button both prompted before replacement; Cancel preserved the same timestamp/result. Continue without saving opened the scanner; closing it preserved the original draft. Discard-from-session and new-session controls also prompted; Escape/Cancel preserved the photo.
- Browser 320 × 740, French: translated dialog fit with all buttons visible. Restored Russian and default viewport; closed the test tab. No personal photos, external AI requests, or saved archive records were used for browser QA.
- Browser evidence: `/Users/user/Documents/ChatGPT/ai agents/artifacts/mina-photo-safety/unsaved-photo-390.png` and `unsaved-photo-fr-320.png`.

The save-success/failure and damaged-record scenarios are exercised with isolated fake-indexeddb, not by corrupting the user's browser archive. No new physical-iPhone installation, camera/HEIC, or native runtime test was performed. Existing unsaved data remains session-only when the app is closed; this change adds guards to in-app replacement/discard/reset actions and keeps persistence explicit.
