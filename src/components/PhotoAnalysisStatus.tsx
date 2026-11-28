'use client';
import { useI18n } from '../lib/i18n';
import type { ReviewedPhoto } from '../lib/photoObservations';
import { photoAnalysisInfo } from '../lib/photoMetadata';

export function PhotoAnalysisStatus({ photo }: { photo: Pick<ReviewedPhoto, 'metadata'> }) {
  const {t,locale}=useI18n();
  const info = photoAnalysisInfo(photo);
  return <section className="mina-photo-analysis" aria-label={t("Статус анализа")}>
    <p><strong>{t(info.title)}</strong></p>
    <p>{t(info.description)}</p>
  </section>;
}
