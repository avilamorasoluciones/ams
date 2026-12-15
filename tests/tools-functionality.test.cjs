const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = relative => fs.readFileSync(path.join(root, relative), "utf8");

test("Herramientas: solo conserva las categorías PDF e Imágenes", () => {
  const html = read("herramientas/index.html");
  const cardIds = [...html.matchAll(/class="tool-card"[^>]*id="([^"]+)"/g)].map(match => match[1]);
  const expected = [
    "tool-compress", "tool-conv", "tool-circle", "tool-resize",
    "tool-compress-pdf", "tool-merge", "tool-pdf-organizer", "tool-img2pdf",
    "tool-split", "tool-pdf2img", "tool-remove", "tool-rotate", "tool-watermark"
  ];
  assert.deepEqual(cardIds, expected);
  const filters = [...html.matchAll(/class="tool-filter[^"]*"[^>]*data-filter="([^"]+)"[\s\S]*?<b>(\d+)<\/b>/g)]
    .map(match => [match[1], Number(match[2])]);
  assert.deepEqual(filters, [["all", 13], ["pdf", 9], ["images", 4]]);
  assert.doesNotMatch(html, /WEB Y DESARROLLO|UTILIDADES Y CONVERSIÓN|#tool-(minify|base64|json|regex|meta|favicon|csv|uuid|timestamp|units|text|color|qr|pass)\b/i);
  const menuLinks = [...html.matchAll(/href="#([^"]+)"[^>]*class="menu-link"/g)].map(match => match[1]);
  assert.deepEqual(menuLinks, expected.map(id => id));
  assert.match(html, /Herramientas prácticas para documentos PDF e imágenes/);
});

test("Herramientas: elimina el código y las dependencias de Web y Utilidades sin afectar PDF e imágenes", () => {
  const html = read("herramientas/index.html");
  const script = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .find(([, attrs, source]) => !/\bsrc\s*=/.test(attrs) && source.includes("function loadAmsScript"));
  assert.ok(script, "Debe existir el controlador principal");
  assert.doesNotMatch(script[2], /QRCode|btn-gen-pass|btn-format-json|btn-b64-encode|btn-ts-now|btn-csv|regex-pattern|meta-title/);
  assert.match(script[2], /new WorkspaceManager\('compress'/);
  assert.match(script[2], /new WorkspaceManager\('compress-pdf'/);
  assert.match(script[2], /initResizeTool/);
  assert.match(script[2], /pdfOrganizerAddFiles/);
  assert.doesNotMatch(html, /qrcodejs/i);
  assert.match(html, /pdf-lib@1\.17\.1/);
  assert.match(html, /pdf\.js\/3\.11\.174/);
  assert.match(html, /cropperjs\/1\.6\.1/);
  assert.match(html, /jszip\/3\.10\.1/);
  assert.match(html, /Sortable\.min\.js/);
});

test("Herramientas: barra inferior y PWA solo anuncian PDF e imágenes", () => {
  const html = read("herramientas/index.html");
  const manifest = JSON.parse(read("herramientas/manifest.webmanifest"));
  assert.doesNotMatch(html, /data-ams-target-filter="web"|<span>Web<\/span>/i);
  assert.match(html, /data-ams-target-filter="pdf"/);
  assert.match(html, /data-ams-target-filter="images"/);
  assert.match(manifest.description, /PDF e imágenes/);
  assert.doesNotMatch(manifest.description, /utilidades/i);
  assert.match(html, /manifest\.webmanifest\?v=28/);
  assert.match(html, /sw\.js\?v=28/);
});

test("Herramientas: el fondo no ejecuta animaciones de luz permanentes", () => {
  const html = read("herramientas/index.html");
  assert.match(html, /body::before\s*\{[^}]*animation:\s*none/s);
  assert.doesNotMatch(html, /animation:\s*h errBgFloat|@keyframes\s+herrBgFloat/i);
});

test("Herramientas: todos los scripts inline ejecutables tienen sintaxis válida", () => {
  const html = read("herramientas/index.html");
  const blocks = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(([, attributes, source]) => {
      if (!source.trim() || /\bsrc\s*=/i.test(attributes)) return false;
      return !/\btype\s*=\s*["']application\/(?:ld\+json|json)["']/i.test(attributes);
    });
  assert.ok(blocks.length >= 5, "Se esperaban los scripts inline de la aplicación");
  for (const [index, [, , source]] of blocks.entries()) {
    assert.doesNotThrow(
      () => new vm.Script(source, { filename: "herramientas-inline-" + (index + 1) + ".js" }),
      "El bloque inline " + (index + 1) + " debe poder analizarse"
    );
  }
});

test("Herramientas: PDF, ZIP y arrastrar/ordenar no bloquean las demás funciones", () => {
  const html = read("herramientas/index.html");
  assert.match(html, /async function requirePdfLibrary\(\)/);
  assert.match(html, /async function requirePdfJsLibrary\(\)/);
  assert.match(html, /typeof window\.Sortable === 'function'/);
  assert.match(html, /No se pudo cargar una biblioteca/);
  assert.match(html, /No se pudo cargar la herramienta de recorte/);
  assert.doesNotMatch(html, /qrcodejs|generador QR/i);
});

test("Herramientas: conversión WebP y compresión no requieren ZIP para una imagen", () => {
  const html = read("herramientas/index.html");
  assert.match(html, /async function createAmsZipIfNeeded\(fileCount\)/);
  assert.match(html, /createAmsZipIfNeeded\(files\.length\)/);
  assert.match(html, /if \(zip\) zip\.file\(name, blob\)/);
  assert.match(html, /if\(zip\) zip\.file\(newName, blob\)/);
  assert.match(html, /async function loadAmsImage\(file\)/);
  assert.match(html, /canvas\.toBlob/);
  assert.match(html, /A WebP \(Recomendado\)/);
});

test("Herramientas: la selección procesa archivos y libera el input para volver a elegirlos", () => {
  const html = read("herramientas/index.html");
  assert.match(html, /const selectedFiles = Array\.from\(e\.target\.files \|\| \[\]\)/);
  assert.match(html, /if \(selectedFiles\.length\) this\.handleFiles\(selectedFiles\)/);
  assert.match(html, /finally \{\s*this\.inp\.value = '';\s*\}/);
});

test("Herramientas: no quedan restos de las categorías eliminadas", () => {
  const html = read("herramientas/index.html");
  assert.doesNotMatch(html, /tool-minify|tool-base64|tool-json|tool-regex|tool-meta|tool-favicon|tool-csv|tool-uuid|tool-timestamp|tool-units|tool-text|tool-color|tool-qr|tool-pass/);
  assert.doesNotMatch(html, /btn-gen-pass|btn-format-json|btn-b64-encode|btn-ts-now|btn-csv|regex-pattern|meta-title|qrcodejs/i);
  assert.doesNotMatch(html, /<script\\s+src=["']["']/i);
  assert.match(html, /data-filter="pdf"/);
  assert.match(html, /data-filter="images"/);
});

test("Herramientas: el nuevo caché de PWA evita servir la versión rota", () => {
  const html = read("herramientas/index.html");
  const worker = read("herramientas/sw.js");
  assert.ok(html.includes("manifest.webmanifest?v=28"));
  assert.ok(html.includes("./sw.js?v=28"));
  assert.match(worker, /ams-tools-v61-20261215-static-bg-clean-menu/);
  assert.match(worker, /manifest\.webmanifest\?v=28/);
});

test("Página principal: La Cocina de Karyne aparece como cliente y como sistema", () => {
  const html = read("index.html");
  assert.match(html, /<section class="section" id="clientes">/);
  assert.match(html, /img\/LCDK\.webp/);
  assert.match(html, /img\/ALCDK\.webp/);
  assert.match(html, /Sistema de pedidos de preventa optimizado/);
  assert.match(html, /CLIENTE · VENEZUELA/);
  assert.doesNotMatch(html, /CLIENTE · COLOMBIA/);
  assert.match(html, /href="\.\/LaCocinaDeKaryne\/"/);
  assert.match(html, /href="#clientes">Clientes/);
});

test("Página principal: la animación de Intercargo se pausa fuera de pantalla sin desactivar efectos globales", () => {
  const html = read("index.html");
  assert.match(html, /ams-crane-lift 7\.5s/);
  assert.match(html, /animation-play-state:paused/);
  assert.match(html, /ams-client-card-construction\.is-animation-visible/);
  assert.match(html, /new IntersectionObserver/);
  assert.match(html, /const selector = "\.hero-card,\.system-card/);
  assert.doesNotMatch(html, /ams-performance-optimization/);
});

test("Página principal: Intercargo solo figura como proyecto en construcción, sin enlace", () => {
  const html = read("index.html");
  assert.match(html, /Intercargo Venezuela/);
  assert.match(html, /Proyecto en construcción/);
  assert.match(html, /ams-crane-load/);
  assert.match(html, /ams-welding-sparks/);
  assert.match(html, /class="ams-welder-person"/);
  assert.match(html, /class="ams-welder-helmet"/);
  assert.doesNotMatch(html, /M245 282 275 252 300 282/);
  const section = html.match(/<section class="section" id="clientes">([\s\S]*?)<\/section>/)?.[1] || "";
  assert.ok(section.length > 0);
  assert.doesNotMatch(section, /<a\b[^>]*intercargo/i);
  assert.match(section, /Próximamente disponible/);
});
