# Language switching — verification

Completed 3 November 2026 in the existing Mina checkout.

## Implemented

- Settings language selector: Русский, English, Қазақша, 简体中文, Français, Español.
- 494 source messages with complete translations in five additional languages across the active app. Russian remains the default and fallback. Legacy unused demo components are outside the active UI.
- Separate `mina.language.v1` preference; blocked storage keeps an in-session choice. No translation service, new dependency, journal migration or photo transmission.
- Localized dates, day counts, care plan explanations/steps, scanner checks, consent, failures and accessible names. Stable IDs/local calendar days/timezones remain unchanged.
- Provider updates language without remounting the app. A follow-up review found and fixed misleading cross-window save status after removing the preference.
- Six native iOS camera-purpose strings and supported bundle languages registered in the resource graph. Native system dialogs follow iOS preferred app language; changing the web UI selection does not change iOS settings.

## Automated evidence

- Full `npm test`: passed existing behavior suites plus 8 language groups.
- Final `node --import tsx tests/testI18n.ts`: 8 groups passed after the cross-window status adjustment.
- `npx tsc --noEmit --incremental false`: passed; final static export also checked types.
- Final `npm run build:ios`: passed; offline export and Capacitor resource sync completed. This is not a signed native binary or an installation on a phone.
- Final `npm run check:ios`: passed.
- `plutil -lint`: Info.plist, Xcode project and all six InfoPlist.strings files passed.
- Source catalog inventory: 494 entries; no missing Russian display literals in the active components and live libraries; interpolation and duplicate conflicts checked.
- `git diff --check`: passed.

## Browser evidence

Used a Chrome Guest window after automatic approval rejected opening the personal Chrome profile. No personal tabs were opened.

- Changed Russian → English; settings, navigation and document title updated.
- Reloaded: English remained selected and Today displayed in English.
- At a 375 × 812 viewport, selected Kazakh, Simplified Chinese, French, Spanish, then Russian. Each language updated the displayed settings and save confirmation.
- Chinese glyphs rendered; French long headings/buttons wrapped without visible clipping in the checked settings viewport.
- Marked the first morning care step in English, switched through the other languages, returned to Russian and Care: `Утро · 1/3` and `Шаг 1 · Выполнено` remained.
- No device diary saving was enabled and no personal photo was used for language QA.

Screenshots:
- `/Users/user/Documents/ChatGPT/ai agents/artifacts/mina-languages/today-en-375.png`
- `/Users/user/Documents/ChatGPT/ai agents/artifacts/mina-languages/settings-zh-375.png`
- `/Users/user/Documents/ChatGPT/ai agents/artifacts/mina-languages/settings-fr-375.png`

## Limits

The new version was not installed or checked on a physical iPhone in this task. Translation completeness and runtime checks do not constitute native-speaker editorial approval or clinical validation. Photo-state retention was reviewed in code; the browser retention check used care marks rather than a new face photo.
