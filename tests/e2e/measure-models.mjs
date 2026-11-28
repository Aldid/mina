import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';

const baseURL = 'http://localhost:3000';
const fixture = fileURLToPath(new URL('../fixtures/demo-face.jpg', import.meta.url));

async function measure(context) {
  const page = await context.newPage();
  const modelRequests = [];
  page.on('request', request => { if (request.url().includes('/models/')) modelRequests.push(request.url()); });
  await page.goto(baseURL, { waitUntil: 'domcontentloaded' });
  await page.locator('main section:not([hidden])').first().waitFor({ timeout: 45_000 });
  await page.getByRole('button', { name: 'Добавить фото кожи' }).click();
  const start = Date.now();
  await page.locator('input[type="file"]').setInputFiles(fixture);
  await page.getByText('Проверь отметки на фото', { exact: false }).waitFor({ timeout: 120_000 });
  const elapsed = Date.now() - start;
  const cached = await page.evaluate(async () => typeof caches === 'undefined' ? [] : (await (await caches.open('mina-models-v1')).keys()).map(item => item.url));
  await page.close();
  return { elapsed, modelRequests, cached };
}

const browser = await chromium.launch({ channel: process.env.MINA_E2E_CHANNEL || 'chrome', headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const cold = await measure(context);
  const warm = await measure(context);
  console.log(JSON.stringify({ cold, warm }, null, 2));
  await context.close();
} finally {
  await browser.close();
}
