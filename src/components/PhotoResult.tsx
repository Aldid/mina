'use client';
import { useI18n } from '../lib/i18n';

import { PhotoFrame } from './PhotoFrame';
import { PhotoAnalysisStatus } from './PhotoAnalysisStatus';
import { PhotoCareFocus } from './PhotoCareFocus';
import { VisualReview } from './VisualReview';
import type { VisualReport } from '../lib/visualAssessment';
import { usePhotoUrl } from './PhotoFrame';
import type { CareFocus } from '../lib/careFocus';
import { formatDay, type DailyJournal } from '../lib/dailyCare';
import { photoResultContext } from '../lib/photoResult';
import type { ReviewedPhoto } from '../lib/photoObservations';

interface PhotoResultProps {
  photo: ReviewedPhoto;
  journal: DailyJournal;
  today: string;
  onOpenJournal: (date: string) => void;
  onOpenRoutine: (date: string) => void;
  onChooseFocus: (date: string, focus: CareFocus) => void;
  onVisualReport: (value: VisualReport) => void;
}

export function PhotoResult({ photo, journal, today, onOpenJournal, onOpenRoutine, onChooseFocus, onVisualReport }: PhotoResultProps) {
  const {t,locale}=useI18n();
  const result = photoResultContext(photo, journal);
  const isToday = result.date === today;
  const day = result.date ? formatDay(result.date, result.date.slice(0, 4) !== today.slice(0, 4),locale) : null;
  const actionDate = result.date || today;
  const hasSensations = result.sensations.length > 0;
  const hasMarks = result.modelMarks + result.manualMarks > 0;
  const preview = usePhotoUrl(photo.image);
  const ranDetector = photo.metadata?.analysis.status === 'completed';
  const localNote = ranDetector ? t('Локальная подсветка: оставлено подсказок ИИ — {count}. Это не полное число высыпаний.',{count:result.modelMarks}) : photo.metadata?.analysis.status === 'manual' ? t("Автоматическая подсветка высыпаний не запускалась.") : photo.metadata?.analysis.status === 'unavailable' ? t("Локальную подсветку не удалось завершить.") : t("Статус локальной подсветки этого снимка неизвестен.");
  const journalAction = !result.date ? t("Отметить ощущения сегодня") : isToday
    ? hasSensations ? t("Изменить ощущения") : t("Отметить ощущения")
    : t('Открыть записи за {date}',{date:day || ''});

  return <div className="mina-photo-result">
    <section className="mina-photo-overview" aria-labelledby="mina-photo-overview-title">
      <div className="mina-photo-overview-heading">{preview && <img src={preview} width={64} height={80} alt={t("Твой снимок для разбора")} />}<div><h2 id="mina-photo-overview-title">{t("Что показал снимок")}</h2><p>{photo.visualReport ? t("Обзор видимых особенностей") : t("Локальные наблюдения")}</p></div></div>
      <p className="mina-visual-note">{localNote}{result.manualMarks > 0 && t(' Твоих отметок: {count}.',{count:result.manualMarks})}</p>
      <VisualReview key={photo.id} photo={photo} onComplete={onVisualReport} />
    </section>
    <PhotoCareFocus key={`${photo.id}:${result.date ? journal[result.date]?.careFocus || '' : ''}`} initialFocus={result.date ? journal[result.date]?.careFocus : undefined} symptoms={[...result.sensations, ...result.contexts].map(item => item.id)} dayLabel={result.date ? isToday ? t("на сегодня") : t('за {date}',{date:day || ''}) : t("на сегодня, отдельно от архивного снимка")} onChoose={focus => onChooseFocus(actionDate, focus)} onFeelings={() => onOpenJournal(actionDate)} />
    <details className="mina-result-image-group mina-photo-mark-details">
    <summary>{t("Снимок и проверенные отметки")}</summary>
    <PhotoFrame photo={photo} />
    <PhotoAnalysisStatus photo={photo} />
    {hasMarks ? <dl className="mina-result-legend" aria-label={t("Источники подтверждённых отметок")}>
      {result.modelMarks > 0 && <div><dt><span className="mina-result-swatch" aria-hidden="true" />{t("Подсказки ИИ, которые ты оставила")}</dt><dd>{result.modelMarks}</dd></div>}
      {result.manualMarks > 0 && <div><dt><span className="mina-result-swatch is-manual" aria-hidden="true" />{t("Добавлено тобой вручную")}</dt><dd>{result.manualMarks}</dd></div>}
    </dl> : <p className="mina-result-empty-marks">{t("На этом фото нет подтверждённых отметок.")}</p>}
    <p className="mina-result-caption">{t("Отметки проверены тобой. Они помогают наблюдать за участками на фото и не определяют диагноз или тяжесть состояния.")}</p>
    </details>

    <section className="mina-result-journal" aria-labelledby="mina-result-journal-title">
      <div className="mina-result-section-heading"><h2 id="mina-result-journal-title">{result.date?t("Твои записи"):t("Привязка к дневнику")}</h2><span>{isToday ? t("Сегодня") : day || t("День неизвестен")}</span></div>
      {hasSensations ? <ul className="mina-result-tags" aria-label={t("Ощущения из дневника")}>{result.sensations.map(item => <li key={item.id}>{t(item.label)}</li>)}</ul>
        : result.date ? <p>{isToday ? t('Ощущения сегодня пока не отмечены. По фото Mina их не определяет.') : t('Ощущения за этот день пока не отмечены. По фото Mina их не определяет.')}</p>
          : <p>{t("День добавления и исходный часовой пояс этого снимка недоступны. Время показано в UTC; записи дневника к нему автоматически не привязываем.")}</p>}
      {result.contexts.length > 0 && <div className="mina-result-context"><h3>{t("Контекст дня")}</h3><ul className="mina-result-tags" aria-label={t("Контекст из дневника")}>{result.contexts.map(item => <li key={item.id}>{t(item.label)}</li>)}</ul><p>{t("Это твои наблюдения, а не установленные причины изменений кожи.")}</p></div>}
      <div className="mina-result-actions"><button type="button" className="mina-result-link" onClick={() => onOpenJournal(actionDate)}>{journalAction}</button><button type="button" className="mina-result-link" onClick={() => onOpenRoutine(actionDate)}>{t("Открыть текущий план")}</button></div>
      {result.date&&!isToday && <p className="mina-result-caption">{t("Здесь записи за день добавления снимка. Они могут быть дополнены позже и не описывают обязательно момент съёмки.")}</p>}
    </section>

  </div>;
}
