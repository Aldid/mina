'use client';
import { useI18n } from '../lib/i18n';

import React from 'react';
import { Check, Plus, ChevronDown, Info } from 'lucide-react';
import { CONTEXTS, SENSATIONS, SymptomId } from '../lib/dailyCare';
import { InfoHint } from './InfoHint';

interface FloSymptomLoggerProps {
  symptoms: SymptomId[];
  onToggle: (id: SymptomId) => void;
  heading: string;
}

export const FloSymptomLogger: React.FC<FloSymptomLoggerProps> = ({ symptoms, onToggle, heading }) => {
  const { t } = useI18n();
  const sensations = SENSATIONS.filter(item => symptoms.includes(item.id)).length;
  const contexts = CONTEXTS.filter(item => symptoms.includes(item.id)).length;
  const choices = (items: typeof SENSATIONS) => <div className="mina-checkin-choices">{items.map(item => {
    const selected = symptoms.includes(item.id);
    return <button key={item.id} type="button" aria-pressed={selected} onClick={() => onToggle(item.id)}><span>{t(item.label)}</span>{selected ? <Check size={15} aria-hidden="true" /> : <Plus size={15} aria-hidden="true" />}</button>;
  })}</div>;
  return <section className="mina-checkin" aria-labelledby="mina-symptoms-title">
    <div className="mina-section-heading"><h2 id="mina-symptoms-title" tabIndex={-1}>{heading}</h2><span aria-live="polite" aria-atomic="true">{t('Отмечено: {count}', { count: sensations })}</span></div>
    <div className="mina-checkin-card">
      <p>{t('Выбери ощущения, чтобы уточнить фокус ухода.')}</p>
      <fieldset><legend className="sr-only">{t('Ощущения')}</legend>{choices(SENSATIONS)}</fieldset>
      <details className="mina-checkin-context">
        <summary><span>{t('Контекст дня')}</span><span>{contexts ? t('Отмечено: {count}', { count: contexts }) : t('Добавить')}</span><ChevronDown size={17} aria-hidden="true" /></summary>
        <fieldset><legend className="sr-only">{t('Контекст дня')}</legend>{choices(CONTEXTS)}</fieldset>
        <p className="mina-checkin-context-note"><Info size={13} aria-hidden="true" /><span>{t('Твои наблюдения. Они не устанавливают причину изменений кожи.')}</span></p>
      </details>
    </div>
    <div className="mina-checkin-footer">
      <InfoHint label={t('Важно при дискомфорте')}>
        <p>{t('При выраженном или сохраняющемся дискомфорте обратись к специалисту.')}</p>
      </InfoHint>
    </div>
  </section>;
};
