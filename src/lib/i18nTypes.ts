export const LOCALES = ['ru', 'en', 'kk', 'zh-CN', 'fr', 'es'] as const;
export type Locale = typeof LOCALES[number];
export type TranslationLocale = Exclude<Locale, 'ru'>;
export type MessageValues = Record<string, string | number>;
export type MessageTranslations = Record<TranslationLocale, string>;
export type MessageCatalog = Record<string, MessageTranslations>;
export type Translator = (source: string, values?: MessageValues) => string;

export const LANGUAGE_NAMES: Record<Locale, string> = {
  ru: 'Русский', en: 'English', kk: 'Қазақша', 'zh-CN': '简体中文', fr: 'Français', es: 'Español',
};

export const LANGUAGE_PREFERENCE_KEY = 'mina.language.v1';

export function normalizeLocale(value: unknown): Locale {
  if (typeof value !== 'string') return 'ru';
  const primary = value.trim().toLowerCase().replaceAll('_', '-').split('-')[0];
  return primary === 'zh' ? 'zh-CN' : primary === 'en' || primary === 'kk' || primary === 'fr' || primary === 'es' ? primary : 'ru';
}
