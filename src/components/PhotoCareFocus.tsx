'use client';
import { useI18n } from '../lib/i18n';

import { useState } from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { InfoHint } from './InfoHint';
import { CARE_FOCUSES, type CareFocus } from '../lib/careFocus';
import { careForSymptoms, type SymptomId } from '../lib/dailyCare';

export function PhotoCareFocus({ initialFocus, symptoms, dayLabel, onChoose, onFeelings }: {
  initialFocus?: CareFocus;
  symptoms: SymptomId[];
  dayLabel: string;
  onChoose: (focus: CareFocus) => void;
  onFeelings: () => void;
}) {
  const {t,locale}=useI18n();
  const [selected, setSelected] = useState<CareFocus | null>(initialFocus || null);
  const preview = selected ? careForSymptoms(symptoms, selected,locale) : null;
  return <section className="mina-photo-focus" aria-labelledby="mina-photo-focus-title">
    <h2 id="mina-photo-focus-title">{t("Чему уделим внимание?")}</h2>
    <p>{t("Выбери фокус по своим наблюдениям. Mina свяжет его с ощущениями кожи и откроет план ухода.")}</p>
    <div className="mina-focus-choices" role="group" aria-label={t("Фокус ухода после фото")}>{CARE_FOCUSES.map(item => <button key={item.id} type="button" aria-pressed={selected === item.id} onClick={() => setSelected(item.id)}>{t(item.label)}{selected === item.id && <Check size={16} aria-hidden="true" />}</button>)}</div>
    {preview && <div className="mina-focus-preview" aria-live="polite"><h3>{t(preview.focus)}</h3><p>{preview.gentle ? t("Сначала — комфорт кожи. Отмеченный дискомфорт имеет приоритет над выбранной целью.") : t(preview.summary)}</p></div>}
    <button type="button" className="mina-primary" disabled={!selected} onClick={() => { if (selected) onChoose(selected); }}>{t("Перейти к моему уходу")}<ChevronRight size={18} aria-hidden="true" /></button>
    <div className="mina-photo-focus-footer">
      <button type="button" className="mina-result-link" onClick={onFeelings}>{t("Сначала уточнить ощущения")}</button>
      <InfoHint label={t("Подробнее")}>
        <p>{t('План {day}. Выбор фокуса не означает, что ИИ определил состояние кожи.',{day:dayLabel})}</p>
      </InfoHint>
    </div>
  </section>;
}
