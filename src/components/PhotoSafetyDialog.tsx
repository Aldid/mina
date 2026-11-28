'use client';

import { useEffect, useRef } from 'react';
import { useI18n } from '../lib/i18n';
import type { ReviewedPhoto } from '../lib/photoObservations';
import { photoLabel } from '../lib/photoObservations';
import type { PhotoSafetyAction } from '../lib/photoSafety';

export function PhotoSafetyDialog({ action, photos, busy, error, onSave, onContinue, onCancel }: {
  action: PhotoSafetyAction; photos: ReviewedPhoto[]; busy: boolean; error: string;
  onSave: () => void; onContinue: () => void; onCancel: () => void;
}) {
  const { t, locale } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const hasPhotos = photos.length > 0;
  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.current?.showModal(); cancel.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);
  const title = !hasPhotos ? 'Начать новую сессию?' : photos.length === 1 ? 'Сохранить текущий снимок?' : 'Сохранить фото и разборы перед продолжением?';
  return <dialog ref={dialog} className="mina-photo-safety" aria-labelledby="mina-photo-safety-title" aria-describedby="mina-photo-safety-description" onCancel={event => { event.preventDefault(); if (!busy) onCancel(); }}>
    <h2 id="mina-photo-safety-title">{t(title)}</h2>
    <p id="mina-photo-safety-description">{t(hasPhotos ? photos.length === 1 ? 'Этот снимок или его новый разбор пока не сохранён. Перед продолжением можно сохранить его на устройстве.' : 'Эти фото или новые разборы пока не сохранены. Можно сохранить их на устройстве перед продолжением.' : 'Несохранённые записи дневника и открытый снимок исчезнут. Сохранённые фото останутся в архиве.')}</p>
    {hasPhotos && <ul>{photos.map(photo => <li key={photo.id}>{photoLabel(photo, locale)}</li>)}</ul>}
    {hasPhotos && action === 'reset' && <p>{t('Даже после сохранения фото несохранённые записи дневника будут сброшены.')}</p>}
    {error && <p role="alert" className="mina-storage-error">{t(error)}</p>}
    <div className="mina-photo-safety-actions">
      {hasPhotos && <button type="button" className="mina-primary" disabled={busy} onClick={onSave}>{t(busy ? 'Сохраняем…' : 'Сохранить и продолжить')}</button>}
      <button type="button" disabled={busy} onClick={onContinue}>{t(action === 'reset' ? 'Начать без сохранения' : 'Продолжить без сохранения')}</button>
      <button ref={cancel} type="button" disabled={busy} onClick={onCancel}>{t('Отмена')}</button>
    </div>
  </dialog>;
}
