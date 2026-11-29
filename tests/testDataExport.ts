import assert from 'node:assert/strict';
import { test } from 'node:test';
import { unzipSync } from 'fflate';
import { IDBFactory } from 'fake-indexeddb';
import { journalExport, photoArchiveZip } from '../src/lib/dataExport';
import { PhotoStore } from '../src/lib/photoStorage';
import { emptyEntry } from '../src/lib/dailyCare';
import type { ReviewedPhoto } from '../src/lib/photoObservations';

function photo(id: string): ReviewedPhoto {
  return {
    id, capturedAt: '2026-11-29T10:00:00.000Z', width: 640, height: 480,
    image: new Blob([new Uint8Array([1, 2, 3])], { type: 'image/jpeg' }),
    marks: [{ id: 'manual-one', x: .2, y: .3, width: .1, height: .1, source: 'manual' }],
  };
}

test('Journal export includes only approved fields and a timestamp', () => {
  const value = JSON.parse(journalExport({ '2026-11-29': { ...emptyEntry(), symptoms: ['tightness'], careFocus: 'texture' } }));
  assert.equal(value.version, 1);
  assert.ok(value.exportedAt);
  assert.equal(value.journal['2026-11-29'].careFocus, 'texture');
  assert.equal('image' in value.journal['2026-11-29'], false);
});

test('Photo archive zip contains each image and its metadata', async () => {
  const files = unzipSync(await photoArchiveZip([photo('one'), photo('two')]));
  assert.deepEqual(Array.from(files['photos/one.jpg']), [1, 2, 3]);
  assert.deepEqual(Array.from(files['photos/two.jpg']), [1, 2, 3]);
  const manifest = JSON.parse(new TextDecoder().decode(files['archive.json']));
  assert.equal(manifest.version, 1);
  assert.equal(manifest.photos.length, 2);
  assert.equal(manifest.photos[0].marks.length, 1);
});

test('Clearing the archive removes every saved photo', async () => {
  const factory = new IDBFactory();
  const store = new PhotoStore(() => factory as unknown as globalThis.IDBFactory);
  await store.save(photo('one'));
  await store.save(photo('two'));
  await store.clear();
  assert.deepEqual(await store.list(), []);
});
