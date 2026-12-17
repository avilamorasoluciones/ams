const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = relative => fs.readFileSync(path.join(root, relative), "utf8");
const api = read("LaCocinaDeKaryne/functions/karyneapi/index.mjs");
const credentialMigration = read("LaCocinaDeKaryne/functions/karyneapi/migrations/20261215_admin_credentials.sql");
const currencyMigration = read("LaCocinaDeKaryne/functions/karyneapi/migrations/20261215_ves_sales_currency.sql");
const refundMigration = read("LaCocinaDeKaryne/functions/karyneapi/migrations/20261216_sale_refunds.sql");
const customerContactsMigration = read("LaCocinaDeKaryne/functions/karyneapi/migrations/20261217_customer_contacts.sql");
const admin = read("LaCocinaDeKaryne/admin/admin.js");
const adminHtml = read("LaCocinaDeKaryne/admin/index.html");
const cloud = read("LaCocinaDeKaryne/cloud.js");
const publicScripts = read("LaCocinaDeKaryne/scripts.js");
const publicHtml = read("LaCocinaDeKaryne/index.html");
const publicCss = read("LaCocinaDeKaryne/styles.css");
const smokeWorkflow = read(".github/workflows/karyneapi-smoke.yml");

test("Karyne public and admin scripts are valid JavaScript", () => {
  const sources = [
    ["LaCocinaDeKaryne/scripts.js", publicScripts],
    ["LaCocinaDeKaryne/cloud.js", cloud],
    ["LaCocinaDeKaryne/admin/admin.js", admin]
  ];
  for (const [filename, source] of sources) {
    assert.doesNotThrow(() => new vm.Script(source, { filename }), filename);
  }
});

test("Karyne login submits without exposing credentials in the URL", () => {
  assert.match(adminHtml, /<form id="loginForm" method="post">/);
  assert.doesNotMatch(adminHtml, /Acceso de pruebas conectado a Neon/);
});

