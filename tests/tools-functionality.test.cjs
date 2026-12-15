const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = relative => fs.readFileSync(path.join(root, relative), "utf8");

test("Herramientas: Web y Desarrollo muestra el icono Font Awesome de escritorio", () => {
  const html = read("herramientas/index.html");
  assert.ok(html.includes('<svg class="ams-category-pc-icon" viewBox="0 0 448 512" width="18" height="18" aria-hidden="true" focusable="false">'));
  assert.ok(html.includes("WEB Y DESARROLLO</p>"));
  assert.ok(html.includes('href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css"'));
  assert.doesNotMatch(html, /all\.min\.css" media="print"/);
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
  assert.match(html, /const PDFLib = window\.PDFLib \|\| \{\}/);
  assert.match(html, /function requirePdfLibrary\(\)/);
  assert.match(html, /typeof window\.Sortable === 'function'/);
  assert.match(html, /No se pudo cargar el motor ZIP/);
  assert.match(html, /No se pudo cargar la herramienta de recorte/);
  assert.match(html, /No se pudo cargar el generador QR/);
});

test("Herramientas: conversión WebP y compresión no requieren ZIP para una imagen", () => {
  const html = read("herramientas/index.html");
  assert.match(html, /function createAmsZipIfNeeded\(fileCount\)/);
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

test("Herramientas: el minificador HTML elimina comentarios HTML con regex válida", () => {
  const html = read("herramientas/index.html");
  assert.ok(html.includes("text.replace(/<!--[\\s\\S]*?-->/g, '')"));
  assert.ok(!html.includes("text.replace(//g"));
});

test("Herramientas: el nuevo caché de PWA evita servir la versión rota", () => {
  const html = read("herramientas/index.html");
  const worker = read("herramientas/sw.js");
  assert.ok(html.includes("manifest.webmanifest?v=26"));
  assert.ok(html.includes("./sw.js?v=26"));
  assert.match(worker, /ams-tools-v59-20261215-inline-pc-icon/);
  assert.match(worker, /manifest\.webmanifest\?v=26/);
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
