'use client';

import { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { LANGUAGE_NAMES, LOCALES, normalizeLocale } from '../lib/i18nTypes';

export function LanguageSettings() {
  const { locale, setLocale, t, preferenceSaved } = useI18n();
  const id = useId();
  return <section className="mina-language-settings" aria-labelledby={`${id}-heading`}>
    <h2 id={`${id}-heading`}>{t('Язык приложения')}</h2>
    <p id={`${id}-hint`}>{t('Выбери удобный язык. Фото и записи останутся на месте.')}</p>
    <label className="mina-language-label" htmlFor={`${id}-select`}>{t('Язык приложения')}</label>
    <div className="mina-select-wrap">
      <select id={`${id}-select`} name="language" value={locale} aria-describedby={`${id}-hint`} onChange={event => setLocale(normalizeLocale(event.target.value))}>
        {LOCALES.map(language => <option key={language} value={language} lang={language}>{LANGUAGE_NAMES[language]}</option>)}
      </select>
      <ChevronDown size={18} className="mina-select-chevron" aria-hidden="true" />
    </div>
    <p className="mina-language-status" role="status">{preferenceSaved === null ? '' : t(preferenceSaved ? 'Язык сохранён на этом устройстве.' : 'Язык изменён для этой сессии. Устройство не разрешило сохранить выбор.')}</p>
    {locale === 'zh-CN' && <p>{t('Китайский — упрощённое письмо.')}</p>}
  </section>;
}
