const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = relative => fs.readFileSync(path.join(root, relative), "utf8");

class MemoryStorage {
  constructor(entries = {}) {
    this.values = new Map(Object.entries(entries));
  }
  getItem(key) { return this.values.has(String(key)) ? this.values.get(String(key)) : null; }
  setItem(key, value) { this.values.set(String(key), String(value)); }
  removeItem(key) { this.values.delete(String(key)); }
  key(index) { return [...this.values.keys()][index] ?? null; }
  get length() { return this.values.size; }
}

function makeAyuContext(overrides = {}) {
  const localStorage = overrides.localStorage || new MemoryStorage();
  const context = vm.createContext({
    window: overrides.window || {},
    localStorage,
    console: { error() {} },
    CLOUD_USER: overrides.user || { id: "user-a" },
    CLOUD_PENDING_STATE: null,
    CLOUD_SYNCING: false,
    CLOUD_SYNC_PROMISE: null,
    cloudSaveTimer: null,
    KEY: "ayukcal_v8",
    CLOUD_OWNER_KEY: "ayukcal_cloud_owner_v1",
    ACCOUNT_CACHE_PREFIX: "ayukcal_account_cache_v1:",
    normalizeState: value => value || {},
    setCloudStatus() {},
    state: () => JSON.parse(localStorage.getItem("ayukcal_v8") || "{}"),
    confirm: () => true,
    toast() {}
  });
  const source = read("ayukcal/index.html");
  const helpersStart = source.indexOf("function localStateSave(");
  const helpersEnd = source.indexOf("\nfunction save(s)", helpersStart);
  const migrationStart = source.indexOf("async function migrateLocalToCloud(");
  const migrationEnd = source.indexOf("\nasync function bootCloud()", migrationStart);
  const logoutStart = source.indexOf("async function logoutCloud()");
  const logoutEnd = source.indexOf("\nasync function loadCloudForCurrentUser()", logoutStart);
  assert.notEqual(helpersStart, -1);
  assert.notEqual(helpersEnd, -1);
  assert.notEqual(migrationStart, -1);
  assert.notEqual(migrationEnd, -1);
  assert.notEqual(logoutStart, -1);
  assert.notEqual(logoutEnd, -1);
  vm.runInContext(source.slice(helpersStart, helpersEnd), context);
  vm.runInContext(source.slice(migrationStart, migrationEnd), context);
  vm.runInContext(source.slice(logoutStart, logoutEnd), context);
  return { context, localStorage };
}

test("AyuKcal keeps account-local state separate when switching accounts", () => {
  const { context, localStorage } = makeAyuContext();
  localStorage.setItem("ayukcal_cloud_owner_v1", "user-a");
  localStorage.setItem("ayukcal_v8", JSON.stringify({ profile: { name: "A" } }));
  localStorage.setItem("ayukcal_account_cache_v1:user-b", JSON.stringify({ profile: { name: "B" } }));

  context.prepareLocalStateForUser("user-b");

  assert.equal(JSON.parse(localStorage.getItem("ayukcal_v8")).profile.name, "B");
  assert.equal(JSON.parse(localStorage.getItem("ayukcal_account_cache_v1:user-a")).profile.name, "A");
  assert.equal(localStorage.getItem("ayukcal_cloud_owner_v1"), "user-b");
});

test("AyuKcal clears the active health-data state on logout but retains the same-account copy", () => {
  const { context, localStorage } = makeAyuContext();
  localStorage.setItem("ayukcal_cloud_owner_v1", "user-a");
  localStorage.setItem("ayukcal_v8", JSON.stringify({ profile: { name: "A" } }));

  context.clearActiveAccountState("user-a");

  assert.equal(localStorage.getItem("ayukcal_v8"), null);
  assert.equal(localStorage.getItem("ayukcal_cloud_owner_v1"), null);
  assert.equal(JSON.parse(localStorage.getItem("ayukcal_account_cache_v1:user-a")).profile.name, "A");
});

test("AyuKcal still logs out after a sync failure and warns that changes remain local", async () => {
  let signOutCalls = 0;
  let status = "";
  const localStorage = new MemoryStorage({
    ayukcal_cloud_owner_v1: "user-a",
    ayukcal_v8: JSON.stringify({ profile: { name: "A" } })
  });
  const { context } = makeAyuContext({
    localStorage,
    window: {
      ayukcalSupabase: {
        auth: { signOut: async () => { signOutCalls++; return { error: null }; } }
      }
    }
  });
  context.CLOUD_SYNCING = true;
  context.CLOUD_SYNC_PROMISE = Promise.resolve(false);
  context.setCloudStatus = value => { status = value; };
  context.updateAuthUI = () => {};
  context.closeAccountModal = () => {};

  await context.logoutCloud();

  assert.equal(signOutCalls, 1);
  assert.equal(context.CLOUD_USER, null);
  assert.match(status, /no se sincronizaron/);
  assert.equal(localStorage.getItem("ayukcal_v8"), null);
  assert.notEqual(localStorage.getItem("ayukcal_account_cache_v1:user-a"), null);
});

