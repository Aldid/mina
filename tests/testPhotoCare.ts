import assert from 'node:assert/strict';
import { test } from 'node:test';
import { careForSymptoms, emptyEntry, updateJournal } from '../src/lib/dailyCare';
import { CARE_FOCUSES } from '../src/lib/careFocus';
import { decodeJournal, encodeJournal } from '../src/lib/journalStorage';
import { photoResultContext } from '../src/lib/photoResult';

test('A focus selected after a photo changes the care explanation instead of ending at an image', () => {
  const base = careForSymptoms([]);
  const texture = careForSymptoms([], 'texture');
  assert.notEqual(texture.focus, base.focus);
  assert.match(texture.focus, /текстур/i);
  assert.notEqual(texture.reason, base.reason);
});

test('Choosing a photo focus preserves symptoms, completed steps and other days', () => {
  const original = updateJournal(updateJournal({}, '2026-11-01', { type: 'step', period: 'pm', id: 'cleanse' }), '2026-10-31', { type: 'symptom', id: 'tightness' });
  const updated = updateJournal(original, '2026-11-01', { type: 'focus', value: 'pores' });
  assert.equal(updated['2026-11-01'].careFocus, 'pores');
  assert.deepEqual(updated['2026-11-01'].symptoms, []);
  assert.deepEqual(updated['2026-11-01'].completed, original['2026-11-01'].completed);
  assert.deepEqual(updated['2026-10-31'], original['2026-10-31']);
  assert.equal(original['2026-11-01'].careFocus, undefined);
});

test('Discomfort and a new product retain priority over every cosmetic focus', () => {
  for (const focus of CARE_FOCUSES) {
    for (const symptom of ['burning', 'itch', 'redness'] as const) {
      const plan = careForSymptoms([symptom], focus.id);
      assert.equal(plan.focus, 'Бережный режим');
      assert.equal(plan.gentle, true);
      assert.deepEqual(plan.am, careForSymptoms([symptom]).am);
    }
    assert.equal(careForSymptoms(['tightness'], focus.id).focus, 'Комфорт и увлажнение');
    assert.equal(careForSymptoms(['new-product'], focus.id).focus, 'Наблюдаем за новым');
  }
});

test('A chosen focus survives journal storage; old entries get no invented focus', () => {
  const journal = updateJournal({ '2026-10-31': emptyEntry() }, '2026-11-01', { type: 'focus', value: 'texture' });
  const restored = decodeJournal(encodeJournal(journal));
  assert.equal(restored['2026-11-01'].careFocus, 'texture');
  assert.equal(restored['2026-10-31'].careFocus, undefined);
  assert.throws(() => decodeJournal(JSON.stringify({ version: 1, journal: { '2026-11-01': { ...emptyEntry(), careFocus: 'diagnose-acne' } } })));
});

test('Photo-to-care context takes focus from the original day and does not borrow it for legacy photos', () => {
  const photo = { metadata: { version: 2 as const, localDate: '2026-10-31', timeZone: 'UTC', analysis: { status: 'manual' as const, reason: 'user-choice' as const } }, marks: [] };
  let journal = updateJournal({}, '2026-10-31', { type: 'focus', value: 'texture' });
  journal = updateJournal(journal, '2026-11-01', { type: 'focus', value: 'tone' });
  assert.equal(photoResultContext(photo, journal).plan.focus, 'Бережный уход за текстурой');
  const legacy = photoResultContext({ marks: [] }, journal);
  assert.equal(legacy.date, null);
  assert.equal(legacy.plan.focus, careForSymptoms([]).focus);
});
