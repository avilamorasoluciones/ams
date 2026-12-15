const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const ignoredDirs = new Set([".git", "node_modules", ".next", "dist"]);
const textExtensions = new Set([
  ".html", ".htm", ".js", ".mjs", ".cjs", ".css", ".json",
  ".webmanifest", ".md", ".txt", ".yml", ".yaml", ".toml", ".sql",
  ".xml", ".svg", ".php", ".py", ".sh"
]);

function walk(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory() && ignoredDirs.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else if (textExtensions.has(path.extname(entry.name).toLowerCase())) files.push(full);
  }
  return files;
}

const publicFiles = walk(root);
const contents = publicFiles.map(file => ({
  file: path.relative(root, file).split(path.sep).join("/"),
  text: fs.readFileSync(file, "utf8")
}));

test("public source contains no high-confidence private credentials", () => {
  const patterns = [
    /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
    /\b(?:sb_secret_[A-Za-z0-9_-]{12,}|gh[pousr]_[A-Za-z0-9]{30,}|AKIA[0-9A-Z]{16}|sk_(?:live|test)_[A-Za-z0-9]{16,})\b/,
    /(?:SUPABASE_SERVICE_ROLE_KEY|SUPABASE_SECRET_KEY|SERVICE_ROLE_KEY)\s*[:=]\s*["'][^"']{8,}/i
  ];
  const matches = contents.flatMap(item => patterns.some(pattern => pattern.test(item.text)) ? [item.file] : []);
  assert.deepEqual(matches, [], `Review possible private credentials in: ${matches.join(", ")}`);
});

test("homepage does not publish founder names or personal LinkedIn profiles", () => {
  const homepage = contents.find(item => item.file === "index.html")?.text || "";
  assert.doesNotMatch(homepage, /Diego Andr\u00e9s Avila R\u00edos|Mar\u00eda Jos\u00e9 Mora Mart\u00ednez/i);
  assert.doesNotMatch(homepage, /linkedin\.com\/in\//i);
});

test("each app manifest has a valid JSON document and an in-scope start URL", () => {
  const manifests = contents.filter(item => item.file.endsWith(".webmanifest"));
  assert.ok(manifests.length >= 5, "Expected the independent app manifests to be present");
  for (const item of manifests) {
    const manifest = JSON.parse(item.text);
    assert.ok(manifest.start_url, `Missing start_url in ${item.file}`);
    assert.ok(manifest.scope, `Missing scope in ${item.file}`);
    const scope = new URL(manifest.scope, "https://example.invalid");
    const start = new URL(manifest.start_url, scope);
    assert.ok(start.pathname.startsWith(scope.pathname), `start_url escapes scope in ${item.file}`);
  }
});

test("independent PWA folders keep their own service worker and manifest", () => {
  const apps = ["ayukcal", "herramientas", "juegos", "ecommerce", "landing", "multipages"];
  for (const app of apps) {
    assert.ok(fs.existsSync(path.join(root, app, "manifest.webmanifest")), `Missing ${app} manifest`);
    assert.ok(fs.existsSync(path.join(root, app, "sw.js")), `Missing ${app} service worker`);
    const html = fs.readFileSync(path.join(root, app, "index.html"), "utf8");
    const scriptsPath = path.join(root, app, "scripts.js");
    const scripts = fs.existsSync(scriptsPath) ? fs.readFileSync(scriptsPath, "utf8") : "";
    assert.match(html + "\n" + scripts, /serviceWorker\.register|navigator\.serviceWorker/, `Missing service worker registration in ${app}`);
  }
});


test("production repository excludes the obsolete Karyne diagnostics page", () => {
  assert.equal(fs.existsSync(path.join(root, "LaCocinaDeKaryne/diagnostico.html")), false);
});

test("internal quote utility is marked for exclusion from search indexing", () => {
  const quoteTool = fs.readFileSync(path.join(root, "interno/cotizador.html"), "utf8");
  assert.match(quoteTool, /<meta name="robots" content="noindex, nofollow, noarchive">/);
  assert.match(quoteTool, /<meta name="googlebot" content="noindex, nofollow, noarchive">/);
});

test("tools page loads heavy libraries on demand and labels controls accessibly", () => {
  const toolsPage = fs.readFileSync(path.join(root, "herramientas/index.html"), "utf8");
  assert.ok(toolsPage.includes('<script defer src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>'));
  assert.ok(toolsPage.includes('<script defer src="https://cdn.jsdelivr.net/npm/sortablejs@1.15.7/Sortable.min.js"></script>'));
  for (const library of ["pdf-lib@1.17.1/dist/pdf-lib.min.js", "pdf.js/3.11.174/pdf.min.js", "jszip/3.10.1/jszip.min.js", "cropperjs/1.6.1/cropper.min.js"]) {
    assert.ok(toolsPage.includes(library), "Missing on-demand library loader for " + library);
  }
  for (const eagerUrl of [
    '<script defer src="https://unpkg.com/pdf-lib',
    '<script defer src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js',
    '<script defer src="https://cdnjs.cloudflare.com/ajax/libs/jszip',
    '<script defer src="https://cdnjs.cloudflare.com/ajax/libs/cropperjs'
  ]) {
    assert.ok(!toolsPage.includes(eagerUrl), "A heavy library is still loaded on the initial page view: " + eagerUrl);
  }
  assert.ok(toolsPage.includes('bootstrap.min.css" rel="stylesheet" media="print"'));
  assert.ok(toolsPage.includes("function loadAmsScript"), "Missing on-demand script loader");
  assert.ok(toolsPage.includes("async function requirePdfLibrary"), "PDF library should load on demand");
  assert.ok(toolsPage.includes("async function requirePdfJsLibrary"), "PDF.js should load on demand");
  assert.ok(toolsPage.includes("async function createAmsZip"), "ZIP library should load on demand");
  for (const id of ["comp-quality", "conv-format", "conv-quality", "pdf-comp-quality", "rotate-angle"]) {
    assert.ok(toolsPage.includes('for="' + id + '"'), "Missing accessible label for " + id);
  }
  assert.ok(toolsPage.includes("min-height:44px"), "Legal footer links need adequate touch targets");
  assert.ok(toolsPage.includes("document.addEventListener('DOMContentLoaded'"), "Main tools code must wait for deferred libraries");
});


test("commercial service pages have indexable metadata, structured data and sitemap entries", () => {
  const servicePages = [
    ["servicios/paginas-web/index.html", "https://avilamorasoluciones.com/servicios/paginas-web/"],
    ["servicios/tiendas-virtuales/index.html", "https://avilamorasoluciones.com/servicios/tiendas-virtuales/"],
    ["servicios/sistemas-a-medida/index.html", "https://avilamorasoluciones.com/servicios/sistemas-a-medida/"],
    ["servicios/administracion-mantenimiento-web/index.html", "https://avilamorasoluciones.com/servicios/administracion-mantenimiento-web/"]
  ];
  const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
  const homepage = fs.readFileSync(path.join(root, "index.html"), "utf8");
  for (const [file, canonical] of servicePages) {
    const html = fs.readFileSync(path.join(root, file), "utf8");
    assert.match(html, /<title>[^<]+<\/title>/);
    assert.match(html, /<meta name="description" content="[^"]{70,160}">/);
    assert.ok(html.includes('<link rel="canonical" href="' + canonical + '">'), "Canonical mismatch in " + file);
    assert.match(html, /<meta name="robots" content="index,follow/);
    assert.match(html, /\.ams-service-page nav\{position:static;inset:auto;z-index:auto;padding:0;background:transparent;backdrop-filter:none;border:0;transition:none\}/, "Global fixed nav must not overlap service page content in " + file);
    assert.equal((html.match(/<h1\b/gi) || []).length, 1, "Expected one H1 in " + file);
    const jsonLd = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(jsonLd, "Missing structured data in " + file);
    assert.ok(JSON.parse(jsonLd[1])["@graph"].some(item => item["@type"] === "Service"), "Missing Service schema in " + file);
    assert.ok(sitemap.includes("<loc>" + canonical + "</loc>"), "Missing sitemap entry for " + canonical);
    assert.ok(homepage.includes(canonical.replace("https://avilamorasoluciones.com", ".")), "Homepage does not link to " + canonical);
  }
});


test("GA4 loads only after explicit analytics consent and tracks AMS contact intent", () => {
  const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
  const urls = [...sitemap.matchAll(/<loc>(https:\/\/avilamorasoluciones\.com[^<]*)<\/loc>/g)].map(match => new URL(match[1]));
  assert.ok(urls.length > 0, "Expected public sitemap URLs");
  for (const url of urls) {
    let relative = decodeURIComponent(url.pathname).replace(/^\/+/, "");
    if (!relative || relative.endsWith("/")) relative += "index.html";
    const file = path.join(root, relative);
    assert.ok(fs.existsSync(file), "Missing sitemap page file: " + relative);
    const html = fs.readFileSync(file, "utf8");
    assert.match(html, /src="\/assets\/js\/ams-analytics\.js/, "Missing consent-managed analytics loader in " + relative);
    assert.doesNotMatch(html, /googletagmanager\.com\/(?:gtm|ns)\.html/, "Static GTM must not load before consent in " + relative);
  }

  const analytics = fs.readFileSync(path.join(root, "assets/js/ams-analytics.js"), "utf8");
  assert.match(analytics, /ams-analytics-consent-v1/);
  assert.match(analytics, /if \(!hasAnalyticsConsent\(\) \|\| containerRequested\) return/);
  assert.match(analytics, /whatsapp_click/);
  assert.match(analytics, /project_form_open/);
  assert.match(analytics, /email_click/);
  assert.match(analytics, /phone_click/);
  assert.doesNotMatch(analytics, /(?:input|textarea)\.value|new FormData\(/i);

  const cookies = fs.readFileSync(path.join(root, "legal/cookies.html"), "utf8");
  const privacy = fs.readFileSync(path.join(root, "legal/privacidad.html"), "utf8");
  assert.match(cookies, /Google Analytics 4/);
  assert.match(analytics, /data-ams-consent="reject">Rechazar/);
  assert.match(analytics, /data-ams-consent="accept">Aceptar/);
  assert.doesNotMatch(analytics, /managerButton|id = "ams-consent-manager"|Preferencias de cookies/);
  assert.match(privacy, /analítica opcional/);
});


test("GA4 event contract is explicit and does not claim external form opens are submitted leads", () => {
  const analytics = fs.readFileSync(path.join(root, "assets/js/ams-analytics.js"), "utf8");
  const guide = fs.readFileSync(path.join(root, "docs/GA4-GTM-SETUP.md"), "utf8");
  assert.match(analytics, /const GTM_ID = "GTM-TGQ6ZDZQ"/);
  assert.match(analytics, /const GA4_ID = "G-Q140P121C3"/);
  for (const eventName of ["whatsapp_click", "email_click", "phone_click", "project_form_open"]) {
    assert.ok(analytics.includes('track("' + eventName + '"'), "Missing event " + eventName);
    assert.ok(guide.includes("`" + eventName + "`"), "Missing documentation for " + eventName);
  }
  assert.match(guide, /no confirma envío/i);
  assert.match(guide, /No debe renombrarse ni contabilizarse como lead enviado/i);
  assert.match(guide, /no exista otra instalación directa de GA4/i);
  assert.match(guide, /como máximo un evento/i);
  assert.doesNotMatch(analytics, /(?:input|textarea)\.value|new FormData\(/i);
});

test("GitHub Pages excludes internal utilities from the public deployment", () => {
  const config = fs.readFileSync(path.join(root, "_config.yml"), "utf8");
  assert.match(config, /^exclude:\s*\n\s+- interno\//m);
  const quoteTool = fs.readFileSync(path.join(root, "interno/cotizador.html"), "utf8");
  assert.match(quoteTool, /<meta name="robots" content="noindex, nofollow, noarchive">/);
});
