// Browser smoke tests against an isolated production server. Requires a local Chromium.
// npm run build && CHROMIUM_EXECUTABLE_PATH=/path/to/chromium npm run test:browser
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

const executablePath = process.env.CHROMIUM_EXECUTABLE_PATH;
if (!executablePath) throw new Error('Set CHROMIUM_EXECUTABLE_PATH to a Chromium executable');
const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'n7-browser-'));
const port = await new Promise((resolve, reject) => {
  const server = net.createServer();
  server.once('error', reject);
  server.listen(0, '127.0.0.1', () => { const { port } = server.address(); server.close(() => resolve(port)); });
});
const base = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', String(port)], {
  env: { ...process.env, N7_DATA_DIR: temp }, stdio: 'ignore',
});
let browser;
try {
  let ready = false;
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw new Error('Browser test server exited');
    try { if ((await fetch(base)).ok) { ready = true; break; } } catch { /* starting */ }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  assert(ready, 'Browser test server did not start');
  // Populate optional contacts in isolated storage to test the fullest header layout.
  const login = await fetch(`${base}/api/admin/auth`, { method: 'POST', headers: { 'Content-Type': 'application/json', origin: base }, body: JSON.stringify({ login: 'admin', password: 'n7admin2026' }) });
  assert.equal(login.status, 200);
  const cookie = login.headers.get('set-cookie').split(';')[0];
  const settings = await fetch(`${base}/api/admin/cms`, { method: 'POST', headers: { 'Content-Type': 'application/json', origin: base, cookie }, body: JSON.stringify({ action: 'save_settings', settings: { phone: '+7 700 123 45 67', whatsappNumber: '77001234567' } }) });
  assert.equal(settings.status, 200);
  browser = await chromium.launch({ executablePath, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));

  // Automated checks cover common machine-detectable WCAG failures, not manual accessibility review.
  const auditAccessibility = async (label) => {
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
    const violations = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } }));
    assert.deepEqual(violations.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })), [], `Accessibility violations: ${label}`);
  };
  await page.setViewportSize({ width: 375, height: 800 });
  for (const route of ['/', '/about', '/workflow', '/solutions', '/projects', '/partners', '/catalog', '/catalog/category/flooring', '/catalog/sub/pvc', '/catalog/sportivnyj-pvh-y6170-7mm', '/pricelist', '/cart', '/compare', '/contacts', '/map', '/admin']) {
    await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
    await auditAccessibility(route);
  }
  await page.goto(`${base}/catalog/sportivnyj-pvh-y6170-7mm`, { waitUntil: 'networkidle' });
  const calculator = page.getByRole('button', { name: 'Рассчитать площадь по размерам' });
  assert.equal(await calculator.getAttribute('aria-expanded'), 'false');
  await calculator.click();
  assert.equal(await calculator.getAttribute('aria-expanded'), 'true');
  await page.goto(`${base}/about`, { waitUntil: 'networkidle' });
  assert.equal(await page.getByRole('region', { name: 'Сравнение линеек освещения' }).getAttribute('tabindex'), '0');

  await page.goto(base, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Открыть все разделы сайта' }).click();
  await auditAccessibility('mobile navigation dialog');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Запросить КП', exact: true }).first().click();
  await auditAccessibility('lead dialog');
  await page.keyboard.press('Escape');
  await page.goto(`${base}/catalog/sportivnyj-pvh-y6170-7mm`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Увеличить изображение' }).click();
  await auditAccessibility('product lightbox');
  await page.keyboard.press('Escape');

  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(base, { waitUntil: 'networkidle' });
    const overflow = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
    assert(overflow.scroll <= overflow.width + 1, `Horizontal page overflow at ${width}px: ${JSON.stringify(overflow)}`);
    const header = await page.locator('header').boundingBox();
    assert(header && header.x >= -1 && header.x + header.width <= width + 1, `Header out of viewport at ${width}px`);
    const headerControls = await page.locator('header a:visible, header button:visible').evaluateAll((elements) => elements.map((el) => ({ label: el.getAttribute('aria-label') || el.textContent.trim(), left: el.getBoundingClientRect().left, right: el.getBoundingClientRect().right })));
    for (const control of headerControls) assert(control.left >= -1 && control.right <= width + 1, `Header control clipped at ${width}px: ${JSON.stringify(control)}`);
    if (width < 1024) {
      const dock = page.getByRole('navigation', { name: 'Нижняя мобильная навигация' });
      assert(await dock.isVisible(), `Mobile navigation visible at ${width}px`);
      const sections = dock.getByRole('button', { name: 'Открыть все разделы сайта' });
      await sections.click();
      const dialog = page.getByRole('dialog', { name: 'Навигация по разделам сайта' });
      await dialog.waitFor();
      assert(await dialog.evaluate((el) => el.contains(document.activeElement)), 'Mobile menu receives focus');
      assert.equal(await page.evaluate(() => document.body.style.overflow), 'hidden');
      await page.keyboard.press('Shift+Tab');
      assert(await dialog.evaluate((el) => el.contains(document.activeElement)), 'Focus stays in mobile menu');
      await page.keyboard.press('Escape');
      assert.equal(await dialog.count(), 0);
      assert(await sections.evaluate((el) => el === document.activeElement), 'Focus restored to mobile menu opener');
      assert.notEqual(await page.evaluate(() => document.body.style.overflow), 'hidden');
    }
  }

  await page.setViewportSize({ width: 320, height: 800 });
  for (const [slug, title] of [['about', 'О компании'], ['workflow', 'Как мы работаем'], ['solutions', 'Решения для спорта'], ['projects', 'Примеры решений'], ['partners', 'Партнёрам']]) {
    await page.goto(`${base}/${slug}`, { waitUntil: 'networkidle' });
    assert(await page.getByRole('heading', { level: 1, name: title }).isVisible(), `${slug} page heading visible`);
    assert(await page.getByRole('link', { name: 'Открыть каталог' }).isVisible(), `${slug} page links to catalog`);
    assert(await page.locator('main').getByRole('button', { name: 'Получить расчёт' }).isVisible(), `${slug} page has lead form`);
  }

  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    for (const route of ['/catalog', '/catalog/category/flooring', '/catalog/sub/pvc', '/catalog/sportivnyj-pvh-y6170-7mm', '/cart', '/compare', '/contacts', '/pricelist', '/map', '/admin']) {
      await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
      assert.equal(await page.getByRole('heading', { level: 1 }).count(), 1, `${route} has one h1 at ${width}px`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
      assert(!overflow, `${route} has no page-level overflow at ${width}px`);
    }
  }

  await page.setViewportSize({ width: 320, height: 800 });
  const catalogRoutes = [
    ...['flooring', 'lighting', 'infrastructure'].map((slug) => `/catalog/category/${slug}`),
    ...['pvc', 'parquet', 'modular', 'track', 'pickleball', 'wet', 'led-titan', 'led-vektor', 'led-kron', 'led-kort', 'padel'].map((slug) => `/catalog/sub/${slug}`),
    '/catalog/padel-kort-s-navesom-pd006', '/catalog/modulnoe-pokrytie-ses-elite', '/catalog/n7-titan-e-250w',
  ];
  for (const route of catalogRoutes) {
    const response = await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
    assert.equal(response.status(), 200, `${route} loads`);
    assert.equal(await page.getByRole('heading', { level: 1 }).count(), 1, `${route} has one h1`);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    assert(!overflow, `${route} has no page-level overflow at 320px`);
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base, { waitUntil: 'networkidle' });
  const catalogMenu = page.getByRole('button', { name: 'Открыть разделы каталога' });
  await catalogMenu.focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#desktop-catalog-menu').count(), 1);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#desktop-catalog-menu').count(), 0);
  assert(await catalogMenu.evaluate((el) => el === document.activeElement));

  const leadTrigger = page.getByRole('button', { name: 'Запросить КП', exact: true }).first();
  await leadTrigger.click();
  const lead = page.getByRole('dialog', { name: 'Запросить коммерческое предложение' });
  await lead.waitFor();
  assert(await lead.evaluate((el) => el.contains(document.activeElement)), 'Lead receives focus');
  await page.keyboard.press('Shift+Tab');
  assert(await lead.evaluate((el) => el.contains(document.activeElement)), 'Lead focus wraps');
  await lead.getByLabel('Имя *').fill('Тестовый клиент');
  await lead.getByLabel('Телефон / WhatsApp *').fill('+77001234567');
  await lead.getByRole('button', { name: 'Получить расчёт' }).click();
  await lead.getByText(/Заявка .* принята/).waitFor();
  await page.keyboard.press('Tab');
  assert(await lead.evaluate((el) => el.contains(document.activeElement)), 'Focus stays in success state');
  await page.keyboard.press('Escape');
  assert.equal(await lead.count(), 0);
  assert(await leadTrigger.evaluate((el) => el === document.activeElement), 'Focus restored after lead close');

  const card = page.locator('article.n7-card:visible').first();
  await card.getByRole('button', { name: 'Добавить к сравнению' }).click();
  assert.equal(await card.getByRole('button', { name: 'Убрать из сравнения' }).getAttribute('aria-pressed'), 'true');
  await card.getByRole('button', { name: 'В КП' }).click();
  await card.getByRole('button', { name: 'В списке' }).click();
  const cart = page.getByRole('dialog', { name: 'Список позиций для запроса КП' });
  await cart.waitFor();
  assert(await cart.evaluate((el) => el.contains(document.activeElement)), 'Cart receives focus');
  await page.keyboard.press('Escape');
  assert.equal(await cart.count(), 0);
  assert(await card.getByRole('button', { name: 'В списке' }).evaluate((el) => el === document.activeElement));

  await page.goto(`${base}/catalog/sportivnyj-pvh-y6170-7mm`, { waitUntil: 'networkidle' });
  const zoom = page.getByRole('button', { name: 'Увеличить изображение' });
  await zoom.click();
  const lightbox = page.getByRole('dialog');
  await lightbox.waitFor();
  assert(await lightbox.evaluate((el) => el.contains(document.activeElement)));
  await page.keyboard.press('Escape');
  assert.equal(await lightbox.count(), 0);
  assert(await zoom.evaluate((el) => el === document.activeElement));

  // Exercise catalog and transaction pages using only the isolated test data.
  await page.goto(`${base}/catalog`, { waitUntil: 'networkidle' });
  await page.getByRole('searchbox', { name: 'Поиск по каталогу' }).fill('Y14155S');
  await page.locator('article.n7-card:visible').first().waitFor();
  assert((await page.locator('article.n7-card:visible').first().innerText()).includes('Y14155S'), 'Catalog search finds the SKU');
  await page.goto(`${base}/compare`, { waitUntil: 'networkidle' });
  assert(await page.getByRole('table').isVisible(), 'Selected item remains available for comparison');
  await page.goto(`${base}/pricelist`, { waitUntil: 'networkidle' });
  await page.getByRole('searchbox', { name: 'Поиск по спецификации' }).fill('Y14155S');
  await page.getByRole('button', { name: 'CSV (1)' }).waitFor();
  await page.goto(`${base}/cart`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Увеличить количество/ }).first().click();
  await page.getByLabel('Имя *').fill('Тестовый клиент');
  await page.getByLabel('Телефон / WhatsApp *').fill('+77001234567');
  await page.getByRole('button', { name: 'Отправить запрос КП' }).click();
  await page.getByText(/Заявка .* принята/).waitFor();

  await page.goto(`${base}/admin`, { waitUntil: 'networkidle' });
  await page.getByLabel('Логин', { exact: true }).fill('admin');
  await page.getByLabel('Пароль', { exact: true }).fill('n7admin2026');
  await page.getByRole('button', { name: 'Войти в панель' }).click();
  await page.getByRole('button', { name: 'Выйти из панели' }).waitFor();
  await page.getByRole('button', { name: 'Выйти из панели' }).click();
  await page.getByRole('heading', { name: 'Вход в панель управления' }).waitFor();

  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Открыть все разделы сайта' }).click();
  await page.getByRole('dialog', { name: 'Навигация по разделам сайта' }).getByRole('link', { name: 'О компании' }).click();
  await page.waitForURL('**/about');
  assert(await page.getByRole('heading', { level: 1, name: 'О компании' }).isVisible());
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Открыть все разделы сайта' }).click();
  await page.getByRole('dialog', { name: 'Навигация по разделам сайта' }).getByRole('button', { name: 'Быстрый запрос КП' }).click();
  await page.getByRole('dialog', { name: 'Запросить коммерческое предложение' }).waitFor();
  assert.equal(await page.evaluate(() => document.body.style.overflow), 'hidden', 'Scroll stays locked between dialogs');
  await page.keyboard.press('Escape');
  assert.notEqual(await page.evaluate(() => document.body.style.overflow), 'hidden');
  await page.getByRole('button', { name: 'Открыть все разделы сайта' }).click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForFunction(() => document.body.style.overflow !== 'hidden');
  assert.equal(await page.getByRole('dialog', { name: 'Навигация по разделам сайта' }).count(), 0);
  // Regression: a plain item and a configured variant must remain independent.
  const productData = (await (await fetch(`${base}/api/cms`)).json()).products;
  const first = productData.find((p) => p.slug === 'sportivnyj-pvh-y6170-7mm');
  const second = productData.find((p) => p.slug === 'pvh-nastolnyj-tennis-y14155s');
  const cmsPost = (payload) => fetch(`${base}/api/admin/cms`, { method: 'POST', headers: { 'Content-Type': 'application/json', origin: base, cookie }, body: JSON.stringify(payload) });
  assert.equal((await cmsPost({ action: 'update_product', id: first.id, price: 1000 })).status, 200);
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.evaluate(({ first, second }) => {
    localStorage.setItem('n7_cart_v3', JSON.stringify([
      { productId: first.id, lineKey: first.id, qty: 50, includeInstall: false },
      { productId: first.id, lineKey: `${first.id}::Синий`, qty: 80, includeInstall: false, optionsNote: 'Синий' },
      { productId: second.id, lineKey: second.id, qty: 50, includeInstall: false },
    ]));
    localStorage.setItem('n7_compare_v2', JSON.stringify([first.id, second.id]));
  }, { first, second });
  await page.goto(`${base}/cart`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Увеличить количество/ }).first().click();
  let saved = await page.evaluate(() => JSON.parse(localStorage.getItem('n7_cart_v3')));
  assert.equal(saved[0].qty, 60);
  assert.equal(saved[1].qty, 80, 'Changing plain line must not change variant quantity');
  assert((await page.getByText('Итого (3 поз.):').locator('..').innerText()).includes('По запросу'), 'Partial prices must not look like a complete total');
  await page.getByRole('button', { name: /Удалить:/ }).first().click();
  saved = await page.evaluate(() => JSON.parse(localStorage.getItem('n7_cart_v3')));
  assert.equal(saved.length, 2);
  assert(saved.some((item) => item.optionsNote === 'Синий'), 'Removing plain line must not remove configured variant');
  await page.getByLabel('Имя *').fill('Тестовый клиент');
  await page.getByLabel('Телефон / WhatsApp *').fill('+77001234567');
  await page.getByRole('button', { name: 'Отправить запрос КП' }).click();
  await page.getByText(/Заявка .* принята/).waitFor();
  const leads = JSON.parse(await fs.readFile(path.join(temp, 'leads.json'), 'utf8'));
  assert.equal(leads[0].totalKzt, 0, 'Incomplete price must not be sent as a full total');

  // Hidden products are excluded from cart/compare and the HTML sitemap.
  await page.evaluate((first) => {
    localStorage.setItem('n7_cart_v3', JSON.stringify([{ productId: first.id, lineKey: first.id, qty: 50, includeInstall: false }]));
    localStorage.setItem('n7_compare_v2', JSON.stringify([first.id]));
  }, first);
  assert.equal((await cmsPost({ action: 'update_product', id: first.id, hidden: true })).status, 200);
  await page.goto(base, { waitUntil: 'networkidle' });
  assert(await page.getByRole('link', { name: `Весь каталог · ${productData.length - 1} позиций` }).isVisible(), 'Homepage catalog count reflects hidden items');
  await page.goto(`${base}/cart`, { waitUntil: 'networkidle' });
  assert(await page.getByText('Список пуст').isVisible());
  await page.goto(`${base}/compare`, { waitUntil: 'networkidle' });
  assert(await page.getByText('Пока нечего сравнивать').isVisible());
  assert.equal((await fetch(`${base}/catalog/${first.slug}`)).status, 404);
  assert(!(await (await fetch(`${base}/map`)).text()).includes(`href="/catalog/${first.slug}"`));
  assert.equal((await cmsPost({ action: 'update_product', id: first.id, hidden: false })).status, 200);

  // Spreadsheet exports must neutralize formula-like values supplied in CMS.
  assert.equal((await cmsPost({ action: 'create_product', name: '=2+2', sku: 'FORMULA-TEST', category: 'flooring' })).status, 200);
  await page.goto(`${base}/pricelist`, { waitUntil: 'networkidle' });
  await page.getByRole('searchbox', { name: 'Поиск по спецификации' }).fill('FORMULA-TEST');
  const csvButton = page.getByRole('button', { name: 'CSV (1)' });
  await csvButton.waitFor();
  const downloaded = page.waitForEvent('download');
  await csvButton.click();
  const csv = await fs.readFile(await (await downloaded).path(), 'utf8');
  assert(csv.includes("'=2+2"), 'CSV must neutralize spreadsheet formulas');

  assert.deepEqual(errors, [], 'No uncaught browser errors');
  console.log('Browser smoke checks passed at 320, 375, 768, 1024 and 1440px: navigation, modal focus/Escape, cart, comparison, gallery and modal transitions.');
} finally {
  await browser?.close();
  if (server.exitCode === null) {
    server.kill('SIGTERM');
    await new Promise((resolve) => server.once('exit', resolve));
  }
  await fs.rm(temp, { recursive: true, force: true });
}
