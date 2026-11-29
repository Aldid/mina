import { commonMessages } from '../locales/common';
import { photoMessages } from '../locales/photo';
import { careMessages } from '../locales/care';
import { engineMessages } from '../locales/engine';
import { photoSafetyMessages } from '../locales/photoSafety';
import { dataMessages } from '../locales/data';
import { LANGUAGE_PREFERENCE_KEY, normalizeLocale, type Locale, type MessageValues } from './i18nTypes';

// Keep the source catalogs available for completeness/conflict checks.
export const messageCatalogs = { common: commonMessages, photo: photoMessages, care: careMessages, engine: engineMessages, photoSafety: photoSafetyMessages, data: dataMessages };
export const messages = { ...commonMessages, ...photoMessages, ...careMessages, ...engineMessages, ...photoSafetyMessages, ...dataMessages };

export function translate(locale: Locale, source: string, values?: MessageValues): string {
  const selected = normalizeLocale(locale);
  const template = selected === 'ru' ? source : messages[source]?.[selected] || source;
  return template.replace(/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g, (match, key: string) =>
    values && Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : match);
}

export function readLanguagePreference(storage: Pick<Storage, 'getItem'>): { locale: Locale; available: boolean; saved: boolean } {
  try {
    const raw = storage.getItem(LANGUAGE_PREFERENCE_KEY);
    const primary = raw?.trim().toLowerCase().replaceAll('_', '-').split('-')[0];
    return { locale: normalizeLocale(raw), available: true, saved: !!primary && ['ru', 'en', 'kk', 'zh', 'fr', 'es'].includes(primary) };
  } catch { return { locale: 'ru', available: false, saved: false }; }
}

export function saveLanguagePreference(storage: Pick<Storage, 'setItem'>, locale: Locale): boolean {
  try { storage.setItem(LANGUAGE_PREFERENCE_KEY, normalizeLocale(locale)); return true; }
  catch { return false; }
}
