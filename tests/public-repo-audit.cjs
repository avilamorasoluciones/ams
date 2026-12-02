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

test("public source contains no AI-provider or AI-generation disclosures", () => {
  const terms = ["Open" + "AI", "Chat" + "GPT", "Cl" + "aude", "Gem" + "ini", "Anti" + "gravity", "Co" + "dex", "inteligencia " + "artificial", "generado con " + "IA", "hecho con " + "IA"];
  const forbidden = new RegExp(terms.join("|"), "i");
  const matches = contents.flatMap(item => {
    const lines = item.text.split(/\r?\n/);
    return lines.flatMap((line, index) => forbidden.test(line) ? [`${item.file}:${index + 1}`] : []);
  });
  assert.deepEqual(matches, [], `Remove public AI references: ${matches.join(", ")}`);
});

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
