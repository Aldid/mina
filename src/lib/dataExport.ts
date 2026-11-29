import { zipSync } from 'fflate';
import { encodeJournal } from './journalStorage';
import type { DailyJournal } from './dailyCare';
import type { ReviewedPhoto } from './photoObservations';

export function journalExport(journal: DailyJournal): string {
  return JSON.stringify({ ...JSON.parse(encodeJournal(journal)), exportedAt: new Date().toISOString() }, null, 2);
}

export async function photoArchiveZip(photos: ReviewedPhoto[]): Promise<Uint8Array> {
  const files: Record<string, Uint8Array> = {};
  const manifest = photos.map(photo => ({
    id: photo.id,
    capturedAt: photo.capturedAt,
    width: photo.width,
    height: photo.height,
    marks: photo.marks,
    metadata: photo.metadata,
    visualReport: photo.visualReport,
  }));
  files['archive.json'] = new TextEncoder().encode(JSON.stringify({ version: 1, photos: manifest }, null, 2));
  for (const photo of photos) files[`photos/${photo.id}.jpg`] = new Uint8Array(await photo.image.arrayBuffer());
  // JPEG bytes are already compressed; storing avoids wasting CPU on large archives.
  return zipSync(files, { level: 0 });
}
