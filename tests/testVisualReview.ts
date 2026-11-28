import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { IDBFactory } from 'fake-indexeddb';
import { createVisualReviewHandlers } from '../src/lib/visualReviewRoute';
import { cleanVisualAssessment, cleanVisualReport, VISUAL_CONSENT, VISUAL_FEATURES, VISUAL_LIMIT, VISUAL_MODEL, type VisualAssessment, type VisualReport } from '../src/lib/visualAssessment';
import { PhotoStore } from '../src/lib/photoStorage';
import type { ReviewedPhoto } from '../src/lib/photoObservations';

const assessment = (): VisualAssessment => ({ quality: 'usable', findings: VISUAL_FEATURES.map(feature => ({ feature, state: feature === 'texture' ? 'visible' : 'uncertain', zones: feature === 'texture' ? ['cheeks'] : [] })) });
const report = (id = 'photo-test'): VisualReport => ({ ...assessment(), version: 1, provider: 'Cloudflare Workers AI', model: VISUAL_MODEL, photoId: id, createdAt: '2026-11-02T00:00:00Z' });
const settings = () => ({ account: 'a'.repeat(32), token: 'test-only-token' });
const jpeg = new Uint8Array(readFileSync(new URL('./fixtures/visual-480.jpg', import.meta.url)));
const truncatedJpeg = new Uint8Array([255,216,255,192,0,17,8,2,128,2,128,3,1,17,0,2,17,1,3,17,1,255,217]);
function request(body: Uint8Array = jpeg, headers: Record<string,string> = {}) { return new Request('http://localhost/api/visual-review', { method: 'POST', headers: { origin: 'http://localhost', 'content-type': 'image/jpeg', 'x-mina-photo-id': 'photo-test', 'x-mina-visual-consent': VISUAL_CONSENT, ...headers }, body: body as BodyInit }); }
const answer = (value: unknown) => Response.json({ success: true, result: { choices: [{ message: { content: JSON.stringify(value) } }] } });

