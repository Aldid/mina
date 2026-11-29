'use client';
import { useI18n } from '../lib/i18n';
import { useState } from 'react';
import { Sun, Moon, Copy, Check, CheckCircle2, ChevronDown } from 'lucide-react';
import { DailyCarePlan, DailyEntry, EveningFeeling, TimeOfDay } from '../lib/dailyCare';
import { InfoHint } from './InfoHint';

interface Props { plan: DailyCarePlan; entry: DailyEntry; activeTime: TimeOfDay; onTimeChange: (period: TimeOfDay) => void; onToggleStep: (period: TimeOfDay, id: string) => void; onReflection: (value: EveningFeeling) => void; onEditSymptoms: () => void; dateLabel: string; }
export function FloDailyPlan({ plan, entry, activeTime, onTimeChange, onToggleStep, onReflection, onEditSymptoms, dateLabel }: Props) {
  const { t } = useI18n();
  const [copyState, setCopyState] = useState<'idle' | 'success' | 'error'>('idle');
  const steps = plan[activeTime];
  const completed = entry.completed[activeTime];
  const isComplete = steps.every(step => completed.includes(step.id));
  const copyPlan = async () => {
    const periodText = (period: TimeOfDay) => plan[period].map(step => `[${entry.completed[period].includes(step.id) ? '✓' : ' '}] ${t(step.title)}\n${t(step.detail)}`).join('\n\n');
    try {
      await navigator.clipboard.writeText(`Mina · ${dateLabel}\n${t(plan.focus)}\n\n${t('Утро')}\n${periodText('am')}\n\n${t('Вечер')}\n${periodText('pm')}\n\n${t(plan.reason)}\n${t('Общая информация об уходе, не медицинское назначение.')}`);
      setCopyState('success');
    } catch { setCopyState('error'); }
  };
  return <section aria-labelledby="routine-heading" className={`mina-routine ${activeTime === 'am' ? 'is-am' : 'is-pm'}`}>
    <div className="mina-routine-heading">
      <div>
        <h2 id="routine-heading" tabIndex={-1}>{t('План на день')}</h2>
        <p className="mina-routine-selected-focus">{t(plan.focus)}</p>
      </div>
      <button type="button" onClick={copyPlan} className={`mina-copy-btn${copyState === 'success' ? ' is-copied' : ''}`} aria-label={t('Скопировать план ухода')}>
        {copyState === 'success' ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
      </button>
    </div>
    {copyState !== 'idle' && <p role="status" className="mina-routine-note">{copyState === 'success' ? t('План скопирован. При изменении отметок скопируй его заново.') : t('Не удалось скопировать. Проверь разрешение браузера на доступ к буферу обмена.')}</p>}
    <div className="mina-period-control" role="group" aria-label={t('Время ухода')}>
      {(['am', 'pm'] as const).map(period => (
        <button key={period} type="button" className={period === 'am' ? 'is-am' : 'is-pm'} aria-pressed={activeTime === period} onClick={() => onTimeChange(period)}>
          {period === 'am' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
          {period === 'am' ? t('Утро') : t('Вечер')} · {plan[period].filter(step => entry.completed[period].includes(step.id)).length}/{plan[period].length}
        </button>
      ))}
    </div>
    <div>{steps.map((step, index) => {
      const done = completed.includes(step.id);
      return <article key={step.id} className={`mina-step ${done ? 'mina-step-done' : ''}`}>
        <label><input type="checkbox" checked={done} onChange={() => onToggleStep(activeTime, step.id)} aria-label={`${activeTime === 'am' ? t('Утро') : t('Вечер')}: ${t(step.title)}`} /><span><span className="mina-step-number">{t('Шаг {number}', { number: index + 1 })}{done ? ` · ${t('Выполнено')}` : ''}</span><strong>{t(step.title)}</strong></span></label>
        <details><summary>{t('Как сделать')}<ChevronDown size={15} aria-hidden="true" /></summary><p>{t(step.detail)}</p><p className="mina-step-ingredients">{t(step.ingredients)}</p></details>
      </article>;
    })}</div>
    {isComplete && <div role="status" className="mina-routine-complete"><CheckCircle2 size={20} aria-hidden="true" />{activeTime === 'am' ? t('Утренний уход отмечен') : t('Вечерний уход отмечен')}</div>}
    {activeTime === 'pm' && <fieldset className="mina-evening-reflection">
      <legend>{t('Как коже к вечеру?')}</legend>
      <div className="mina-checkin-choices">{([{ value: 'better', label: t('Комфортнее') }, { value: 'same', label: t('Так же') }, { value: 'worse', label: t('Менее комфортно') }] as const).map(option => <button key={option.value} type="button" aria-pressed={entry.eveningFeeling === option.value} onClick={() => onReflection(option.value)}>{option.label}</button>)}</div>
      <div className="mina-checkin-footer">
        <InfoHint label={t('Подробнее')}>
          <p>{t('Твоя самооценка для дневника; она не доказывает эффект средства.')}</p>
        </InfoHint>
      </div>
      {entry.eveningFeeling === 'worse' && <p className="mina-routine-note">{t('Появились новые ощущения? Уточни их в дневнике, чтобы обновить фокус ухода.')} <button type="button" onClick={onEditSymptoms} className="mina-result-link">{t('Уточни их в дневнике')}</button></p>}
    </fieldset>}
  </section>;
}