test("Karyne payment methods stay JSON arrays in public, admin bootstrap, and config saves", () => {
  assert.match(api, /paymentMethods:\s*Array\.isArray\(row\.payment_methods_json\)/);
  assert.match(api, /SELECT \*,to_json\(payment_methods\) AS payment_methods_json FROM business_settings/);
  assert.match(api, /UPDATE business_settings SET[\s\S]*RETURNING \*,to_json\(payment_methods\) AS payment_methods_json/);
  const bootstrap = api.slice(api.indexOf("async function getAdminBootstrap"), api.indexOf("async function ", api.indexOf("async function getAdminBootstrap") + 20));
  assert.match(bootstrap, /to_json\(payment_methods\) AS payment_methods_json/);
  assert.match(admin, /form\.elements\.paymentMethods\.value = \(DB\.getConfig\(\)\.paymentMethods/);
  assert.match(cloud, /state\.config = \{ \.\.\.DEFAULT_CONFIG, \.\.\.\(data\.config \|\| \{\}\) \}/);
});

test("Karyne admin VES rate and manual sale payment snapshots remain separate from USD totals", () => {
  assert.match(api, /vesRate: safeNumber\(row\.ves_rate\)/);
  assert.match(api, /copRate: safeNumber\(row\.cop_rate\)/);
  assert.match(api, /!\['USD', 'VES', 'COP'\]\.includes\(paymentCurrency\)/);
  assert.match(api, /cop_rate=CASE WHEN \$12='COP' THEN \$13::numeric ELSE cop_rate END/);
  assert.match(api, /payment_currency AS "paymentCurrency", s\.exchange_rate AS "exchangeRate", s\.paid_total AS "paidTotal"/);
  const manual = api.slice(api.indexOf("async function manualSale"), api.indexOf("async function updatePendingOrder"));
  assert.match(manual, /paymentCurrency !== 'USD'/);
  assert.match(manual, /rate_setting AS \([\s\S]*UPDATE business_settings SET ves_rate/);
  const confirmation = api.slice(api.indexOf("async function confirmOrder"), api.indexOf("async function manualSale"));
  assert.match(confirmation, /paymentCurrency !== 'USD'/);
  assert.match(confirmation, /payment_currency,exchange_rate,paid_total/);
  assert.match(confirmation, /UPDATE business_settings SET ves_rate=CASE WHEN \$2='VES'/);
  assert.match(admin, /function openConfirmPaymentModal/);
  assert.match(admin, /DB\.confirmPendingOrder\(order\.id, \{/);
  assert.match(adminHtml, /id="confirmPaymentModal"/);
  assert.match(manual, /INSERT INTO sales \(customer_id,total,source,payment_currency,exchange_rate,paid_total\)/);
  assert.match(api, /paid_total=CASE WHEN COALESCE\(\$12,s\.payment_currency\) IN \('VES','COP'\)/);
  const saleUpdate = api.slice(api.indexOf("async function updateSale"), api.indexOf("async function cancelSale"));
  assert.match(saleUpdate, /payment_currency=COALESCE\(\$12,s\.payment_currency\)/);
  assert.match(saleUpdate, /exchange_rate=CASE WHEN COALESCE\(\$12,s\.payment_currency\) IN \('VES','COP'\) THEN COALESCE\(\$13,s\.exchange_rate\) ELSE NULL END/);
  assert.match(admin, /await openEditModal\(s, 'sale'\)/);
  assert.doesNotMatch(admin, /Puedes ajustar la tasa si conoces la aplicada en la fecha de esa venta/);
  assert.match(admin, /editSaleRateStatus/);
  assert.match(admin, /await loadCopRateInto\(rateInput, \$\('#editSaleRateStatus'\)\)/);
  assert.match(saleUpdate, /exchange_rate=CASE WHEN COALESCE\(\$12,s\.payment_currency\) IN \('VES','COP'\)/);
  assert.match(currencyMigration, /ADD COLUMN IF NOT EXISTS ves_rate/);
  assert.match(currencyMigration, /ADD COLUMN IF NOT EXISTS payment_currency/);
  const copMigration = read("LaCocinaDeKaryne/functions/karyneapi/migrations/20261215_cop_sales_currency.sql");
  assert.match(copMigration, /ADD COLUMN IF NOT EXISTS cop_rate/);
  assert.match(copMigration, /'USD', 'VES', 'COP'/);
  assert.match(adminHtml, /id="manualSalePaymentCurrency"/);
  assert.match(adminHtml, /<option value="COP">Pesos colombianos \(COP\)<\/option>/);
  assert.match(adminHtml, /name="copRate"/);
  assert.match(admin, /function formatPesos/);
  assert.match(admin, /formatReceivedAmount\(currency, total \* rate\)/);
  assert.match(admin, /Moneda recibida/);
  assert.match(admin, /Importe recibido/);
  assert.match(admin, /'Recibido', 'Tasa', 'Total USD'/);
  assert.match(adminHtml, /name="vesRate"/);
  assert.match(admin, /function updateManualSalePreview/);
  assert.match(admin, /paymentCurrency,/);
  assert.match(admin, /editSalePaymentCurrency/);
  assert.match(admin, /function updateEditedSalePaymentPreview/);
  assert.match(adminHtml, /id="editSalePaymentSection"/);
  assert.match(adminHtml, /id="editSalePaymentPreview"/);
});

test("Karyne refunds are auditable, multi-currency, capped, and integrated with inventory", () => {
  assert.match(refundMigration, /CREATE TABLE IF NOT EXISTS public\.sale_refunds/);
  assert.match(refundMigration, /refund_amount_usd numeric/);
  assert.match(refundMigration, /request_key uuid NOT NULL DEFAULT gen_random_uuid\(\) UNIQUE/);
  assert.match(refundMigration, /status IN \('pending','completed','voided'\)/);
  assert.match(api, /async function createSaleRefund/);
  assert.match(api, /async function updateSaleRefund/);
  assert.match(api, /p\.reserved\+\$6<=s\.total\+0\.01/);
  assert.match(api, /p\.completed\+\$6>=s\.total-0\.01/);
  assert.match(api, /'restock','sale_refund'/);
  assert.match(api, /refundRows/);
  assert.match(cloud, /DB\.createSaleRefund = async/);
  assert.match(cloud, /DB\.updateSaleRefund = async/);
  assert.match(cloud, /state\.refunds = Array\.isArray\(data\.refunds\)/);
  assert.match(admin, /function renderRefunds/);
  assert.match(admin, /function openRefundModal/);
  assert.match(admin, /function updateRefundPreview/);
  assert.match(admin, /requestKey: refundRequestKey/);
  assert.match(admin, /Reembolsado USD/);
  assert.match(api, /type: 'refund'/);
  assert.match(admin, /data-refund-sale/);
  assert.match(admin, /data-complete-refund/);
  assert.match(admin, /data-void-refund/);
  assert.match(admin, /refundedTotalUsd/);
  assert.match(adminHtml, /id="refundModal"/);
  assert.match(adminHtml, /id="refundForm"/);
  assert.match(adminHtml, /id="refundRestoreInventory"/);
  assert.match(adminHtml, /id="refundsList"/);
});

test("Karyne COP rate is sourced automatically and snapshots the server-validated value", () => {
  assert.ok(api.includes("https://api.dolarencolombia.co/v1/spot/latest"));
  assert.match(api, /async function getCopSpotRate/);
  assert.match(api, /if \(paymentCurrency === 'COP'\) \{ copRateInfo = await getCopSpotRate\(\); exchangeRate = copRateInfo\.rate; \}/);
  assert.ok(api.includes("path === '/api/admin/exchange-rates/cop'"));
  assert.match(cloud, /DB\.getCopSpotRate = async/);
  assert.match(adminHtml, /id="copRateStatus"/);
  assert.match(adminHtml, /readonly aria-readonly="true"/);
  assert.match(admin, /loadCopRateInto\(\$\('#manualSaleExchangeRate'\)/);
  assert.match(admin, /loadCopRateInto\(\$\('#confirmPaymentRate'\)/);
  assert.match(admin, /input\.readOnly = true/);
});

test("Karyne background sync does not interrupt active form editing", () => {
  assert.match(cloud, /const editingField = activeElement && \/\^\(INPUT\|TEXTAREA\|SELECT\)\$\//);
  assert.match(cloud, /refreshInFlight \|\| editingField/);
  assert.match(admin, /currentView === 'productos' && !\$\('#productForm'\)\?\.contains\(document\.activeElement\)/);
});

test("Karyne product edits replace image rows sequentially inside one transaction", () => {
  const start = api.indexOf("async function saveProduct");
  const end = api.indexOf("async function sigv4PutObject", start);
  const source = api.slice(start, end);
  const transactionStart = source.indexOf("const results = await transaction([");
  const deleteAt = source.indexOf("DELETE FROM product_images", transactionStart);
  const insertAt = source.indexOf("INSERT INTO product_images", transactionStart);
  assert.ok(transactionStart >= 0, "Product update must use a transaction");
  assert.ok(deleteAt > transactionStart, "Existing image rows must be removed inside the transaction");
  assert.ok(insertAt > deleteAt, "Replacement image rows must be inserted after deletion");
});

test("Karyne order confirmation and manual sales lock products before computing stock movements", () => {
  const confirmStart = api.indexOf("async function confirmOrder");
  const manualStart = api.indexOf("async function manualSale");
  const updateStart = api.indexOf("async function updateSale");
  const confirmation = api.slice(confirmStart, manualStart);
  const manual = api.slice(manualStart, updateStart);
  assert.match(confirmation, /locked_products AS MATERIALIZED[\s\S]*ORDER BY p\.id FOR UPDATE OF p/);
  assert.match(confirmation, /BOOL_AND\(lp\.id IS NOT NULL AND lp\.stock>=sl\.quantity\)/);
  assert.match(manual, /locked_products AS MATERIALIZED[\s\S]*ORDER BY p\.id FOR UPDATE OF p/);
  assert.match(manual, /MIN\(lp\.stock\)/);
});

test("Karyne keeps inactive product cards but performs only one public product query", () => {
  const catalogStart = api.indexOf("if (method === 'GET' && path === '/api/catalog')");
  const catalogEnd = api.indexOf("if (method === 'POST' && path === '/api/auth/login')", catalogStart);
  const catalog = api.slice(catalogStart, catalogEnd);
  assert.match(catalog, /getProducts\(\{ activeOnly: false \}\)/);
  assert.match(catalog, /return json\(\{ config, products \}\)/);
  assert.doesNotMatch(catalog, /getProducts\(\{ activeOnly: true \}\)/);
  assert.match(publicScripts, /if \(inactive\) badge = '<span class="badge badge-inactive">No disponible<\/span>'/);
});

test("Karyne image upload validates formats and size; admin endpoints require a signed token", () => {
  assert.ok(api.includes(String.raw`image\/(?:jpeg|png|webp)`));
  assert.match(api, /bytes\.length > 8 \* 1024 \* 1024/);
  assert.match(api, /const protectedPaths = path\.startsWith\('\/api\/admin\/'\)/);
  assert.match(api, /if \(protectedPaths && !\(await verifyToken\(request\)\)\)/);
});

test("Karyne public product and cart markup escapes database text before inserting HTML", () => {
  assert.match(publicScripts, /const esc = \(s\) =>[\s\S]*replace\(\/\[&<>\"'\]\//);
  assert.match(publicScripts, /\$\{esc\(p\.name\)\}/);
  assert.match(publicScripts, /\$\{esc\(p\.description\)\}/);
  assert.match(publicScripts, /\$\{esc\(img\.url\)\}/);
  assert.match(publicCss, /\.about-blob \{[^}]*inset: -16px/);
});

test("Karyne live smoke workflow runs on backend changes and checks storage and admin protection", () => {
  assert.match(smokeWorkflow, /LaCocinaDeKaryne\/functions\/karyneapi\/\*\*/);
  assert.match(smokeWorkflow, /\.github\/workflows\/karyneapi-smoke\.yml/);
  assert.match(smokeWorkflow, /avilamorasoluciones\.com/);
  assert.match(smokeWorkflow, /!x\.storageReady/);
  assert.match(smokeWorkflow, /paymentMethods/);
  assert.match(smokeWorkflow, /\/api\/admin\/bootstrap/);
});

test("Karyne retries an unchanged checkout with the same idempotency key", () => {
  const start = publicScripts.indexOf("async function submitCheckout");
  const end = publicScripts.indexOf("\n  function ", start + 25);
  const checkout = publicScripts.slice(start, end);
  assert.match(checkout, /requestSignature = JSON\.stringify/);
  assert.match(checkout, /f\.dataset\.orderRequestSignature !== requestSignature/);
  assert.match(checkout, /requestId: f\.dataset\.orderRequestId/);
  assert.ok(checkout.indexOf("delete f.dataset.orderRequestId") > checkout.indexOf("await DB.createPendingOrder"));
  assert.match(checkout, /Cantidad solicitada:/);
  assert.match(checkout, /Precio por unidad:/);
  assert.match(checkout, /Subtotal del producto:/);
  assert.doesNotMatch(checkout, /c\.qty \+ ' x '/);
  assert.ok(publicHtml.includes('scripts.js?v=20261217-catalog1'));
});


test("Karyne production admin no longer exposes test-data cleanup controls", () => {
  assert.doesNotMatch(adminHtml, /clearTestData|resetDB|BORRAR PRUEBAS|etapa de pruebas/i);
  assert.doesNotMatch(admin, /clearTestData|resetDB|test-data\/clear/i);
  assert.doesNotMatch(cloud, /clearTestData|test-data\/clear/i);
  assert.doesNotMatch(api, /clearTestData|test-data\/clear/i);
});

test("Karyne admin login does not prefill the account name", () => {
  assert.match(adminHtml, /name="user" autocomplete="username"/);
  assert.doesNotMatch(adminHtml, /name="user"[^>]*value=/);
});


test("Karyne production CORS only allows the published site origins", () => {
  const allowedOrigins = api.slice(api.indexOf("const ALLOWED_ORIGINS"), api.indexOf("const DEFAULT_CONFIG"));
  assert.match(allowedOrigins, /https:\/\/avilamorasoluciones\.com/);
  assert.match(allowedOrigins, /https:\/\/www\.avilamorasoluciones\.com/);
  assert.doesNotMatch(allowedOrigins, /localhost|127\.0\.0\.1/i);
});

test("Karyne login shows invalid credentials clearly and never exposes API diagnostics", () => {
  assert.match(api, /json\(\{ error: 'Usuario o contraseña incorrectos\.' \}, 401\)/);
  assert.match(cloud, /error\?\.message === 'Usuario o contraseña incorrectos\.'/);
  assert.match(cloud, /No se pudo validar el acceso en este momento\. Inténtalo de nuevo\./);
  assert.match(cloud, /No se pudo cargar el panel de administración\. Inténtalo de nuevo\./);
  assert.doesNotMatch(cloud, /La API rechazó la solicitud de acceso/);
  assert.doesNotMatch(cloud, /el endpoint de acceso aceptó las credenciales/i);
  assert.match(admin, /invalidCredentials[\s\S]{0,120}Usuario o contraseña incorrectos\./);
  assert.doesNotMatch(admin, /loginError'\)\.textContent = error\?\.message/);
});

test("Karyne admin credentials are editable, hashed, and revoke existing sessions", () => {
  assert.match(credentialMigration, /CREATE TABLE IF NOT EXISTS public\.admin_credentials/);
  assert.match(credentialMigration, /password_hash text NOT NULL/);
  assert.doesNotMatch(credentialMigration, /password text/i);
  assert.match(api, /SELECT username,password_hash,password_salt,password_iterations,session_version FROM admin_credentials/);
  assert.match(api, /pbkdf2\(newPassword, Buffer\.from\(passwordSalt, 'hex'\), passwordIterations, 32, 'sha256'\)/);
  assert.match(api, /session_version=admin_credentials\.session_version\+1/);
  assert.match(api, /Number\(payload\.ver\) === credentials\.sessionVersion/);
  assert.match(api, /status: 403/);
  assert.match(api, /La contraseña actual no es correcta\./);
  assert.match(cloud, /api\('\/api\/admin\/credentials'/);
  assert.match(cloud, /DB\.getAdminUsername/);
  assert.match(adminHtml, /id="loginPassword"/);
  assert.match(adminHtml, /data-password-toggle="loginPassword"/);
  assert.match(adminHtml, /id="credentialsForm"/);
  assert.match(adminHtml, /data-password-toggle="currentAdminPassword"/);
  assert.match(admin, /DB\.updateAdminCredentials/);
  assert.match(admin, /bindPasswordVisibility/);
  assert.match(admin, /confirmPassword\.value/);
});


test("Karyne user-facing errors never expose infrastructure or raw server diagnostics", () => {
  assert.match(cloud, /Never show infrastructure, provider, SQL, endpoint, or raw server diagnostics/);
  assert.match(cloud, /No pudimos completar la operación en este momento/);
  assert.doesNotMatch(cloud, /throw new Error\(data\.error/);
  assert.doesNotMatch(api, /database:\s*row\?\.database\s*\|\|\s*'Neon'/);
  assert.match(api, /return json\(\{ ok: true, database: row\?\.database \|\| null, storageReady,/);
});


test("Karyne customer contacts support CO, VE, US and EC, multiple phones, and deduplicated manual/public orders", () => {
  assert.match(customerContactsMigration, /ADD COLUMN IF NOT EXISTS phones jsonb NOT NULL DEFAULT '\[\]'::jsonb/);
  assert.match(customerContactsMigration, /20261217_customer_contacts/);
  assert.match(api, /out\.startsWith\('593'\)/);
  assert.match(api, /out\.startsWith\('1'\) && out\.length === 11/);
  assert.match(api, /jsonb_array_elements\(COALESCE\(c\.phones,'\[\]'::jsonb\)\)/);
  assert.match(api, /async function manualSale\(body\)[\s\S]*body\.customerId \|\| customer\.id/);
  assert.match(api, /async function createOrder\(body\)[\s\S]*const \[matchedCustomer\]/);
  assert.match(api, /phones=CASE WHEN NOT EXISTS/);
  assert.match(api, /phones: Array\.isArray\(row\.phones\)/);
  assert.match(cloud, /item\.phones\.some\(contact => normalizePhone\(contact\.phone\)/);
  assert.match(admin, /code: '1', label: '🇺🇸 Estados Unidos \(\+1\)'/);
  assert.match(admin, /code: '593', label: '🇪🇨 Ecuador \(\+593\)'/);
  assert.match(admin, /function renderExtraCustomerPhones/);
  assert.match(admin, /DB\.addManualSale\(\{[\s\S]*customerId: selectedId/);
  assert.match(admin, /data-pos-add/);
  assert.match(adminHtml, /id="manualSaleModal"/);
  assert.match(adminHtml, /id="posCustomerSelect"/);
  assert.match(adminHtml, /id="posCartItems"/);
  assert.match(adminHtml, /id="editClientExtraPhones"/);
  assert.match(publicHtml, /id="catalogSearch"/);
  assert.match(publicHtml, /id="catalogCategory"/);
  assert.match(publicHtml, /data-catalog-layout="list"/);
  assert.match(publicScripts, /catalogQuery/);
  assert.match(publicScripts, /catalogSort/);
  assert.match(publicScripts, /catalogLayout/);
  assert.match(publicScripts, /normalizeCatalogText\(a\.name\)\.startsWith\(query\)/);
  assert.match(publicCss, /\.products-grid\.layout-list/);
  assert.match(publicCss, /\.pos-modal\.open/);
});


test("Karyne admin provides POS customer-first workflow, responsive 3-4 column grids, and sortable sales/client directories", () => {
  assert.match(adminHtml, /id="posCustomerSelect"/);
  assert.match(adminHtml, /id="posNewCustomerFields"[^>]*hidden/);
  assert.match(adminHtml, /id="salesSearch"/);
  assert.match(adminHtml, /id="salesSort"/);
  assert.match(adminHtml, /id="clientsSearch"/);
  assert.match(adminHtml, /id="clientsSort"/);
  assert.match(admin, /function submitPosSale[\s\S]*customerId: selectedId \|\| undefined/);
  assert.match(admin, /spent-high/);
  assert.match(admin, /units-high/);
  assert.match(admin, /orders-high/);
  assert.match(admin, /pageSales\.map/);
  assert.match(publicCss, /\.products-grid \{ grid-template-columns: repeat\(4,minmax\(0,1fr\)\)/);
  assert.match(publicCss, /\.pos-products-grid \{ grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
});

test("Karyne keeps a selected POS customer selected while filtering and supports admin inventory filters", () => {
  assert.match(admin, /const selectedId = posNewCustomerMode \? '' : \(posSelectedCustomerId \|\| ''\)/);
  assert.match(admin, /adminProductSearch/);
  assert.match(admin, /adminProductStatus/);
  assert.match(admin, /posProductSort/);
  assert.match(admin, /stock-low/);
});

test("Karyne inventory stock-low filter excludes zero-stock products from low-stock results", () => {
  assert.match(admin, /status === 'low' && \(\(Number\(product\.stock\)\|\|0\) <= 0 \|\| \(Number\(product\.stock\)\|\|0\) > 5\)/);
  assert.match(admin, /Sin cliente identificado/);
});


test("Karyne admin uses one searchable POS customer combobox and session-only pagination for large lists", () => {
  assert.match(adminHtml, /id="posCustomerSelect" type="search" role="combobox"/);
  assert.match(adminHtml, /id="posCustomerOptions"/);
  assert.doesNotMatch(adminHtml, /id="posCustomerSearch"/);
  assert.match(adminHtml, /id="posCustomerDuplicateNotice"/);
  assert.match(adminHtml, /id="productsPagination"/);
  assert.match(adminHtml, /id="salesPagination"/);
  assert.match(adminHtml, /id="clientsPagination"/);
  assert.match(admin, /pageSize: 10/);
  assert.match(admin, /function paginateAdminItems/);
  assert.match(admin, /data-admin-page-size/);
  assert.match(admin, /state\.pageSize = \[10,20,50,100\]/);
});

test("Karyne paginates dashboard pending orders and quick products plus refunds, not only main directories", () => {
  assert.match(adminHtml, /id="pendingPagination"/);
  assert.match(adminHtml, /id="quickPagination"/);
  assert.match(adminHtml, /id="refundsPagination"/);
  assert.match(admin, /const pagePending = paginateAdminItems\(pending,'pending'\)/);
  assert.match(admin, /const pageQuickProducts = paginateAdminItems\(products,'quick'\)/);
  assert.match(admin, /const pageRefunds = paginateAdminItems\(refunds,'refunds'\)/);
});
test("Karyne only marks an exact phone match as an automatically detected duplicate", () => {
  assert.match(admin, /function findPosCustomersByPhone/);
  assert.match(admin, /findPosCustomersByPhone\(rawPhone,country\)/);
  assert.match(admin, /if \(phoneMatches.length === 1\)[\s\S]*selectPosCustomer\(match.id,true,false\)/);
  assert.match(admin, /const duplicateMatches = phoneRaw \? findPosCustomersByPhone\(phoneRaw,countryCode\) : \[\]/);
  assert.match(admin, /data-pos-match-phone/);
});

test("Karyne puts manual POS before the sales history and keeps all page sizes session-scoped", () => {
  const salesView = adminHtml.slice(adminHtml.indexOf('<section class="admin-view" data-view="ventas">'), adminHtml.indexOf('<section class="admin-view" data-view="clientes">'));
  assert.ok(salesView.indexOf('🛒 Punto de venta') < salesView.indexOf('🧾 Historial de ventas'));
  assert.match(admin, /const adminPagination = \{[\s\S]*products:[\s\S]*sales:[\s\S]*clients:/);
  assert.doesNotMatch(admin, /localStorage\.(?:setItem|getItem).*page/i);
});


test("Karyne split payments are stored as separate currency, amount, rate and method rows", () => {
  const paymentMigration = read("LaCocinaDeKaryne/functions/karyneapi/migrations/20261217_multipay_purchases_finance.sql");
  assert.match(paymentMigration, /CREATE TABLE IF NOT EXISTS public\.sale_payments/);
  assert.match(paymentMigration, /CREATE TABLE IF NOT EXISTS public\.order_payments/);
  assert.match(paymentMigration, /payment_method text NOT NULL/);
  assert.match(paymentMigration, /amount_usd numeric/);
  assert.match(api, /async function normalizePaymentSplits/);
  assert.match(api, /paymentSnapshot\(payments,totalUsd\)/);
  assert.match(api, /async function createOrder\(body\)[\s\S]*normalizePaymentSplits\(body\.payments,totalUsd/);
  assert.match(api, /async function manualSale\(body\)[\s\S]*normalizePaymentSplits\(rawPayments,totalUsd/);
  assert.match(api, /INSERT INTO sale_payments/);
  assert.match(api, /INSERT INTO order_payments/);
  assert.match(cloud, /DB\.createPendingOrder[\s\S]*payments: order\.payments \|\| \[\]/);
  assert.match(publicHtml, /id="checkoutPaymentSplits"/);
  assert.match(publicScripts, /async function collectCheckoutPayments/);
  assert.match(publicScripts, /payments,/);
  assert.match(adminHtml, /id="posPaymentRows"/);
  assert.match(admin, /getAdminPaymentComponents\('posPaymentRows'\)/);
  assert.match(adminHtml, /id="confirmPaymentRows"/);
  assert.match(admin, /DB\.confirmPendingOrder\(order\.id, \{ payments \}\)/);
});

test("Karyne purchases preserve quoted currency, increase stock and update weighted average inventory cost", () => {
  const purchaseMigration = read("LaCocinaDeKaryne/functions/karyneapi/migrations/20261217_purchase_cost_original_currency.sql");
  assert.match(purchaseMigration, /unit_cost_currency/);
  assert.match(purchaseMigration, /unit_cost_amount/);
  assert.match(purchaseMigration, /unit_cost_exchange_rate/);
  assert.match(api, /async function createPurchase\(body\)/);
  assert.match(api, /average_cost_usd=CASE[\s\S]*lp\.weighted_cost/);
  assert.match(api, /stock=p\.stock\+lp\.qty/);
  assert.match(api, /unit_cost_currency,unit_cost_amount,unit_cost_exchange_rate/);
  assert.match(api, /movement_type.*'purchase'/);
  assert.match(adminHtml, /id="purchaseCostCurrency"/);
  assert.match(adminHtml, /id="purchaseProductSearch"/);
  assert.match(admin, /DB\.createPurchase\(/);
  assert.match(admin, /unitCostAmount/);
});

test("Karyne finance report separates net sales, cost of goods, expenses and inventory cash flow", () => {
  const migration = read("LaCocinaDeKaryne/functions/karyneapi/migrations/20261217_multipay_purchases_finance.sql");
  assert.match(migration, /CREATE TABLE IF NOT EXISTS public\.expenses/);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS public\.expense_payments/);
  assert.match(api, /async function getFinancialReport\(fromDate,toDate\)/);
  assert.match(api, /costOfGoodsSoldUsd/);
  assert.match(api, /profitIsComplete/);
  assert.match(api, /cashFlowUsd/);
  assert.match(api, /byCustomer:/);
  assert.match(adminHtml, /data-view="reportes"/);
  assert.match(adminHtml, /data-view="finanzas"/);
  assert.match(adminHtml, /id="financeFrom"/);
  assert.match(admin, /DB\.getFinanceReport/);
  assert.match(admin, /Faltan costos históricos/);
  assert.match(admin, /DB\.createExpense\(/);
});

test("Karyne admin supports searchable, sortable purchase and expense history lists", () => {
  assert.match(adminHtml, /id="purchasesSearch"/);
  assert.match(adminHtml, /id="purchasesSort"/);
  assert.match(adminHtml, /id="expensesSearch"/);
  assert.match(adminHtml, /id="purchasesPagination"/);
  assert.match(adminHtml, /id="expensesPagination"/);
  assert.match(admin, /function renderPurchases/);
  assert.match(admin, /function renderExpenses/);
  assert.match(admin, /pagnateAdminItemsForRender/);
});
