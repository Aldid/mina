# Mina language switching

Status: implemented and verified; physical-iPhone installation remains separate

Add live language switching in Settings: Russian (default), English, Kazakh, Simplified Chinese, French and Spanish. Keep the existing beauty theme and current working directory.

Requirements:
- Translate the active Today, Photo, Care, Journal and Settings flows, including scanner instructions, AI limitations, consent, errors, accessible names and copied care plans.
- Use local catalogs; no translation API, payment or transmission of user data.
- Persist only the language preference separately from diary/photo storage. Handle unavailable storage safely.
- Change language without remounting the app or losing an open photo, chosen day, care marks or diary entries.
- Localize displayed dates and day counts without changing persisted IDs, dates or timezones.
- Keep all manual-vs-model and clinical limitations in every translation.
- Verify catalog coverage and placeholders, existing behaviors, static iOS export and mobile wrapping.

Implementation: small React context, typed locale/catalog contracts, Russian source strings as stable lookup keys, explicit templates for dynamic copy. Work shared across foundation, care UI, photo UI and library/iOS integration.