test('A disconnected provider never receives a photo or exposes a fabricated review', async () => {
  let calls = 0; const handlers = createVisualReviewHandlers(() => null, async () => { calls++; return answer(assessment()); });
  assert.deepEqual(await (await handlers.GET(new Request('http://localhost/api/visual-review'))).json(), { configured: false });
  assert.equal((await handlers.POST(request())).status, 503); assert.equal(calls, 0);
});
test('Every request needs same-origin explicit per-photo consent', async () => {
  let calls = 0; const handlers = createVisualReviewHandlers(settings, async () => { calls++; return answer(assessment()); });
  const invalidHeaders: Record<string,string>[] = [{ 'x-mina-visual-consent': '' }, { origin: 'https://elsewhere.example' }];
  for (const headers of invalidHeaders) assert.equal((await handlers.POST(request(jpeg, headers))).status, 403);
  assert.equal((await handlers.GET(new Request('https://public.example/api/visual-review'))).status, 403);
  assert.equal(calls, 0);
});
test('A provider-shaped payload is checked and bound to its photo, without sending the diary', async () => {
  let calls = 0; const handlers = createVisualReviewHandlers(settings, async (url, options) => {
    calls++; assert.match(String(url), /api\.cloudflare\.com/); assert(String(url).endsWith(VISUAL_MODEL));
    const payload = JSON.parse(String(options?.body));
    assert.equal(payload.store, false); assert.equal(payload.messages[1].content[1].image_url.url, `data:image/jpeg;base64,${Buffer.from(jpeg).toString('base64')}`);
    assert.equal('journal' in payload, false); return answer(assessment());
  });
  const response = await handlers.POST(request()); assert.equal(response.status, 200);
  const value = cleanVisualReport(await response.json(), 'photo-test'); assert.equal(calls, 1); assert.deepEqual(value.findings, assessment().findings);
  assert.equal(JSON.stringify(value).includes('test-only-token'), false);
  assert.throws(() => cleanVisualReport(value, 'different-photo'));
});
test('Missing categories, invented scores and contradictory retake outputs never become a report', async () => {
  const invalid = [ { ...assessment(), findings: assessment().findings.slice(0, 3) }, { ...assessment(), hydration: 78 }, { ...assessment(), quality: 'retake' }, { ...assessment(), findings: [assessment().findings[0], ...assessment().findings.slice(0, 3)] } ];
  for (const value of invalid) {
    assert.throws(() => cleanVisualAssessment(value));
    const handlers = createVisualReviewHandlers(settings, async () => answer(value));
    assert.equal((await handlers.POST(request())).status, 502);
  }
});
test('Wrong format, dimensions and oversized bytes are rejected before any external transmission', async () => {
  let calls = 0; const handlers = createVisualReviewHandlers(settings, async () => { calls++; return answer(assessment()); });
  assert.equal((await handlers.POST(request(jpeg, { 'content-type': 'image/png' }))).status, 415);
  assert.equal((await handlers.POST(request(new Uint8Array([255,216,255,217])))).status, 400);
  assert.equal((await handlers.POST(request(truncatedJpeg))).status, 400);
  const oversizedHandlers = createVisualReviewHandlers(settings, async () => { calls++; return answer(assessment()); });
  assert.equal((await oversizedHandlers.POST(request(new Uint8Array(VISUAL_LIMIT + 1)))).status, 413);
  assert.equal(calls, 0);
});
test('Provider quota failures remain failures instead of switching to a paid provider or creating scores', async () => {
  let calls = 0; const handlers = createVisualReviewHandlers(settings, async () => { calls++; return new Response('', { status: 429 }); });
  const response = await handlers.POST(request()); assert.equal(response.status, 429); assert.equal(calls, 1);
  assert.equal('findings' in await response.json(), false);
});
test('Visual review persistence is explicit and preserves existing photos until save', async () => {
  const factory = new IDBFactory(), store = new PhotoStore(() => factory as unknown as globalThis.IDBFactory);
  const photo: ReviewedPhoto = { id: 'photo-test', capturedAt: '2026-11-01T10:00:00Z', width: 640, height: 640, image: new Blob([jpeg], { type: 'image/jpeg' }), marks: [] };
  await store.save(photo); const enriched = { ...photo, visualReport: report() };
  assert.equal((await store.list())[0].visualReport, undefined);
  await store.save(enriched); assert.deepEqual((await store.list())[0].visualReport, report());
  await assert.rejects(store.save({ ...photo, visualReport: report('wrong-photo') }));
  assert.deepEqual((await store.list())[0].visualReport, report());
});
test('Retake results keep all categories unassessed rather than silently calling the skin healthy', () => {
  const value = cleanVisualAssessment({ quality: 'retake', findings: VISUAL_FEATURES.map(feature => ({ feature, state: 'not_assessable', zones: [] })) });
  assert(value.findings.every(item => item.state === 'not_assessable'));
});

test('A pending upload cancellation does not hold oversized-photo rejection open', async () => {
  let calls = 0, cancelled = false;
  const handlers = createVisualReviewHandlers(settings, async () => { calls++; return answer(assessment()); });
  const body = new ReadableStream<Uint8Array>({ start(controller) { controller.enqueue(new Uint8Array(VISUAL_LIMIT + 1)); }, cancel() { cancelled = true; return new Promise<void>(() => {}); } });
  const streaming = new Request('http://localhost/api/visual-review', { method: 'POST', headers: { origin: 'http://localhost', 'content-type': 'image/jpeg', 'x-mina-photo-id': 'photo-test', 'x-mina-visual-consent': VISUAL_CONSENT }, body, duplex: 'half' } as RequestInit);
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const response = await Promise.race([handlers.POST(streaming), new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error('Response blocked on cancel')), 1000); })]);
    assert.equal(response.status, 413); assert.equal(cancelled, true); assert.equal(calls, 0);
  } finally { clearTimeout(timer); }
});

test('An already cancelled request cannot transmit the photo', async () => {
  let calls = 0; const handlers = createVisualReviewHandlers(settings, async () => { calls++; return answer(assessment()); });
  const controller = new AbortController(); controller.abort();
  const cancelled = new Request(request(), { signal: controller.signal });
  assert.equal((await handlers.POST(cancelled)).status, 502); assert.equal(calls, 0);
});
