'use client';
import { useI18n } from '../lib/i18n';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { isNativeApp } from '../lib/nativePhoto';
import { InfoHint } from './InfoHint';
import { cleanVisualReport, VISUAL_CONSENT, VISUAL_STATE_LABELS, VISUAL_ZONE_LABELS, type VisualReport } from '../lib/visualAssessment';
import type { ReviewedPhoto } from '../lib/photoObservations';

const labels = { blemishes: 'Высыпания', texture: 'Текстура и неровности', pores: 'Видимость пор', tone: 'Ровность тона' } as const;
export function VisualReview({ photo, onComplete }: { photo: ReviewedPhoto; onComplete: (report: VisualReport) => void }) {
  const {t,locale}=useI18n();
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [native, setNative] = useState(false), [consent, setConsent] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const controller = useRef<AbortController | null>(null), alive = useRef(false);
  useEffect(() => {
    alive.current = true;
    const nativeApp = isNativeApp(); setNative(nativeApp);
    const check = new AbortController(), timer = setTimeout(() => check.abort(), 8000);
    if (nativeApp) { setConfigured(false); clearTimeout(timer); }
    else void fetch('/api/visual-review', { cache: 'no-store', signal: check.signal }).then(async response => {
      const value = response.ok ? await response.json() : null;
      if (alive.current) setConfigured(value?.configured === true);
    }).catch(() => { if (alive.current) setConfigured(false); }).finally(() => clearTimeout(timer));
    return () => { alive.current = false; clearTimeout(timer); check.abort(); controller.current?.abort(); };
  }, []);
  const run = async () => {
    if (!configured || !consent || busy) return;
    setBusy(true); setError(''); setConsent(false);
    const operation = new AbortController(), timer = setTimeout(() => operation.abort(), 55_000); controller.current = operation;
    try {
      const response = await fetch('/api/visual-review', { method: 'POST', body: photo.image, signal: operation.signal, cache: 'no-store', headers: { 'Content-Type': 'image/jpeg', 'x-mina-photo-id': photo.id, 'x-mina-visual-consent': VISUAL_CONSENT } });
      const value = await response.json();
      if (!alive.current || operation.signal.aborted) return;
      if (!response.ok) throw new Error(typeof value?.message === 'string' ? value.message : 'Не удалось получить разбор.');
      onComplete(cleanVisualReport(value, photo.id));
    } catch (cause) { if (alive.current) setError(operation.signal.aborted ? 'Ожидание остановлено. Если фото уже передано, обработка у сервиса может продолжаться.' : cause instanceof Error ? cause.message : 'Разбор сейчас недоступен. Попробуй позже.'); }
    finally { clearTimeout(timer); if (alive.current) setBusy(false); if (controller.current === operation) controller.current = null; }
  };
  if (photo.visualReport) return <div className="mina-visual-review">
    <p className="sr-only" role="status">{t('Расширенный разбор готов.')}</p>
    <dl className="mina-photo-capabilities">{photo.visualReport.findings.map(item => <div key={item.feature}><dt>{t(labels[item.feature])}</dt><dd>{t(VISUAL_STATE_LABELS[item.state])}{item.zones.length > 0 && <span>{new Intl.ListFormat(locale,{style:'short',type:'conjunction'}).format(item.zones.map(zone => t(VISUAL_ZONE_LABELS[zone])))}</span>}</dd></div>)}</dl>
    <p className="mina-photo-overview-limit">{photo.visualReport.quality === 'retake' ? t("По этому кадру надёжный обзор не получился. Добавь более чёткое фото анфас при ровном свете.") : photo.visualReport.quality === 'limited' ? t("Качество кадра ограничивает часть наблюдений. Свет, ракурс и косметика могут менять вид кожи.") : t("Это наблюдения по одному кадру. Модель может ошибаться; «не выражено» не означает отсутствия проблемы.")}</p>
    <details className="mina-visual-source"><summary><span>{t("Источник разбора")}</span><ChevronDown size={16} aria-hidden="true" /></summary><p>{t("Cloudflare Workers AI · Gemma 4. Это обзор видимых особенностей, а не измерение увлажнения, барьера или медицинский диагноз. Подсказки высыпаний на фото ниже получены отдельной локальной моделью.")}</p></details>
  </div>;
  return <div className="mina-visual-review">
    <div className="mina-visual-compact-rows">
      <div className="mina-visual-compact-row">
        <span>{t('Высыпания')}</span>
        <span className={`mina-status-chip${photo.metadata?.analysis.status === 'completed' ? ' is-positive' : ''}`}>
          {photo.metadata?.analysis.status === 'completed' ? t('Локальные подсказки') : t('Не оценивалось')}
        </span>
      </div>
      <div className="mina-visual-compact-row">
        <span>{t('Текстура, поры и тон')}</span>
        <span className="mina-status-chip">{t('Не оценивалось')}</span>
      </div>
    </div>
    {configured === null ? <p className="mina-visual-note" role="status">{t("Проверяем доступность расширенного разбора…")}</p> : !configured ? <InfoHint icon="shield" label={native ? t("В этой версии для iPhone расширенный разбор ещё не подключён.") : t("Расширенный разбор пока не подключён.")}>
      <p>{t("Локальная подсветка ищет только возможные высыпания и может их пропускать. Для обзора текстуры, пор и тона нужен расширенный разбор.")}</p>
      <p>{t("Фото внешнему сервису не отправлено. Фокус ухода можно выбрать ниже по своим наблюдениям.")}</p>
    </InfoHint> : <>
      <label className="mina-visual-consent"><input type="checkbox" checked={consent} disabled={busy} onChange={event => setConsent(event.target.checked)} /><span>{t("Разрешаю передать копию этого фото в Cloudflare Workers AI для разбора. Записи дневника не передаются.")}{' '}<a href="https://developers.cloudflare.com/workers-ai/platform/data-usage/" target="_blank" rel="noreferrer">{t("Как сервис обрабатывает данные")}</a></span></label>
      <button type="button" className="mina-primary" disabled={!consent || busy} onClick={() => void run()}>{busy ? t("Выполняем расширенный разбор…") : t("Разобрать текстуру, поры и тон")}</button>
      <InfoHint label={t("Подробнее")}>
        <p>{t("Локальная подсветка ищет только возможные высыпания и может их пропускать. Для обзора текстуры, пор и тона нужен расширенный разбор.")}</p>
        <p>{t("Пробный сервис имеет дневной лимит. Медицинская точность этой модели для кожи не подтверждена.")}</p>
      </InfoHint>
    </>}
    {busy && <><p role="status" className="mina-visual-note">{t("Дожидаемся ответа сервиса. Можно остановить ожидание; уже отправленное фото может продолжать обрабатываться.")}</p><button type="button" className="mina-result-link" onClick={() => controller.current?.abort()}>{t("Остановить ожидание")}</button></>}
    {error && <p role="alert" className="mina-checkup-error">{t(error)}</p>}
  </div>;
}