test("AyuKcal propagates read failures and never treats them as an empty account", async () => {
  const dbError = new Error("read unavailable");
  let upserts = 0;
  const client = {
    auth: { getSession: async () => ({ data: { session: { user: { id: "user-a" } } } }) },
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: null, error: dbError })
        })
      }),
      upsert: async () => { upserts++; return { error: null }; }
    })
  };
  const localStorage = new MemoryStorage({
    ayukcal_v8: JSON.stringify({ profile: { name: "Local" } })
  });
  const { context } = makeAyuContext({ window: { ayukcalSupabase: client }, localStorage });

  await assert.rejects(context.cloudLoad("user-a"), /read unavailable/);
  await assert.rejects(context.migrateLocalToCloud("user-a"), /read unavailable/);
  assert.equal(upserts, 0);
});

test("AyuKcal refuses to queue a save for a different active account", async () => {
  let upserts = 0;
  const client = {
    from: () => ({
      upsert: async () => { upserts++; return { error: null }; }
    })
  };
  const { context } = makeAyuContext({ window: { ayukcalSupabase: client }, user: { id: "user-b" } });

  assert.equal(await context.cloudSave({ profile: { name: "A" } }, "user-a"), false);
  assert.equal(upserts, 0);
});

test("Store demo cart supports named, keyboard-operable controls and live totals", () => {
  const ecommerce = read("ecommerce/index.html");
  const tools = read("herramientas/index.html");

  assert.match(ecommerce, /id="openCartBtn"[^>]*aria-label="Abrir carrito"/);
  assert.match(ecommerce, /role="dialog" aria-modal="true"[^>]*inert/);
  assert.match(ecommerce, /#cartBadge\[hidden\], #checkoutBtn\[hidden\] \{ display: none; \}/);
  assert.match(ecommerce, /cartBackgroundInert\.forEach/);
  assert.match(ecommerce, /cart\.splice\(Number\(remove\.dataset\.removeIndex\), 1\)/);
  assert.match(ecommerce, /cartTotal\.textContent\s*=/);
  assert.match(ecommerce, /event\.key === 'Escape'/);
  assert.doesNotMatch(ecommerce, /href="#"/);
  assert.match(tools, /id="btn-compress-pdf"/);
  assert.match(tools, /id="btn-conv"/);
  assert.doesNotMatch(tools, /id="btn-uuid-copy"|id="btn-copy-pass"/);
});

test("Game pages permit zoom and the service worker does not cache out-of-scope requests", () => {
  const gamePages = fs.readdirSync(path.join(root, "juegos"))
    .filter(file => file.endsWith(".html"))
    .map(file => read(path.join("juegos", file)));
  assert.ok(gamePages.length >= 7, "Se esperan los siete juegos publicados, además del índice");
  for (const page of gamePages) {
    assert.doesNotMatch(page, /(?:maximum-scale\s*=\s*["']?1(?:\.0)?|user-scalable\s*=\s*["']?no)/i);
  }
  assert.match(read("juegos/sw.js"), /url\.pathname\.startsWith\(scopePath\)/);
  assert.match(read("juegos/sw.js"), /url\.pathname\.startsWith\(scopePath\)/);
});

test("Public-site mobile navigation can be dismissed with Escape and returns focus", () => {
  const scripts = read("assets/js/scripts.js");

  assert.match(scripts, /e\.key === "Escape" && mobilePanel\.classList\.contains\("open"\)/);
  assert.match(scripts, /closeMobile\(true\)/);
  assert.match(read("index.html"), /aria-controls="mobilePanel" aria-expanded="false"/);
});

test("Homepage loads the current site stylesheet and bundled brand typography", () => {
  const html = read("index.html");
  const scripts = read("assets/js/scripts.js");
  const styles = read("assets/css/styles.css");

  const stylesheetHref = html.match(/<link rel="stylesheet" href="(assets\/css\/styles\.css\?v=[^"]+)"\s*\/>/)?.[1];
  assert.ok(stylesheetHref, "Homepage must load the current shared stylesheet");
  assert.ok(html.includes('<link rel="preload" href="' + stylesheetHref + '" as="style" fetchpriority="high"'));
  assert.ok(html.includes('href="' + stylesheetHref + '"'));
  assert.ok(html.includes('href="assets/css/ams-font.css?v=20261116-2"'));
  assert.match(read("assets/css/ams-font.css"), /font-family: "AMS Plus Jakarta Sans"/);
  assert.match(read("assets/css/ams-font.css"), /plus-jakarta-sans-latin\.woff2/);
  assert.match(scripts, /window\.addEventListener\("load", queueActiveSectionUpdate, \{ once: true \}\);\s*setActive\("inicio"\);/);
  assert.doesNotMatch(styles, /@keyframes pulse\s*\{[^}]*box-shadow/s);
});

test("Homepage founder names meet contrast requirements in both themes", () => {
  const html = read("index.html");
  const styles = read("assets/css/styles.css");
  const rgb = hex => hex.match(/[a-f\d]{2}/gi).map(channel => parseInt(channel, 16) / 255)
    .map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  const luminance = hex => {
    const [r, g, b] = rgb(hex);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (foreground, background) => {
    const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
    return (values[0] + 0.05) / (values[1] + 0.05);
  };

  for (const background of ["#7c3aed", "#2563eb"]) {
    assert.ok(contrast("#ffffff", background) >= 4.5, `${background} must provide WCAG AA text contrast`);
  }
  assert.match(styles, /body\.light-theme footer \.ams-footer-person > span\s*\{\s*background:\s*transparent !important;\s*color:\s*inherit !important;/);
});

test("Aura Studio demo navigation and FAQ use keyboard-accessible controls", () => {
  for (const page of ["multipages/index.html", "multipages/servicios.html", "multipages/contacto.html"]) {
    const html = read(page);
    assert.match(html, /<button class="menu-btn"[^>]*aria-controls="nav-links"/);
    assert.match(html, /event\.key === 'Escape'/);
  }
  const contact = read("multipages/contacto.html");
  assert.equal((contact.match(/class="faq-question" type="button"/g) || []).length, 3);
  assert.match(contact, /panel\.setAttribute\('aria-hidden', String\(!isOpen\)\)/);
});

test("BurgerX landing demo has accessible drawer navigation and FAQ state", () => {
  const landing = read("landing/index.html");
  assert.match(landing, /<button class="menu-btn"[^>]*aria-controls="navLinks"/);
  assert.match(landing, /event\.key === 'Escape'/);
  assert.match(landing, /navLinks\.inert = mobileNavMedia\.matches && !isOpen/);
  assert.equal((landing.match(/class="faq-question" type="button"/g) || []).length, 4);
  assert.match(landing, /answer\.setAttribute\('aria-hidden', 'false'\)/);
  assert.ok(landing.includes('rel="noopener noreferrer" class="floating-wa" aria-label="Escribir por WhatsApp" target="_blank"'));
  assert.doesNotMatch(landing, /href="#"/);
});

test("Venezuela landing navigation remains named when its visible caption hides on mobile", () => {
  assert.match(read("venezuela/index.html"), /class="nav-link"[^>]*aria-label="Ir al sitio principal de Avila Mora Soluciones"/);
});



test("Published plans explain the 12-month annual term as 10 paid monthly periods in both currencies", () => {
  const html = read("index.html");
  const plans = html.match(/Administración anual · 12 meses por 10 mensualidades/g) || [];
  assert.equal(plans.length, 3);
  assert.match(html, /12 meses de administración con cobro de 10 mensualidades; las otras dos mensualidades quedan bonificadas/);
  assert.match(html, /precios se muestran en pesos colombianos \(COP\) o dólares estadounidenses \(USD\)/i);
  assert.match(html, /data-cop-value="700000" data-usd-value="175"/);
  assert.match(html, /data-cop-value="140000" data-usd-value="35"/);
  const prices = read("assets/js/planes.js");
  assert.match(prices, /dólares estadounidenses \(USD\)/);
  assert.match(prices, /pesos colombianos \(COP\)/);
});

test("AyuKcal consent version matches the published privacy policy date", () => {
  const app = read("ayukcal/index.html");
  const policy = read("legal/privacidad.html");
  const version = app.match(/privacy_policy_version:"(\d{4}-\d{2}-\d{2})"/)?.[1];
  const updated = policy.match(/Última actualización: (\d{2})\/(\d{2})\/(\d{4})/) ;
  assert.ok(version, "AyuKcal must record a privacy policy version");
  assert.ok(updated, "Privacy policy must publish its update date");
  assert.equal(version, `${updated[3]}-${updated[2]}-${updated[1]}`);
});

test("All three main PWAs precache the current shared stylesheet version", () => {
  for (const app of ["ayukcal", "herramientas", "juegos"]) {
    const worker = read(`${app}/sw.js`);
    assert.match(worker, /ams-shared\.css\?v=20261213-6/);
    assert.doesNotMatch(worker, /ams-shared\.css\?v=20261213-4/);
  }
});

test("Public pages do not repeat canonical or static Open Graph URL metadata", () => {
  const pages = [
    "ayukcal/index.html", "ecommerce/index.html", "juegos/index.html",
    "juegos/bomba.html", "juegos/impostor.html", "juegos/nosconocemos.html",
    "juegos/rompehielo.html", "juegos/tabu.html", "juegos/verdadreto.html",
    "juegos/yonunca.html"
  ];
  for (const page of pages) {
    const html = read(page);
    const canonical = html.match(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi) || [];
    const ogUrl = html.match(/<meta\b[^>]*property=["']og:url["'][^>]*content=["']https:\/\/[^"']+["'][^>]*>/gi) || [];
    assert.ok(canonical.length <= 1, `Duplicate canonical metadata in ${page}`);
    assert.ok(ogUrl.length <= 1, `Duplicate static Open Graph URL metadata in ${page}`);
  }
});
