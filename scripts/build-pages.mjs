// Build an isolated, read-only GitHub Pages edition without changing the server app.
// No runtime data or credentials are copied into the public build.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const stage = await fs.mkdtemp(path.join(os.tmpdir(), 'n7-pages-'));
async function change(file, fn) {
  const full = path.join(stage, file);
  const original = await fs.readFile(full, 'utf8');
  const next = fn(original);
  if (next === original) throw new Error(`Expected transformation missing in ${file}`);
  await fs.writeFile(full, next);
}
async function visit(dir) {
  for (const item of await fs.readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, item.name);
    if (item.isDirectory()) await visit(file);
    else if (/\.(ts|tsx|css)$/.test(file)) {
      const s = await fs.readFile(file, 'utf8');
      // Next's basePath handles Link and JS assets; Image src is not automatically prefixed.
      const out = s.replaceAll('/images/', '/n7/images/').replaceAll('"force-dynamic"', '"force-static"');
      if (out !== s) await fs.writeFile(file, out);
    }
  }
}
try {
  for (const name of ['src', 'public', 'package.json', 'package-lock.json', 'postcss.config.mjs', 'tailwind.config.ts', 'tsconfig.json', '.eslintrc.json']) {
    await fs.cp(path.join(root, name), path.join(stage, name), { recursive: true });
  }
  await fs.symlink(path.join(root, 'node_modules'), path.join(stage, 'node_modules'), 'dir');
  await fs.rm(path.join(stage, 'src/app/api'), { recursive: true, force: true });
  await visit(path.join(stage, 'src'));
  await fs.writeFile(path.join(stage, 'next.config.mjs'), `export default { output: 'export', basePath: '/n7', trailingSlash: true, images: { unoptimized: true }, eslint: { ignoreDuringBuilds: true } };\n`);
  await change('src/config/site.ts', s => s.replace('https://n7construction.kz', 'https://q984q.github.io/n7'));
  // Metadata receives already-prefixed images: resolve against origin rather than duplicating /n7.
  await change('src/lib/seo.ts', s => s.replaceAll('`${SITE_CONFIG.url}${image}`', 'new URL(image, SITE_CONFIG.url).toString()').replaceAll('`${SITE_CONFIG.url}${product.image}`', 'new URL(product.image, SITE_CONFIG.url).toString()').replace('`${SITE_CONFIG.url}/n7/images/padel-court.jpg`', 'new URL("/n7/images/padel-court.jpg", SITE_CONFIG.url).toString()'));
  await change('src/app/manifest.ts', s => 'export const dynamic = "force-static";\n' + s.replace('start_url: "/"', 'start_url: "/n7/"').replace('src: "/icon.svg"', 'src: "/n7/icon.svg"'));
  await change('src/app/robots.ts', s => 'export const dynamic = "force-static";\n' + s);
  await change('src/context/StoreContext.tsx', s => s.replace(/const refreshCms = useCallback\(async \(\) => \{[\s\S]*?\n  \}, \[\]\);/, 'const refreshCms = useCallback(async () => {}, []);'));
  await change('src/app/catalog/page.tsx', s => s.replace(/export default async function CatalogPage\(\{\s*searchParams,\s*\}: \{\s*searchParams: Promise<\{ q\?: string; sport\?: string \}>;\s*\}\)/, 'export default async function CatalogPage()').replace('const query = await searchParams;', 'const query: { q?: string; sport?: string } = {};'));
  // Search parameters must update on client navigation, including back/forward.
  await fs.writeFile(path.join(stage, 'src/components/StaticCatalogQuery.tsx'), `"use client";\nimport { useSearchParams } from "next/navigation";\nimport { CatalogBrowser } from "@/components/CatalogBrowser";\nexport function StaticCatalogQuery() { const params = useSearchParams(); const q = params.get("q") || ""; const sport = params.get("sport") || "all"; return <CatalogBrowser key={JSON.stringify([q, sport])} initialQuery={q} initialSport={sport} />; }\n`);
  await change('src/app/catalog/page.tsx', s => s.replace('import { CatalogBrowser } from "@/components/CatalogBrowser";', 'import { StaticCatalogQuery } from "@/components/StaticCatalogQuery";\nimport { CatalogBrowser } from "@/components/CatalogBrowser";').replace(/  const query: \{ q\?: string; sport\?: string \} = \{\};[\s\S]*?typeof query\?\.sport === "string" \? query\.sport : "all";/, '').replace(/<CatalogBrowser[\s\S]*?\/>/, '<React.Suspense fallback={<CatalogBrowser />}><StaticCatalogQuery /></React.Suspense>'));
  await fs.writeFile(path.join(stage, 'src/app/admin/page.tsx'), `import Link from "next/link";\nexport default function AdminPage() { return <section className="mx-auto max-w-3xl px-6 py-20"><h1 className="text-3xl font-bold">Панель управления недоступна</h1><p className="mt-5">Это статическая версия сайта на GitHub Pages. Для управления каталогом и заявками необходим сервер.</p><Link className="mt-6 inline-block underline" href="/catalog">Перейти в каталог</Link></section> }\n`);
  await fs.writeFile(path.join(stage, 'src/components/LeadCaptureSection.tsx'), `export function LeadCaptureSection(_props: { title?: string; subtitle?: string; source: string }) { return <section className="bg-ink px-6 py-12 text-white"><div className="mx-auto max-w-7xl"><h2 className="text-xl font-bold">Заявки временно недоступны</h2><p className="mt-3 text-sm text-white/80">Это статическая версия сайта. Формы и отправка коммерческого предложения здесь не работают.</p></div></section> }\n`);
  await change('src/components/LeadModal.tsx', s => { const start = s.indexOf('export function LeadModal()'); const end = s.indexOf('export function GlobalWidgets()'); if (start < 0 || end < 0) return s; return s.slice(0, start) + `export function LeadModal() {\n const { leadModal, closeLeadModal } = useStore();\n const dialogRef = useDialog(leadModal.open, closeLeadModal);\n if (!leadModal.open) return null;\n return <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4"><div ref={dialogRef} role="dialog" aria-modal="true" aria-label="Отправка заявок недоступна" tabIndex={-1} className="w-full max-w-lg rounded-3xl bg-white p-8"><h2 className="text-xl font-bold">Отправка заявок недоступна</h2><p className="mt-3 text-sm">Это статическая версия сайта на GitHub Pages. Заявки и панель управления не работают без сервера.</p><button onClick={closeLeadModal} className="mt-6 rounded-full bg-ink px-6 py-3 font-bold text-white">Закрыть</button></div></div>;\n}\n\n` + s.slice(end); });
  await change('src/app/contacts/page.tsx', s => s.replace('title={hasContacts ? "Контакты и заявка" : "Условия работы и заявка"} description="Расскажите о вашем объекте — поможем подобрать продукцию и подготовить расчёт."', 'title="Условия работы" description="Контактные данные в этой версии сайта не указаны. Отправка заявок недоступна."'));
  await change('src/components/CartDrawer.tsx', s => s.replace('Оформить запрос КП', 'Открыть список'));
  await change('src/app/cart/page.tsx', s => { const start = s.indexOf('            <form\n'); const end = s.indexOf('            </form>', start); if (start < 0 || end < 0) return s; return (s.slice(0, start) + `            <div className="lg:col-span-5 rounded-[28px] bg-white p-6 ring-1 ring-ink/10"><h2 className="text-lg font-bold">Отправка заявок недоступна</h2><p className="mt-3 text-sm">В статической версии список сохраняется только в этом браузере. Отправка запроса не работает.</p></div>` + s.slice(end + '            </form>'.length)).replace('Соберите позиции и отправьте один запрос на коммерческое предложение.', 'Соберите позиции в список, который сохранится в этом браузере. Отправка заявки недоступна.').replace('чтобы получить единый расчёт КП.', 'чтобы сохранить список в этом браузере.'); });
  await change('src/app/layout.tsx', s => s.replace('<Header />', '<div className="bg-amber-100 px-4 pb-3 pt-20 text-center text-xs font-semibold text-ink">Статическая версия: отправка заявок и админ-панель недоступны.</div><Header />'));
  const build = spawnSync(process.execPath, [path.join(root, 'node_modules/next/dist/bin/next'), 'build'], { cwd: stage, stdio: 'inherit', env: { ...process.env, N7_DATA_DIR: path.join(stage, 'empty-data'), NEXT_TELEMETRY_DISABLED: '1' } });
  if (build.status !== 0) throw new Error('Static build failed');
  await fs.writeFile(path.join(stage, 'out/.nojekyll'), '');
  await fs.rm(path.join(root, 'out'), { recursive: true, force: true });
  await fs.cp(path.join(stage, 'out'), path.join(root, 'out'), { recursive: true });
  console.log('Static GitHub Pages site built in out/');
} finally {
  await fs.rm(stage, { recursive: true, force: true });
}
