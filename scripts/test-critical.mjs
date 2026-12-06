// Isolated integration tests. Requires `npm run build` first; never touches data/.
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";

const temp = await fs.mkdtemp(path.join(os.tmpdir(), "n7-test-"));
const port = await new Promise((resolve, reject) => {
  const server = net.createServer();
  server.once("error", reject);
  server.listen(0, "127.0.0.1", () => {
    const address = server.address();
    server.close(() => resolve(address.port));
  });
});
const base = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)], {
  env: { ...process.env, N7_DATA_DIR: temp }, stdio: "ignore",
});
const request = (url, options) => fetch(base + url, options);
const post = (body) => ({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
const lead = { name: "Test Client", phone: "77001234567" };
const cookieFrom = (res) => res.headers.get("set-cookie").split(";")[0];
const asAdmin = (cookie) => ({ headers: { cookie } });

try {
  let ready = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    if (server.exitCode !== null) throw new Error("Test server exited before startup");
    try { if ((await request("/api/lead")).ok) { ready = true; break; } } catch { /* starting */ }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  assert(ready, "Test server did not start");

  const home = await (await request("/")).text();
  assert(home.includes("Спортивные покрытия."), "Home should name the main offering");
  assert(home.indexOf('id="catalog"') < home.indexOf('id="workflow"'), "Catalog should precede the workflow");
  for (const slug of ["about", "workflow", "solutions", "projects", "partners"]) {
    assert(home.includes(`href="/${slug}"`), `Home should link to /${slug}`);
    const page = await request(`/${slug}`);
    assert.equal(page.status, 200, `Page /${slug} should exist`);
    assert((await page.text()).includes('<h1'), `Page /${slug} should have a heading`);
  }
  const projects = await (await request("/projects")).text();
  assert(projects.includes("Примеры применения продукции — не портфолио выполненных объектов."));
  for (const slug of ["pvc", "padel", "modular", "track"]) {
    assert(projects.includes(`href="/catalog/sub/${slug}"`), `Example should link to ${slug}`);
    assert.equal((await request(`/catalog/sub/${slug}`)).status, 200);
  }
  for (const route of ["/catalog", "/cart", "/compare", "/admin"]) {
    assert.equal((await request(route)).status, 200);
  }

  // Crawl every catalog link in the public HTML sitemap and every catalog image.
  const mapHtml = await (await request('/map')).text();
  const links = [...new Set([...mapHtml.matchAll(/href="(\/catalog\/[^"?#]+)"/g)].map((m) => m[1]))];
  assert(links.length >= 80, `Expected category, subcategory and product links, got ${links.length}`);
  for (let i = 0; i < links.length; i += 10) {
    const results = await Promise.all(links.slice(i, i + 10).map((link) => request(link)));
    results.forEach((response, index) => assert.equal(response.status, 200, `Broken sitemap link: ${links[i + index]}`));
  }
  const publicCatalog = await (await request('/api/cms')).json();
  const images = [...new Set(publicCatalog.products.flatMap((p) => [p.image, ...p.gallery]).filter((image) => image.startsWith('/')))];
  for (let i = 0; i < images.length; i += 10) {
    const results = await Promise.all(images.slice(i, i + 10).map((image) => request(image)));
    results.forEach((response, index) => assert.equal(response.status, 200, `Missing image: ${images[i + index]}`));
  }

  assert.equal((await request("/api/lead", post({}))).status, 400);
  assert.equal((await request("/api/admin/leads")).status, 401);

  const legacySecret = crypto.createHash("sha256").update("n7-construction-admin-session-v2").digest("hex");
  const payload = `${Buffer.from("admin").toString("base64url")}.${Math.floor(Date.now() / 1000) + 3600}`;
  const forged = `${payload}.${crypto.createHmac("sha256", legacySecret).update(payload).digest("hex")}`;
  assert.equal((await request("/api/admin/leads", asAdmin(`n7_admin_session=${forged}`))).status, 401);

  assert.equal((await request("/api/admin/auth", { ...post({ login: "admin", password: "n7admin2026" }), headers: { "Content-Type": "application/json", origin: "https://attacker.example" } })).status, 403);
  const login = await request("/api/admin/auth", { ...post({ login: "admin", password: "n7admin2026" }), headers: { "Content-Type": "application/json", origin: base } });
  assert.equal(login.status, 200);
  const cookie = cookieFrom(login);
  const cms = JSON.parse(await fs.readFile(path.join(temp, "cms.json"), "utf8"));
  assert(cms.adminPassHash.startsWith("scrypt$"));
  assert.notEqual(cms.sessionSecret, legacySecret);
  assert.equal((await request("/api/admin/leads", asAdmin(cookie))).status, 200);

  assert.equal((await request("/api/admin/cms", { ...post({ action: "save_settings" }), headers: { "Content-Type": "application/json", cookie, origin: "https://attacker.example" } })).status, 403);
  const productSlug = "sportivnyj-pvh-y6170-7mm";
  const catalog = await (await request("/api/admin/cms", asAdmin(cookie))).json();
  const concurrentProducts = catalog.products.slice(1, 9);
  const writes = await Promise.all(concurrentProducts.map((p, index) => request('/api/admin/cms', { ...post({ action: 'update_product', id: p.id, stockNote: `concurrent-${index}` }), headers: { 'Content-Type': 'application/json', cookie, origin: base } })));
  assert(writes.every((r) => r.status === 200), 'Concurrent CMS updates should succeed');
  const updatedCatalog = await (await request('/api/admin/cms', asAdmin(cookie))).json();
  concurrentProducts.forEach((p, index) => assert.equal(updatedCatalog.products.find((item) => item.id === p.id).stockNote, `concurrent-${index}`, 'Concurrent CMS updates must not be lost'));
  const product = catalog.products.find((item) => item.slug === productSlug);
  assert(product, "Test catalog item exists");
  const update = await request("/api/admin/cms", { ...post({ action: "update_product", id: product.id, name: "CMS TEST NAME 13579", price: 123456 }), headers: { "Content-Type": "application/json", cookie, origin: base } });
  assert.equal(update.status, 200);
  const productPage = await request(`/catalog/${productSlug}`);
  assert.equal(productPage.status, 200);
  const productHtml = await productPage.text();
  assert(productHtml.includes("CMS TEST NAME 13579"), "Product page must reflect CMS changes after build");
  const schemas = [...productHtml.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
  assert.equal(schemas.find((item) => item["@type"] === "Product")?.offers?.price, 123456);
  const liveProduct = (await (await request('/api/cms')).json()).products.find((p) => p.id === product.id);
  assert(liveProduct.tiers.every((tier) => tier.price === 123456), 'Admin price must not generate unapproved discounts');

  const hide = await request("/api/admin/cms", { ...post({ action: "update_product", id: product.id, hidden: true }), headers: { "Content-Type": "application/json", cookie, origin: base } });
  assert.equal(hide.status, 200);
  assert.equal((await request(`/catalog/${productSlug}`)).status, 404);
  const siteMap = await (await request("/sitemap.xml")).text();
  for (const slug of ["about", "workflow", "solutions", "projects", "partners"]) assert(siteMap.includes(`/${slug}</loc>`), `Sitemap should include /${slug}`);
  assert(!siteMap.includes(`/catalog/${productSlug}`), "Hidden products should not appear in sitemap");
  const htmlMap = await (await request('/map')).text();
  assert(!htmlMap.includes(`href="/catalog/${productSlug}"`), 'Hidden products must not appear in HTML sitemap');
  const unhide = await request("/api/admin/cms", { ...post({ action: "update_product", id: product.id, hidden: false, name: "</script><script>test</script>" }), headers: { "Content-Type": "application/json", cookie, origin: base } });
  assert.equal(unhide.status, 200);
  const unsafeHtml = await (await request(`/catalog/${productSlug}`)).text();
  assert(!unsafeHtml.includes("</script><script>test</script>"), "Untrusted CMS text must not escape JSON-LD");
  assert([...unsafeHtml.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].every((match) => { JSON.parse(match[1]); return true; }));

  const responses = await Promise.all(Array.from({ length: 20 }, () => request("/api/lead", post(lead))));
  assert(responses.every((response) => response.status === 200));
  let leads = JSON.parse(await fs.readFile(path.join(temp, "leads.json"), "utf8"));
  assert.equal(leads.length, 20);
  assert.equal(new Set(leads.map((item) => item.ticketId)).size, 20);

  const form = () => {
    const data = new FormData();
    data.append("name", lead.name);
    data.append("phone", lead.phone);
    data.append("file", new Blob(["example"], { type: "text/plain" }), "example.txt");
    return data;
  };
  const fakePdf = new FormData();
  fakePdf.append("name", lead.name); fakePdf.append("phone", lead.phone);
  fakePdf.append("file", new Blob(["not a PDF"], { type: "application/pdf" }), "example.pdf");
  assert.equal((await request("/api/lead", { method: "POST", body: fakePdf })).status, 400);
  assert.equal((await request("/api/lead", { method: "POST", body: form() })).status, 200);
  leads = JSON.parse(await fs.readFile(path.join(temp, "leads.json"), "utf8"));
  const attachment = leads[0].attachment;
  assert.equal(await fs.readFile(path.join(temp, "uploads", attachment.storedName), "utf8"), "example");
  assert.equal((await request(`/api/admin/leads/file?name=${encodeURIComponent(attachment.storedName)}`, asAdmin(cookie))).status, 200);
  assert.equal((await request(`/api/admin/leads/file?name=${encodeURIComponent(attachment.storedName)}`)).status, 401);

  await fs.writeFile(path.join(temp, "leads.json"), "not-json");
  assert.equal((await request("/api/lead", { method: "POST", body: form() })).status, 500);
  assert.equal(await fs.readFile(path.join(temp, "leads.json"), "utf8"), "not-json");
  assert.deepEqual(await fs.readdir(path.join(temp, "uploads")), [attachment.storedName]);

  const changed = await request("/api/admin/cms", { ...post({ action: "save_settings", newPassword: "test-only-strong-password" }), headers: { "Content-Type": "application/json", cookie } });
  assert.equal(changed.status, 200);
  const renewed = cookieFrom(changed);
  assert.equal((await request("/api/admin/cms", asAdmin(cookie))).status, 401);
  assert.equal((await request("/api/admin/cms", asAdmin(renewed))).status, 200);
  console.log("Critical API checks passed: validation, authentication, migration, concurrent saves, attachment signatures, storage errors, origin checks, live CMS updates and session revocation.");
} finally {
  server.kill("SIGTERM");
  await new Promise((resolve) => server.exitCode !== null ? resolve() : server.once("exit", resolve));
  await fs.rm(temp, { recursive: true, force: true });
}
