// Test the exported Pages edition without external services or runtime data.
// node scripts/build-pages.mjs && CHROMIUM_EXECUTABLE_PATH=/path/to/chromium node scripts/test-pages.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';

const require = createRequire(import.meta.url);
const root = path.resolve('out');
const executablePath = process.env.CHROMIUM_EXECUTABLE_PATH;
if (!executablePath) throw new Error('Set CHROMIUM_EXECUTABLE_PATH to a Chromium executable');
const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.txt':'text/plain', '.json':'application/json', '.xml':'application/xml', '.svg':'image/svg+xml', '.jpg':'image/jpeg', '.png':'image/png', '.woff':'font/woff', '.woff2':'font/woff2', '.webmanifest':'application/manifest+json' };
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (!url.pathname.startsWith('/n7/')) { res.writeHead(404).end(); return; }
    const filename = path.resolve(root, '.' + decodeURIComponent(url.pathname.slice(3)));
    if (filename !== root && !filename.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    let target = filename;
    if ((await fs.stat(target)).isDirectory()) {
      if (!url.pathname.endsWith('/')) { res.writeHead(301, { location: `${url.pathname}/${url.search}` }).end(); return; }
      target = path.join(target, 'index.html');
    }
    res.writeHead(200, { 'content-type': mime[path.extname(target)] || 'application/octet-stream' });
    res.end(await fs.readFile(target));
  } catch { res.writeHead(404).end(); }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}/n7`;
let browser;
try {
  const htmlFiles = [];
  async function walk(dir) {
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(full);
      else if (entry.name === 'index.html') htmlFiles.push(full);
    }
  }
  await walk(root);
  assert(htmlFiles.length >= 90, 'Expected all static catalog pages');
  assert((await fs.readFile(path.join(root, 'catalog/index.html'), 'utf8')).includes('Y-6170'), 'Catalog products are present before JavaScript loads');
  const targets = new Set();
  for (const file of htmlFiles) {
    const html = await fs.readFile(file, 'utf8');
    assert(!html.includes('https://q984q.github.io/n7/n7/'), `Duplicated Pages base path in ${file}`);
    for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const raw = match[1].replaceAll('&amp;', '&');
      if (!raw.startsWith('/')) continue;
      assert(raw.startsWith('/n7/'), `Unprefixed URL ${raw} in ${file}`);
      targets.add(raw.split(/[?#]/)[0]);
    }
  }
  for (const target of targets) {
    const response = await fetch(`http://127.0.0.1:${server.address().port}${target}`);
    assert.equal(response.status, 200, `Broken exported link or asset: ${target}`);
  }

  browser = await chromium.launch({ executablePath, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage({ viewport: { width: 375, height: 800 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (res) => { if (res.status() >= 400) errors.push(`${res.status()}: ${res.url()}`); });
  const routes = ['', 'about', 'workflow', 'solutions', 'projects', 'partners', 'catalog', 'catalog/category/flooring', 'catalog/sub/pvc', 'catalog/sportivnyj-pvh-y6170-7mm', 'pricelist', 'cart', 'compare', 'contacts', 'map', 'admin'];
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    for (const route of routes) {
      await page.goto(`${base}/${route}${route ? '/' : ''}`, { waitUntil: 'networkidle' });
      assert.equal(await page.getByRole('heading', { level: 1 }).count(), 1, `${route || '/'} h1 at ${width}`);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), `${route || '/'} overflow at ${width}`);
      assert(await page.getByText('Статическая версия: отправка заявок и админ-панель недоступны.').isVisible(), `Static notice visible on ${route}`);
      const noticeNotCovered = await page.getByText('Статическая версия: отправка заявок и админ-панель недоступны.').evaluate((el) => {
        const text = document.createRange(); text.selectNodeContents(el);
        const box = text.getBoundingClientRect(); const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        return top === el || el.contains(top);
      });
      assert(noticeNotCovered, `Static notice covered on ${route} at ${width}px`);
      if (width === 375) {
        await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
        const results = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } }));
        assert.deepEqual(results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })), [], `axe: ${route}`);
      }
    }
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${base}/catalog/?q=Y14155S`, { waitUntil: 'networkidle' });
  const search = page.getByRole('searchbox', { name: 'Поиск по каталогу' });
  assert.equal(await search.inputValue(), 'Y14155S');
  await page.getByRole('navigation', { name: 'Основная навигация' }).getByRole('link', { name: 'Каталог', exact: true }).click();
  await page.waitForURL('**/n7/catalog/');
  await page.waitForFunction(() => document.querySelector('input[aria-label="Поиск по каталогу"]')?.value === '');
  await page.goBack();
  await page.waitForFunction(() => document.querySelector('input[aria-label="Поиск по каталогу"]')?.value === 'Y14155S');
  const card = page.locator('article.n7-card:visible').first();
  assert((await card.innerText()).includes('Y14155S'));
  await card.getByRole('button', { name: 'Добавить к сравнению' }).click();
  await card.getByRole('button', { name: 'В КП' }).click();
  await page.goto(`${base}/compare/`, { waitUntil: 'networkidle' });
  assert(await page.getByRole('table').isVisible(), 'Comparison is stored locally');
  await page.goto(`${base}/cart/`, { waitUntil: 'networkidle' });
  assert(await page.getByText('Отправка заявок недоступна').isVisible());
  assert.equal(await page.locator('form').count(), 0, 'No nonfunctional lead form');
  await page.getByRole('button', { name: /Увеличить количество/ }).first().click();
  await page.reload({ waitUntil: 'networkidle' });
  assert(await page.getByRole('button', { name: /Увеличить количество/ }).first().isVisible(), 'Cart persists on reload');
  await page.goto(`${base}/pricelist/`, { waitUntil: 'networkidle' });
  await page.getByRole('searchbox', { name: 'Поиск по спецификации' }).fill('Y14155S');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'CSV (1)' }).click();
  const csv = await fs.readFile(await (await downloadPromise).path(), 'utf8');
  assert(csv.includes('Y14155S'), 'CSV contains selected product');
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Открыть все разделы сайта' }).click();
  const menu = page.getByRole('dialog', { name: 'Навигация по разделам сайта' });
  assert(await menu.isVisible());
  await page.keyboard.press('Escape');
  assert.equal(await menu.count(), 0);
  await page.getByRole('link', { name: 'Баскетбол и 3×3', exact: true }).first().click();
  await page.waitForURL('**/catalog/?sport=basketball');
  assert(await page.getByRole('button', { name: 'Баскетбол и 3×3', exact: true }).getAttribute('data-active'), 'Sport link applies filter');
  await page.goto(`${base}/catalog/sportivnyj-pvh-y6170-7mm/`, { waitUntil: 'networkidle' });
  const calculator = page.getByRole('button', { name: 'Рассчитать площадь по размерам' });
  await calculator.click();
  assert.equal(await calculator.getAttribute('aria-expanded'), 'true');
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  const opener = page.getByRole('button', { name: 'Запросить КП', exact: true }).first();
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Отправка заявок недоступна' });
  assert(await dialog.isVisible());
  await page.keyboard.press('Escape');
  assert.equal(await dialog.count(), 0);
  assert(await opener.evaluate((el) => el === document.activeElement));
  assert.deepEqual(errors, [], 'No uncaught browser errors or failed requests');
  console.log(`Pages checks passed: ${htmlFiles.length} exported pages, ${targets.size} links/assets, 16 routes at five widths, axe and interactive scenarios.`);
} finally {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
}
