import type { ReviewedPhoto } from './photoObservations';
import type { VisualReport } from './visualAssessment';

export type PhotoSafetyAction = 'scan' | 'discard' | 'reset';
export interface PhotoSafetyArchive { photos: ReviewedPhoto[]; status: 'loading' | 'ready' | 'error'; }

export function photoWithReport(photo: ReviewedPhoto, reports: Record<string, VisualReport>): ReviewedPhoto {
  const report = reports[photo.id];
  return report?.photoId === photo.id ? { ...photo, visualReport: report } : photo;
}

function contentJSON(value: unknown): string | undefined {
  // Storage normalizes object key order; that is not an unsaved change.
  return JSON.stringify(value, (_key, item: unknown) => item && typeof item === 'object' && !Array.isArray(item)
    ? Object.fromEntries(Object.entries(item).sort(([a], [b]) => a.localeCompare(b))) : item);
}

export function samePhotoVersion(a: ReviewedPhoto, b: ReviewedPhoto): boolean {
  return a.id === b.id && a.capturedAt === b.capturedAt && a.width === b.width && a.height === b.height &&
    a.image.size === b.image.size && a.image.type === b.image.type &&
    contentJSON(a.marks) === contentJSON(b.marks) &&
    contentJSON(a.metadata) === contentJSON(b.metadata) &&
    contentJSON(a.visualReport) === contentJSON(b.visualReport);
}

export function photosAtRisk(action: PhotoSafetyAction, current: ReviewedPhoto | null, archive: PhotoSafetyArchive, reports: Record<string, VisualReport>): ReviewedPhoto[] {
  const candidates = current ? [photoWithReport(current, reports)] : [];
  // Starting a scan only replaces current; a reset also discards edited archive reports.
  if (action === 'reset') for (const photo of archive.photos) {
    if (reports[photo.id] && !candidates.some(item => item.id === photo.id)) candidates.push(photoWithReport(photo, reports));
  }
  return candidates.filter(photo => archive.status !== 'ready' || !archive.photos.some(saved => samePhotoVersion(saved, photo)));
}

export async function savePhotosBeforeContinuing(photos: ReviewedPhoto[], save: (photo: ReviewedPhoto) => Promise<void>, proceed: () => void): Promise<void> {
  // A failed/partial save must never discard the remaining in-memory photos.
  for (const photo of photos) await save(photo);
  proceed();
}
