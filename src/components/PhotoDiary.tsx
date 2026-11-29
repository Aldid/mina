'use client';
import { useI18n } from '../lib/i18n';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Camera, CheckCircle2, ScanFace, Trash2 } from 'lucide-react';
import { PhotoFrame, usePhotoUrl } from './PhotoFrame';
import { PhotoResult } from './PhotoResult';
import { InfoHint } from './InfoHint';
import { PhotoStore } from '../lib/photoStorage';
import { photoDayLabel, photoLabel, type ReviewedPhoto } from '../lib/photoObservations';
import type { DailyJournal } from '../lib/dailyCare';
import type { CareFocus } from '../lib/careFocus';
import type { VisualReport } from '../lib/visualAssessment';
import { photoWithReport, samePhotoVersion } from '../lib/photoSafety';

export interface PhotoArchiveSnapshot { photos: ReviewedPhoto[]; status: 'loading' | 'ready' | 'error'; unreadableCount?: number; }

function Thumbnail({photo,onClick,selected}:{photo:ReviewedPhoto;onClick:()=>void;selected:boolean}){
  const {t,locale}=useI18n();
  const url=usePhotoUrl(photo.image);
  return <button type="button" aria-label={t('Открыть фото: {date}',{date:photoLabel(photo,locale)})} aria-pressed={selected} onClick={onClick}>{url&&<img src={url} width={72} height={84} alt=""/>}<span>{photoDayLabel(photo,locale)}</span></button>;
}
export function PhotoDiary({current,selected,onSelect,onArchiveChange,journal,today,onOpen,onClear,onDiscard,onOpenJournal,onOpenRoutine,onChooseFocus,emptyFollowUp,reports,onVisualReport,archiveRevision}:{current:ReviewedPhoto|null;selected:string|null;onSelect:(id:string|null)=>void;onArchiveChange:(value:PhotoArchiveSnapshot)=>void;journal:DailyJournal;today:string;onOpen:()=>void;onClear:()=>void;onDiscard:()=>void;onOpenJournal:(date:string)=>void;onOpenRoutine:(date:string)=>void;onChooseFocus:(date:string,focus:CareFocus)=>void;emptyFollowUp?:ReactNode;reports:Record<string,VisualReport>;onVisualReport:(report:VisualReport)=>void;archiveRevision:number}){
  const {t,locale}=useI18n();
  const [store]=useState(()=>new PhotoStore());
  const [photos,setPhotos]=useState<ReviewedPhoto[]>([]);
  const [archiveStatus,setArchiveStatus]=useState<PhotoArchiveSnapshot['status']>('loading');
  const [unreadableCount,setUnreadableCount]=useState(0);
  const [issue,setIssue]=useState<string|null>(null);
  const [notice,setNotice]=useState<string|null>(null);
  const [busy,setBusy]=useState(false);
  const [loaded,setLoaded]=useState(false);
  const [confirmDelete,setConfirmDelete]=useState<ReviewedPhoto|null>(null);
  const [comparing,setComparing]=useState(false);
  const [leftId,setLeftId]=useState(''),[rightId,setRightId]=useState('');
  const alive=useRef(false),revision=useRef(0),channel=useRef<BroadcastChannel|null>(null);
  const refresh=useCallback(async()=>{
    const request=++revision.current;
    try{const value=await store.readArchive();if(alive.current&&request===revision.current){setPhotos(value.photos);setUnreadableCount(value.unreadableCount);setLoaded(true);setArchiveStatus('ready');setIssue(null);}}
    catch(error){if(alive.current&&request===revision.current){setIssue(error instanceof Error?error.message:'Не удалось открыть фото.');setLoaded(true);setArchiveStatus('error');}}
  },[store]);
  useEffect(()=>{
    alive.current=true;
    if(typeof BroadcastChannel!=='undefined'){channel.current=new BroadcastChannel('mina-photos');channel.current.onmessage=()=>void refresh();}
    return()=>{alive.current=false;revision.current++;channel.current?.close();channel.current=null;};
  },[refresh]);
  useEffect(()=>{void refresh();},[archiveRevision,refresh]);
  useEffect(()=>{onArchiveChange({photos,status:archiveStatus,unreadableCount});},[photos,archiveStatus,unreadableCount,onArchiveChange]);
  useEffect(()=>{setComparing(false);setConfirmDelete(null);setNotice(null);},[current?.id,selected]);
  useEffect(()=>{if(photos.length<2)setComparing(false);},[photos.length]);
  useEffect(()=>{if(confirmDelete)document.getElementById('mina-photo-delete-title')?.focus();},[confirmDelete]);
  const original=photos.find(p=>p.id===selected)||current||photos[0];
  const active=original?photoWithReport(original,reports):undefined;
  const stored=active&&photos.find(p=>p.id===active.id);
  const saved=archiveStatus==='ready'&&stored&&active&&samePhotoVersion(stored,active);
  const left=photos.find(p=>p.id===leftId)||photos[photos.length-1];
  const right=photos.find(p=>p.id===rightId&&p.id!==left?.id)||photos.find(p=>p.id!==left?.id);
  const save=async()=>{
    if(!active||busy)return;setBusy(true);setIssue(null);setNotice(null);
    try{await store.save(active);if(!alive.current)return;await refresh();channel.current?.postMessage('changed');setNotice('Фото сохранено на этом устройстве.');}
    catch(error){if(alive.current)setIssue(error instanceof Error?error.message:'Фото не сохранено.');}
    finally{if(alive.current)setBusy(false);}
  };
  const remove=async()=>{
    if(!confirmDelete||busy)return;const target=confirmDelete;setBusy(true);setIssue(null);
    try{await store.remove(target.id);if(!alive.current)return;if(current?.id===target.id)onClear();onSelect(null);setConfirmDelete(null);setComparing(false);await refresh();channel.current?.postMessage('changed');setNotice('Фото удалено с этого устройства.');}
    catch(error){if(alive.current)setIssue(error instanceof Error?error.message:'Фото не удалено.');}
    finally{if(alive.current)setBusy(false);}
  };
  return <><section className="mina-photo-diary" aria-labelledby="mina-photo-diary-title">
    <div className="mina-photo-heading"><h1 id="mina-photo-diary-title" tabIndex={-1}>{active ? t("Разбор снимка") : t("Фото кожи")}</h1></div>
    {issue&&<div role="alert" className="mina-checkup-error">{t(issue)}<button type="button" className="mina-face-retry" onClick={()=>{setIssue(null);void refresh();}}>{t("Попробовать открыть фото снова")}</button></div>}
    {unreadableCount>0&&<div role="status" className="mina-archive-warning"><h2>{t('Часть фото не удалось открыть')}</h2><p>{t(photos.length ? 'Остальные снимки доступны. Непрочитанные записи не удалены и продолжают занимать место в архиве.' : 'Непрочитанные записи не удалены и продолжают занимать место в архиве.')}</p><button type="button" className="mina-face-retry" onClick={()=>void refresh()}>{t('Проверить архив снова')}</button></div>}
    {notice&&<p role="status" className="mina-photo-small">{t(notice)}</p>}
    {active?<div className="mina-photo-current">
      <PhotoResult photo={active} journal={journal} today={today} onOpenJournal={onOpenJournal} onOpenRoutine={onOpenRoutine} onChooseFocus={onChooseFocus} onVisualReport={value=>{if(value.photoId===active.id)onVisualReport(value);}}/>
      <div className="mina-photo-save-panel">
        <div className="mina-photo-save-top">
          <p className="mina-photo-date">{t('Добавлено {date}',{date:photoLabel(active,locale)})}</p>
          {saved?<p className="mina-photo-saved"><CheckCircle2 size={17} aria-hidden="true" />{t("Сохранено на устройстве")}</p>:<span className="mina-status-chip">{!loaded?t("Проверяем сохранение…"):archiveStatus==='error'?t("Сохранение не подтверждено"):stored?t("Новый разбор пока в этой сессии"):t("Снимок пока в этой сессии")}</span>}
        </div>
        {!saved&&<>
          <button type="button" className="mina-primary" disabled={busy||!loaded} onClick={()=>void save()}>{busy?t("Сохраняем…"):active.visualReport?t("Сохранить снимок и разбор"):t("Сохранить фото на устройстве")}</button>
          <InfoHint label={t("Подробнее")}>
            <p>{t("Без сохранения новые фото и разбор остаются только в этой сессии. До 20 снимков; их можно удалить в любой момент.")}</p>
          </InfoHint>
        </>}
      </div>
      <div className="mina-photo-controls">
        <button type="button" className="mina-btn-secondary" disabled={busy} onClick={onOpen}><Camera size={16} aria-hidden="true"/>{t("Добавить новое фото")}</button>
        {saved?<button type="button" className="mina-btn-danger" disabled={busy} onClick={()=>{setConfirmDelete(active);setNotice(null);}}><Trash2 size={16} aria-hidden="true"/>{t("Удалить это фото")}</button>:<button type="button" className="mina-btn-secondary" onClick={onDiscard}>{t("Убрать фото из сессии")}</button>}
      </div>
    </div>:!loaded?<p className="mina-observation-placeholder" role="status">{t("Открываем сохранённые снимки…")}</p>:archiveStatus==='error'||unreadableCount>0?null:<div className="mina-photo-start">
      <div className="mina-photo-empty-frame" aria-hidden="true"><ScanFace size={52} strokeWidth={1.2}/></div>
      <h2>{t("Начни со снимка")}</h2>
      <p>{t("Сравнивай фото со своими ощущениями. Модель поможет заметить возможные участки, а ты проверишь отметки.")}</p>
      <button type="button" className="mina-primary" onClick={onOpen}><Camera aria-hidden="true" size={18}/>{t("Добавить фото")}</button>
      <InfoHint icon="shield" label={t("На устройстве")}>
        <p>{t("Обработка на устройстве, без оплаты за анализ. Сохранение фото — по твоему решению.")}</p>
      </InfoHint>
    </div>}
    {confirmDelete&&<div className="mina-storage-confirm" role="group" aria-labelledby="mina-photo-delete-title"><h3 id="mina-photo-delete-title" tabIndex={-1}>{t('Удалить фото от {date}?',{date:photoLabel(confirmDelete,locale)})}</h3><p>{t("Снимок и его разметка будут удалены из Mina на этом устройстве. Записи ощущений останутся. Другие открытые окна могут держать копию в памяти.")}</p><div><button type="button" className="mina-btn-danger" disabled={busy} onClick={()=>void remove()}>{t("Да, удалить фото")}</button><button type="button" className="mina-btn-secondary" disabled={busy} onClick={()=>setConfirmDelete(null)}>{t("Оставить фото")}</button></div></div>}
    {photos.length>0&&<div className="mina-photo-archive">
      <div className="mina-photo-archive-head">
        <h2 id="mina-photo-archive-title" tabIndex={-1}>{t("Сохранённые снимки")}</h2>
        <InfoHint label={t("Подробнее")}>
          <p>{t("Фото хранятся отдельно от текстового дневника. Даты показывают время добавления в Mina, а не дату съёмки.")}</p>
        </InfoHint>
      </div>
      <div className="mina-photo-thumbnails">{photos.map(photo=><Thumbnail key={photo.id} photo={photo} selected={active?.id===photo.id} onClick={()=>onSelect(photo.id)}/>)}</div>
      {photos.length>=2&&<button type="button" className="mina-face-retry" aria-expanded={comparing} onClick={()=>{setComparing(old=>!old);setLeftId(photos[photos.length-1].id);setRightId(photos[0].id);}}>{t("Сравнить два снимка")}</button>}
      {comparing&&left&&right&&<div className="mina-photo-comparison" aria-label={t("Сравнение двух сохранённых фото")}>
        <p>{t("Свет и ракурс меняют вид кожи. Сравнивай снимки при похожих условиях.")}</p>
        <div className="mina-photo-pair">{[{label:t("Первое фото"),photo:left,value:left.id,other:right.id,onChange:setLeftId},{label:t("Второе фото"),photo:right,value:right.id,other:left.id,onChange:setRightId}].map(item=><div key={item.label}><label>{t(item.label)}<select aria-label={t(item.label)} value={item.value} onChange={event=>item.onChange(event.target.value)}>{photos.map(photo=><option key={photo.id} value={photo.id} disabled={photo.id===item.other}>{photoLabel(photo,locale)}</option>)}</select></label><PhotoFrame photo={item.photo}/></div>)}</div>
      </div>}
    </div>}
  </section>{!active&&emptyFollowUp}</>;
}
