'use client';
import { useI18n } from '../lib/i18n';

import { Camera, ChevronRight, Moon, ShieldCheck, Sun } from 'lucide-react';
import { usePhotoUrl } from './PhotoFrame';
import { InfoHint } from './InfoHint';
import type { PhotoArchiveSnapshot } from './PhotoDiary';
import { photoWithReport, samePhotoVersion } from '../lib/photoSafety';
import type { VisualReport } from '../lib/visualAssessment';
import { photoDayLabel, type ReviewedPhoto } from '../lib/photoObservations';
import { photoAnalysisInfo } from '../lib/photoMetadata';
import type { DailyCarePlan, DailyEntry, TimeOfDay } from '../lib/dailyCare';

export function ObservationSummary({ current, archive, reports, onAdd, onOpen, onArchive }: {
  current: ReviewedPhoto | null;
  archive: PhotoArchiveSnapshot;
  reports: Record<string, VisualReport>;
  onAdd: () => void;
  onOpen: (photo: ReviewedPhoto) => void;
  onArchive: () => void;
}) {
  const { locale, t } = useI18n();
  const savedPhoto = archive.photos.reduce<ReviewedPhoto | undefined>((latest, item) => !latest || Date.parse(item.capturedAt) > Date.parse(latest.capturedAt) ? item : latest, undefined);
  const latest = current && (!savedPhoto || Date.parse(current.capturedAt) >= Date.parse(savedPhoto.capturedAt)) ? current : savedPhoto;
  const url = usePhotoUrl(latest?.image || null);
  const candidate = latest ? photoWithReport(latest, reports) : latest;
  const saved = candidate && archive.status === 'ready' && archive.photos.some(item => samePhotoVersion(item, candidate));

  return <section className="mina-observation" aria-labelledby="mina-observation-title">
    <div className="mina-section-heading"><h2 id="mina-observation-title">{t('Фото и разбор')}</h2><button type="button" onClick={onArchive}>{t('Все фото')}<ChevronRight size={16} aria-hidden="true" /></button></div>
    <div className="mina-observation-card">
      {latest ? <>
        <button type="button" className="mina-observation-preview" onClick={() => onOpen(latest)} aria-label={t('Открыть последний снимок: {date}', { date: photoDayLabel(latest, locale) })}>
          <span className="mina-observation-image">{url && <img src={url} width={80} height={96} alt="" />}</span>
          <span className="mina-observation-info">
            <strong>{photoDayLabel(latest, locale)}</strong>
            <span>{t(photoAnalysisInfo(latest).title)}</span>
            <span className={`mina-status-chip mina-observation-storage${saved ? ' is-positive' : ''}`}>
              <ShieldCheck size={12} aria-hidden="true" />
              {saved ? t('Сохранено на устройстве') : archive.status === 'ready' ? t('Пока в этой сессии') : t('Сохранение не подтверждено')}
            </span>
          </span>
          <ChevronRight size={19} aria-hidden="true" />
        </button>
        {archive.status === 'error' && <p className="mina-observation-note">{t('Не удалось обновить архив. Открой «Все фото», чтобы повторить загрузку.')}</p>}
        {!!archive.unreadableCount && <p className="mina-observation-note">{t('В архиве есть фото, которые не удалось прочитать.')}</p>}
        <button type="button" className="mina-observation-add" onClick={onAdd}><Camera size={18} aria-hidden="true" />{t('Добавить снимок')}</button>
      </> : archive.status === 'loading' ? <p className="mina-observation-placeholder" role="status">{t('Открываем сохранённые снимки…')}</p>
        : archive.status === 'error' ? <div className="mina-observation-empty"><h3>{t('Не удалось открыть архив')}</h3><p>{t('Сохранённые фото не были удалены. Повтори загрузку в разделе «Фото».')}</p><button type="button" className="mina-result-link" onClick={onArchive}>{t('Открыть фото')}<ChevronRight size={17} aria-hidden="true" /></button></div>
          : archive.unreadableCount ? <div className="mina-observation-empty"><h3>{t('Часть фото не удалось открыть')}</h3><p>{t('В архиве есть фото, которые не удалось прочитать.')}</p><button type="button" className="mina-result-link" onClick={onArchive}>{t('Открыть фото')}<ChevronRight size={17} aria-hidden="true" /></button></div>
          : <div className="mina-observation-empty">
              <div className="mina-observation-empty-top">
                <div className="mina-observation-empty-heading"><Camera size={22} aria-hidden="true" /><h3>{t('Начни с первого снимка')}</h3></div>
              </div>
              <p>{t('Добавь фото, проверь подсказки ИИ и сохрани наблюдение, к которому захочешь вернуться.')}</p>
              <button type="button" className="mina-primary" onClick={onAdd}>{t('Добавить фото')}</button>
              <InfoHint icon="shield" label={t('На устройстве')}>
                <p>{t('Анализ на устройстве. Сохранение — по твоему решению.')}</p>
              </InfoHint>
            </div>}
    </div>
  </section>;
}

export function RoutineSummary({ plan, entry, onOpen }: { plan: DailyCarePlan; entry: DailyEntry; onOpen: (period: TimeOfDay) => void }) {
  const { t } = useI18n();
  return <section aria-labelledby="mina-routine-summary-title" className="mina-routine-summary">
    <div className="mina-section-heading"><h2 id="mina-routine-summary-title">{t('Ежедневный уход')}</h2></div>
    <div className="mina-routine-periods">{(['am', 'pm'] as const).map(period => {
      const steps = plan[period];
      const count = steps.filter(step => entry.completed[period].includes(step.id)).length;
      const complete = count === steps.length;
      const Icon = period === 'am' ? Sun : Moon;
      return <button key={period} type="button" onClick={() => onOpen(period)} className={`mina-routine-period ${period === 'am' ? 'is-am' : 'is-pm'}`} aria-label={t(period === 'am' ? 'Утренний уход: {count} из {total} шагов. Открыть план' : 'Вечерний уход: {count} из {total} шагов. Открыть план', { count, total: steps.length })}>
        <span className="mina-routine-period-heading">
          <span className={`mina-period-icon ${period === 'am' ? 'is-am' : 'is-pm'}`} aria-hidden="true"><Icon size={18} /></span>
          <ChevronRight size={17} aria-hidden="true" />
        </span>
        <strong>{period === 'am' ? t('Утро') : t('Вечер')}</strong>
        <span>{complete ? t('Все шаги отмечены') : t('{count} из {total} шагов', { count, total: steps.length })}</span>
        <span className={`mina-routine-meter ${period === 'am' ? 'is-am' : 'is-pm'}`} aria-hidden="true">{steps.map(step => <i key={step.id} className={entry.completed[period].includes(step.id) ? 'is-done' : ''} />)}</span>
      </button>;
    })}</div>
    <p className="mina-routine-summary-focus"><span className="mina-focus-dot" aria-hidden="true" /><span>{t('Фокус дня')} · {t(plan.focus)}</span></p>
  </section>;
}
