'use client';
import { useI18n } from '../lib/i18n';

import { ChevronRight, Moon, ShieldCheck, Sun } from 'lucide-react';
import { dateFromKey, formatDay } from '../lib/dailyCare';
import type { DailyJournal, EveningFeeling } from '../lib/dailyCare';
import { dayCountLabel, summarizeWeek } from '../lib/weeklyReview';
import { CARE_FOCUSES } from '../lib/careFocus';

interface Props {
  today: string;
  selectedDate: string;
  journal: DailyJournal;
  onOpenDay: (date: string) => void;
  storageNote: string;
}

const eveningLabels: Record<EveningFeeling, string> = {
  better: 'Комфортнее',
  same: 'Так же',
  worse: 'Менее комфортно',
};

export function WeeklyReview({ today, selectedDate, journal, onOpenDay, storageNote }: Props) {
  const { locale, t } = useI18n();
  const summary = summarizeWeek(journal, today, selectedDate);
  const shortDate = (date: string) => dateFromKey(date).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: date.slice(0, 4) !== today.slice(0, 4) ? 'numeric' : undefined });

  return <section aria-labelledby="mina-week-title" className="mina-week-review">
    <div className="mina-week-heading">
      <h2 id="mina-week-title">{t('Твоя неделя')}</h2>
      <p>{shortDate(summary.start)} — {shortDate(summary.end)}</p>
    </div>
    {summary.records.length === 0 ? <div className="mina-week-empty">
      <p className="mina-week-lead">{t('Всё начинается с одной отметки')}</p>
      <p>{t('Отметки ощущений и ухода появятся здесь. Пропущенные дни ничего не обнуляют.')}</p>
      <button type="button" onClick={() => onOpenDay(today)}>{t('Отметить сегодня')}<ChevronRight aria-hidden="true" size={16} /></button>
    </div> : <>
      <p className="mina-week-lead">{t('Дней с отметками: {count}', { count: summary.records.length })}</p>
      <div className="mina-week-routines" aria-label={t('Полностью отмеченные ритуалы')}>
        <p><Sun aria-hidden="true" size={16} />{t('Утро')}<span>{summary.amComplete}</span></p>
        <p><Moon aria-hidden="true" size={16} />{t('Вечер')}<span>{summary.pmComplete}</span></p>
      </div>
      <p className="mina-week-caption">{t('Полностью отмеченные ритуалы. Любой отдельный шаг тоже имеет значение.')}</p>
      <details className="mina-week-details">
        <summary>{t('Посмотреть записи')}<ChevronRight aria-hidden="true" size={17} /></summary>
        <ul className="mina-week-records" aria-label={t('Записи за неделю')}>
          {summary.records.map(record => <li key={record.date}>
            <button type="button" aria-label={t('Открыть запись за {date}', { date: formatDay(record.date, record.date.slice(0, 4) !== today.slice(0, 4), locale) })} aria-describedby={`mina-week-record-${record.date}`} aria-pressed={record.date === selectedDate} onClick={() => onOpenDay(record.date)}>
              <span className="mina-week-record-date">{record.date === today ? t('Сегодня, {date}', { date: shortDate(record.date) }) : dateFromKey(record.date).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'short', year: record.date.slice(0, 4) !== today.slice(0, 4) ? 'numeric' : undefined })}<ChevronRight aria-hidden="true" size={16} /></span>
              <span id={`mina-week-record-${record.date}`}>
              <span className="mina-week-record-sensations">{record.sensations.length ? record.sensations.map(value => t(value)).join(', ') : t('Ощущения не отмечены')}</span>
              {record.contexts.length > 0 && <span className="mina-week-record-note">{t('Контекст: {items}', { items: record.contexts.map(value => t(value)).join(', ') })}</span>}
              {record.eveningFeeling && <span className="mina-week-record-note">{t('К вечеру: {feeling}', { feeling: t(eveningLabels[record.eveningFeeling]) })}</span>}
              {record.photoReviewed && <span className="mina-week-record-note">{t('Фото просмотрено')}</span>}
              {record.careFocus && <span className="mina-week-record-note">{t('Фокус ухода')}: {t(CARE_FOCUSES.find(item => item.id === record.careFocus)?.label || '')}</span>}
              <span className="mina-week-record-progress"><span>{t('Утро')} {record.am.done}/{record.am.total}</span><span>{t('Вечер')} {record.pm.done}/{record.pm.total}</span></span>
              </span>
            </button>
          </li>)}
        </ul>
        {summary.sensations.length > 0 && <div className="mina-week-sensations">
          <h3>{t('Ощущения в записях')}</h3>
          <p>{t('Дней с отметками ощущений: {count}. Это твои наблюдения, без вывода о причинах.', { count: summary.sensationDays })}</p>
          <ul>{summary.sensations.map(item => <li key={item.id}><span>{t(item.label)}</span><span>{dayCountLabel(item.days, locale)}</span></li>)}</ul>
        </div>}
      </details>
    </>}
    <p className="mina-week-session"><ShieldCheck aria-hidden="true" size={15} /><span>{storageNote}</span></p>
  </section>;
}
