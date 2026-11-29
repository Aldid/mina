'use client';
import { useI18n } from '../lib/i18n';
import { useEffect, useState } from 'react';
import { Check, Plus, Trash2, Undo2 } from 'lucide-react';
import { PhotoFrame } from './PhotoFrame';
import { InfoHint } from './InfoHint';
import { photoAnalysisInfo } from '../lib/photoMetadata';
import { MAX_MARKS, manualMark, type PhotoMark, type ReviewedPhoto } from '../lib/photoObservations';

export function PhotoReview({photo,onConfirm}:{photo:ReviewedPhoto;onConfirm:(marks:PhotoMark[])=>void}){
  const {t}=useI18n();
  const [history,setHistory]=useState<PhotoMark[][]>([photo.marks]);
  const [adding,setAdding]=useState(false);
  const marks=history[history.length-1];
  const info=photoAnalysisInfo(photo);
  const edit=(next:PhotoMark[])=>setHistory(old=>[...old.slice(-49),next]);
  useEffect(()=>{document.getElementById('mina-photo-review-title')?.focus({preventScroll:true});},[]);
  useEffect(()=>{if(adding)document.querySelector<HTMLElement>('.mina-photo-review .mina-photo-frame')?.focus({preventScroll:true});},[adding]);
  const statusSummary = photo.metadata?.analysis.status === 'completed'
    ? (photo.marks.length
        ? t('Модель подсветила возможные участки. Убери лишнее и добавь то, что хочешь отслеживать.')
        : t('Модель не смогла уверенно выделить участки. Можно добавить свои отметки.'))
    : t('Можно отметить участки самостоятельно.');

  return <section className="mina-photo-review" aria-labelledby="mina-photo-review-title">
    <div className="mina-photo-review-header">
      <h3 id="mina-photo-review-title" tabIndex={-1}>{t("Проверь отметки на фото")}</h3>
      <div className="mina-photo-review-meta">
        <span className="mina-status-chip is-positive">{t(info.title)}</span>
        <span className="mina-status-chip">{t('Отметок: {count}',{count:marks.length})}</span>
      </div>
    </div>

    <div className="mina-photo-review-stage">
      <PhotoFrame photo={photo} marks={marks} adding={adding} onRemove={id=>edit(marks.filter(mark=>mark.id!==id))} onAdd={(x,y)=>{if(marks.length<MAX_MARKS)edit([...marks,manualMark(x,y)]);}} alt={t("Фото для проверки отметок")}/>
    </div>

    <div className="mina-photo-editor-actions">
      <button type="button" aria-pressed={adding} disabled={marks.length>=MAX_MARKS} onClick={()=>setAdding(old=>!old)}>
        {adding ? <Check size={15} aria-hidden="true"/> : <Plus size={15} aria-hidden="true"/>}
        <span>{adding?t("Завершить добавление"):t("Добавить отметку")}</span>
      </button>
      <button type="button" disabled={history.length<2} onClick={()=>setHistory(old=>old.slice(0,-1))}>
        <Undo2 size={15} aria-hidden="true"/>
        <span>{t("Отменить изменение")}</span>
      </button>
      <button type="button" disabled={!marks.length} onClick={()=>edit([])}>
        <Trash2 size={15} aria-hidden="true"/>
        <span>{t("Убрать все")}</span>
      </button>
    </div>

    {adding&&<p className="mina-checkup-section-note" role="status">{t("Коснись нужного места на фото. С клавиатуры: перейди к фото, используй стрелки и Enter.")}</p>}

    <InfoHint label={t("Подробнее")}>
      <p><strong>{t(info.title)}</strong> — {t(info.description)}</p>
      <p>{statusSummary}</p>
      <p>{t('Нажми на рамку, чтобы убрать её. Сейчас отметок: {count}. Их количество не определяет состояние кожи — модель может ошибаться и пропускать участки.',{count:marks.length})}</p>
      <p>{t("Фото останется в этой сессии. Сохранение на устройстве — отдельным действием.")}</p>
    </InfoHint>

    <div className="mina-photo-review-confirm">
      <button type="button" className="mina-primary w-full" onClick={()=>onConfirm(marks)}>{t("Продолжить к разбору")}</button>
    </div>
  </section>;
}
