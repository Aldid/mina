'use client';
import { useI18n } from '../lib/i18n';
import { useState } from 'react';
import { Sun, Moon, Copy, CheckCircle2 } from 'lucide-react';
import { DailyCarePlan, DailyEntry, EveningFeeling, TimeOfDay } from '../lib/dailyCare';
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
  return <section aria-labelledby="routine-heading" className="mina-routine">
    <div className="mina-routine-heading"><div><h2 id="routine-heading" tabIndex={-1}>{t('План на день')}</h2><p>{dateLabel}</p></div><button type="button" onClick={copyPlan} className="mina-icon-button" aria-label={t('Скопировать план ухода')}><Copy size={20} aria-hidden="true" /></button></div>
    <p className="mina-routine-selected-focus">{t(plan.focus)}</p>
    {copyState !== 'idle' && <p role="status" className="mina-routine-note">{copyState === 'success' ? t('План скопирован. При изменении отметок скопируй его заново.') : t('Не удалось скопировать. Проверь разрешение браузера на доступ к буферу обмена.')}</p>}
    <div className="mina-period-control" role="group" aria-label={t('Время ухода')}>{(['am', 'pm'] as const).map(period => <button key={period} type="button" aria-pressed={activeTime === period} onClick={() => onTimeChange(period)}>{period === 'am' ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}{period === 'am' ? t('Утро') : t('Вечер')} · {plan[period].filter(step => entry.completed[period].includes(step.id)).length}/{plan[period].length}</button>)}</div>
    <p className="mina-routine-note">{t(activeTime === 'am' ? 'Утренние отметки сохраняются отдельно.' : 'Вечерние отметки сохраняются отдельно.')}</p>
    <div>{steps.map((step, index) => {
      const done = completed.includes(step.id);
      return <article key={step.id} className={`mina-step ${done ? 'mina-step-done' : ''}`}>
        <label><input type="checkbox" checked={done} onChange={() => onToggleStep(activeTime, step.id)} aria-label={`${activeTime === 'am' ? t('Утро') : t('Вечер')}: ${t(step.title)}`} /><span><span className="mina-step-number">{t('Шаг {number}', { number: index + 1 })}{done ? ` · ${t('Выполнено')}` : ''}</span><strong>{t(step.title)}</strong></span></label>
        <details><summary>{t('Как сделать')}</summary><p>{t(step.detail)}</p><p className="mina-step-ingredients">{t(step.ingredients)}</p></details>
      </article>;
    })}</div>
    {isComplete && <div role="status" className="mina-routine-complete"><CheckCircle2 size={21} aria-hidden="true" />{activeTime === 'am' ? t('Утренний уход отмечен') : t('Вечерний уход отмечен')}</div>}
    {activeTime === 'pm' && <fieldset className="mina-evening-reflection"><legend>{t('Как коже к вечеру?')}</legend><div className="mina-checkin-choices">{([{ value: 'better', label: t('Комфортнее') }, { value: 'same', label: t('Так же') }, { value: 'worse', label: t('Менее комфортно') }] as const).map(option => <button key={option.value} type="button" aria-pressed={entry.eveningFeeling === option.value} onClick={() => onReflection(option.value)}>{option.label}</button>)}</div><p className="mina-routine-note">{t('Твоя самооценка для дневника; она не доказывает эффект средства.')}</p>{entry.eveningFeeling === 'worse' && <p className="mina-routine-note">{t('Появились новые ощущения? Уточни их в дневнике, чтобы обновить фокус ухода.')} <button type="button" onClick={onEditSymptoms} className="mina-result-link">{t('Уточни их в дневнике')}</button></p>}</fieldset>}
  </section>;
}
