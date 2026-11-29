'use client';
import { useI18n } from '../lib/i18n';
import { useEffect, useRef, useState } from 'react';
import { CalendarDays, ChevronDown, ChevronRight, ShieldCheck } from 'lucide-react';
import { Header, WeekCalendar } from '../components/Header';
import { AppNavigation, type MainScreen } from '../components/AppNavigation';
import { FloSymptomLogger } from '../components/FloSymptomLogger';
import { FloDailyPlan } from '../components/FloDailyPlan';
import { FloInsights } from '../components/FloInsights';
import { ScannerModal } from '../components/ScannerModal';
import { WeeklyReview } from '../components/WeeklyReview';
import { JournalSettings } from '../components/JournalSettings';
import { DataExport } from '../components/DataExport';
import { LanguageSettings } from '../components/LanguageSettings';
import { PhotoDiary, type PhotoArchiveSnapshot } from '../components/PhotoDiary';
import { PhotoSafetyDialog } from '../components/PhotoSafetyDialog';
import { ObservationSummary, RoutineSummary } from '../components/TodayOverview';
import { CARE_FOCUSES, type CareFocus } from '../lib/careFocus';
import { useJournal } from '../lib/useJournal';
import type { ReviewedPhoto } from '../lib/photoObservations';
import type { VisualReport } from '../lib/visualAssessment';
import { PhotoStore } from '../lib/photoStorage';
import { photosAtRisk, savePhotosBeforeContinuing, type PhotoSafetyAction } from '../lib/photoSafety';
import { photoJournalDate } from '../lib/photoMetadata';
import { careForSymptoms, emptyEntry, formatDay, localDateKey, type JournalAction, type TimeOfDay } from '../lib/dailyCare';

type Screen = MainScreen | 'settings';
const headings: Record<Screen, string> = { today: 'mina-today-title', photos: 'mina-photo-diary-title', care: 'mina-care-title', journal: 'mina-journal-title', settings: 'mina-settings-title' };

