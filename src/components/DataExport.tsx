'use client';
import { useI18n } from '../lib/i18n';

import { useState } from 'react';
import { Check, Download, Trash2 } from 'lucide-react';
import { journalExport, photoArchiveZip } from '../lib/dataExport';
import type { DailyJournal } from '../lib/dailyCare';
import type { PhotoStore } from '../lib/photoStorage';

function saveFile(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function DataExport({ journal, photoStore, onWipe }: {
  journal: DailyJournal;
  photoStore: PhotoStore;
  onWipe: () => Promise<void>;
}) {
  const { t } = useI18n();
  const [busy, setBusy] = useState<'journal' | 'photos' | 'wipe' | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [confirmWipe, setConfirmWipe] = useState(false);
  const day = new Date().toISOString().slice(0, 10);

  const run = async (kind: 'journal' | 'photos', action: () => Promise<void>) => {
    if (busy) return;
    setBusy(kind); setNotice(''); setError('');
    try { await action(); }
    catch { setError(t('Не удалось подготовить экспорт. Попробуй ещё раз.')); }
    finally { setBusy(null); }
  };

  return <section className="mina-data-export" aria-labelledby="mina-data-export-title">
    <h2 id="mina-data-export-title">{t('Экспорт и удаление данных')}</h2>
    <p>{t('Скачай копию своих записей и фото. Экспорт выполняется на устройстве и ничего не отправляет.')}</p>
    <div className="mina-data-export-actions">
      <button type="button" className="mina-btn-secondary" disabled={!!busy} onClick={() => void run('journal', async () => {
        saveFile(`mina-journal-${day}.json`, new Blob([journalExport(journal)], { type: 'application/json' }));
        setNotice(t('Дневник скачан.'));
      })}><Download aria-hidden="true" size={16} />{t('Скачать дневник (JSON)')}</button>
      <button type="button" className="mina-btn-secondary" disabled={!!busy} onClick={() => void run('photos', async () => {
        const photos = await photoStore.list();
        if (!photos.length) { setNotice(t('Сохранённых фото пока нет.')); return; }
        const zip = await photoArchiveZip(photos);
        saveFile(`mina-photos-${day}.zip`, new Blob([zip as BlobPart], { type: 'application/zip' }));
        setNotice(t('Фотоархив скачан.'));
      })}><Download aria-hidden="true" size={16} />{t('Скачать фотоархив (ZIP)')}</button>
    </div>
    {notice && <p role="status" className="mina-storage-notice"><Check aria-hidden="true" size={16} />{notice}</p>}
    {error && <p role="alert" className="mina-storage-error">{error}</p>}
    <div className="mina-data-export-wipe">
      {!confirmWipe ? <button type="button" className="mina-btn-danger mina-data-wipe-button" disabled={!!busy} onClick={() => { setConfirmWipe(true); setNotice(''); setError(''); }}><Trash2 aria-hidden="true" size={16} />{t('Удалить все данные')}</button>
        : <div className="mina-storage-confirm" role="group" aria-label={t('Удалить все данные')}>
          <p>{t('Удалить дневник и все сохранённые фото с этого устройства? Это действие нельзя отменить.')}</p>
          <div><button type="button" className="mina-btn-danger" disabled={busy === 'wipe'} onClick={async () => {
            if (busy) return;
            setBusy('wipe'); setNotice(''); setError('');
            try { await onWipe(); setConfirmWipe(false); setNotice(t('Все данные удалены с этого устройства.')); }
            catch { setError(t('Не удалось удалить данные. Проверь настройки хранилища и попробуй ещё раз.')); }
            finally { setBusy(null); }
          }}>{t('Да, удалить всё')}</button><button type="button" className="mina-btn-secondary" disabled={busy === 'wipe'} onClick={() => setConfirmWipe(false)}>{t('Отмена')}</button></div>
        </div>}
    </div>
  </section>;
}
