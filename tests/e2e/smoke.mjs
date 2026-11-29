import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir, readFile } from 'node:fs/promises';
import { unzipSync } from 'fflate';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const root = fileURLToPath(new URL('../..', import.meta.url));
const baseURL = process.env.MINA_E2E_URL || 'http://localhost:3100';
const channel = process.env.MINA_E2E_CHANNEL || undefined;
const results = [];
let browser, server;

function check(name, value) {
  results.push({ name, pass: Boolean(value) });
  console.log(`${value ? 'PASS' : 'FAIL'} ${name}`);
}

async function waitForServer(url, timeout = 90_000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url, { redirect: 'manual' });
      if (response.status < 500) return;
    } catch { /* Dev server is still starting. */ }
    await delay(500);
  }
  throw new Error(`Dev server did not answer at ${url}`);
}

async function open(page) {
  await page.goto(baseURL, { waitUntil: 'domcontentloaded' });
  await page.locator('main section:not([hidden])').first().waitFor({ timeout: 45_000 });
  await page.waitForTimeout(250);
}

async function settings(page) {
  await page.getByRole('button', { name: /Открыть настройки|Open settings/ }).click();
}

try {
  if (!process.env.MINA_E2E_URL) {
    server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '-p', '3100'], {
      cwd: root, env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' }, stdio: 'ignore',
    });
    await waitForServer(baseURL);
  }
  browser = await chromium.launch({ channel, headless: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  page.setDefaultTimeout(30_000);

  await open(page);
  check('today renders', (await page.locator('main').innerText()).includes('Фокус дня'));

  await page.getByRole('button', { name: 'Стянутость', exact: true }).click();
  await settings(page);
  await page.getByRole('button', { name: 'Сохранять на этом устройстве' }).click();
  await page.getByText('История сохранена.', { exact: false }).waitFor();
  await open(page);
  check('journal persists after reload', await page.getByRole('button', { name: 'Стянутость', exact: true }).getAttribute('aria-pressed') === 'true');

  await settings(page);
  await page.locator('select[name="language"]').selectOption('en');
  await open(page);
  check('language persists after reload', (await page.locator('nav').innerText()).includes('Today'));
  await settings(page);
  await page.locator('select[name="language"]').selectOption('ru');
  check('language switches back', (await page.locator('nav').innerText()).includes('Сегодня'));

  await page.getByRole('button', { name: 'Добавить фото кожи' }).click();
  await page.locator('input[type="file"]').setInputFiles(fileURLToPath(new URL('../fixtures/demo-face.jpg', import.meta.url)));
  await page.getByText('Проверь отметки на фото', { exact: false }).waitFor({ timeout: 120_000 });
  await page.getByRole('button', { name: 'Добавить отметку' }).click();
  const frame = await page.locator('.mina-photo-review .mina-photo-frame').boundingBox();
  await page.mouse.click(frame.x + frame.width * 0.38, frame.y + frame.height * 0.55);
  await page.getByRole('button', { name: 'Завершить добавление' }).click();
  await page.getByRole('button', { name: 'Продолжить к разбору' }).click();
  await page.getByRole('button', { name: 'Сохранить фото на устройстве' }).click();
  await page.locator('.mina-photo-saved').waitFor({ state: 'visible', timeout: 20_000 });
  check('photo saves on device', true);

  await open(page);
  await page.locator('nav button', { hasText: 'Фото' }).first().click();
  await page.locator('.mina-photo-saved').waitFor({ state: 'visible', timeout: 20_000 });
  check('saved photo survives reload', true);

  await settings(page);
  await page.getByRole('button', { name: 'Отключить и удалить копию' }).click();
  await page.getByRole('button', { name: 'Начать новую сессию' }).click();
  await page.getByRole('button', { name: 'Отмена', exact: true }).click();
  await page.locator('nav button', { hasText: 'Фото' }).first().click();
  await page.locator('.mina-photo-saved').waitFor({ state: 'visible', timeout: 20_000 });
  check('cancelled session reset keeps saved photo', true);

  await settings(page);
  const [journalDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Скачать дневник (JSON)' }).click(),
  ]);
  const journalText = await readFile(await journalDownload.path(), 'utf8');
  check('journal export downloads JSON with saved symptom', journalDownload.suggestedFilename().endsWith('.json') && journalText.includes('tightness'));

  const [photoDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Скачать фотоархив (ZIP)' }).click(),
  ]);
  const zip = unzipSync(new Uint8Array(await readFile(await photoDownload.path())));
  const archive = JSON.parse(new TextDecoder().decode(zip['archive.json']));
  check('photo export downloads ZIP with image and metadata', photoDownload.suggestedFilename().endsWith('.zip') && Object.keys(zip).some(name => name.startsWith('photos/')) && archive.photos.length === 1);

  await page.getByRole('button', { name: 'Удалить все данные' }).click();
  await page.getByRole('button', { name: 'Да, удалить всё' }).click();
  await page.getByText('Все данные удалены с этого устройства.', { exact: false }).waitFor();
  await page.locator('nav button', { hasText: 'Фото' }).first().click();
  check('wipe empties photo archive', (await page.locator('main').innerText()).includes('Начни со снимка'));
  await page.locator('nav button', { hasText: 'Сегодня' }).first().click();
  check('wipe clears journal marks', await page.getByRole('button', { name: 'Стянутость', exact: true }).getAttribute('aria-pressed') === 'false');
  await settings(page);
  await page.getByRole('button', { name: 'Скачать фотоархив (ZIP)' }).click();
  await page.getByText('Сохранённых фото пока нет.', { exact: false }).waitFor();
  check('empty archive export reports no photos', (await page.locator('.mina-data-export').innerText()).includes('Сохранённых фото пока нет.'));

  const small = await browser.newPage({ viewport: { width: 320, height: 740 } });
  await open(small);
  const overflow = await small.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  check('no horizontal overflow at 320px', !overflow);
  await small.close();

  await context.close();
} catch (error) {
  results.push({ name: 'suite completed', pass: false });
  console.error(error);
  try {
    if (browser) {
      await mkdir(new URL('./artifacts/', import.meta.url), { recursive: true });
      const pages = browser.contexts().flatMap(item => item.pages());
      for (const [index, page] of pages.entries()) await page.screenshot({ path: fileURLToPath(new URL(`./artifacts/failure-${index}.png`, import.meta.url)), fullPage: true });
    }
  } catch { /* Best-effort diagnostics only. */ }
} finally {
  if (browser) await browser.close();
  if (server) server.kill('SIGTERM');
}

const failed = results.filter(item => !item.pass);
console.log(`\n${results.length - failed.length}/${results.length} E2E checks passed.`);
process.exit(failed.length ? 1 : 0);
