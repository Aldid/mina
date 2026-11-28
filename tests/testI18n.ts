import assert from 'node:assert/strict';
import { messageCatalogs, messages, readLanguagePreference, saveLanguagePreference, translate } from '../src/lib/i18nCore';
import { LANGUAGE_NAMES, LANGUAGE_PREFERENCE_KEY, LOCALES, normalizeLocale } from '../src/lib/i18nTypes';
import { careForSymptoms, emptyEntry, formatDay, updateJournal } from '../src/lib/dailyCare';
import { photoDayLabel } from '../src/lib/photoObservations';
import { dayCountLabel } from '../src/lib/weeklyReview';

let passedGroups = 0;
function test(name: string, run: () => void): void {
  run(); passedGroups += 1; console.log(`PASS ${name}`);
}
const placeholders = (value: string) => Array.from(value.matchAll(/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g)).map(match => match[1]).sort();

test('The six supported languages have readable native names and safe locale normalization', () => {
  assert.deepEqual(LOCALES, ['ru', 'en', 'kk', 'zh-CN', 'fr', 'es']);
  for (const locale of LOCALES) {
    assert.ok(LANGUAGE_NAMES[locale].trim());
    assert.equal(normalizeLocale(locale), locale);
  }
  assert.equal(normalizeLocale('en-US'), 'en');
  assert.equal(normalizeLocale(' kk_KZ '), 'kk');
  assert.equal(normalizeLocale('zh-Hans-CN'), 'zh-CN');
  assert.equal(normalizeLocale('fr-CA'), 'fr');
  for (const invalid of [null, undefined, '', '{"locale":"en"}', 'de', 42, {}]) assert.equal(normalizeLocale(invalid), 'ru');
});

test('Every message has all five translations and preserves all interpolation values', () => {
  assert.ok(Object.keys(messages).length > 0);
  for (const [source, translations] of Object.entries(messages)) {
    assert.ok(source.trim());
    for (const locale of LOCALES.filter(value => value !== 'ru')) {
      assert.equal(typeof translations[locale], 'string', `${locale}: missing ${source}`);
      assert.ok(translations[locale].trim(), `${locale}: empty ${source}`);
      assert.deepEqual(placeholders(translations[locale]), placeholders(source), `${locale}: interpolation mismatch for ${source}`);
    }
  }
});

test('Shared source messages cannot silently acquire conflicting translations in another catalog', () => {
  const seen = new Map<string, { name: string; value: unknown }>();
  for (const [name, catalog] of Object.entries(messageCatalogs)) for (const [source, value] of Object.entries(catalog)) {
    const previous = seen.get(source);
    if (previous) assert.deepEqual(value, previous.value, `Conflicting message in ${previous.name}/${name}: ${source}`);
    else seen.set(source, { name, value });
  }
});

test('Language selection affects UI text while Russian remains a complete fallback', () => {
  assert.equal(translate('ru', 'Язык приложения'), 'Язык приложения');
  assert.equal(translate('en', 'Язык приложения'), 'App language');
  assert.equal(translate('kk', 'Язык приложения'), 'Қолданба тілі');
  assert.equal(translate('zh-CN', 'Язык приложения'), '应用语言');
  assert.equal(translate('fr', 'Язык приложения'), 'Langue de l’application');
  assert.equal(translate('es', 'Язык приложения'), 'Idioma de la aplicación');
  assert.equal(translate('en', 'Unregistered message'), 'Unregistered message');
  assert.equal(translate('ru', '{count} · {date}', { count: 0, date: '2026-11-03' }), '0 · 2026-11-03');
  assert.equal(translate('en', '{count} {other}', { count: 2 }), '2 {other}');
});

test('Saving a language writes only its own preference, preserving diary and photo-related values', () => {
  const values = new Map<string, string>([['mina.journal', '{"symptoms":["tightness"]}'], ['photos', 'existing-photo-id']]);
  const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
  assert.deepEqual(readLanguagePreference(storage), { locale: 'ru', available: true, saved: false });
  assert.equal(saveLanguagePreference(storage, 'kk'), true);
  assert.equal(values.get(LANGUAGE_PREFERENCE_KEY), 'kk');
  assert.equal(values.get('mina.journal'), '{"symptoms":["tightness"]}');
  assert.equal(values.get('photos'), 'existing-photo-id');
  assert.deepEqual(readLanguagePreference(storage), { locale: 'kk', available: true, saved: true });
  values.set(LANGUAGE_PREFERENCE_KEY, 'unsupported');
  assert.deepEqual(readLanguagePreference(storage), { locale: 'ru', available: true, saved: false });
});

test('Unavailable browser storage degrades to an in-session choice without throwing', () => {
  assert.deepEqual(readLanguagePreference({ getItem: () => { throw new Error('blocked'); } }), { locale: 'ru', available: false, saved: false });
  assert.equal(saveLanguagePreference({ setItem: () => { throw new Error('quota'); } }, 'fr'), false);
});

test('Localized care preserves step IDs, priority and journal data across every language', () => {
  const original = updateJournal({ '2026-11-03': emptyEntry() }, '2026-11-03', { type: 'symptom', id: 'burning' });
  const before = JSON.stringify(original);
  for (const locale of LOCALES) {
    const plan = careForSymptoms(['burning', 'sun', 'stress'], 'texture', locale);
    assert.equal(plan.gentle, true);
    assert.deepEqual(plan.am.map(step => step.id), ['cleanse', 'moisturize', 'protect']);
    assert.deepEqual(plan.pm.map(step => step.id), ['cleanse', 'moisturize']);
    assert.ok(plan.reason.includes(translate(locale, 'Отметка о времени на улице не определяет UV-индекс. На улице обновляй SPF примерно каждые 2 часа и после воды или потоотделения.')));
    assert.ok(!plan.reason.includes('{goal}'));
    assert.equal(plan.focus, translate(locale, 'Бережный режим'));
    if (['en', 'zh-CN', 'fr', 'es'].includes(locale)) assert.ok(!/[А-Яа-яЁё]/.test(JSON.stringify(plan)), `${locale}: untranslated care plan`);
    assert.equal(JSON.stringify(original), before);
  }
});

test('Date labels change language without moving a photo to another calendar day', () => {
  const photo = { capturedAt: '2026-11-02T23:30:00Z', metadata: { version: 2 as const, localDate: '2026-11-03', timeZone: 'Asia/Almaty', analysis: { status: 'manual' as const, reason: 'user-choice' as const } } };
  for (const locale of LOCALES) {
    const expected = new Date(photo.capturedAt).toLocaleDateString(locale, { timeZone: 'Asia/Almaty', day: 'numeric', month: 'short' });
    assert.equal(photoDayLabel(photo, locale), expected);
    assert.ok(formatDay('2026-11-03', false, locale));
    assert.equal(photo.metadata.localDate, '2026-11-03');
  }
  assert.equal(dayCountLabel(1, 'en'), '1 day');
  assert.equal(dayCountLabel(2, 'en'), '2 days');
  assert.equal(dayCountLabel(5, 'kk'), '5 күн');
  assert.equal(dayCountLabel(2, 'zh-CN'), '2天');
  assert.equal(dayCountLabel(2, 'fr'), '2 jours');
  assert.equal(dayCountLabel(1, 'es'), '1 día');
  assert.equal(dayCountLabel(21), '21 день');
});

console.log(`\n${passedGroups} i18n test groups passed.`);