export default function Home() {
  const { locale, t } = useI18n();
  const [today, setToday] = useState('');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [screen, setScreen] = useState<Screen>('today');
  const previousScreen = useRef<MainScreen>('today');
  const [focusTarget, setFocusTarget] = useState<string | null>(null);
  const { journal, mode, issue, ready, store } = useJournal();
  const [confirmErase, setConfirmErase] = useState(false);
  const [activeTime, setActiveTime] = useState<TimeOfDay>('am');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [photo, setPhoto] = useState<ReviewedPhoto | null>(null);
  const [photoSession, setPhotoSession] = useState(0);
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);
  const [archive, setArchive] = useState<PhotoArchiveSnapshot>({ photos: [], status: 'loading' });
  const [reports, setReports] = useState<Record<string, VisualReport>>({});
  const [archiveRevision, setArchiveRevision] = useState(0);
  const [photoStore] = useState(() => new PhotoStore());
  const [pending, setPending] = useState<{ action: PhotoSafetyAction; photos: ReviewedPhoto[] } | null>(null);
  const [savingPhotos, setSavingPhotos] = useState(false);
  const saving = useRef(false);
  const [saveIssue, setSaveIssue] = useState('');
  useEffect(() => {
    const updateDate = () => setToday(localDateKey(new Date()));
    updateDate();
    const interval = window.setInterval(updateDate, 30_000);
    document.addEventListener('visibilitychange', updateDate);
    return () => { window.clearInterval(interval); document.removeEventListener('visibilitychange', updateDate); };
  }, []);
  const date = selectedDate || today;
  const entry = journal[date] || emptyEntry();
  const plan = careForSymptoms(entry.symptoms, entry.careFocus, locale);
  const dayLabel = date ? formatDay(date, date.slice(0, 4) !== today.slice(0, 4), locale) : '';
  const navigate = (next: Screen, target = headings[next]) => {
    if (next === 'settings' && screen !== 'settings') previousScreen.current = screen;
    setScreen(next); setFocusTarget(target);
  };
  useEffect(() => {
    if (!focusTarget || !ready) return;
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(focusTarget);
      if (target) {
        target.focus({ preventScroll: true });
        const headerHeight = document.querySelector('header')?.getBoundingClientRect().height || 0;
        const top = focusTarget === headings[screen] ? 0 : Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerHeight - 16);
        window.scrollTo({ top, behavior: 'auto' });
      }
      setFocusTarget(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [screen, date, focusTarget, ready]);
  const openJournalDay = (key: string) => { setSelectedDate(key === today ? null : key); navigate('today', 'mina-symptoms-title'); };
  const openRoutine = (key: string) => { setSelectedDate(key === today ? null : key); navigate('care', 'routine-heading'); };
  const choosePhotoFocus = (key: string, focus: CareFocus) => { store.change(key, { type: 'focus', value: focus }); openRoutine(key); };
  const changeEntry = (action: JournalAction) => { if (date) store.change(date, action); };
  const clearPhoto = () => {
    if (photo) setReports(old => { const next = { ...old }; delete next[photo.id]; return next; });
    setPhoto(null); setSelectedPhotoId(null);
  };
  const resetView = () => { setSelectedDate(null); setActiveTime('am'); setPhoto(null); setReports({}); setSelectedPhotoId(null); setPhotoSession(value => value + 1); setIsScannerOpen(false); };
  const performPhotoAction = (action: PhotoSafetyAction) => {
    setPending(null); setSaveIssue('');
    if (action === 'scan') setIsScannerOpen(true);
    else if (action === 'discard') clearPhoto();
    else { store.clearSession(); resetView(); navigate('today'); }
  };
  const requestPhotoAction = (action: PhotoSafetyAction) => {
    if (saving.current) return;
    const photos = photosAtRisk(action, photo, archive, reports);
    if (photos.length || action === 'reset' && Object.keys(journal).length > 0) { setSaveIssue(''); setPending({ action, photos }); }
    else performPhotoAction(action);
  };
  const saveAndContinue = async () => {
    if (!pending || saving.current) return;
    const operation = pending;
    saving.current = true; setSavingPhotos(true); setSaveIssue('');
    try {
      await savePhotosBeforeContinuing(photosAtRisk(operation.action, photo, archive, reports), value => photoStore.save(value), () => performPhotoAction(operation.action));
    } catch (error) { setSaveIssue(error instanceof Error ? error.message : 'Фото не сохранено.'); }
    finally {
      // Refresh after partial failures too: successfully saved photos remain available.
      setArchiveRevision(value => value + 1);
      saving.current = false; setSavingPhotos(false);
      try {
        if (typeof BroadcastChannel !== 'undefined') { const channel = new BroadcastChannel('mina-photos'); try { channel.postMessage('changed'); } finally { channel.close(); } }
      } catch { /* Cross-window notification must not block the local photo action. */ }
    }
  };
  const eraseAllData = async () => {
    await photoStore.clear();
    if (!store.clear()) throw new Error('journal-remove');
    resetView();
    setArchiveRevision(value => value + 1);
    try {
      if (typeof BroadcastChannel !== 'undefined') { const channel = new BroadcastChannel('mina-photos'); try { channel.postMessage('changed'); } finally { channel.close(); } }
    } catch { /* Cross-window notification is optional. */ }
  };
  const storageNote = mode === 'device'
    ? issue ? t('Сохранение требует внимания — открой настройки.') : t('История сохраняется на этом устройстве.')
    : t('Дневник пока в этой сессии. После перезапуска записи исчезнут.');
  const calendar = <WeekCalendar today={today} selectedDate={date} journal={journal} onSelectDate={key => setSelectedDate(key === today ? null : key)} />;
  return <div className="mina-app-shell">
    <Header onOpenScanner={() => requestPhotoAction('scan')} onSettings={() => navigate('settings')} settingsOpen={screen === 'settings'} onBack={() => navigate(previousScreen.current)} />
    <main className="mina-main mina-app-main">
      {today && ready ? <>
        <section className="mina-screen" hidden={screen !== 'today'} aria-labelledby="mina-today-title">
          <div className="mina-screen-heading"><h1 id="mina-today-title" tabIndex={-1}>{date === today ? t('Сегодня') : dayLabel}</h1><p>{date === today ? t('Твоя кожа · {date}', { date: dayLabel }) : t('Записи за выбранный день')}</p></div>
          <details className="mina-date-picker"><summary><CalendarDays size={16} aria-hidden="true" /><span>{date === today ? t('Выбрать день') : t('Изменить день')}</span><ChevronDown size={15} aria-hidden="true" /></summary>{calendar}</details>
          {date === today && <ObservationSummary current={photo} archive={archive} reports={reports} onAdd={() => requestPhotoAction('scan')} onOpen={value => { setSelectedPhotoId(value.id); navigate('photos'); }} onArchive={() => navigate('photos', archive.status === 'ready' && archive.photos.length ? 'mina-photo-archive-title' : headings.photos)} />}
          <RoutineSummary plan={plan} entry={entry} onOpen={period => { setActiveTime(period); openRoutine(date); }} />
          <FloSymptomLogger symptoms={entry.symptoms} onToggle={id => changeEntry({ type: 'symptom', id })} heading={date === today ? t('Что чувствуешь сегодня?') : t('Ощущения за {date}', { date: dayLabel })} />
          {mode === 'session' && <button type="button" className="mina-session-link" onClick={() => navigate('settings')}><span className="mina-session-link-text"><ShieldCheck size={17} aria-hidden="true" /><span>{t('Включить сохранение дневника')}</span></span><ChevronRight aria-hidden="true" size={16} /></button>}
        </section>

        <section className="mina-screen" hidden={screen !== 'photos'} aria-label={t('Фото кожи')}>
          <PhotoDiary key={photoSession} current={photo} selected={selectedPhotoId} onSelect={id => { setSelectedPhotoId(id); if (id) navigate('photos'); }} onArchiveChange={setArchive} journal={journal} today={today} onOpen={() => requestPhotoAction('scan')} onClear={clearPhoto} onDiscard={() => requestPhotoAction('discard')} onOpenJournal={openJournalDay} onOpenRoutine={openRoutine} onChooseFocus={choosePhotoFocus} reports={reports} onVisualReport={value => setReports(old => ({ ...old, [value.photoId]: value }))} archiveRevision={archiveRevision} />
        </section>

        <section className="mina-screen" hidden={screen !== 'care'} aria-labelledby="mina-care-title">
          <div className="mina-screen-heading"><h1 id="mina-care-title" tabIndex={-1}>{t('Уход')}</h1><p>{dayLabel}</p></div>
          <details className="mina-care-focus-picker"><summary><span><span className="mina-picker-eyebrow">{t('Изменить фокус ухода')}</span><span className="mina-picker-value">{t(plan.focus)}</span></span><ChevronDown size={17} aria-hidden="true" /></summary><div className="mina-focus-choices" role="group" aria-label={t('Фокус ухода')}>{CARE_FOCUSES.map(item => <button key={item.id} type="button" aria-pressed={entry.careFocus === item.id} onClick={() => changeEntry({ type: 'focus', value: item.id })}>{t(item.label)}</button>)}</div></details>
          <FloDailyPlan key={date} plan={plan} entry={entry} activeTime={activeTime} onTimeChange={setActiveTime} onToggleStep={(period, id) => changeEntry({ type: 'step', period, id })} onReflection={value => changeEntry({ type: 'reflection', value })} onEditSymptoms={() => openJournalDay(date)} dateLabel={dayLabel} />
          <details className="mina-care-explanation"><summary><span>{t('Почему такой план?')}</span><ChevronDown size={16} aria-hidden="true" /></summary><p>{t(plan.reason)}</p><a href={plan.sourceUrl} target="_blank" rel="noreferrer">{t(plan.source)}</a></details>
          <FloInsights />
        </section>

        <section className="mina-screen" hidden={screen !== 'journal'} aria-labelledby="mina-journal-title">
          <div className="mina-screen-heading"><h1 id="mina-journal-title" tabIndex={-1}>{t('Дневник')}</h1><p>{t('Ощущения и ежедневный уход')}</p></div>
          {calendar}
          <WeeklyReview today={today} selectedDate={date} journal={journal} onOpenDay={openJournalDay} storageNote={storageNote} />
          <button type="button" className="mina-session-link" onClick={() => navigate('settings')}><span className="mina-session-link-text"><ShieldCheck size={17} aria-hidden="true" /><span>{t('Управлять сохранением')}</span></span><ChevronRight aria-hidden="true" size={16} /></button>
        </section>

        <section className="mina-screen" hidden={screen !== 'settings'} aria-labelledby="mina-settings-title">
          <div className="mina-screen-heading"><h1 id="mina-settings-title" tabIndex={-1}>{t('Твои данные')}</h1><p>{t('Сохранение под твоим контролем.')}</p></div>
          <LanguageSettings />
          <JournalSettings mode={mode} issue={issue} confirmErase={confirmErase} onConfirmErase={setConfirmErase} onEnable={store.enable} onDisable={store.disable} onReload={store.load} onErase={() => { if (!store.clear()) return false; setSelectedDate(null); setActiveTime('am'); return true; }} />
          <DataExport journal={journal} photoStore={photoStore} onWipe={eraseAllData} />
          {mode === 'session' && <div className="mina-session-reset"><h2>{t('Новая сессия')}</h2><p>{t('Сбросит несохранённые записи и открытое фото. Сохранённые снимки останутся в разделе «Фото».')}</p><button type="button" className="mina-btn-secondary" onClick={() => requestPhotoAction('reset')}>{t('Начать новую сессию')}</button></div>}
          <div className="mina-app-privacy">
            <div className="mina-app-privacy-head"><ShieldCheck aria-hidden="true" size={20} /><h2>{t('Ты управляешь своими фото')}</h2></div>
            <p>{t('Фото не отправляется на сервер. Сохранить его в Mina можно отдельным действием после проверки.')}</p>
            <details>
              <summary><span>{t('Подробнее')}</span><ChevronDown size={16} aria-hidden="true" /></summary>
              <p>{t('Подсветка высыпаний выполняется локально. Расширенный разбор, когда он подключён, передаёт копию снимка внешнему сервису только с отдельного согласия. Сохранение фото и разбора на устройстве — отдельное действие. Удаление дневника не удаляет сохранённые фото.')}</p>
              <p>{t('Подсказки помогают наблюдать за кожей и не заменяют медицинскую диагностику. Временными данными камеры также управляет система устройства.')}</p>
            </details>
          </div>
        </section>
      </> : <p className="mina-app-loading" role="status">{t('Открываем Mina…')}</p>}
    </main>
    <AppNavigation active={screen === 'settings' ? previousScreen.current : screen} onSelect={next => { if (next === 'today') setSelectedDate(null); navigate(next); }} />
    {pending && <PhotoSafetyDialog action={pending.action} photos={pending.photos} busy={savingPhotos} error={saveIssue} onSave={() => void saveAndContinue()} onContinue={() => { if (!saving.current) performPhotoAction(pending.action); }} onCancel={() => { if (!saving.current) { setPending(null); setSaveIssue(''); } }} />}
    <ScannerModal isOpen={isScannerOpen} onClose={() => setIsScannerOpen(false)} onPhotoComplete={value => {
      const key = localDateKey(new Date()), reviewedDay = photoJournalDate(value);
      setToday(key); setSelectedDate(reviewedDay && reviewedDay !== key ? reviewedDay : null); setSelectedPhotoId(null); setPhoto(value);
      if (reviewedDay) store.change(reviewedDay, { type: 'photo-review' });
      navigate('photos');
    }} />
  </div>;
}
