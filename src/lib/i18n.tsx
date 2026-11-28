'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { readLanguagePreference, saveLanguagePreference, translate } from './i18nCore';
import { LANGUAGE_PREFERENCE_KEY, normalizeLocale, type Locale, type MessageValues, type Translator } from './i18nTypes';

interface LanguageContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Translator;
  preferenceSaved: boolean | null;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Match the server's Russian markup. Read the preference after hydration.
  const [locale, updateLocale] = useState<Locale>('ru');
  const [preferenceSaved, setPreferenceSaved] = useState<boolean | null>(null);
  useEffect(() => {
    try {
      const preference = readLanguagePreference(window.localStorage);
      updateLocale(preference.locale);
      // A blocked read is not a user change: only a failed save gets a warning.
      setPreferenceSaved(preference.available && preference.saved ? true : null);
    } catch { setPreferenceSaved(null); }
    const sync = (event: StorageEvent) => {
      if (event.key === LANGUAGE_PREFERENCE_KEY || event.key === null) {
        try {
          if (event.storageArea !== window.localStorage) return;
          const preference = readLanguagePreference(window.localStorage);
          if (preference.available) updateLocale(preference.locale);
          setPreferenceSaved(preference.available && preference.saved ? true : null);
        } catch { setPreferenceSaved(null); }
      }
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  const setLocale = useCallback((value: Locale) => {
    const next = normalizeLocale(value);
    updateLocale(next);
    try {
      setPreferenceSaved(saveLanguagePreference(window.localStorage, next));
    } catch { setPreferenceSaved(false); }
  }, []);
  const t = useCallback((source: string, values?: MessageValues) => translate(locale, source, values), [locale]);
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = t('Mina — дневник кожи и ежедневный уход');
    document.querySelector('meta[name="description"]')?.setAttribute('content', t('Фото кожи, локальная подсветка с ручной проверкой и дневник ощущений. Сохранение снимков на устройстве — по твоему решению.'));
  }, [locale, t]);
  const value = useMemo(() => ({ locale, setLocale, t, preferenceSaved }), [locale, setLocale, t, preferenceSaved]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n(): LanguageContextValue {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useI18n must be used within LanguageProvider');
  return value;
}
