import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";

const base = process.argv[2] || "http://127.0.0.1:3001";
const retired = {
  "/services": "/business", "/engineering": "/business", "/expertise": "/business", "/solutions": "/business", "/applications": "/business", "/work": "/business",
  "/technology": "/lab", "/ai-architect": "/lab", "/products/aegis-ai": "/lab", "/products": "/",
  "/partnerships": "/contact", "/investors": "/contact", "/billing": "/contact", "/orders": "/contact", "/legal": "/contact",
};
const results = [];
for (const [route, destination] of Object.entries(retired)) {
  const response = await fetch(`${base}${route}?lang=ar`, { redirect: "manual" });
  assert.equal(response.status, 308, `${route} permanent redirect`);
  const location = new URL(response.headers.get("location"), base);
  assert.equal(location.pathname, destination);
  assert.equal(location.searchParams.get("lang"), "ar", `${route} preserves language`);
  if (destination === "/contact") assert.ok(location.searchParams.get("category"));
  results.push({ route, status: response.status, destination: location.pathname + location.search });
}
const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
for (const route of Object.keys(retired)) assert.ok(!sitemap.includes(`${route}</loc>`), `Sitemap excludes ${route}`);
const pages = ["/", "/notetaker", "/business", "/pricing", "/lab", "/download", "/integrations", "/security", "/help", "/about", "/careers", "/contact", "/privacy", "/terms", "/book"];
const links = new Set();
for (const route of pages) {
  const response = await fetch(`${base}${route}?lang=en`);
  assert.equal(response.status, 200, route);
  const html = await response.text();
  assert.ok(html.includes("HIRZEXA Flow"), `${route} Flow identity`);
  assert.ok(!html.includes("Building an<!-- -->") && !html.includes("AI engineering initiative"), `${route} no old contact pitch`);
  for (const match of html.matchAll(/href="(\/[^"#]*)"/g)) {
    const href = match[1].replaceAll("&amp;", "&");
    const path = new URL(href, base).pathname;
    if (path.startsWith("/_next") || path.startsWith("/brand") || path.startsWith("/images") || /\.[a-z]+$/i.test(path)) continue;
    assert.ok(!Object.hasOwn(retired, path), `${route} links to retired ${path}`);
    links.add(href);
  }
}
for (const href of links) assert.equal((await fetch(new URL(href, base))).status, 200, `Public link ${href}`);
const missing = await fetch(`${base}/missing-flow-page?lang=ar`);
assert.equal(missing.status, 404);
assert.ok((await missing.text()).includes("لنعد إلى فلو"));
assert.equal((await fetch(`${base}/api/admin/team`)).status, 401);
assert.equal((await fetch(`${base}/admin`, { redirect: "manual" })).status, 307);
await writeFile("docs/flow/routing-results.json", JSON.stringify({ redirects: results, publicPages: pages.length, internalLinks: links.size, localized404: true, unauthenticatedAdminProtected: true }, null, 2));
console.log(`Passed: ${results.length} redirects, ${pages.length} public pages, ${links.size} internal links, Arabic 404, and admin protection.`);
