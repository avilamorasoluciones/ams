import {
  createHash,
  createHmac,
  pbkdf2 as pbkdf2Callback,
  randomBytes,
  randomUUID,
  timingSafeEqual,
} from 'node:crypto';
import { promisify } from 'node:util';

const pbkdf2 = promisify(pbkdf2Callback);
const BUCKET = 'karyne-images';
const ALLOWED_ORIGINS = new Set([
  'https://avilamorasoluciones.github.io',
  'https://avilamorasoluciones.com',
  'https://www.avilamorasoluciones.com',
]);

let copSpotCache = null;
const COP_SPOT_URL = 'https://api.dolarencolombia.co/v1/spot/latest';
const COP_SPOT_CACHE_MS = 30000;

async function getCopSpotRate() {
  const now = Date.now();
  if (copSpotCache && now - copSpotCache.cachedAt < COP_SPOT_CACHE_MS) return { ...copSpotCache, stale: false };
  try {
    const response = await fetch(COP_SPOT_URL, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) throw new Error('La fuente de cotización no respondió correctamente.');
    const payload = await response.json();
    const rate = Number(payload.precio ?? payload.price ?? payload.rate ?? payload.valor ?? payload.usd_cop);
    if (!Number.isFinite(rate) || rate < 500 || rate > 10000) throw new Error('La cotización recibida no es válida.');
    const rawTimestamp = payload.ts ?? payload.timestamp ?? payload.obtenidoEn ?? payload.updatedAt ?? payload.fecha;
    const timestampNumber = typeof rawTimestamp === 'number' ? rawTimestamp : (/^\\d{10,13}$/.test(String(rawTimestamp || '')) ? Number(rawTimestamp) : null);
    let updatedAt = rawTimestamp == null ? new Date().toISOString() : (timestampNumber !== null
      ? new Date(timestampNumber < 1000000000000 ? timestampNumber * 1000 : timestampNumber).toISOString()
      : new Date(rawTimestamp).toISOString());
    if (!Number.isFinite(Date.parse(updatedAt))) updatedAt = new Date().toISOString();
    const source = String(payload.fuente || payload.source || 'Dólar en Colombia');
    await query('UPDATE business_settings SET cop_rate=$1::numeric WHERE id=1', [rate]);
    copSpotCache = { rate, source, updatedAt, cachedAt: now };
    return { rate, source, updatedAt, stale: false };
  } catch (error) {
    if (copSpotCache?.rate > 0) return { rate: copSpotCache.rate, source: copSpotCache.source, updatedAt: copSpotCache.updatedAt, stale: true };
    const [row] = await query('SELECT cop_rate,updated_at FROM business_settings WHERE id=1 LIMIT 1');
    const savedRate = safeNumber(row?.cop_rate);
    if (savedRate > 0) {
      return {
        rate: savedRate,
        source: 'Última cotización guardada · Dólar en Colombia',
        updatedAt: null,
        stale: true,
      };
    }
    throw Object.assign(new Error('No se pudo consultar la tasa COP y todavía no hay una tasa válida guardada.'), { status: 503 });
  }
}

const roundMoney = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;

async function normalizePaymentSplits(rawPayments,totalUsd,{useConfiguredVes=false,allowEmpty=false,defaultStatus='verified',forceStatus=null}={}) {
  const entries=Array.isArray(rawPayments)?rawPayments:[];
  if(!entries.length) {
    if(allowEmpty) return [];
    throw Object.assign(new Error('Registra al menos un componente de pago.'),{status:400});
  }
  const [settings]=await query('SELECT ves_rate FROM business_settings WHERE id=1 LIMIT 1');
  const configuredVesRate=safeNumber(settings?.ves_rate);
  let copRateInfo=null;
  const hasCop=entries.some(item=>String(item?.currency||'').toUpperCase()==='COP');
  if(hasCop) copRateInfo=await getCopSpotRate();
  const normalized=[];
  for(const entry of entries) {
    const currency=String(entry?.currency||'').toUpperCase();
    const amount=Number(entry?.amount);
    const method=String(entry?.paymentMethod||entry?.method||'').trim().slice(0,120);
    if(!['USD','VES','COP'].includes(currency)||!Number.isFinite(amount)||amount<=0||!method) {
      throw Object.assign(new Error('Revisa la moneda, el importe y el método de cada componente de pago.'),{status:400});
    }
    let exchangeRate=null;
    if(currency==='VES') {
      exchangeRate=useConfiguredVes?configuredVesRate:(Number(entry?.exchangeRate)>0?Number(entry.exchangeRate):configuredVesRate);
      if(!Number.isFinite(exchangeRate)||exchangeRate<=0) throw Object.assign(new Error('Configura una tasa VES válida antes de registrar este pago.'),{status:400});
    } else if(currency==='COP') {
      exchangeRate=copRateInfo?.rate||0;
      if(!Number.isFinite(exchangeRate)||exchangeRate<=0) throw Object.assign(new Error('No se pudo obtener una tasa COP válida.'),{status:503});
    }
    const amountUsd=roundMoney(currency==='USD'?amount:amount/exchangeRate);
    if(amountUsd<=0) throw Object.assign(new Error('Uno de los componentes es demasiado pequeño para convertirse a USD.'),{status:400});
    const requestedStatus=String(entry?.paymentStatus||entry?.status||defaultStatus).toLowerCase();
    const paymentStatus=forceStatus||(requestedStatus==='reported'&&defaultStatus!=='reported'?'pending':requestedStatus);
    if(!['reported','pending','verified','rejected'].includes(paymentStatus)) throw Object.assign(new Error('El estado de uno de los pagos no es válido.'),{status:400});
    normalized.push({
      currency,amount:roundMoney(amount),exchangeRate,amountUsd,paymentMethod:method,paymentStatus,
      reference:String(entry?.reference||entry?.paymentReference||'').trim().slice(0,160),
      bankName:String(entry?.bankName||entry?.bank||'').trim().slice(0,120),
      payerName:String(entry?.payerName||'').trim().slice(0,120),
      note:String(entry?.note||entry?.notes||'').trim().slice(0,500),
    });
  }
  const sum=roundMoney(normalized.reduce((total,item)=>total+item.amountUsd,0));
  if(Math.abs(sum-roundMoney(totalUsd))>0.02) throw Object.assign(new Error('Los componentes de pago equivalen a '+sum.toFixed(2)+' USD, pero el total debe ser '+roundMoney(totalUsd).toFixed(2)+' USD. Ajusta los importes o las tasas.'),{status:400});
  return normalized;
}
function paymentSnapshot(payments,totalUsd) {
  if(payments.length===1) {
    const payment=payments[0];
    return {currency:payment.currency,exchangeRate:payment.exchangeRate,paidTotal:payment.amount};
  }
  return {currency:'MIXED',exchangeRate:null,paidTotal:roundMoney(totalUsd)};
}

function paymentRowsJson(payments) {
  return JSON.stringify(payments.map(item=>({
    currency:item.currency,amount:item.amount,exchange_rate:item.exchangeRate,
    amount_usd:item.amountUsd,payment_method:item.paymentMethod,
    payment_status:item.paymentStatus||'verified',payment_reference:item.reference||'',
    bank_name:item.bankName||'',payer_name:item.payerName||'',note:item.note||'',
  })));
}


const DEFAULT_CONFIG = {
  businessName: 'La Cocina de Karyne',
  whatsapp: '',
  heroText: 'Bienvenido a La Cocina de Karyne',
  heroSubtext: 'Comida casera preparada con amor, directo a tu mesa.',
  aboutText: '',
  deliveryDate: '',
  vesRate: 0,
  copRate: 0,
  paymentMethods: ['Efectivo', 'Transferencia'],
  logo: '',
  logoKey: '',
};

const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', ...headers },
});
const text = (message, status = 200, headers = {}) => new Response(message, { status, headers });
const trimSlash = (value) => String(value || '').replace(/\/+$/, '');
const digits = (value) => {
  let out = String(value || '').replace(/\D/g, '');
  if (out.startsWith('00')) out = out.slice(2);
  if (out.startsWith('593') && out.length >= 11) return out;
  if (out.startsWith('57') && out.length === 12) return out;
  if (out.startsWith('58') && out.length === 12) return out;
  if (out.startsWith('1') && out.length === 11) return out;
  if (out.length === 11 && out.startsWith('0')) {
    const national = out.slice(1);
    if (/^4(?:12|14|16|24|26)\d{7}$/.test(national)) return '58' + national;
    if (/^9\d{8}$/.test(national)) return '593' + national;
    out = national;
  }
  if (out.length === 10 && /^3\d{9}$/.test(out)) return '57' + out;
  if (out.length === 10 && /^4(?:12|14|16|24|26)\d{7}$/.test(out)) return '58' + out;
  return out;
};
const toIso = (value) => value ? new Date(value).toISOString() : null;
const epoch = (value) => value ? new Date(value).getTime() : 0;
const safeNumber = (value) => Number(value || 0);
const pgUuidArray = (values) => `{${values.map((value) => String(value)).join(',')}}`;
const pgTextArray = (values) => `{${values.map((value) => `\"${String(value).replace(/\\/g, '\\\\').replace(/\"/g, '\\\"')}\"`).join(',')}}`;
const asObject = (value) => value && typeof value === 'object' && !Array.isArray(value) ? value : {};

function corsHeaders(request) {
  const origin = request.headers.get('origin') || '';
  const allowed = ALLOWED_ORIGINS.has(origin) ? origin : 'https://avilamorasoluciones.github.io';
  return {
    'access-control-allow-origin': allowed,
    'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    'access-control-allow-headers': 'Content-Type,Authorization',
    'access-control-max-age': '86400',
    'vary': 'Origin',
  };
}

function pgValue(value, oid) {
  if (value === null || value === undefined) return null;
  switch (Number(oid)) {
    case 16: return value === true || value === 't' || value === 'true';
    case 20: case 21: case 23: case 700: case 701: case 1700:
      return Number(value);
    case 114: case 3802:
      try { return JSON.parse(value); } catch { return value; }
    default: return value;
  }
}

function parseResult(result) {
  const fields = Array.isArray(result?.fields) ? result.fields : [];
  const rows = Array.isArray(result?.rows) ? result.rows : [];
  return rows.map((row) => Object.fromEntries(fields.map((field, index) => [
    field.name,
    pgValue(row[index], field.dataTypeID),
  ])));
}

async function databaseRequest(queryOrQueries, params = []) {
  const connectionString = process.env.DATABASE_URL || process.env.DATABASE_URL_UNPOOLED;
  if (!connectionString) throw new Error('Neon no inyectó DATABASE_URL en la función.');
  const dbUrl = new URL(connectionString);
  const endpoint = `https://${dbUrl.hostname}${dbUrl.port && dbUrl.port !== '5432' ? `:${dbUrl.port}` : ''}/sql`;
  const isBatch = Array.isArray(queryOrQueries);
  const body = isBatch
    ? { queries: queryOrQueries.map((item) => ({ query: item.query, params: item.params || [] })) }
    : { query: queryOrQueries, params };
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Neon-Connection-String': connectionString,
      'Neon-Raw-Text-Output': 'true',
      'Neon-Array-Mode': 'true',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = payload.message || payload.error || `Neon SQL respondió HTTP ${response.status}.`;
    const error = new Error(detail);
    error.status = response.status;
    throw error;
  }
  if (isBatch) {
    if (!Array.isArray(payload.results)) throw new Error('Neon devolvió una respuesta de transacción no reconocida.');
    return payload.results.map(parseResult);
  }
  return parseResult(payload);
}
const query = (sql, params = []) => databaseRequest(sql, params);
const transaction = (queries) => databaseRequest(queries);

function publicObjectUrl(key) {
  const endpoint = trimSlash(process.env.AWS_ENDPOINT_URL_S3);
  if (!endpoint || !key) return '';
  const encoded = String(key).split('/').map(encodeURIComponent).join('/');
  return `${endpoint}/${BUCKET}/${encoded}`;
}

function configFromRow(row) {
  if (!row) return { ...DEFAULT_CONFIG };
  const logoKey = row.logo_key || '';
  return {
    businessName: row.business_name || DEFAULT_CONFIG.businessName,
    whatsapp: row.whatsapp || '',
    heroText: row.hero_text || DEFAULT_CONFIG.heroText,
    heroSubtext: row.hero_subtext || DEFAULT_CONFIG.heroSubtext,
    aboutText: row.about_text || '',
    deliveryDate: row.delivery_date ? String(row.delivery_date).slice(0, 10) : '',
    vesRate: safeNumber(row.ves_rate),
    copRate: safeNumber(row.cop_rate),
    paymentMethods: Array.isArray(row.payment_methods_json) && row.payment_methods_json.length ? row.payment_methods_json : DEFAULT_CONFIG.paymentMethods,
    logo: publicObjectUrl(logoKey),
    logoKey,
  };
}

async function getConfig() {
  const [row] = await query('SELECT *,to_json(payment_methods) AS payment_methods_json FROM business_settings WHERE id = 1 LIMIT 1');
  return configFromRow(row);
}

async function getProducts({ activeOnly = false } = {}) {
  const products = await query(
    `SELECT id, name, description, price, stock, category, active,
            has_variants AS "hasVariants", created_at AS "createdAt"
       FROM products
      ${activeOnly ? 'WHERE active = true' : ''}
      ORDER BY created_at DESC`,
  );
  if (!products.length) return [];
  const ids = products.map((item) => item.id);
  const images = await query(
    `SELECT product_id AS "productId", object_key AS key, variant_name AS "variantName",
            mime_type AS "mimeType", size_bytes AS size, sort_order AS "sortOrder"
       FROM product_images WHERE product_id = ANY($1::uuid[])
      ORDER BY sort_order, created_at`,
    [pgUuidArray(ids)],
  );
  const grouped = new Map();
  for (const item of images) {
    if (!grouped.has(item.productId)) grouped.set(item.productId, []);
    grouped.get(item.productId).push({
      key: item.key,
      url: publicObjectUrl(item.key),
      variantName: item.variantName || '',
      mimeType: item.mimeType || '',
      size: safeNumber(item.size),
    });
  }
  return products.map((item) => ({
    id: item.id,
    name: item.name,
    description: item.description || '',
    price: safeNumber(item.price),
    stock: safeNumber(item.stock),
    category: item.category || '',
    active: !!item.active,
    hasVariants: !!item.hasVariants,
    images: grouped.get(item.id) || [],
  }));
}

function mapCustomer(row) {
  const nameParts = String(row.name || '').trim().split(/\s+/).filter(Boolean);
  return {
    id: row.id,
    name: row.name || '',
    firstName: row.first_name || nameParts[0] || '',
    lastName: row.last_name || nameParts.slice(1).join(' '),
    phone: row.phone || '',
    phones: Array.isArray(row.phones) ? row.phones : [],
    address: row.address || '',
    delivery: row.delivery || '',
    deliveryTime: row.delivery_time || '',
    payment: row.payment || '',
    paymentPreferences: Array.isArray(row.payment_preferences) ? row.payment_preferences : [],
    preferredCurrencies: Array.isArray(row.preferred_currencies) ? row.preferred_currencies : [],
    totalSpent: safeNumber(row.total_spent),
    orderCount: safeNumber(row.order_count),
    lastOrder: epoch(row.last_order_at),
    lastOrderSubmittedAt: epoch(row.last_order_submitted_at),
    createdAt: epoch(row.created_at),
  };
}
function mapItem(row) {
  return {
    itemId: row.itemId || row.id || null,
    productId: row.product_id || null,
    name: row.product_name_snapshot || '',
    qty: safeNumber(row.quantity),
    price: safeNumber(row.unit_price),
    unitCostUsd: row.unitCostUsd == null ? null : safeNumber(row.unitCostUsd),
    unitCostStatus:row.unitCostStatus||'unknown',
    variantName: row.variant_name || '',
  };
}
function mapCustomerSnapshot(row) {
  return {
    id: row.customer_id || null,
    name: row.customer_name_snapshot || '',
    firstName: row.first_name || '',
    lastName: row.last_name || '',
    phone: row.customer_phone_snapshot || '',
    address: row.address || '',
    delivery: row.delivery || '',
    deliveryTime: row.delivery_time || '',
    payment: row.payment || '',
  };
}


async function createPurchase(body) {
  const supplierName=String(body.supplierName||'').trim().slice(0,180);
  const reference=String(body.reference||'').trim().slice(0,120);
  const notes=String(body.notes||'').trim().slice(0,2000);
  const purchasedAt=body.purchasedAt?new Date(body.purchasedAt):new Date();
  const incoming=Array.isArray(body.items)?body.items:[];
  const costCurrency=String(body.costCurrency||'USD').toUpperCase();
  const extraChargeLabel=String(body.extraChargeLabel||'').trim().slice(0,120);
  const extraChargeAmount=Number(body.extraChargeAmount??0);
  const extraChargeCurrency=String(body.extraChargeCurrency||'USD').toUpperCase();
  if(!incoming.length||!Number.isFinite(purchasedAt.getTime())||!['USD','VES','COP'].includes(costCurrency)) {
    throw Object.assign(new Error('Completa la fecha, la moneda del costo y agrega al menos un producto.'),{status:400});
  }
  let costRate=null;
  if(costCurrency==='VES') {
    const [settings]=await query('SELECT ves_rate FROM business_settings WHERE id=1 LIMIT 1');
    costRate=Number(body.costExchangeRate)||safeNumber(settings?.ves_rate);
    if(!Number.isFinite(costRate)||costRate<=0)throw Object.assign(new Error('Configura una tasa VES válida para convertir los costos de compra.'),{status:400});
  } else if(costCurrency==='COP') {
    const spot=await getCopSpotRate();
    costRate=spot.rate;
  }
  const items=incoming.map(item=>{
    const amount=Number(item.unitCostAmount??item.unitCostUsd);
    const unitCostUsd=costCurrency==='USD'?amount:amount/costRate;
    return {
      product_id:String(item.productId||''),
      qty:Math.floor(Number(item.qty)||0),
      unit_cost_amount:amount,
      unit_cost_currency:costCurrency,
      unit_cost_exchange_rate:costRate,
      unit_cost_usd:unitCostUsd,
    };
  });
  if(items.some(item=>!/^[0-9a-f-]{36}$/i.test(item.product_id)||item.qty<=0||
      !Number.isFinite(item.unit_cost_amount)||item.unit_cost_amount<0||
      !Number.isFinite(item.unit_cost_usd)||item.unit_cost_usd<0)) {
    throw Object.assign(new Error('La compra contiene un producto, cantidad o costo inválido.'),{status:400});
  }
  const itemsSubtotalUsd=roundMoney(items.reduce((sum,item)=>sum+item.qty*item.unit_cost_usd,0));
  if(itemsSubtotalUsd<=0)throw Object.assign(new Error('El costo de los productos de la compra debe ser mayor que cero.'),{status:400});
  if(!Number.isFinite(extraChargeAmount)||extraChargeAmount<0||!['USD','VES','COP'].includes(extraChargeCurrency)) {
    throw Object.assign(new Error('Revisa el importe y la moneda del cargo adicional.'),{status:400});
  }
  let extraChargeExchangeRate=null,extraChargeUsd=0;
  if(extraChargeAmount>0) {
    if(!extraChargeLabel)throw Object.assign(new Error('Indica el concepto del cargo adicional o deja su importe en cero.'),{status:400});
    if(extraChargeCurrency==='USD') {
      extraChargeUsd=roundMoney(extraChargeAmount);
    } else if(extraChargeCurrency==='VES') {
      const [settings]=await query('SELECT ves_rate FROM business_settings WHERE id=1 LIMIT 1');
      extraChargeExchangeRate=Number(body.extraChargeExchangeRate)||safeNumber(settings?.ves_rate);
      if(!Number.isFinite(extraChargeExchangeRate)||extraChargeExchangeRate<=0) {
        throw Object.assign(new Error('Configura una tasa VES válida para convertir el cargo adicional.'),{status:400});
      }
      extraChargeUsd=roundMoney(extraChargeAmount/extraChargeExchangeRate);
    } else {
      const spot=await getCopSpotRate();
      extraChargeExchangeRate=spot.rate;
      extraChargeUsd=roundMoney(extraChargeAmount/extraChargeExchangeRate);
    }
    if(extraChargeUsd<=0)throw Object.assign(new Error('El cargo adicional es demasiado pequeño para convertirse a USD.'),{status:400});
  }
  const totalUsd=roundMoney(itemsSubtotalUsd+extraChargeUsd);
  const payments=await normalizePaymentSplits(body.payments,totalUsd,{defaultStatus:'verified'});
  const [row]=await query(
    `WITH incoming AS MATERIALIZED (
       SELECT * FROM jsonb_to_recordset($1::jsonb) AS x(
         product_id uuid,qty int,unit_cost_usd numeric,
         unit_cost_amount numeric,unit_cost_currency text,unit_cost_exchange_rate numeric
       )
     ), grouped_base AS MATERIALIZED (
       SELECT product_id,SUM(qty)::int AS qty,SUM(qty*unit_cost_usd)::numeric AS base_cost_total
         FROM incoming GROUP BY product_id
     ), item_totals AS MATERIALIZED (
       SELECT SUM(base_cost_total)::numeric AS base_total FROM grouped_base
     ), grouped AS MATERIALIZED (
       SELECT gb.product_id,gb.qty,
              (gb.base_cost_total+CASE WHEN $12::numeric>0 THEN $12::numeric*gb.base_cost_total/NULLIF(it.base_total,0) ELSE 0 END)::numeric AS cost_total,
              ((gb.base_cost_total+CASE WHEN $12::numeric>0 THEN $12::numeric*gb.base_cost_total/NULLIF(it.base_total,0) ELSE 0 END)/NULLIF(gb.qty,0))::numeric AS weighted_cost
         FROM grouped_base gb CROSS JOIN item_totals it
     ), locked_products AS MATERIALIZED (
       SELECT p.id,p.name,p.stock,p.average_cost_usd,p.cost_basis_status,g.qty,g.cost_total,g.weighted_cost
         FROM products p JOIN grouped g ON g.product_id=p.id
        ORDER BY p.id FOR UPDATE OF p
     ), validation AS (
       SELECT COUNT(*)=(SELECT COUNT(*) FROM grouped) AND COUNT(*)>0 AS valid FROM locked_products
     ), supplier_upsert AS (
       INSERT INTO suppliers(name) SELECT $2 WHERE NULLIF($2,'') IS NOT NULL
       ON CONFLICT ((lower(trim(name)))) DO UPDATE SET updated_at=now()
       RETURNING id
     ), supplier_ref AS (
       SELECT id FROM supplier_upsert
       UNION ALL
       SELECT id FROM suppliers WHERE NULLIF($2,'') IS NOT NULL AND lower(trim(name))=lower(trim($2))
       LIMIT 1
     ), new_purchase AS (
       INSERT INTO purchases(
         supplier_id,supplier_name_snapshot,reference,notes,total_usd,purchased_at,
         extra_charge_label,extra_charge_amount,extra_charge_currency,extra_charge_exchange_rate,extra_charge_usd
       )
       SELECT (SELECT id FROM supplier_ref),$2,$3,$4,$5,$6::timestamptz,$8,$9,$10,$11,$12
        WHERE (SELECT valid FROM validation)
       RETURNING id,total_usd
     ), new_items AS (
       INSERT INTO purchase_items(
         purchase_id,product_id,product_name_snapshot,quantity,unit_cost_usd,line_total_usd,
         unit_cost_currency,unit_cost_amount,unit_cost_exchange_rate
       )
       SELECT np.id,i.product_id,lp.name,i.qty,i.unit_cost_usd,ROUND(i.qty*i.unit_cost_usd,2),
              i.unit_cost_currency,i.unit_cost_amount,i.unit_cost_exchange_rate
         FROM new_purchase np CROSS JOIN incoming i JOIN locked_products lp ON lp.id=i.product_id
       RETURNING id
     ), updated_products AS (
       UPDATE products p SET
         stock=p.stock+lp.qty,
         average_cost_usd=CASE
           WHEN p.stock=0 THEN lp.weighted_cost
           WHEN p.average_cost_usd IS NULL THEN lp.weighted_cost
           ELSE ((p.stock*p.average_cost_usd)+lp.cost_total)/NULLIF(p.stock+lp.qty,0)
         END,
         cost_basis_status=CASE
           WHEN p.stock=0 THEN 'known'
           WHEN p.average_cost_usd IS NULL THEN 'estimated'
           ELSE p.cost_basis_status
         END,
         updated_at=now()
        FROM locked_products lp,new_purchase np
        WHERE p.id=lp.id
       RETURNING p.id,p.name,lp.qty
     ), movements AS (
       INSERT INTO inventory_movements(product_id,product_name_snapshot,quantity_change,movement_type,source_type,source_id)
       SELECT up.id,up.name,up.qty,'purchase','purchase',np.id
         FROM updated_products up CROSS JOIN new_purchase np
       ON CONFLICT(source_type,source_id,product_id) DO NOTHING
       RETURNING id
     ), payment_input AS (
       SELECT * FROM jsonb_to_recordset($7::jsonb) AS p(currency text,amount numeric,exchange_rate numeric,amount_usd numeric,payment_method text,payment_status text,payment_reference text,bank_name text,payer_name text,note text)
     ), new_payments AS (
       INSERT INTO purchase_payments(purchase_id,currency,amount,exchange_rate,amount_usd,payment_method,payment_status,payment_reference,bank_name,payer_name,note,verified_at)
       SELECT np.id,p.currency,p.amount,p.exchange_rate,p.amount_usd,p.payment_method,p.payment_status,
                p.payment_reference,p.bank_name,p.payer_name,p.note,CASE WHEN p.payment_status='verified' THEN now() END
         FROM new_purchase np CROSS JOIN payment_input p
       RETURNING id
     )
     SELECT (SELECT valid FROM validation) AS valid,(SELECT id FROM new_purchase) AS id,(SELECT total_usd FROM new_purchase) AS total_usd`,
    [JSON.stringify(items),supplierName,reference,notes,totalUsd,purchasedAt.toISOString(),paymentRowsJson(payments),
     extraChargeLabel,extraChargeAmount,extraChargeCurrency,extraChargeExchangeRate,extraChargeUsd],
  );
  if(!row?.valid||!row.id)throw Object.assign(new Error('No se pudo registrar la compra. Comprueba que todos los productos sigan existiendo.'),{status:409});
  return {
    id:row.id,totalUsd:safeNumber(row.total_usd),supplierName,costCurrency,costExchangeRate:costRate,payments,
    extraCharge:{label:extraChargeLabel,amount:extraChargeAmount,currency:extraChargeCurrency,exchangeRate:extraChargeExchangeRate,amountUsd:extraChargeUsd}
  };
}

async function createExpense(body) {
  const title=String(body.title||'').trim().slice(0,180);
  const category=String(body.category||'Otros').trim().slice(0,100)||'Otros';
  const notes=String(body.notes||'').trim().slice(0,2000);
  const spentAt=body.spentAt?new Date(body.spentAt):new Date();
  if(!title||!Number.isFinite(spentAt.getTime())) throw Object.assign(new Error('Indica el concepto y una fecha válida para el gasto.'),{status:400});
  const payments=Array.isArray(body.payments)?body.payments:[];
  const totalUsd=roundMoney(payments.reduce((sum,item)=>{
    const amount=Number(item?.amount),currency=String(item?.currency||'').toUpperCase(),rate=Number(item?.exchangeRate);
    if(currency==='USD') return sum+(Number.isFinite(amount)?amount:0);
    return sum+(Number.isFinite(amount)&&Number.isFinite(rate)&&rate>0?amount/rate:0);
  },0));
  const normalized=await normalizePaymentSplits(payments,totalUsd,{defaultStatus:'verified'});
  const [row]=await query(
    `WITH new_expense AS (
       INSERT INTO expenses(title,category,notes,total_usd,spent_at)
       VALUES($1,$2,$3,$4,$5::timestamptz)
       RETURNING id,total_usd
     ), payment_input AS (
       SELECT * FROM jsonb_to_recordset($6::jsonb) AS p(currency text,amount numeric,exchange_rate numeric,amount_usd numeric,payment_method text,payment_status text,payment_reference text,bank_name text,payer_name text,note text)
     ), new_payments AS (
       INSERT INTO expense_payments(expense_id,currency,amount,exchange_rate,amount_usd,payment_method,payment_status,payment_reference,bank_name,payer_name,note,verified_at)
       SELECT e.id,p.currency,p.amount,p.exchange_rate,p.amount_usd,p.payment_method,p.payment_status,
                p.payment_reference,p.bank_name,p.payer_name,p.note,CASE WHEN p.payment_status='verified' THEN now() END
         FROM new_expense e CROSS JOIN payment_input p
       RETURNING id
     )
     SELECT id,total_usd FROM new_expense`,
    [title,category,notes,totalUsd,spentAt.toISOString(),paymentRowsJson(normalized)],
  );
  return {id:row.id,totalUsd:safeNumber(row.total_usd),payments:normalized};
}


async function getFinancialReport(fromDate,toDate) {
  const from=String(fromDate||'').trim(),to=String(toDate||'').trim();
  if(!/^\d{4}-\d{2}-\d{2}$/.test(from)||!/^\d{4}-\d{2}-\d{2}$/.test(to)||from>to) {
    throw Object.assign(new Error('Selecciona un período de fechas válido.'),{status:400});
  }
  // Los filtros se calculan con días calendario de Bogotá, no con la zona horaria del servidor.
  const range=[from,to];
  const startAt="($1::date::timestamp AT TIME ZONE 'America/Bogota')";
  const endAt="(($2::date + INTERVAL '1 day') AT TIME ZONE 'America/Bogota')";
  const salePeriod="s.created_at >= "+startAt+" AND s.created_at < "+endAt;
  const results=await transaction([
    {query:`WITH period_sales AS (
       SELECT s.id,s.total FROM sales s
        WHERE s.status='confirmed' AND ${salePeriod}
     ), cost AS (
       SELECT si.sale_id,
              SUM(si.quantity*si.unit_cost_usd) FILTER(WHERE si.unit_cost_usd IS NOT NULL AND si.unit_cost_status='known') AS known_cogs,
              SUM(si.quantity*si.unit_cost_usd) FILTER(WHERE si.unit_cost_usd IS NOT NULL AND si.unit_cost_status='estimated') AS estimated_cogs,
              COUNT(*) FILTER(WHERE si.unit_cost_usd IS NULL OR si.unit_cost_status='unknown') AS unknown_lines,
              COUNT(*) FILTER(WHERE si.unit_cost_status='estimated') AS estimated_lines
         FROM sale_items si JOIN period_sales ps ON ps.id=si.sale_id GROUP BY si.sale_id
     )
     SELECT COALESCE(SUM(ps.total),0) AS gross_sales_usd,
            COALESCE(SUM(COALESCE(c.known_cogs,0)),0) AS known_cogs_usd,
            COALESCE(SUM(COALESCE(c.estimated_cogs,0)),0) AS estimated_cogs_usd,
            COALESCE(SUM(COALESCE(c.unknown_lines,0)),0)::int AS unknown_cost_lines,
            COALESCE(SUM(COALESCE(c.estimated_lines,0)),0)::int AS estimated_cost_lines,
            COUNT(*)::int AS sales_count
       FROM period_sales ps LEFT JOIN cost c ON c.sale_id=ps.id`,params:range},
    {query:`SELECT COALESCE(SUM(refund_amount_usd),0) AS refunds_usd,COUNT(*)::int AS refunds_count
       FROM sale_refunds
      WHERE status='completed'
        AND completed_at >= ${startAt} AND completed_at < ${endAt}`,params:range},
    {query:`SELECT COALESCE(SUM(total_usd),0) AS expenses_usd,COUNT(*)::int AS expenses_count
       FROM expenses
      WHERE status='confirmed'
        AND spent_at >= ${startAt} AND spent_at < ${endAt}`,params:range},
    {query:`SELECT COALESCE(SUM(total_usd),0) AS purchases_usd,COUNT(*)::int AS purchases_count,
              COALESCE(SUM(extra_charge_usd),0) AS extra_charges_usd,
              COUNT(*) FILTER(WHERE extra_charge_usd>0)::int AS extra_charge_count
       FROM purchases
      WHERE status='confirmed'
        AND purchased_at >= ${startAt} AND purchased_at < ${endAt}`,params:range},
    {query:`SELECT sp.currency,sp.payment_status,SUM(sp.amount) AS amount,SUM(sp.amount_usd) AS amount_usd,
                   COUNT(DISTINCT sp.sale_id)::int AS sales_count
       FROM sale_payments sp JOIN sales s ON s.id=sp.sale_id
      WHERE s.status='confirmed' AND ${salePeriod}
      GROUP BY sp.currency,sp.payment_status ORDER BY sp.currency,sp.payment_status`,params:range},
    {query:`WITH period_sales AS (
         SELECT s.id,s.customer_id,s.source,s.total
           FROM sales s
          WHERE s.status='confirmed' AND ${salePeriod}
       ), customer_sales AS (
         SELECT COALESCE(ps.customer_id::text,'unassigned:'||ps.source) AS customer_key,
                ps.customer_id,
                COALESCE(MAX(c.name),CASE WHEN BOOL_OR(ps.source='manual') THEN 'Venta manual sin cliente' ELSE 'Cliente no identificado' END) AS customer_name,
                COUNT(*)::int AS sales_count,SUM(ps.total) AS gross_sales_usd
           FROM period_sales ps LEFT JOIN customers c ON c.id=ps.customer_id
          GROUP BY COALESCE(ps.customer_id::text,'unassigned:'||ps.source),ps.customer_id
       ), customer_payments AS (
         SELECT COALESCE(ps.customer_id::text,'unassigned:'||ps.source) AS customer_key,
                SUM(sp.amount_usd) FILTER(WHERE sp.payment_status='verified') AS collected_usd,
                SUM(sp.amount_usd) FILTER(WHERE sp.payment_status='pending') AS pending_usd,
                SUM(sp.amount_usd) FILTER(WHERE sp.payment_status='rejected') AS rejected_usd,
                SUM(sp.amount) FILTER(WHERE sp.currency='USD' AND sp.payment_status='verified') AS received_usd,
                SUM(sp.amount) FILTER(WHERE sp.currency='VES' AND sp.payment_status='verified') AS received_ves,
                SUM(sp.amount) FILTER(WHERE sp.currency='COP' AND sp.payment_status='verified') AS received_cop
           FROM period_sales ps JOIN sale_payments sp ON sp.sale_id=ps.id
          GROUP BY COALESCE(ps.customer_id::text,'unassigned:'||ps.source)
       ), customer_refunds AS (
         SELECT COALESCE(s.customer_id::text,'unassigned:'||s.source) AS customer_key,
                COALESCE(MAX(c.name),CASE WHEN BOOL_OR(s.source='manual') THEN 'Venta manual sin cliente' ELSE 'Cliente no identificado' END) AS customer_name,
                SUM(r.refund_amount_usd) AS refunded_usd
           FROM sale_refunds r JOIN sales s ON s.id=r.sale_id
           LEFT JOIN customers c ON c.id=s.customer_id
          WHERE r.status='completed' AND r.completed_at >= ${startAt} AND r.completed_at < ${endAt}
          GROUP BY COALESCE(s.customer_id::text,'unassigned:'||s.source)
       ), customer_keys AS (
         SELECT customer_key FROM customer_sales
         UNION SELECT customer_key FROM customer_refunds
       )
       SELECT k.customer_key AS customer_id,
              COALESCE(cs.customer_name,cr.customer_name,'Cliente no identificado') AS customer_name,
              COALESCE(cs.sales_count,0)::int AS sales_count,
              COALESCE(cs.gross_sales_usd,0) AS gross_sales_usd,
              COALESCE(cr.refunded_usd,0) AS refunded_usd,
              COALESCE(cp.collected_usd,0) AS collected_usd,
              COALESCE(cp.pending_usd,0) AS pending_usd,
              COALESCE(cp.rejected_usd,0) AS rejected_usd,
              COALESCE(cp.received_usd,0) AS received_usd,
              COALESCE(cp.received_ves,0) AS received_ves,
              COALESCE(cp.received_cop,0) AS received_cop
         FROM customer_keys k
         LEFT JOIN customer_sales cs ON cs.customer_key=k.customer_key
         LEFT JOIN customer_payments cp ON cp.customer_key=k.customer_key
         LEFT JOIN customer_refunds cr ON cr.customer_key=k.customer_key
        ORDER BY COALESCE(cp.collected_usd,0) DESC,COALESCE(cs.gross_sales_usd,0) DESC`,params:range},
    {query:`SELECT COALESCE(SUM(sp.amount_usd),0) AS sales_cash_in_usd
       FROM sale_payments sp JOIN sales s ON s.id=sp.sale_id
      WHERE s.status='confirmed' AND sp.payment_status='verified' AND ${salePeriod}`,params:range},
    {query:`SELECT COALESCE(SUM(pp.amount_usd) FILTER(WHERE pp.payment_status='verified'),0) AS purchase_cash_out_usd,
              COALESCE(SUM(pp.amount_usd) FILTER(WHERE pp.payment_status='pending'),0) AS purchase_cash_out_pending_usd,
              COALESCE(SUM(pp.amount_usd) FILTER(WHERE pp.payment_status='rejected'),0) AS purchase_cash_out_rejected_usd
       FROM purchase_payments pp JOIN purchases p ON p.id=pp.purchase_id
      WHERE p.status='confirmed'
        AND p.purchased_at >= ${startAt} AND p.purchased_at < ${endAt}`,params:range},
    {query:`SELECT COALESCE(SUM(ep.amount_usd) FILTER(WHERE ep.payment_status='verified'),0) AS expense_cash_out_usd,
              COALESCE(SUM(ep.amount_usd) FILTER(WHERE ep.payment_status='pending'),0) AS expense_cash_out_pending_usd,
              COALESCE(SUM(ep.amount_usd) FILTER(WHERE ep.payment_status='rejected'),0) AS expense_cash_out_rejected_usd
       FROM expense_payments ep JOIN expenses e ON e.id=ep.expense_id
      WHERE e.status='confirmed'
        AND e.spent_at >= ${startAt} AND e.spent_at < ${endAt}`,params:range},
    {query:`WITH calendar AS (
         SELECT generate_series($1::date,$2::date,INTERVAL '1 day')::date AS day
       ), period_sales AS (
         SELECT s.id,s.total,(s.created_at AT TIME ZONE 'America/Bogota')::date AS day
           FROM sales s
          WHERE s.status='confirmed' AND ${salePeriod}
       ), cost_by_sale AS (
         SELECT si.sale_id,
                SUM(si.quantity*si.unit_cost_usd) FILTER(WHERE si.unit_cost_usd IS NOT NULL AND si.unit_cost_status IN ('known','estimated')) AS cogs
           FROM sale_items si JOIN period_sales ps ON ps.id=si.sale_id GROUP BY si.sale_id
       ), sales_by_day AS (
         SELECT ps.day,SUM(ps.total) AS gross_sales_usd,COUNT(*)::int AS sales_count,
                SUM(COALESCE(c.cogs,0)) AS cost_of_goods_sold_usd
           FROM period_sales ps LEFT JOIN cost_by_sale c ON c.sale_id=ps.id
          GROUP BY ps.day
       ), refunds_by_day AS (
         SELECT (r.completed_at AT TIME ZONE 'America/Bogota')::date AS day,
                SUM(r.refund_amount_usd) AS refunds_usd
           FROM sale_refunds r
          WHERE r.status='completed' AND r.completed_at >= ${startAt} AND r.completed_at < ${endAt}
          GROUP BY (r.completed_at AT TIME ZONE 'America/Bogota')::date
       ), expenses_by_day AS (
         SELECT (e.spent_at AT TIME ZONE 'America/Bogota')::date AS day,SUM(e.total_usd) AS expenses_usd
           FROM expenses e
          WHERE e.status='confirmed' AND e.spent_at >= ${startAt} AND e.spent_at < ${endAt}
          GROUP BY (e.spent_at AT TIME ZONE 'America/Bogota')::date
       ), purchases_by_day AS (
         SELECT (p.purchased_at AT TIME ZONE 'America/Bogota')::date AS day,SUM(p.total_usd) AS purchases_usd
           FROM purchases p
          WHERE p.status='confirmed' AND p.purchased_at >= ${startAt} AND p.purchased_at < ${endAt}
          GROUP BY (p.purchased_at AT TIME ZONE 'America/Bogota')::date
       )
       SELECT to_char(cal.day,'YYYY-MM-DD') AS day,
              COALESCE(sd.gross_sales_usd,0) AS gross_sales_usd,
              COALESCE(rd.refunds_usd,0) AS refunds_usd,
              COALESCE(sd.gross_sales_usd,0)-COALESCE(rd.refunds_usd,0) AS net_sales_usd,
              COALESCE(sd.cost_of_goods_sold_usd,0) AS cost_of_goods_sold_usd,
              COALESCE(ed.expenses_usd,0) AS expenses_usd,
              COALESCE(pd.purchases_usd,0) AS purchases_usd,
              COALESCE(sd.sales_count,0)::int AS sales_count
         FROM calendar cal
         LEFT JOIN sales_by_day sd ON sd.day=cal.day
         LEFT JOIN refunds_by_day rd ON rd.day=cal.day
         LEFT JOIN expenses_by_day ed ON ed.day=cal.day
         LEFT JOIN purchases_by_day pd ON pd.day=cal.day
        ORDER BY cal.day`,params:range},
    {query:`SELECT si.product_name_snapshot AS product_name,si.variant_name,
                   COALESCE(p.category,'') AS category,
                   SUM(si.quantity)::int AS quantity_sold,
                   SUM(si.line_total) AS gross_sales_usd
       FROM sale_items si JOIN sales s ON s.id=si.sale_id
       LEFT JOIN products p ON p.id=si.product_id
      WHERE s.status='confirmed' AND ${salePeriod}
      GROUP BY si.product_name_snapshot,si.variant_name,COALESCE(p.category,'')
      ORDER BY quantity_sold DESC,gross_sales_usd DESC
      LIMIT 10`,params:range},
    {query:`SELECT category,SUM(total_usd) AS amount_usd,COUNT(*)::int AS expenses_count
       FROM expenses
      WHERE status='confirmed' AND spent_at >= ${startAt} AND spent_at < ${endAt}
      GROUP BY category ORDER BY amount_usd DESC`,params:range},
    {query:`SELECT sp.payment_method,sp.currency,sp.payment_status,SUM(sp.amount) AS amount,
                   SUM(sp.amount_usd) AS amount_usd,COUNT(DISTINCT sp.sale_id)::int AS sales_count
       FROM sale_payments sp JOIN sales s ON s.id=sp.sale_id
      WHERE s.status='confirmed' AND ${salePeriod}
      GROUP BY sp.payment_method,sp.currency,sp.payment_status
      ORDER BY amount_usd DESC,sp.payment_method,sp.currency,sp.payment_status`,params:range},
    {query:`SELECT s.source,COUNT(*)::int AS sales_count,SUM(s.total) AS gross_sales_usd
       FROM sales s
      WHERE s.status='confirmed' AND ${salePeriod}
      GROUP BY s.source ORDER BY gross_sales_usd DESC`,params:range},
  ]);
  const totals=results[0][0]||{},refunds=results[1][0]||{},expenses=results[2][0]||{},purchases=results[3][0]||{};
  const salesCash=safeNumber(results[6][0]?.sales_cash_in_usd);
  const purchaseCash=safeNumber(results[7][0]?.purchase_cash_out_usd);
  const expenseCash=safeNumber(results[8][0]?.expense_cash_out_usd);
  const purchaseCashPending=safeNumber(purchases.purchase_cash_out_pending_usd);
  const expenseCashPending=safeNumber(expenses.expense_cash_out_pending_usd);
  const salePaymentRows=results[12]||[];
  const salesCashPending=roundMoney(salePaymentRows.filter(row=>row.payment_status==='pending').reduce((sum,row)=>sum+safeNumber(row.amount_usd),0));
  const salesCashRejected=roundMoney(salePaymentRows.filter(row=>row.payment_status==='rejected').reduce((sum,row)=>sum+safeNumber(row.amount_usd),0));
  const refundCash=safeNumber(refunds.refunds_usd);
  const grossSales=safeNumber(totals.gross_sales_usd),refundValue=safeNumber(refunds.refunds_usd);
  const revenue=roundMoney(grossSales-refundValue);
  const knownCogs=safeNumber(totals.known_cogs_usd),estimatedCogs=safeNumber(totals.estimated_cogs_usd);
  const cogs=roundMoney(knownCogs+estimatedCogs),expenseValue=safeNumber(expenses.expenses_usd);
  const unknownCostLines=safeNumber(totals.unknown_cost_lines),estimatedCostLines=safeNumber(totals.estimated_cost_lines);
  return {
    from,to,timeZone:'America/Bogota',
    grossSalesUsd:grossSales,revenueUsd:revenue,refundsUsd:refundValue,refundsCount:safeNumber(refunds.refunds_count),
    costOfGoodsSoldUsd:cogs,knownCostOfGoodsSoldUsd:knownCogs,estimatedCostOfGoodsSoldUsd:estimatedCogs,
    unknownCostLines,estimatedCostLines,
    expensesUsd:expenseValue,profitUsd:roundMoney(revenue-cogs-expenseValue),
    profitIsComplete:unknownCostLines===0&&estimatedCostLines===0&&safeNumber(refunds.refunds_count)===0,
    salesCount:safeNumber(totals.sales_count),expenseCount:safeNumber(expenses.expenses_count),
    purchasesUsd:safeNumber(purchases.purchases_usd),purchaseCount:safeNumber(purchases.purchases_count),
    purchaseExtraChargesUsd:safeNumber(purchases.extra_charges_usd),purchaseExtraChargeCount:safeNumber(purchases.extra_charge_count),
    cashInUsd:salesCash,cashInPendingUsd:salesCashPending,cashInRejectedUsd:salesCashRejected,
    cashOutPurchasesUsd:purchaseCash,cashOutPurchasesPendingUsd:purchaseCashPending,
    cashOutExpensesUsd:expenseCash,cashOutExpensesPendingUsd:expenseCashPending,cashOutRefundsUsd:refundCash,
    outstandingReceivablesUsd:salesCashPending,
    cashFlowUsd:roundMoney(salesCash-purchaseCash-expenseCash-refundCash),
    byCurrency:results[4].map(row=>({currency:row.currency,paymentStatus:row.payment_status,amount:safeNumber(row.amount),amountUsd:safeNumber(row.amount_usd),salesCount:safeNumber(row.sales_count)})),
    byCustomer:results[5].map(row=>({
      customerId:row.customer_id,customerName:row.customer_name,salesCount:safeNumber(row.sales_count),
      grossSalesUsd:safeNumber(row.gross_sales_usd),refundedUsd:safeNumber(row.refunded_usd),
      netSalesUsd:roundMoney(safeNumber(row.gross_sales_usd)-safeNumber(row.refunded_usd)),
      collectedUsd:safeNumber(row.collected_usd),pendingCollectedUsd:safeNumber(row.pending_usd),rejectedCollectedUsd:safeNumber(row.rejected_usd),receivedUsd:safeNumber(row.received_usd),
      receivedVes:safeNumber(row.received_ves),receivedCop:safeNumber(row.received_cop),
    })),
    daily:results[9].map(row=>({
      day:row.day,grossSalesUsd:safeNumber(row.gross_sales_usd),refundsUsd:safeNumber(row.refunds_usd),
      netSalesUsd:safeNumber(row.net_sales_usd),costOfGoodsSoldUsd:safeNumber(row.cost_of_goods_sold_usd),
      expensesUsd:safeNumber(row.expenses_usd),purchasesUsd:safeNumber(row.purchases_usd),salesCount:safeNumber(row.sales_count),
    })),
    topProducts:results[10].map(row=>({
      productName:row.product_name,variantName:row.variant_name||'',category:row.category||'',
      quantitySold:safeNumber(row.quantity_sold),grossSalesUsd:safeNumber(row.gross_sales_usd),
    })),
    expensesByCategory:results[11].map(row=>({
      category:row.category,amountUsd:safeNumber(row.amount_usd),expensesCount:safeNumber(row.expenses_count),
    })),
    byPaymentMethod:results[12].map(row=>({
      paymentMethod:row.payment_method,currency:row.currency,paymentStatus:row.payment_status,
      amount:safeNumber(row.amount),amountUsd:safeNumber(row.amount_usd),salesCount:safeNumber(row.sales_count),
    })),
    bySource:results[13].map(row=>({
      source:row.source,salesCount:safeNumber(row.sales_count),grossSalesUsd:safeNumber(row.gross_sales_usd),
    })),
  };
}

async function getAdminBootstrap() {
  const results = await transaction([
    { query: 'SELECT *,to_json(payment_methods) AS payment_methods_json FROM business_settings WHERE id = 1 LIMIT 1' },
    { query: `SELECT id, name, description, price, stock, category, active, has_variants AS "hasVariants", average_cost_usd AS "averageCostUsd", cost_basis_status AS "costBasisStatus", created_at AS "createdAt" FROM products ORDER BY created_at DESC` },
    { query: `SELECT product_id AS "productId", object_key AS key, variant_name AS "variantName", mime_type AS "mimeType", size_bytes AS size, sort_order AS "sortOrder" FROM product_images ORDER BY sort_order, created_at` },
    { query: `SELECT o.id, o.customer_id, o.status, o.total, o.source, o.payment, o.delivery, o.address, o.delivery_time AS "deliveryTime", o.customer_name_snapshot AS "customerName", o.customer_phone_snapshot AS "customerPhone", o.created_at AS "createdAt", o.confirmed_at AS "confirmedAt", c.first_name AS "firstName", c.last_name AS "lastName" FROM orders o LEFT JOIN customers c ON c.id=o.customer_id WHERE o.status='pending' ORDER BY o.created_at DESC` },
    { query: `SELECT id, order_id AS "orderId", product_id AS "productId", product_name_snapshot AS name, variant_name AS "variantName", quantity AS qty, unit_price AS price, line_total AS "lineTotal" FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE status='pending') ORDER BY id` },
    { query: `SELECT * FROM customers ORDER BY COALESCE(last_order_submitted_at,last_order_at,created_at) DESC` },
    { query: `SELECT s.id, s.order_id AS "orderId", s.customer_id AS "customerId", s.total, s.source, s.status, s.payment_currency AS "paymentCurrency", s.exchange_rate AS "exchangeRate", s.paid_total AS "paidTotal", s.cancelled_at AS "cancelledAt", s.created_at AS "createdAt", COALESCE(c.name,CASE WHEN s.source='manual' THEN 'Venta manual' ELSE '' END) AS "customerName", c.first_name AS "firstName", c.last_name AS "lastName", c.phone AS "customerPhone", c.address, c.delivery, c.delivery_time AS "deliveryTime", c.payment FROM sales s LEFT JOIN customers c ON c.id=s.customer_id ORDER BY s.created_at DESC` },
    { query: `SELECT si.id AS "itemId", si.sale_id AS "saleId", si.product_id AS "productId", si.product_name_snapshot AS name, si.variant_name AS "variantName", si.quantity AS qty, si.unit_price AS price, si.line_total AS "lineTotal", si.unit_cost_usd AS "unitCostUsd", si.unit_cost_status AS "unitCostStatus" FROM sale_items si ORDER BY si.id` },
    { query: `SELECT id, sale_id AS "saleId", refund_currency AS "refundCurrency", refund_amount AS "refundAmount", exchange_rate AS "exchangeRate", refund_amount_usd AS "refundAmountUsd", payment_method AS "paymentMethod", reason, notes, status, restore_inventory AS "restoreInventory", created_at AS "createdAt", completed_at AS "completedAt" FROM sale_refunds ORDER BY created_at DESC` },
    { query: `SELECT id,sale_id AS "saleId",currency,amount,exchange_rate AS "exchangeRate",amount_usd AS "amountUsd",payment_method AS "paymentMethod",payment_status AS "paymentStatus",payment_reference AS "reference",bank_name AS "bankName",payer_name AS "payerName",note,verified_at AS "verifiedAt",created_at AS "createdAt" FROM sale_payments ORDER BY created_at,id` },
    { query: `SELECT id,order_id AS "orderId",currency,amount,exchange_rate AS "exchangeRate",amount_usd AS "amountUsd",payment_method AS "paymentMethod",payment_status AS "paymentStatus",payment_reference AS "reference",bank_name AS "bankName",payer_name AS "payerName",note,verified_at AS "verifiedAt",created_at AS "createdAt" FROM order_payments ORDER BY created_at,id` },
    { query: `SELECT id,supplier_id AS "supplierId",supplier_name_snapshot AS "supplierName",reference,notes,total_usd AS "totalUsd",extra_charge_label AS "extraChargeLabel",extra_charge_amount AS "extraChargeAmount",extra_charge_currency AS "extraChargeCurrency",extra_charge_exchange_rate AS "extraChargeExchangeRate",extra_charge_usd AS "extraChargeUsd",status,purchased_at AS "purchasedAt",created_at AS "createdAt" FROM purchases ORDER BY purchased_at DESC` },
    { query: `SELECT id,purchase_id AS "purchaseId",product_id AS "productId",product_name_snapshot AS name,quantity AS qty,unit_cost_usd AS "unitCostUsd",unit_cost_currency AS "unitCostCurrency",unit_cost_amount AS "unitCostAmount",unit_cost_exchange_rate AS "unitCostExchangeRate",line_total_usd AS "lineTotalUsd" FROM purchase_items ORDER BY created_at,id` },
    { query: `SELECT id,purchase_id AS "purchaseId",currency,amount,exchange_rate AS "exchangeRate",amount_usd AS "amountUsd",payment_method AS "paymentMethod",payment_status AS "paymentStatus",payment_reference AS "reference",bank_name AS "bankName",payer_name AS "payerName",note,verified_at AS "verifiedAt",created_at AS "createdAt" FROM purchase_payments ORDER BY created_at,id` },
    { query: `SELECT id,title,category,notes,total_usd AS "totalUsd",status,spent_at AS "spentAt",created_at AS "createdAt" FROM expenses ORDER BY spent_at DESC` },
    { query: `SELECT id,expense_id AS "expenseId",currency,amount,exchange_rate AS "exchangeRate",amount_usd AS "amountUsd",payment_method AS "paymentMethod",payment_status AS "paymentStatus",payment_reference AS "reference",bank_name AS "bankName",payer_name AS "payerName",note,verified_at AS "verifiedAt",created_at AS "createdAt" FROM expense_payments ORDER BY created_at,id` },
    { query: `SELECT id,name,phone,notes,created_at AS "createdAt" FROM suppliers ORDER BY lower(name)` },
  ],);
  const [settingsRows, productRows, imageRows, orderRows, orderItemRows, customerRows, saleRows, saleItemRows, refundRows, salePaymentRows, orderPaymentRows, purchaseRows, purchaseItemRows, purchasePaymentRows, expenseRows, expensePaymentRows, supplierRows] = results;
  const productImages = new Map();
  for (const image of imageRows) {
    if (!productImages.has(image.productId)) productImages.set(image.productId, []);
    productImages.get(image.productId).push({
      key: image.key, url: publicObjectUrl(image.key), variantName: image.variantName || '',
      mimeType: image.mimeType || '', size: safeNumber(image.size),
    });
  }
  const products = productRows.map((row) => ({
    id: row.id, name: row.name, description: row.description || '', price: safeNumber(row.price),
    stock: safeNumber(row.stock), category: row.category || '', active: !!row.active,
    averageCostUsd: row.averageCostUsd == null ? null : safeNumber(row.averageCostUsd),
    costBasisStatus: row.costBasisStatus || 'unknown',
    createdAt: epoch(row.createdAt),
    hasVariants: !!row.hasVariants, images: productImages.get(row.id) || [],
  }));
  const orderItems = new Map();
  for (const row of orderItemRows) {
    if (!orderItems.has(row.orderId)) orderItems.set(row.orderId, []);
    orderItems.get(row.orderId).push(mapItem({ ...row, product_name_snapshot: row.name, quantity: row.qty, unit_price: row.price, product_id: row.productId, variant_name: row.variantName }));
  }
  const saleItems = new Map();
  for (const row of saleItemRows) {
    if (!saleItems.has(row.saleId)) saleItems.set(row.saleId, []);
    saleItems.get(row.saleId).push(mapItem({ ...row, product_name_snapshot: row.name, quantity: row.qty, unit_price: row.price, product_id: row.productId, variant_name: row.variantName }));
  }
  const customers = customerRows.map(mapCustomer);
  const customerById = new Map(customerRows.map((row) => [row.id, mapCustomer(row)]));
  const salePaymentsBy = new Map();
  for (const row of salePaymentRows) {
    if (!salePaymentsBy.has(row.saleId)) salePaymentsBy.set(row.saleId, []);
    salePaymentsBy.get(row.saleId).push({
      id:row.id,currency:row.currency,amount:safeNumber(row.amount),
      exchangeRate:row.exchangeRate==null?null:safeNumber(row.exchangeRate),
      amountUsd:safeNumber(row.amountUsd),paymentMethod:row.paymentMethod||'No especificado',paymentStatus:row.paymentStatus||'verified',reference:row.reference||'',bankName:row.bankName||'',payerName:row.payerName||'',note:row.note||'',verifiedAt:row.verifiedAt||null,createdAt:row.createdAt,
    });
  }
  const orderPaymentsBy = new Map();
  for (const row of orderPaymentRows) {
    if (!orderPaymentsBy.has(row.orderId)) orderPaymentsBy.set(row.orderId, []);
    orderPaymentsBy.get(row.orderId).push({
      id:row.id,currency:row.currency,amount:safeNumber(row.amount),
      exchangeRate:row.exchangeRate==null?null:safeNumber(row.exchangeRate),
      amountUsd:safeNumber(row.amountUsd),paymentMethod:row.paymentMethod||'No especificado',paymentStatus:row.paymentStatus||'verified',reference:row.reference||'',bankName:row.bankName||'',payerName:row.payerName||'',note:row.note||'',verifiedAt:row.verifiedAt||null,createdAt:row.createdAt,
    });
  }
  const pendingOrders = orderRows.map((row) => ({
    id: row.id, status: row.status, total: safeNumber(row.total), source: row.source,
    createdAt: row.createdAt, confirmedAt: row.confirmedAt,
    items: orderItems.get(row.id) || [],
    payments:orderPaymentsBy.get(row.id)||[],
    customer: {
      ...(customerById.get(row.customer_id) || {}),
      id: row.customer_id || null,
      name: customerById.get(row.customer_id)?.name || row.customerName || '',
      phone: customerById.get(row.customer_id)?.phone || row.customerPhone || '',
      address: row.address || '', delivery: row.delivery || '',
      deliveryTime: row.deliveryTime || '', payment: row.payment || '',
      firstName: customerById.get(row.customer_id)?.firstName || row.firstName || '',
      lastName: customerById.get(row.customer_id)?.lastName || row.lastName || '',
    },
  }));
  const refunds = refundRows.map((row) => ({
    id: row.id, saleId: row.saleId, refundCurrency: row.refundCurrency,
    refundAmount: safeNumber(row.refundAmount), exchangeRate: row.exchangeRate == null ? null : safeNumber(row.exchangeRate),
    refundAmountUsd: safeNumber(row.refundAmountUsd), paymentMethod: row.paymentMethod || '',
    reason: row.reason || '', notes: row.notes || '', status: row.status,
    restoreInventory: !!row.restoreInventory, createdAt: row.createdAt, completedAt: row.completedAt || null,
  }));
  const refundsBySale = new Map();
  for (const refund of refunds) {
    if (!refundsBySale.has(refund.saleId)) refundsBySale.set(refund.saleId, []);
    refundsBySale.get(refund.saleId).push(refund);
  }
  const sales = saleRows.map((row) => {
    const customer = row.customerId ? customerById.get(row.customerId) : null;
    const saleRefunds = refundsBySale.get(row.id) || [];
    const refundedTotalUsd = saleRefunds.filter((refund) => refund.status === 'completed').reduce((sum, refund) => sum + refund.refundAmountUsd, 0);
    const reservedRefundUsd = saleRefunds.filter((refund) => refund.status === 'pending').reduce((sum, refund) => sum + refund.refundAmountUsd, 0);
    return {
      id: row.id, orderId: row.orderId || null, customerId: row.customerId || null,
      total: safeNumber(row.total), source: row.source, status: row.status || 'confirmed',
      paymentCurrency: row.paymentCurrency || 'USD', exchangeRate: row.exchangeRate == null ? null : safeNumber(row.exchangeRate),
      paidTotal: row.paidTotal == null ? safeNumber(row.total) : safeNumber(row.paidTotal),
      payments:salePaymentsBy.get(row.id)||[],
      refundedTotalUsd, reservedRefundUsd, refunds: saleRefunds,
      cancelledAt: row.cancelledAt || null, createdAt: row.createdAt,
      items: saleItems.get(row.id) || [],
      customer: customer ? { ...customer } : {
        name: row.customerName || '', firstName: row.firstName || '', lastName: row.lastName || '',
        phone: row.customerPhone || '', address: row.address || '', delivery: row.delivery || '',
        deliveryTime: row.deliveryTime || '', payment: row.payment || '',
      },
    };
  });
  const purchaseItemsBy=new Map();
  for(const row of purchaseItemRows){
    if(!purchaseItemsBy.has(row.purchaseId))purchaseItemsBy.set(row.purchaseId,[]);
    purchaseItemsBy.get(row.purchaseId).push({
      id:row.id,productId:row.productId||null,name:row.name,qty:safeNumber(row.qty),
      unitCostUsd:safeNumber(row.unitCostUsd),unitCostCurrency:row.unitCostCurrency||'USD',
      unitCostAmount:safeNumber(row.unitCostAmount),unitCostExchangeRate:row.unitCostExchangeRate==null?null:safeNumber(row.unitCostExchangeRate),
      lineTotalUsd:safeNumber(row.lineTotalUsd),
    });
  }
  const purchasePaymentsBy=new Map();
  for(const row of purchasePaymentRows){
    if(!purchasePaymentsBy.has(row.purchaseId))purchasePaymentsBy.set(row.purchaseId,[]);
    purchasePaymentsBy.get(row.purchaseId).push({
      id:row.id,currency:row.currency,amount:safeNumber(row.amount),
      exchangeRate:row.exchangeRate==null?null:safeNumber(row.exchangeRate),
      amountUsd:safeNumber(row.amountUsd),paymentMethod:row.paymentMethod||'',paymentStatus:row.paymentStatus||'verified',reference:row.reference||'',bankName:row.bankName||'',payerName:row.payerName||'',note:row.note||'',verifiedAt:row.verifiedAt||null,createdAt:row.createdAt,
    });
  }
  const purchases=purchaseRows.map(row=>({
    id:row.id,supplierId:row.supplierId||null,supplierName:row.supplierName||'',
    reference:row.reference||'',notes:row.notes||'',totalUsd:safeNumber(row.totalUsd),
    extraChargeLabel:row.extraChargeLabel||'',extraChargeAmount:safeNumber(row.extraChargeAmount),
    extraChargeCurrency:row.extraChargeCurrency||'USD',
    extraChargeExchangeRate:row.extraChargeExchangeRate==null?null:safeNumber(row.extraChargeExchangeRate),
    extraChargeUsd:safeNumber(row.extraChargeUsd),
    status:row.status,purchasedAt:row.purchasedAt,createdAt:row.createdAt,
    items:purchaseItemsBy.get(row.id)||[],payments:purchasePaymentsBy.get(row.id)||[],
  }));
  const expensePaymentsBy=new Map();
  for(const row of expensePaymentRows){
    if(!expensePaymentsBy.has(row.expenseId))expensePaymentsBy.set(row.expenseId,[]);
    expensePaymentsBy.get(row.expenseId).push({
      id:row.id,currency:row.currency,amount:safeNumber(row.amount),
      exchangeRate:row.exchangeRate==null?null:safeNumber(row.exchangeRate),
      amountUsd:safeNumber(row.amountUsd),paymentMethod:row.paymentMethod||'',paymentStatus:row.paymentStatus||'verified',reference:row.reference||'',bankName:row.bankName||'',payerName:row.payerName||'',note:row.note||'',verifiedAt:row.verifiedAt||null,createdAt:row.createdAt,
    });
  }
  const expenses=expenseRows.map(row=>({
    id:row.id,title:row.title,category:row.category,notes:row.notes||'',
    totalUsd:safeNumber(row.totalUsd),status:row.status,spentAt:row.spentAt,
    createdAt:row.createdAt,payments:expensePaymentsBy.get(row.id)||[],
  }));
  const suppliers=supplierRows.map(row=>({id:row.id,name:row.name,phone:row.phone||'',notes:row.notes||'',createdAt:row.createdAt}));
  const histories = {};
  for (const order of pendingOrders) {
    const id = order.customer?.id;
    if (!id) continue;
    if (!histories[id]) histories[id] = [];
    histories[id].push({ type: 'pending', id: order.id, createdAt: order.createdAt, total: order.total, items: order.items, customer: order.customer });
  }
  for (const sale of sales) {
    const id = sale.customerId;
    if (!id) continue;
    if (!histories[id]) histories[id] = [];
    histories[id].push({ type: sale.status === 'cancelled' ? 'cancelled' : 'sale', id: sale.id, createdAt: sale.createdAt, total: sale.total, items: sale.items, customer: sale.customer });
  }
  for (const refund of refunds) {
    if (refund.status === 'voided') continue;
    const sale = sales.find(item => item.id === refund.saleId);
    const id = sale?.customerId;
    if (!id) continue;
    if (!histories[id]) histories[id] = [];
    histories[id].push({ type: 'refund', id: refund.id, createdAt: refund.completedAt || refund.createdAt, total: refund.refundAmountUsd, refund, customer: sale.customer, items: [] });
  }
  for (const rows of Object.values(histories)) rows.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const credentials = await getAdminCredentials();
  return { config: configFromRow(settingsRows[0]), products, customers, pendingOrders, sales, refunds, purchases, expenses, suppliers, histories, credentials: { username: credentials.username } };
}

async function getAdminCredentials() {
  const [row] = await query(
    'SELECT username,password_hash,password_salt,password_iterations,session_version FROM admin_credentials WHERE id=1 LIMIT 1',
  );
  if (row) {
    return {
      username: String(row.username || ''),
      passwordHash: String(row.password_hash || ''),
      passwordSalt: String(row.password_salt || ''),
      passwordIterations: Math.min(Math.max(Number(row.password_iterations || 310000), 100000), 1000000),
      sessionVersion: Number(row.session_version || 1),
      fromDatabase: true,
    };
  }
  return {
    username: process.env.ADMIN_USERNAME || process.env.ADMIN_USER || '',
    passwordHash: process.env.ADMIN_PASSWORD_HASH || '',
    passwordSalt: process.env.ADMIN_PASSWORD_SALT || '',
    passwordIterations: Math.min(Math.max(Number(process.env.ADMIN_PASSWORD_ITERATIONS || 310000), 100000), 1000000),
    sessionVersion: 0,
    fromDatabase: false,
  };
}
async function passwordMatches(candidate, credentials) {
  if (!credentials?.username || !credentials.passwordHash || !credentials.passwordSalt) return false;
  const saltText = String(credentials.passwordSalt);
  const salt = /^[0-9a-f]{32,}$/i.test(saltText) ? Buffer.from(saltText, 'hex') : Buffer.from(saltText, 'base64');
  const iterations = Math.min(Math.max(Number(credentials.passwordIterations || 310000), 100000), 1000000);
  const expectedHex = String(credentials.passwordHash).trim().replace(/^sha256\$/i, '');
  if (!/^[0-9a-f]{64}$/i.test(expectedHex) || !salt.length) return false;
  const actual = await pbkdf2(String(candidate ?? ''), salt, iterations, 32, 'sha256');
  const expected = Buffer.from(expectedHex, 'hex');
  return timingSafeEqual(actual, expected);
}
function b64url(input) { return Buffer.from(input).toString('base64url'); }
function createToken(username, sessionVersion) {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error('JWT_SECRET no está configurado correctamente.');
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = b64url(JSON.stringify({ sub: username, role: 'admin', ver: Number(sessionVersion || 0), iat: now, exp: now + 43200 }));
  const signature = createHmac('sha256', secret).update(`${header}.${payload}`).digest('base64url');
  return `${header}.${payload}.${signature}`;
}
async function verifyToken(request) {
  const raw = request.headers.get('authorization') || '';
  const token = raw.startsWith('Bearer ') ? raw.slice(7) : '';
  const parts = token.split('.');
  if (parts.length !== 3 || !process.env.JWT_SECRET) return false;
  const expected = createHmac('sha256', process.env.JWT_SECRET).update(`${parts[0]}.${parts[1]}`).digest();
  let actual;
  try { actual = Buffer.from(parts[2], 'base64url'); } catch { return false; }
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return false;
  let payload;
  try { payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')); }
  catch { return false; }
  if (payload.role !== 'admin' || Number(payload.exp) <= Math.floor(Date.now() / 1000)) return false;
  const credentials = await getAdminCredentials();
  return payload.sub === credentials.username && Number(payload.ver) === credentials.sessionVersion;
}

function validateProductPayload(body) {
  const name = String(body.name || '').trim();
  const price = Number(body.price);
  const stock = Number(body.stock);
  const averageCostUsd=body.averageCostUsd===''||body.averageCostUsd==null?null:Number(body.averageCostUsd);
  if (!name || !Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0 ||
      (averageCostUsd!==null&&(!Number.isFinite(averageCostUsd)||averageCostUsd<0))) {
    throw Object.assign(new Error('Revisa el nombre, precio, costo y stock del producto.'), { status: 400 });
  }
  const images = Array.isArray(body.images)
    ? body.images.filter((image) => image && (image.key || String(image.variantName || '').trim()))
    : [];
  return {
    name, price, stock, averageCostUsd,
    description: String(body.description || ''),
    category: String(body.category || ''),
    active: body.active !== false,
    hasVariants: !!body.hasVariants,
    images: images.map((image, index) => ({
      key: image.key ? String(image.key) : null, variantName: String(image.variantName || ''),
      mimeType: String(image.mimeType || 'image/jpeg'), size: Math.max(0, Number(image.size) || 0), sortOrder: index,
    })),
  };
}

async function setProductActive(id, active) {
  const [row] = await query(
    'UPDATE products SET active=$2,updated_at=now() WHERE id=$1::uuid RETURNING id,active',
    [id, !!active],
  );
  return row || null;
}

async function saveProduct(body, id = null) {
  const p = validateProductPayload(body);
  const imageJson = JSON.stringify(p.images.map((image) => ({
    key: image.key || null,
    variant_name: String(image.variantName || ''),
    sort_order: Number.isInteger(image.sortOrder) ? image.sortOrder : 0,
    mime_type: String(image.mimeType || 'image/jpeg'),
    size_bytes: Math.max(0, Number(image.size) || 0),
  })));
  if (!id) {
    const [row] = await query(
      `WITH new_product AS (
         INSERT INTO products (name,description,price,stock,category,active,has_variants,average_cost_usd,cost_basis_status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$9,CASE WHEN $9::numeric IS NULL THEN 'unknown' ELSE 'known' END) RETURNING id
       ), new_images AS (
         INSERT INTO product_images (product_id,object_key,variant_name,sort_order,mime_type,size_bytes)
         SELECT np.id, x.key, COALESCE(x.variant_name, ''), COALESCE(x.sort_order, 0), COALESCE(x.mime_type, 'image/jpeg'), COALESCE(x.size_bytes, 0)
           FROM new_product np
           CROSS JOIN LATERAL jsonb_to_recordset($8::jsonb) AS x(key text,variant_name text,sort_order int,mime_type text,size_bytes bigint)
         RETURNING id
       ) SELECT id FROM new_product`,
      [p.name,p.description,p.price,p.stock,p.category,p.active,p.hasVariants,imageJson,p.averageCostUsd],
    );
    return row;
  }
  const results = await transaction([
    {
      query: `UPDATE products SET name=$2,description=$3,price=$4,stock=$5,category=$6,active=$7,has_variants=$8,
        average_cost_usd=COALESCE($9::numeric,average_cost_usd),
        cost_basis_status=CASE WHEN $9::numeric IS NULL THEN cost_basis_status ELSE 'known' END,
        updated_at=now()
        WHERE id=$1::uuid RETURNING id`,
      params: [id,p.name,p.description,p.price,p.stock,p.category,p.active,p.hasVariants,p.averageCostUsd],
    },
    { query: 'DELETE FROM product_images WHERE product_id=$1::uuid', params: [id] },
    {
      query: `INSERT INTO product_images (product_id,object_key,variant_name,sort_order,mime_type,size_bytes)
        SELECT $1::uuid,x.key,COALESCE(x.variant_name,''),COALESCE(x.sort_order,0),COALESCE(x.mime_type,'image/jpeg'),COALESCE(x.size_bytes,0)
          FROM jsonb_to_recordset($2::jsonb) AS x(key text,variant_name text,sort_order int,mime_type text,size_bytes bigint)
         WHERE EXISTS(SELECT 1 FROM products WHERE id=$1::uuid)`,
      params: [id,imageJson],
    },
  ]);
  return results[0]?.[0] || null;
}

async function sigv4PutObject(key, bytes, mimeType) {
  const accessKey = process.env.AWS_ACCESS_KEY_ID;
  const secretKey = process.env.AWS_SECRET_ACCESS_KEY;
  const endpoint = process.env.AWS_ENDPOINT_URL_S3;
  const region = process.env.AWS_REGION || 'us-east-2';
  if (!accessKey || !secretKey || !endpoint) throw new Error('Neon Object Storage no tiene credenciales disponibles en la función.');
  const endpointUrl = new URL(endpoint);
  const canonicalUri = `/${BUCKET}/${key.split('/').map(encodeURIComponent).join('/')}`;
  const url = `${endpointUrl.protocol}//${endpointUrl.host}${canonicalUri}`;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = createHash('sha256').update(bytes).digest('hex');
  const canonicalHeaders = `content-type:${mimeType}\nhost:${endpointUrl.host}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${amzDate}\n`;
  const signedHeaders = 'content-type;host;x-amz-content-sha256;x-amz-date';
  const canonicalRequest = `PUT\n${canonicalUri}\n\n${canonicalHeaders}\n${signedHeaders}\n${payloadHash}`;
  const scope = `${dateStamp}/${region}/s3/aws4_request`;
  const stringToSign = `AWS4-HMAC-SHA256\n${amzDate}\n${scope}\n${createHash('sha256').update(canonicalRequest).digest('hex')}`;
  const hmac = (keyBytes, value) => createHmac('sha256', keyBytes).update(value).digest();
  const kDate = hmac(Buffer.from(`AWS4${secretKey}`), dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, 's3');
  const kSigning = hmac(kService, 'aws4_request');
  const signature = createHmac('sha256', kSigning).update(stringToSign).digest('hex');
  const authorization = `AWS4-HMAC-SHA256 Credential=${accessKey}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      'content-type': mimeType,
      'x-amz-content-sha256': payloadHash,
      'x-amz-date': amzDate,
      authorization,
    },
    body: bytes,
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Neon Object Storage rechazó la imagen (${response.status}). ${detail.slice(0, 250)}`);
  }
}

async function uploadImage(body) {
  const dataUrl = String(body.dataUrl || '');
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([a-z0-9+/=]+)$/i.exec(dataUrl);
  if (!match) throw Object.assign(new Error('La imagen debe ser JPG, PNG o WebP.'), { status: 400 });
  const mimeType = match[1].toLowerCase();
  const bytes = Buffer.from(match[2], 'base64');
  if (!bytes.length || bytes.length > 8 * 1024 * 1024) throw Object.assign(new Error('La imagen supera el límite de 8 MB o está vacía.'), { status: 400 });
  const extension = mimeType === 'image/jpeg' ? 'jpg' : mimeType.split('/')[1];
  const key = `uploads/${randomUUID()}.${extension}`;
  await sigv4PutObject(key, bytes, mimeType);
  return { key, url: publicObjectUrl(key), mimeType, size: bytes.length };
}

async function createOrder(body) {
  const customer = asObject(body.customer);
  const items = Array.isArray(body.items) ? body.items : [];
  const requestId = String(body.requestId || randomUUID()).slice(0, 128);
  const name = String(customer.name || `${customer.firstName || ''} ${customer.lastName || ''}`).trim();
  const phone = String(customer.phone || '').trim();
  const normalized = digits(phone);
  if (!name || normalized.length < 7 || !items.length) throw Object.assign(new Error('Completa los datos del cliente y agrega productos al pedido.'), { status: 400 });
  const payloadItems = items.map((item) => ({
    product_id: String(item.productId || ''),
    qty: Math.max(0, Math.floor(Number(item.qty) || 0)),
    variant_name: String(item.variantName || ''),
    display_name: String(item.name || ''),
  }));
  if (payloadItems.some((item) => !/^[0-9a-f-]{36}$/i.test(item.product_id) || item.qty <= 0)) {
    throw Object.assign(new Error('El pedido contiene un producto o una cantidad inválida.'), { status: 400 });
  }

  const [priceCheck] = await query(
    `SELECT COUNT(*)::int AS matched,ROUND(COALESCE(SUM(p.price*x.qty),0),2) AS total
       FROM jsonb_to_recordset($1::jsonb) AS x(product_id uuid,qty int)
       JOIN products p ON p.id=x.product_id AND p.active=true`,
    [JSON.stringify(payloadItems)],
  );
  if (safeNumber(priceCheck?.matched) !== payloadItems.length || safeNumber(priceCheck?.total) <= 0) {
    throw Object.assign(new Error('Uno o más productos ya no están disponibles. Actualiza el catálogo e inténtalo de nuevo.'), { status: 409 });
  }
  const totalUsd = safeNumber(priceCheck.total);
  const legacyPayments = Array.isArray(body.payments) && body.payments.length > 0;
  const selectedPaymentMethods = legacyPayments
    ? [...new Set(body.payments.map(item => String(item?.paymentMethod || item?.method || '').trim()).filter(Boolean))]
    : [...new Set((Array.isArray(body.paymentMethods) && body.paymentMethods.length
        ? body.paymentMethods : String(customer.payment || '').split('+'))
        .map(method => String(method || '').trim()).filter(Boolean))];
  if (!selectedPaymentMethods.length) {
    throw Object.assign(new Error('Selecciona al menos un medio de pago.'), { status: 400 });
  }
  const payments = legacyPayments
    ? await normalizePaymentSplits(body.payments,totalUsd,{useConfiguredVes:true,forceStatus:'reported'})
    : [];
  const paymentSummary = legacyPayments
    ? [...new Set(payments.map(item=>item.paymentMethod))].join(' + ')
    : selectedPaymentMethods.join(' + ');

  const [matchedCustomer] = await query(
    `SELECT c.id FROM customers c
      WHERE c.phone_normalized=$1 OR EXISTS (
        SELECT 1 FROM jsonb_array_elements(COALESCE(c.phones,'[]'::jsonb)) p
        WHERE regexp_replace(COALESCE(p->>'phone',''),'\\\\D','','g')=$1
      )
      ORDER BY c.last_order_at DESC NULLS LAST LIMIT 1`,
    [normalized],
  );
  const existingCustomerId = matchedCustomer?.id || null;

  const [row] = await query(
    `WITH incoming AS (
       SELECT * FROM jsonb_to_recordset($1::jsonb) AS x(product_id uuid,qty int,variant_name text,display_name text)
     ), catalog_items AS (
       SELECT i.product_id,i.qty,COALESCE(i.variant_name,'') AS variant_name,
              p.name AS product_name,p.price
         FROM incoming i JOIN products p ON p.id=i.product_id AND p.active=true
        WHERE i.qty>0
     ), validation AS (
       SELECT COUNT(*)=(SELECT COUNT(*) FROM incoming) AND COUNT(*)>0 AS valid FROM catalog_items
     ), updated_customer AS (
       UPDATE customers c SET
         name=$2,first_name=$3,last_name=$4,
         phone=CASE WHEN COALESCE(c.phone_normalized,'')='' THEN $5 ELSE c.phone END,
         phone_normalized=CASE WHEN COALESCE(c.phone_normalized,'')='' THEN $6 ELSE c.phone_normalized END,
         phones=CASE WHEN NOT EXISTS (
           SELECT 1 FROM jsonb_array_elements(COALESCE(c.phones,'[]'::jsonb)) p
           WHERE regexp_replace(COALESCE(p->>'phone',''),'\\\\D','','g')=$6
         ) THEN COALESCE(c.phones,'[]'::jsonb) || jsonb_build_array(jsonb_build_object(
           'phone',$5,'label',CASE WHEN COALESCE(c.phone_normalized,'')='' THEN 'Principal' ELSE 'Alternativo' END,
           'isPrimary',COALESCE(c.phone_normalized,'')=''
         )) ELSE COALESCE(c.phones,'[]'::jsonb) END,
         address=$7,delivery=$8,delivery_time=$9,payment=$10,
         last_order_submitted_at=now(),updated_at=now()
        WHERE c.id=NULLIF($12,'')::uuid AND (SELECT valid FROM validation)
       RETURNING id
     ), inserted_customer AS (
       INSERT INTO customers (name,first_name,last_name,phone,phone_normalized,phones,address,delivery,delivery_time,payment,last_order_submitted_at)
       SELECT $2,$3,$4,$5,$6,
         jsonb_build_array(jsonb_build_object('phone',$5,'label','Principal','isPrimary',true)),
         $7,$8,$9,$10,now()
        WHERE (SELECT valid FROM validation) AND NULLIF($12,'') IS NULL
       ON CONFLICT (phone_normalized) DO UPDATE SET
         name=EXCLUDED.name,first_name=EXCLUDED.first_name,last_name=EXCLUDED.last_name,
         phone=CASE WHEN COALESCE(customers.phone_normalized,'')='' THEN EXCLUDED.phone ELSE customers.phone END,
         phone_normalized=COALESCE(customers.phone_normalized,EXCLUDED.phone_normalized),
         phones=CASE WHEN NOT EXISTS (
           SELECT 1 FROM jsonb_array_elements(COALESCE(customers.phones,'[]'::jsonb)) p
           WHERE regexp_replace(COALESCE(p->>'phone',''),'\\\\D','','g')=$6
         ) THEN COALESCE(customers.phones,'[]'::jsonb) || jsonb_build_array(jsonb_build_object(
           'phone',$5,'label',CASE WHEN COALESCE(customers.phone_normalized,'')='' THEN 'Principal' ELSE 'Alternativo' END,
           'isPrimary',COALESCE(customers.phone_normalized,'')=''
         )) ELSE COALESCE(customers.phones,EXCLUDED.phones,'[]'::jsonb) END,
         address=EXCLUDED.address,delivery=EXCLUDED.delivery,delivery_time=EXCLUDED.delivery_time,
         payment=EXCLUDED.payment,last_order_submitted_at=now(),updated_at=now()
       RETURNING id
     ), customer_row AS (
       SELECT id FROM updated_customer UNION ALL SELECT id FROM inserted_customer
     ), new_order AS (
       INSERT INTO orders (customer_id,status,source,total,payment,delivery,address,delivery_time,customer_name_snapshot,customer_phone_snapshot,client_request_id)
       SELECT c.id,'pending','web',(SELECT SUM(price*qty) FROM catalog_items),$10,$8,$7,$9,$2,$5,$11
         FROM customer_row c
       ON CONFLICT (client_request_id) WHERE client_request_id IS NOT NULL DO NOTHING
       RETURNING id,total,customer_id
     ), new_order_payments AS (
       INSERT INTO order_payments (order_id,currency,amount,exchange_rate,amount_usd,payment_method,payment_status,payment_reference,bank_name,payer_name,note,verified_at)
       SELECT o.id,p.currency,p.amount,p.exchange_rate,p.amount_usd,p.payment_method,p.payment_status,
              p.payment_reference,p.bank_name,p.payer_name,p.note,CASE WHEN p.payment_status='verified' THEN now() END
         FROM new_order o CROSS JOIN jsonb_to_recordset($13::jsonb) AS p(currency text,amount numeric,exchange_rate numeric,amount_usd numeric,payment_method text,payment_status text,payment_reference text,bank_name text,payer_name text,note text)
       RETURNING id
     ), new_items AS (
       INSERT INTO order_items (order_id,product_id,product_name_snapshot,variant_name,quantity,unit_price,line_total)
       SELECT o.id,i.product_id,CASE WHEN i.variant_name<>'' THEN i.product_name || ' (' || i.variant_name || ')' ELSE i.product_name END,i.variant_name,i.qty,i.price,i.qty*i.price
         FROM new_order o CROSS JOIN catalog_items i
       RETURNING id
     )
     SELECT (SELECT valid FROM validation) AS valid,(SELECT id FROM new_order) AS id,(SELECT total FROM new_order) AS total`,
    [JSON.stringify(payloadItems),name,String(customer.firstName || ''),String(customer.lastName || ''),phone,normalized,String(customer.address || ''),String(customer.delivery || ''),String(customer.deliveryTime || ''),paymentSummary,requestId,existingCustomerId || null,paymentRowsJson(payments)],
  );
  if (!row?.valid) throw Object.assign(new Error('Uno o más productos ya no están disponibles. Actualiza el catálogo e inténtalo de nuevo.'), { status: 409 });
  if (row.id) return { id: row.id, total: safeNumber(row.total), status: 'pending', payments, paymentMethods: selectedPaymentMethods };
  const [existing] = await query('SELECT id,total,status FROM orders WHERE client_request_id=$1 LIMIT 1', [requestId]);
  if (existing) return { id: existing.id, total: safeNumber(existing.total), status: existing.status };
  throw new Error('No se pudo registrar el pedido. Inténtalo nuevamente.');
}

async function confirmOrder(id,payment={}) {
  const [targetOrder]=await query(
    `SELECT id,customer_id,status,total,payment FROM orders WHERE id=$1::uuid LIMIT 1`,
    [id],
  );
  if(!targetOrder||targetOrder.status!=='pending') {
    if(targetOrder?.status==='confirmed') return null;
    throw Object.assign(new Error('El pedido no existe o ya no está pendiente.'),{status:404});
  }
  const totalUsd=safeNumber(targetOrder.total);
  let payments;
  if(Array.isArray(payment.payments)&&payment.payments.length) {
    payments=await normalizePaymentSplits(payment.payments,totalUsd,{defaultStatus:'pending'});
  } else {
    const stored=await query(
      `SELECT currency,amount,exchange_rate AS "exchangeRate",amount_usd AS "amountUsd",payment_method AS "paymentMethod",
              payment_status AS "paymentStatus",payment_reference AS reference,bank_name AS "bankName",payer_name AS "payerName",note
         FROM order_payments WHERE order_id=$1::uuid ORDER BY created_at,id`,
      [id],
    );
    payments=stored.length
      ? stored.map(row=>({
          currency:row.currency,amount:safeNumber(row.amount),
          exchangeRate:row.exchangeRate==null?null:safeNumber(row.exchangeRate),
          amountUsd:safeNumber(row.amountUsd),paymentMethod:row.paymentMethod||'No especificado',
          paymentStatus:row.paymentStatus==='reported'?'pending':row.paymentStatus,reference:row.reference||'',
          bankName:row.bankName||'',payerName:row.payerName||'',note:row.note||'',
        }))
      : [{currency:'USD',amount:totalUsd,exchangeRate:null,amountUsd:totalUsd,paymentMethod:targetOrder.payment||'No especificado'}];
    const storedTotal=roundMoney(payments.reduce((sum,row)=>sum+row.amountUsd,0));
    if(Math.abs(storedTotal-roundMoney(totalUsd))>0.02) {
      throw Object.assign(new Error('El desglose de pago del pedido no coincide con su total. Revisa los importes antes de confirmar.'),{status:409});
    }
  }
  const snapshot=paymentSnapshot(payments,totalUsd);
  const [result]=await query(
    `WITH target AS (
       SELECT id,customer_id,status,total FROM orders WHERE id=$1::uuid FOR UPDATE
     ), source_items AS (
       SELECT oi.product_id,oi.product_name_snapshot,oi.variant_name,oi.quantity,oi.unit_price,oi.line_total,
              p.average_cost_usd,p.cost_basis_status
         FROM order_items oi JOIN target t ON t.id=oi.order_id
         LEFT JOIN products p ON p.id=oi.product_id
     ), stock_lines AS (
       SELECT product_id,SUM(quantity)::int AS quantity FROM source_items GROUP BY product_id
     ), locked_products AS MATERIALIZED (
       SELECT p.id,p.stock FROM products p JOIN stock_lines sl ON sl.product_id=p.id
        ORDER BY p.id FOR UPDATE OF p
     ), stock_check AS (
       SELECT COUNT(*)>0 AND COALESCE(BOOL_AND(lp.id IS NOT NULL AND lp.stock>=sl.quantity),false) AS enough
         FROM stock_lines sl LEFT JOIN locked_products lp ON lp.id=sl.product_id
     ), payment_input AS (
       SELECT * FROM jsonb_to_recordset($5::jsonb) AS p(currency text,amount numeric,exchange_rate numeric,amount_usd numeric,payment_method text,payment_status text,payment_reference text,bank_name text,payer_name text,note text)
     ), new_sale AS (
       INSERT INTO sales (order_id,customer_id,total,source,payment_currency,exchange_rate,paid_total)
       SELECT t.id,t.customer_id,t.total,'web',$2,$3,$4
         FROM target t,stock_check sc
        WHERE t.status='pending' AND sc.enough
       ON CONFLICT (order_id) DO NOTHING
       RETURNING id,order_id,customer_id,total
     ), new_payments AS (
       INSERT INTO sale_payments (sale_id,currency,amount,exchange_rate,amount_usd,payment_method,payment_status,payment_reference,bank_name,payer_name,note,verified_at)
       SELECT ns.id,p.currency,p.amount,p.exchange_rate,p.amount_usd,p.payment_method,p.payment_status,
                p.payment_reference,p.bank_name,p.payer_name,p.note,CASE WHEN p.payment_status='verified' THEN now() END
         FROM new_sale ns CROSS JOIN payment_input p
       RETURNING id
     ), updated_products AS (
       UPDATE products p SET stock=p.stock-sl.quantity,updated_at=now()
         FROM stock_lines sl,new_sale ns WHERE p.id=sl.product_id
       RETURNING p.id,p.name,sl.quantity
     ), new_sale_items AS (
       INSERT INTO sale_items (sale_id,product_id,product_name_snapshot,variant_name,quantity,unit_price,line_total,unit_cost_usd,unit_cost_status)
       SELECT ns.id,si.product_id,si.product_name_snapshot,si.variant_name,si.quantity,si.unit_price,si.line_total,
              si.average_cost_usd,COALESCE(si.cost_basis_status,'unknown')
         FROM new_sale ns CROSS JOIN source_items si RETURNING id
     ), movements AS (
       INSERT INTO inventory_movements (product_id,product_name_snapshot,quantity_change,movement_type,source_type,source_id)
       SELECT up.id,up.name,-up.quantity,'sale','order',ns.order_id
         FROM updated_products up CROSS JOIN new_sale ns
       ON CONFLICT (source_type,source_id,product_id) DO NOTHING RETURNING id
     ), order_updated AS (
       UPDATE orders o SET status='confirmed',confirmed_at=now(),updated_at=now()
        FROM new_sale ns WHERE o.id=ns.order_id AND o.status='pending' RETURNING o.id,o.customer_id,o.total
     ), customer_updated AS (
       UPDATE customers c SET total_spent=c.total_spent+ou.total,order_count=c.order_count+1,last_order_at=now(),updated_at=now()
         FROM order_updated ou WHERE c.id=ou.customer_id RETURNING c.id
     )
     SELECT (SELECT id FROM new_sale) AS sale_id,
            COALESCE((SELECT enough FROM stock_check),false) AS enough,
            (SELECT status FROM target) AS status`,
    [id,snapshot.currency,snapshot.exchangeRate,snapshot.paidTotal,paymentRowsJson(payments)],
  );
  if(!result?.sale_id) {
    if(result?.status==='confirmed') return null;
    if(result&&result.enough===false&&result.status==='pending') {
      throw Object.assign(new Error('No hay stock suficiente para confirmar este pedido. Ajusta el inventario y vuelve a intentarlo.'),{status:409});
    }
    throw Object.assign(new Error('El pedido no existe o ya no está pendiente.'),{status:404});
  }
  const [sale]=await query(
    'SELECT id,total,source,payment_currency AS "paymentCurrency",exchange_rate AS "exchangeRate",paid_total AS "paidTotal",created_at AS "createdAt" FROM sales WHERE id=$1::uuid',
    [result.sale_id],
  );
  return sale?{
    ...sale,total:safeNumber(sale.total),paidTotal:safeNumber(sale.paidTotal),payments,
  }:null;
}

async function manualSale(body) {
  const items = Array.isArray(body.items) ? body.items : [];
  if (!items.length) throw Object.assign(new Error('Agrega al menos un producto a la venta.'), { status: 400 });
  const payloadItems = items.map((item) => ({ product_id: String(item.productId || ''), qty: Math.floor(Number(item.qty) || 0), variant_name: String(item.variantName || '') }));
  if (payloadItems.some((item) => !/^[0-9a-f-]{36}$/i.test(item.product_id) || item.qty <= 0)) throw Object.assign(new Error('La venta contiene un producto o una cantidad inválida.'), { status: 400 });
  const [priceCheck]=await query(
    `SELECT COUNT(*)::int AS matched,ROUND(COALESCE(SUM(p.price*x.qty),0),2) AS total
       FROM jsonb_to_recordset($1::jsonb) AS x(product_id uuid,qty int)
       JOIN products p ON p.id=x.product_id`,
    [JSON.stringify(payloadItems)],
  );
  if(safeNumber(priceCheck?.matched)!==payloadItems.length||safeNumber(priceCheck?.total)<=0) {
    throw Object.assign(new Error('No se pudieron validar los productos de la venta.'),{status:409});
  }
  const totalUsd=safeNumber(priceCheck.total);
  let rawPayments=Array.isArray(body.payments)?body.payments:null;
  if(!rawPayments) {
    const legacyCurrency=String(body.paymentCurrency||'USD').toUpperCase();
    const legacyRate=Number(body.exchangeRate);
    rawPayments=[{
      currency:legacyCurrency,
      amount:legacyCurrency==='USD'?totalUsd:totalUsd*legacyRate,
      exchangeRate:legacyCurrency==='USD'?null:legacyRate,
      paymentMethod:String(asObject(body.customer).payment||'No especificado'),
    }];
  }
  const payments=await normalizePaymentSplits(rawPayments,totalUsd,{defaultStatus:'verified'});
  const paymentFields=paymentSnapshot(payments,totalUsd);
  const customer = asObject(body.customer);
  const customerName = String(customer.name || '').trim();
  const phone = String(customer.phone || '').trim();
  const normalized = digits(phone);
  let customerId = String(body.customerId || customer.id || '').trim();

  if (customerId && !/^[0-9a-f-]{36}$/i.test(customerId)) {
    throw Object.assign(new Error('El cliente seleccionado no es válido.'), { status: 400 });
  }
  if (customerId) {
    const [exists] = await query('SELECT id FROM customers WHERE id=$1::uuid LIMIT 1', [customerId]);
    if (!exists) throw Object.assign(new Error('El cliente seleccionado ya no existe. Actualiza la lista de clientes.'), { status: 404 });
    if (normalized) {
      const [owner] = await query(
        `SELECT id FROM customers c
          WHERE c.id<>$1::uuid AND (
            c.phone_normalized=$2 OR EXISTS (
              SELECT 1 FROM jsonb_array_elements(COALESCE(c.phones,'[]'::jsonb)) p
              WHERE regexp_replace(COALESCE(p->>'phone',''),'\\D','','g')=$2
            )
          ) LIMIT 1`,
        [customerId, normalized],
      );
      if (owner) throw Object.assign(new Error('Ese número ya pertenece a otro cliente. Selecciona el perfil correcto o revisa los contactos.'), { status: 409 });
    }
  } else if (normalized) {
    const [match] = await query(
      `SELECT c.id FROM customers c
        WHERE c.phone_normalized=$1 OR EXISTS (
          SELECT 1 FROM jsonb_array_elements(COALESCE(c.phones,'[]'::jsonb)) p
          WHERE regexp_replace(COALESCE(p->>'phone',''),'\\D','','g')=$1
        )
        ORDER BY c.last_order_at DESC NULLS LAST LIMIT 1`,
      [normalized],
    );
    if (match) customerId = match.id;
  } else if (customerName && customerName !== 'Venta manual') {
    const matches = await query(
      `SELECT id FROM customers
        WHERE lower(regexp_replace(trim(name),'\\s+',' ','g'))=lower(regexp_replace(trim($1),'\\s+',' ','g'))
        ORDER BY last_order_at DESC NULLS LAST LIMIT 2`,
      [customerName],
    );
    // Reuse a profile by name only when it is unambiguous.
    if (matches.length === 1) customerId = matches[0].id;
  }

  const [row] = await query(
    `WITH incoming AS (
       SELECT * FROM jsonb_to_recordset($1::jsonb) AS x(product_id uuid,qty int,variant_name text)
     ), catalog_items AS (
       SELECT i.product_id,i.qty,COALESCE(i.variant_name,'') AS variant_name,p.name AS product_name,p.price,p.average_cost_usd,p.cost_basis_status
         FROM incoming i JOIN products p ON p.id=i.product_id WHERE i.qty>0
     ), validation AS (
       SELECT COUNT(*)=(SELECT COUNT(*) FROM incoming) AND COUNT(*)>0 AS valid FROM catalog_items
     ), updated_customer AS (
       UPDATE customers c SET
         name=COALESCE(NULLIF($2,''),c.name),
         first_name=COALESCE(NULLIF($4,''),c.first_name),
         last_name=COALESCE(NULLIF($5,''),c.last_name),
         phone=CASE WHEN COALESCE(c.phone_normalized,'')='' AND NULLIF($7,'') IS NOT NULL THEN $6 ELSE c.phone END,
         phone_normalized=CASE WHEN COALESCE(c.phone_normalized,'')='' AND NULLIF($7,'') IS NOT NULL THEN $7 ELSE c.phone_normalized END,
         phones=CASE WHEN NULLIF($7,'') IS NOT NULL AND NOT EXISTS (
           SELECT 1 FROM jsonb_array_elements(COALESCE(c.phones,'[]'::jsonb)) p
           WHERE regexp_replace(COALESCE(p->>'phone',''),'\\D','','g')=$7
         ) THEN COALESCE(c.phones,'[]'::jsonb) || jsonb_build_array(jsonb_build_object(
           'phone',$6,'label',CASE WHEN COALESCE(c.phone_normalized,'')='' THEN 'Principal' ELSE 'Alternativo' END,
           'isPrimary',COALESCE(c.phone_normalized,'')=''
         )) ELSE COALESCE(c.phones,'[]'::jsonb) END,
         address=COALESCE(NULLIF($8,''),c.address),
         delivery=COALESCE(NULLIF($9,''),c.delivery),
         delivery_time=COALESCE(NULLIF($10,''),c.delivery_time),
         payment=COALESCE(NULLIF($11,''),c.payment),
         total_spent=COALESCE(c.total_spent,0)+(SELECT COALESCE(SUM(price*qty),0) FROM catalog_items),
         order_count=COALESCE(c.order_count,0)+1,last_order_at=now(),last_order_submitted_at=now(),updated_at=now()
       WHERE c.id=NULLIF($14,'')::uuid AND (SELECT valid FROM validation)
       RETURNING c.id
     ), inserted_customer AS (
       INSERT INTO customers (name,first_name,last_name,phone,phone_normalized,phones,address,delivery,delivery_time,payment,total_spent,order_count,last_order_at,last_order_submitted_at)
       SELECT COALESCE(NULLIF($2,''),$3),$4,$5,$6,NULLIF($7,''),
         CASE WHEN NULLIF($7,'') IS NULL THEN '[]'::jsonb ELSE jsonb_build_array(jsonb_build_object('phone',$6,'label','Principal','isPrimary',true)) END,
         $8,$9,$10,$11,(SELECT COALESCE(SUM(price*qty),0) FROM catalog_items),1,now(),now()
        WHERE (SELECT valid FROM validation)
          AND NULLIF($14,'') IS NULL
          AND (NULLIF($7,'') IS NOT NULL OR NULLIF($2,'') IS NOT NULL AND $2<>'Venta manual')
       ON CONFLICT (phone_normalized) DO UPDATE SET
         name=CASE WHEN COALESCE(customers.name,'')='' THEN EXCLUDED.name ELSE customers.name END,
         first_name=CASE WHEN COALESCE(customers.name,'')='' THEN EXCLUDED.first_name ELSE customers.first_name END,
         last_name=CASE WHEN COALESCE(customers.name,'')='' THEN EXCLUDED.last_name ELSE customers.last_name END,
         phones=CASE WHEN NULLIF($7,'') IS NOT NULL AND NOT EXISTS (
           SELECT 1 FROM jsonb_array_elements(COALESCE(customers.phones,'[]'::jsonb)) p
           WHERE regexp_replace(COALESCE(p->>'phone',''),'\\D','','g')=$7
         ) THEN COALESCE(customers.phones,'[]'::jsonb) || jsonb_build_array(jsonb_build_object('phone',$6,'label','Principal','isPrimary',true))
           ELSE COALESCE(customers.phones,EXCLUDED.phones,'[]'::jsonb) END,
         address=COALESCE(NULLIF(EXCLUDED.address,''),customers.address),delivery=COALESCE(NULLIF(EXCLUDED.delivery,''),customers.delivery),
         delivery_time=COALESCE(NULLIF(EXCLUDED.delivery_time,''),customers.delivery_time),payment=COALESCE(NULLIF(EXCLUDED.payment,''),customers.payment),
         total_spent=COALESCE(customers.total_spent,0)+EXCLUDED.total_spent,order_count=COALESCE(customers.order_count,0)+1,
         last_order_at=now(),last_order_submitted_at=now(),updated_at=now()
       RETURNING id
     ), customer_row AS (
       SELECT id FROM updated_customer UNION ALL SELECT id FROM inserted_customer
     ), rate_setting AS (
       UPDATE business_settings SET ves_rate=CASE WHEN $12='VES' THEN $13::numeric ELSE ves_rate END,
         cop_rate=CASE WHEN $12='COP' THEN $13::numeric ELSE cop_rate END,updated_at=now()
        WHERE id=1 AND $12 IN ('VES','COP') AND (SELECT valid FROM validation) RETURNING id
     ), locked_products AS MATERIALIZED (
       SELECT p.id,p.name,p.stock FROM products p
        JOIN (SELECT DISTINCT product_id FROM catalog_items) ci ON ci.product_id=p.id
        ORDER BY p.id FOR UPDATE OF p
     ), stock_lines AS (
       SELECT ci.product_id,SUM(ci.qty)::int AS qty,MIN(lp.stock)::int AS stock_before,
              LEAST(MIN(lp.stock)::int,SUM(ci.qty)::int) AS applied
         FROM catalog_items ci JOIN locked_products lp ON lp.id=ci.product_id
        GROUP BY ci.product_id
     ), new_sale AS (
       INSERT INTO sales (customer_id,total,source,payment_currency,exchange_rate,paid_total)
       SELECT (SELECT id FROM customer_row),(SELECT SUM(price*qty) FROM catalog_items),'manual',$12,$13,$16
        WHERE (SELECT valid FROM validation) RETURNING id,total,customer_id,payment_currency,exchange_rate,paid_total
     ), updated_products AS (
       UPDATE products p SET stock=GREATEST(0,p.stock-sl.qty),updated_at=now()
         FROM stock_lines sl,new_sale ns WHERE p.id=sl.product_id
       RETURNING p.id
     ), new_sale_items AS (
       INSERT INTO sale_items (sale_id,product_id,product_name_snapshot,variant_name,quantity,unit_price,line_total,unit_cost_usd,unit_cost_status)
       SELECT ns.id,ci.product_id,CASE WHEN ci.variant_name<>'' THEN ci.product_name || ' (' || ci.variant_name || ')' ELSE ci.product_name END,
              ci.variant_name,ci.qty,ci.price,ci.qty*ci.price,ci.average_cost_usd,COALESCE(ci.cost_basis_status,'unknown')
         FROM new_sale ns CROSS JOIN catalog_items ci RETURNING id
     ), new_payments AS (
       INSERT INTO sale_payments (sale_id,currency,amount,exchange_rate,amount_usd,payment_method,payment_status,payment_reference,bank_name,payer_name,note,verified_at)
       SELECT ns.id,p.currency,p.amount,p.exchange_rate,p.amount_usd,p.payment_method,p.payment_status,
                p.payment_reference,p.bank_name,p.payer_name,p.note,CASE WHEN p.payment_status='verified' THEN now() END
         FROM new_sale ns CROSS JOIN jsonb_to_recordset($15::jsonb) AS p(currency text,amount numeric,exchange_rate numeric,amount_usd numeric,payment_method text,payment_status text,payment_reference text,bank_name text,payer_name text,note text)
       RETURNING id
     ), movements AS (
       INSERT INTO inventory_movements (product_id,product_name_snapshot,quantity_change,movement_type,source_type,source_id)
       SELECT p.id,p.name,-sl.applied,'manual_sale','sale',ns.id
         FROM stock_lines sl JOIN products p ON p.id=sl.product_id CROSS JOIN new_sale ns
        WHERE sl.applied>0
       ON CONFLICT (source_type,source_id,product_id) DO NOTHING RETURNING id
     )
     SELECT (SELECT valid FROM validation) AS valid,(SELECT id FROM new_sale) AS id,
            (SELECT total FROM new_sale) AS total,(SELECT id FROM customer_row) AS customer_id,
            (SELECT payment_currency FROM new_sale) AS payment_currency,
            (SELECT exchange_rate FROM new_sale) AS exchange_rate,
            (SELECT paid_total FROM new_sale) AS paid_total`,
    [JSON.stringify(payloadItems),customerName,customerName || 'Venta manual',String(customer.firstName || ''),String(customer.lastName || ''),phone,normalized,String(customer.address || ''),String(customer.delivery || ''),String(customer.deliveryTime || ''),String(customer.payment || ''),paymentFields.currency,paymentFields.exchangeRate,customerId || null,paymentRowsJson(payments),paymentFields.paidTotal],
  );
  if (!row?.valid || !row.id) throw Object.assign(new Error('No se pudo registrar la venta. Comprueba los productos.'), { status: 409 });
  return { id: row.id, customerId: row.customer_id || null, total: safeNumber(row.total), source: 'manual', paymentCurrency: row.payment_currency, exchangeRate: row.exchange_rate == null ? null : safeNumber(row.exchange_rate), paidTotal: safeNumber(row.paid_total), payments };
}

async function updatePendingOrder(id, body) {
  const customer=asObject(body.customer);
  const incomingItems=Array.isArray(body.items)?body.items:[];
  if(!incomingItems.length)throw Object.assign(new Error('El pedido no puede quedar vacío.'),{status:400});
  const name=String(customer.name||`${customer.firstName||''} ${customer.lastName||''}`).trim();
  const phone=String(customer.phone||'').trim();
  const normalized=digits(phone);
  if(!name||normalized.length<7)throw Object.assign(new Error('Completa el nombre y celular del cliente.'),{status:400});
  const values=incomingItems.map(item=>({
    product_id:String(item.productId||''),
    qty:Math.floor(Number(item.qty)||0),
    variant_name:String(item.variantName||''),
  }));
  if(values.some(item=>!/^[0-9a-f-]{36}$/i.test(item.product_id)||item.qty<=0)) {
    throw Object.assign(new Error('Hay productos o cantidades inválidas.'),{status:400});
  }
  const [priceCheck]=await query(
    `SELECT COUNT(*)::int AS matched,ROUND(COALESCE(SUM(p.price*x.qty),0),2) AS total
       FROM jsonb_to_recordset($1::jsonb) AS x(product_id uuid,qty int)
       JOIN products p ON p.id=x.product_id AND p.active=true`,
    [JSON.stringify(values)],
  );
  if(safeNumber(priceCheck?.matched)!==values.length||safeNumber(priceCheck?.total)<=0) {
    throw Object.assign(new Error('Hay productos que ya no están disponibles. Actualiza el pedido.'),{status:409});
  }
  const totalUsd=safeNumber(priceCheck.total);
  let rawPayments=Array.isArray(body.payments)?body.payments:null;
  if(!rawPayments) {
    const stored=await query(
      `SELECT currency,amount,exchange_rate AS "exchangeRate",payment_method AS "paymentMethod",payment_status AS "paymentStatus",
              payment_reference AS reference,bank_name AS "bankName",payer_name AS "payerName",note
         FROM order_payments WHERE order_id=$1::uuid ORDER BY created_at,id`,
      [id],
    );
    rawPayments=stored.length?stored:[{
      currency:'USD',amount:totalUsd,paymentMethod:String(customer.payment||'No especificado')
    }];
  }
  const payments=await normalizePaymentSplits(rawPayments,totalUsd,{forceStatus:'reported'});
  const paymentSummary=[...new Set(payments.map(item=>item.paymentMethod))].join(' + ');
  const [row]=await query(
    `WITH target AS MATERIALIZED (
       SELECT id FROM orders WHERE id=$1::uuid AND status='pending' FOR UPDATE
     ), incoming AS (
       SELECT * FROM jsonb_to_recordset($2::jsonb) AS x(product_id uuid,qty int,variant_name text)
     ), valid_items AS (
       SELECT i.product_id,i.qty,COALESCE(i.variant_name,'') AS variant_name,p.name,p.price
         FROM incoming i JOIN products p ON p.id=i.product_id AND p.active=true WHERE i.qty>0
     ), validation AS (
       SELECT COUNT(*)=(SELECT COUNT(*) FROM incoming) AND COUNT(*)>0 AS ok FROM valid_items
     ), customer_row AS (
       INSERT INTO customers(name,first_name,last_name,phone,phone_normalized,address,delivery,delivery_time,payment,last_order_submitted_at)
       SELECT $3,$4,$5,$6,$7,$8,$9,$10,$11,now()
        WHERE EXISTS(SELECT 1 FROM target) AND (SELECT ok FROM validation)
       ON CONFLICT(phone_normalized) DO UPDATE SET
         name=CASE WHEN COALESCE(customers.name,'')='' THEN EXCLUDED.name ELSE customers.name END,
         first_name=CASE WHEN COALESCE(customers.name,'')='' THEN EXCLUDED.first_name ELSE customers.first_name END,
         last_name=CASE WHEN COALESCE(customers.name,'')='' THEN EXCLUDED.last_name ELSE customers.last_name END,
         phone=EXCLUDED.phone,address=EXCLUDED.address,delivery=EXCLUDED.delivery,
         delivery_time=EXCLUDED.delivery_time,payment=EXCLUDED.payment,updated_at=now()
       RETURNING id
     ), changed AS (
       UPDATE orders o SET customer_id=(SELECT id FROM customer_row),
         total=$12,payment=$11,delivery=$9,address=$8,delivery_time=$10,
         customer_name_snapshot=$3,customer_phone_snapshot=$6,updated_at=now()
        WHERE o.id=$1::uuid AND o.status='pending' AND EXISTS(SELECT 1 FROM customer_row)
       RETURNING o.id
     ), removed_items AS (
       DELETE FROM order_items WHERE order_id IN (SELECT id FROM changed) RETURNING id
     ), added_items AS (
       INSERT INTO order_items(order_id,product_id,product_name_snapshot,variant_name,quantity,unit_price,line_total)
       SELECT c.id,v.product_id,
         CASE WHEN v.variant_name<>'' THEN v.name || ' (' || v.variant_name || ')' ELSE v.name END,
         v.variant_name,v.qty,v.price,v.qty*v.price
        FROM changed c CROSS JOIN valid_items v
       RETURNING id
     ), removed_payments AS (
       DELETE FROM order_payments WHERE order_id IN (SELECT id FROM changed) RETURNING id
     ), payment_input AS (
       SELECT * FROM jsonb_to_recordset($13::jsonb) AS p(currency text,amount numeric,exchange_rate numeric,amount_usd numeric,payment_method text,payment_status text,payment_reference text,bank_name text,payer_name text,note text)
     ), added_payments AS (
       INSERT INTO order_payments(order_id,currency,amount,exchange_rate,amount_usd,payment_method,payment_status,payment_reference,bank_name,payer_name,note,verified_at)
       SELECT c.id,p.currency,p.amount,p.exchange_rate,p.amount_usd,p.payment_method,p.payment_status,
               p.payment_reference,p.bank_name,p.payer_name,p.note,CASE WHEN p.payment_status='verified' THEN now() END
        FROM changed c CROSS JOIN payment_input p
       RETURNING id
     )
     SELECT (SELECT id FROM changed) AS id,(SELECT ok FROM validation) AS valid`,
    [id,JSON.stringify(values),name,String(customer.firstName||''),String(customer.lastName||''),phone,normalized,
      String(customer.address||''),String(customer.delivery||''),String(customer.deliveryTime||''),paymentSummary,
      totalUsd,paymentRowsJson(payments)],
  );
  if(!row?.id)throw Object.assign(new Error(row?.valid===false?'Hay productos que ya no están disponibles.':'El pedido no existe o ya no está pendiente.'),{status:409});
  return {id:row.id,total:totalUsd,payments};
}

async function updateSale(id, body) {
  const [refundLock]=await query(
    "SELECT EXISTS(SELECT 1 FROM sale_refunds WHERE sale_id=$1::uuid AND status IN('pending','completed')) AS has_refunds",
    [id],
  );
  if(refundLock?.has_refunds) throw Object.assign(new Error('Esta venta tiene reembolsos registrados. No se puede editar su importe o productos.'),{status:409});
  const customer=asObject(body.customer);
  const incomingItems=Array.isArray(body.items)?body.items:[];
  if(!incomingItems.length)throw Object.assign(new Error('La venta debe conservar al menos un producto.'),{status:400});
  const items=incomingItems.map(item=>({item_id:String(item.itemId||''),qty:Number(item.qty)}));
  if(items.some(item=>!/^[0-9a-f-]{36}$/i.test(item.item_id)||!Number.isInteger(item.qty)||item.qty<0)) {
    throw Object.assign(new Error('Las cantidades de la venta no son válidas.'),{status:400});
  }
  if(!items.some(item=>item.qty>0))throw Object.assign(new Error('La venta debe conservar al menos un producto.'),{status:400});
  const [priceCheck]=await query(
    `SELECT ROUND(COALESCE(SUM(i.qty*si.unit_price),0),2) AS total
       FROM jsonb_to_recordset($1::jsonb) AS i(item_id uuid,qty int)
       JOIN sale_items si ON si.id=i.item_id
      WHERE i.qty>0`,
    [JSON.stringify(items)],
  );
  const totalUsd=safeNumber(priceCheck?.total);
  if(totalUsd<=0)throw Object.assign(new Error('La venta debe conservar al menos un producto con importe válido.'),{status:400});
  let rawPaymentList=Array.isArray(body.payments)&&body.payments.length?body.payments:null;
  if(!rawPaymentList) {
    const currency=String(body.paymentCurrency||'USD').toUpperCase();
    const rate=Number(body.exchangeRate);
    const customerPayment=String(customer.payment||'No especificado');
    rawPaymentList=[{
      currency,
      amount:currency==='USD'?totalUsd:totalUsd*rate,
      exchangeRate:currency==='USD'?null:rate,
      paymentMethod:customerPayment,
    }];
  }
  const paymentList=await normalizePaymentSplits(rawPaymentList,totalUsd);
  const paymentFields=paymentSnapshot(paymentList,totalUsd);
  const name=String(customer.name||`${customer.firstName||''} ${customer.lastName||''}`).trim();
  const phone=String(customer.phone||'').trim();
  const normalized=digits(phone);
  if(!name||normalized.length<7)throw Object.assign(new Error('Completa el nombre y celular del cliente.'),{status:400});
  const [row]=await query(
    `WITH target AS MATERIALIZED (
      SELECT id,order_id,customer_id,status,created_at FROM sales WHERE id=$1::uuid FOR UPDATE
    ), current_items AS MATERIALIZED (
      SELECT si.id,si.product_id,si.quantity,si.unit_price FROM sale_items si JOIN target t ON t.id=si.sale_id FOR UPDATE OF si
    ), incoming AS MATERIALIZED (
      SELECT * FROM jsonb_to_recordset($2::jsonb) AS x(item_id uuid,qty int)
    ), item_check AS (
      SELECT (SELECT COUNT(*) FROM current_items)>0
       AND (SELECT COUNT(*) FROM current_items)=(SELECT COUNT(*) FROM incoming)
       AND (SELECT COUNT(*) FROM incoming)=(SELECT COUNT(DISTINCT item_id) FROM incoming)
       AND NOT EXISTS(SELECT 1 FROM incoming i LEFT JOIN current_items ci ON ci.id=i.item_id WHERE ci.id IS NULL OR i.qty<0)
       AND EXISTS(SELECT 1 FROM incoming WHERE qty>0) AS ok
    ), deltas AS MATERIALIZED (
      SELECT ci.id,ci.product_id,ci.quantity AS old_qty,i.qty AS new_qty,ci.unit_price,(ci.quantity-i.qty)::int AS stock_delta
       FROM current_items ci JOIN incoming i ON i.item_id=ci.id
    ), stock_deltas AS MATERIALIZED (
      SELECT product_id,SUM(stock_delta)::int AS stock_delta FROM deltas GROUP BY product_id
    ), locked_products AS MATERIALIZED (
      SELECT p.id,p.name,p.stock FROM products p JOIN stock_deltas sd ON sd.product_id=p.id ORDER BY p.id FOR UPDATE OF p
    ), stock_check AS (
      SELECT NOT EXISTS(SELECT 1 FROM stock_deltas sd LEFT JOIN locked_products lp ON lp.id=sd.product_id
        WHERE sd.product_id IS NULL OR lp.id IS NULL OR (sd.stock_delta<0 AND lp.stock < -sd.stock_delta)) AS ok
    ), validation AS (
      SELECT EXISTS(SELECT 1 FROM target WHERE status='confirmed') AND NOT EXISTS(SELECT 1 FROM sale_refunds WHERE sale_id=$1::uuid AND status IN('pending','completed')) AND (SELECT ok FROM item_check) AND (SELECT ok FROM stock_check) AS ok,
        (SELECT status FROM target LIMIT 1) AS sale_status,(SELECT ok FROM item_check) AS items_ok,(SELECT ok FROM stock_check) AS stock_ok
    ), customer_row AS (
      INSERT INTO customers(name,first_name,last_name,phone,phone_normalized,address,delivery,delivery_time,payment)
      SELECT $3,$4,$5,$6,$7,$8,$9,$10,$11 WHERE (SELECT ok FROM validation)
      ON CONFLICT(phone_normalized) DO UPDATE SET name=CASE WHEN COALESCE(customers.name,'')='' THEN EXCLUDED.name ELSE customers.name END,first_name=CASE WHEN COALESCE(customers.name,'')='' THEN EXCLUDED.first_name ELSE customers.first_name END,last_name=CASE WHEN COALESCE(customers.name,'')='' THEN EXCLUDED.last_name ELSE customers.last_name END,
        phone=EXCLUDED.phone,address=EXCLUDED.address,delivery=EXCLUDED.delivery,delivery_time=EXCLUDED.delivery_time,
        payment=EXCLUDED.payment,updated_at=now()
      RETURNING id
    ), updated_items AS (
      UPDATE sale_items si SET quantity=d.new_qty,line_total=d.new_qty*d.unit_price FROM deltas d,validation v
       WHERE si.id=d.id AND d.new_qty>0 AND v.ok RETURNING si.id
    ), removed_items AS (
      DELETE FROM sale_items si USING deltas d,validation v WHERE si.id=d.id AND d.new_qty=0 AND v.ok RETURNING si.id
    ), updated_products AS (
      UPDATE products p SET stock=lp.stock+sd.stock_delta,updated_at=now()
       FROM stock_deltas sd JOIN locked_products lp ON lp.id=sd.product_id CROSS JOIN validation v
       WHERE p.id=lp.id AND sd.stock_delta<>0 AND v.ok RETURNING p.id,p.name
    ), updated_movements AS (
      UPDATE inventory_movements im SET quantity_change=im.quantity_change+sd.stock_delta,
        movement_type=CASE WHEN im.quantity_change+sd.stock_delta>0 THEN 'restock' ELSE 'adjustment' END,created_at=now()
       FROM stock_deltas sd,validation v
       WHERE im.source_type='sale_edit' AND im.source_id=$1::uuid AND im.product_id=sd.product_id
        AND sd.stock_delta<>0 AND v.ok AND im.quantity_change+sd.stock_delta<>0 RETURNING im.id
    ), removed_movements AS (
      DELETE FROM inventory_movements im USING stock_deltas sd,validation v
       WHERE im.source_type='sale_edit' AND im.source_id=$1::uuid AND im.product_id=sd.product_id
        AND sd.stock_delta<>0 AND v.ok AND im.quantity_change+sd.stock_delta=0 RETURNING im.id
    ), new_movements AS (
      INSERT INTO inventory_movements(product_id,product_name_snapshot,quantity_change,movement_type,source_type,source_id)
      SELECT up.id,up.name,sd.stock_delta,CASE WHEN sd.stock_delta>0 THEN 'restock' ELSE 'adjustment' END,'sale_edit',$1::uuid
       FROM updated_products up JOIN stock_deltas sd ON sd.product_id=up.id CROSS JOIN validation v
       WHERE sd.stock_delta<>0 AND v.ok AND NOT EXISTS(SELECT 1 FROM inventory_movements im
        WHERE im.source_type='sale_edit' AND im.source_id=$1::uuid AND im.product_id=up.id)
      ON CONFLICT(source_type,source_id,product_id) DO NOTHING RETURNING id
    ), changed_sale AS (
      UPDATE sales s SET customer_id=(SELECT id FROM customer_row),total=(SELECT COALESCE(SUM(new_qty*unit_price),0) FROM deltas),
        payment_currency=$12,
        exchange_rate=$13,
        paid_total=$14
       WHERE s.id=$1::uuid AND s.status='confirmed' AND EXISTS(SELECT 1 FROM customer_row) AND (SELECT ok FROM validation)
      RETURNING s.id,s.customer_id
    ), payment_input AS (
      SELECT * FROM jsonb_to_recordset($15::jsonb) AS p(currency text,amount numeric,exchange_rate numeric,amount_usd numeric,payment_method text,payment_status text,payment_reference text,bank_name text,payer_name text,note text)
    ), removed_payment_rows AS (
      DELETE FROM sale_payments WHERE sale_id=$1::uuid AND EXISTS(SELECT 1 FROM changed_sale) RETURNING id
    ), inserted_payment_rows AS (
      INSERT INTO sale_payments(sale_id,currency,amount,exchange_rate,amount_usd,payment_method,payment_status,payment_reference,bank_name,payer_name,note,verified_at)
      SELECT cs.id,p.currency,p.amount,p.exchange_rate,p.amount_usd,p.payment_method,p.payment_status,
               p.payment_reference,p.bank_name,p.payer_name,p.note,CASE WHEN p.payment_status='verified' THEN now() END
        FROM changed_sale cs CROSS JOIN payment_input p
      RETURNING id
    ), stats AS (
      UPDATE customers c SET
       total_spent=COALESCE((SELECT SUM(s.total-COALESCE((SELECT SUM(rf.refund_amount_usd) FROM sale_refunds rf WHERE rf.sale_id=s.id AND rf.status='completed'),0)) FROM sales s WHERE s.customer_id=c.id AND s.status='confirmed' AND s.id<>$1::uuid),0)
        + CASE WHEN c.id=(SELECT id FROM customer_row) THEN (SELECT COALESCE(SUM(new_qty*unit_price),0) FROM deltas) ELSE 0 END,
       order_count=(SELECT COUNT(*) FROM sales s WHERE s.customer_id=c.id AND s.status='confirmed' AND s.id<>$1::uuid)
        + CASE WHEN c.id=(SELECT id FROM customer_row) THEN 1 ELSE 0 END
        + (SELECT COUNT(*) FROM orders o WHERE o.customer_id=c.id AND o.status='pending'),
       last_order_at=CASE WHEN c.id=(SELECT id FROM customer_row)
        THEN GREATEST(COALESCE((SELECT MAX(s.created_at) FROM sales s WHERE s.customer_id=c.id AND s.status='confirmed' AND s.id<>$1::uuid),'-infinity'::timestamptz),(SELECT created_at FROM target))
        ELSE (SELECT MAX(s.created_at) FROM sales s WHERE s.customer_id=c.id AND s.status='confirmed' AND s.id<>$1::uuid) END,
       updated_at=now()
      WHERE c.id IN(SELECT customer_id FROM target WHERE customer_id IS NOT NULL UNION SELECT id FROM customer_row) RETURNING c.id
    )
    SELECT (SELECT id FROM changed_sale) AS id,(SELECT ok FROM validation) AS valid,
      (SELECT items_ok FROM validation) AS items_ok,(SELECT stock_ok FROM validation) AS stock_ok,
      (SELECT sale_status FROM validation) AS sale_status`,
    [id,JSON.stringify(items),name,String(customer.firstName||''),String(customer.lastName||''),phone,normalized,String(customer.address||''),String(customer.delivery||''),String(customer.deliveryTime||''),String(customer.payment||''),paymentFields.currency,paymentFields.exchangeRate,paymentFields.paidTotal,paymentRowsJson(paymentList)],
  );
  if(!row?.id){
    if(!row?.sale_status)throw Object.assign(new Error('No se encontró la venta.'),{status:404});
    if(row.sale_status!=='confirmed')throw Object.assign(new Error('Solo se pueden editar ventas confirmadas y activas.'),{status:409});
    if(row.items_ok===false)throw Object.assign(new Error('La lista de productos cambió. Recarga las ventas e inténtalo de nuevo.'),{status:409});
    if(row.stock_ok===false)throw Object.assign(new Error('No hay existencias suficientes para aumentar esa cantidad. Ajusta el stock o reduce las unidades.'),{status:409});
    throw Object.assign(new Error('No se pudo actualizar la venta.'),{status:409});
  }
  return{id:row.id,updated:true};
}

async function cancelSale(id) {
  const cancellationId=randomUUID();
  const [row]=await query(
    `WITH target AS MATERIALIZED(SELECT id,order_id,customer_id,status FROM sales WHERE id=$1::uuid AND status='confirmed' FOR UPDATE),
     net_movements AS MATERIALIZED(
      SELECT im.product_id,SUM(im.quantity_change)::int AS net_change,MAX(im.product_name_snapshot) AS product_name
       FROM inventory_movements im,target t
       WHERE (t.order_id IS NOT NULL AND im.source_type='order' AND im.source_id=t.order_id)
          OR (im.source_type='sale' AND im.source_id=t.id)
          OR (im.source_type='sale_edit' AND im.source_id=t.id)
       GROUP BY im.product_id HAVING SUM(im.quantity_change)<0
     ), locked_products AS MATERIALIZED(
      SELECT p.id,p.name,p.stock,nm.net_change FROM products p JOIN net_movements nm ON nm.product_id=p.id ORDER BY p.id FOR UPDATE OF p
     ), returned_products AS(
      UPDATE products p SET stock=lp.stock-lp.net_change,updated_at=now() FROM locked_products lp WHERE p.id=lp.id
      RETURNING p.id,p.name,(-lp.net_change)::int AS quantity_returned
     ), return_audit AS(
      INSERT INTO inventory_movements(product_id,product_name_snapshot,quantity_change,movement_type,source_type,source_id)
      SELECT p.id,p.name,p.quantity_returned,'restock','sale_cancel',$2::uuid FROM returned_products p WHERE p.quantity_returned>0
      ON CONFLICT(source_type,source_id,product_id) DO NOTHING RETURNING id
     ), changed_sale AS(
      UPDATE sales s SET status='cancelled',cancelled_at=now() WHERE s.id=$1::uuid AND s.status='confirmed'
      RETURNING s.id,s.order_id,s.customer_id
     ), changed_order AS(
      UPDATE orders o SET status='cancelled',cancelled_at=now(),updated_at=now() FROM changed_sale cs WHERE cs.order_id=o.id AND o.status='confirmed'
      RETURNING o.id
     ), stats AS(
      UPDATE customers c SET
       total_spent=COALESCE((SELECT SUM(s.total-COALESCE((SELECT SUM(rf.refund_amount_usd) FROM sale_refunds rf WHERE rf.sale_id=s.id AND rf.status='completed'),0)) FROM sales s WHERE s.customer_id=c.id AND s.status='confirmed' AND s.id<>$1::uuid),0),
       order_count=(SELECT COUNT(*) FROM sales s WHERE s.customer_id=c.id AND s.status='confirmed' AND s.id<>$1::uuid)
        +(SELECT COUNT(*) FROM orders o WHERE o.customer_id=c.id AND o.status='pending'),
       last_order_at=(SELECT MAX(s.created_at) FROM sales s WHERE s.customer_id=c.id AND s.status='confirmed' AND s.id<>$1::uuid),updated_at=now()
      WHERE c.id IN(SELECT customer_id FROM changed_sale WHERE customer_id IS NOT NULL) RETURNING c.id
     )
     SELECT (SELECT id FROM changed_sale) AS id,(SELECT status FROM target LIMIT 1) AS sale_status`,
    [id,cancellationId],
  );
  if(!row?.id){
    if(!row?.sale_status)throw Object.assign(new Error('No se encontró la venta.'),{status:404});
    throw Object.assign(new Error('Esta venta ya está anulada o no se puede anular.'),{status:409});
  }
  return{id:row.id,cancelled:true,inventoryReturned:true};
}

async function createSaleRefund(saleId, body) {
  const currency=String(body.refundCurrency||'USD').toUpperCase(), amount=Number(body.refundAmount);
  const rate=currency==='USD'?null:Number(body.exchangeRate), status=String(body.status||'completed');
  const method=String(body.paymentMethod||'').trim().slice(0,120), reason=String(body.reason||'').trim().slice(0,240);
  const notes=String(body.notes||'').trim().slice(0,2000), restore=body.restoreInventory===true;
  const requestKey=/^[0-9a-f-]{36}$/i.test(String(body.requestKey||''))?String(body.requestKey):randomUUID();
  if(!['USD','VES','COP'].includes(currency)||!Number.isFinite(amount)||amount<=0||(currency!=='USD'&&(!Number.isFinite(rate)||rate<=0))) throw Object.assign(new Error('Revisa la moneda, el importe y la tasa del reembolso.'),{status:400});
  if(!method||!reason||!['pending','completed'].includes(status)) throw Object.assign(new Error('Indica el medio, el motivo y el estado del reembolso.'),{status:400});
  if(restore&&status!=='completed') throw Object.assign(new Error('El reembolso debe estar completado para devolver productos al inventario.'),{status:400});
  const amountUsd=Number((currency==='USD'?amount:amount/rate).toFixed(2));
  if(!Number.isFinite(amountUsd)||amountUsd<=0) throw Object.assign(new Error('El importe del reembolso es demasiado pequeño.'),{status:400});
  const [row]=await query(
    `WITH sale AS MATERIALIZED(SELECT id,order_id,customer_id,status,total FROM sales WHERE id=$1::uuid FOR UPDATE),
     prior AS MATERIALIZED(SELECT COALESCE(SUM(refund_amount_usd) FILTER(WHERE status IN('pending','completed')),0) AS reserved,COALESCE(SUM(refund_amount_usd) FILTER(WHERE status='completed'),0) AS completed FROM sale_refunds WHERE sale_id=$1::uuid),
     valid AS MATERIALIZED(SELECT s.* FROM sale s,prior p WHERE s.status IN('confirmed','cancelled') AND p.reserved+$6<=s.total+0.01
       AND (NOT $12::boolean OR(s.status='confirmed' AND $10='completed' AND p.completed+$6>=s.total-0.01))),
     added AS(INSERT INTO sale_refunds(sale_id,request_key,refund_currency,refund_amount,exchange_rate,refund_amount_usd,payment_method,reason,notes,status,restore_inventory,completed_at)
       SELECT id,$2::uuid,$3,$4,$5,$6,$7,$8,$9,$10,$12,CASE WHEN $10='completed' THEN now() ELSE NULL END FROM valid
       ON CONFLICT(request_key) DO NOTHING RETURNING *),
     movements AS MATERIALIZED(SELECT im.product_id,SUM(im.quantity_change)::int AS net_change,MAX(im.product_name_snapshot) AS product_name
       FROM inventory_movements im JOIN valid s ON true JOIN added r ON r.restore_inventory
       WHERE(s.order_id IS NOT NULL AND im.source_type='order' AND im.source_id=s.order_id) OR(im.source_type='sale' AND im.source_id=s.id) OR(im.source_type='sale_edit' AND im.source_id=s.id)
       GROUP BY im.product_id HAVING SUM(im.quantity_change)<0),
     locked AS MATERIALIZED(SELECT p.id,p.name,p.stock,m.net_change FROM products p JOIN movements m ON m.product_id=p.id ORDER BY p.id FOR UPDATE OF p),
     returned AS(UPDATE products p SET stock=l.stock-l.net_change,updated_at=now() FROM locked l WHERE p.id=l.id RETURNING p.id,p.name,(-l.net_change)::int AS qty),
     audit AS(INSERT INTO inventory_movements(product_id,product_name_snapshot,quantity_change,movement_type,source_type,source_id)
       SELECT p.id,p.name,p.qty,'restock','sale_refund',r.id FROM returned p CROSS JOIN added r WHERE r.restore_inventory AND p.qty>0
       ON CONFLICT(source_type,source_id,product_id) DO NOTHING RETURNING id),
     cancelled AS(UPDATE sales s SET status='cancelled',cancelled_at=now() FROM added r WHERE s.id=r.sale_id AND r.restore_inventory AND s.status='confirmed' RETURNING s.id,s.order_id,s.customer_id),
     order_cancelled AS(UPDATE orders o SET status='cancelled',cancelled_at=now(),updated_at=now() FROM cancelled x WHERE x.order_id=o.id AND o.status='confirmed' RETURNING o.id),
     stats AS(UPDATE customers c SET total_spent=COALESCE((SELECT SUM(s.total-COALESCE((SELECT SUM(rf.refund_amount_usd) FROM sale_refunds rf WHERE rf.sale_id=s.id AND rf.status='completed'),0)-CASE WHEN s.id=(SELECT sale_id FROM added) THEN (SELECT refund_amount_usd FROM added WHERE status='completed') ELSE 0 END) FROM sales s WHERE s.customer_id=c.id AND s.status='confirmed' AND s.id NOT IN (SELECT id FROM cancelled)),0),
       order_count=(SELECT COUNT(*) FROM sales s WHERE s.customer_id=c.id AND s.status='confirmed')+(SELECT COUNT(*) FROM orders o WHERE o.customer_id=c.id AND o.status='pending'),
       last_order_at=(SELECT MAX(s.created_at) FROM sales s WHERE s.customer_id=c.id AND s.status='confirmed'),updated_at=now()
       WHERE c.id=(SELECT customer_id FROM sale) AND EXISTS(SELECT 1 FROM added r WHERE r.status='completed') RETURNING c.id)
     SELECT r.id,r.status,r.refund_amount AS "refundAmount",r.refund_amount_usd AS "refundAmountUsd",EXISTS(SELECT 1 FROM cancelled) AS "saleCancelled" FROM added r`,
    [saleId,requestKey,currency,amount,rate,amountUsd,method,reason,notes,status,restore,restore]);
  if(row?.id) return {...row,created:true};
  const [duplicate]=await query('SELECT id,status FROM sale_refunds WHERE request_key=$1::uuid',[requestKey]);
  if(duplicate) return {...duplicate,duplicate:true};
  const [sale]=await query('SELECT id,status FROM sales WHERE id=$1::uuid',[saleId]);
  if(!sale) throw Object.assign(new Error('No se encontró la venta.'),{status:404});
  throw Object.assign(new Error('El importe supera el saldo pendiente o la cancelación no cumple las condiciones.'),{status:409});
}

async function updateSaleRefund(refundId, body) {
  const status=String(body.status||'');
  if(status==='voided'){
    const [row]=await query("UPDATE sale_refunds SET status='voided',completed_at=NULL,restore_inventory=false WHERE id=$1::uuid AND status='pending' RETURNING id,status",[refundId]);
    if(!row) throw Object.assign(new Error('El reembolso ya fue procesado o no existe.'),{status:409});
    return row;
  }
  if(status!=='completed') throw Object.assign(new Error('Selecciona un estado válido.'),{status:400});
  const restore=body.restoreInventory===true;
  const [row]=await query(
    `WITH refund AS MATERIALIZED(SELECT * FROM sale_refunds WHERE id=$1::uuid AND status='pending' FOR UPDATE),
     sale AS MATERIALIZED(SELECT s.id,s.order_id,s.customer_id,s.status,s.total FROM sales s JOIN refund r ON r.sale_id=s.id FOR UPDATE OF s),
     prior AS MATERIALIZED(SELECT COALESCE(SUM(rf.refund_amount_usd) FILTER(WHERE rf.status='completed'),0) AS completed FROM sale_refunds rf,refund r WHERE rf.sale_id=r.sale_id AND rf.id<>r.id),
     valid AS MATERIALIZED(SELECT r.*,s.order_id,s.customer_id,s.status AS sale_status,s.total FROM refund r CROSS JOIN sale s CROSS JOIN prior p
       WHERE p.completed+r.refund_amount_usd<=s.total+0.01 AND(NOT $2::boolean OR(s.status='confirmed' AND p.completed+r.refund_amount_usd>=s.total-0.01))),
     done AS(UPDATE sale_refunds r SET status='completed',completed_at=now(),restore_inventory=$2 FROM valid v WHERE r.id=v.id RETURNING r.*),
     movements AS MATERIALIZED(SELECT im.product_id,SUM(im.quantity_change)::int AS net_change FROM inventory_movements im JOIN valid s ON true
       WHERE $2::boolean AND((s.order_id IS NOT NULL AND im.source_type='order' AND im.source_id=s.order_id) OR(im.source_type='sale' AND im.source_id=s.sale_id) OR(im.source_type='sale_edit' AND im.source_id=s.sale_id))
       GROUP BY im.product_id HAVING SUM(im.quantity_change)<0),
     locked AS MATERIALIZED(SELECT p.id,p.name,p.stock,m.net_change FROM products p JOIN movements m ON m.product_id=p.id ORDER BY p.id FOR UPDATE OF p),
     returned AS(UPDATE products p SET stock=l.stock-l.net_change,updated_at=now() FROM locked l WHERE p.id=l.id RETURNING p.id,p.name,(-l.net_change)::int AS qty),
     audit AS(INSERT INTO inventory_movements(product_id,product_name_snapshot,quantity_change,movement_type,source_type,source_id)
       SELECT p.id,p.name,p.qty,'restock','sale_refund',r.id FROM returned p CROSS JOIN done r WHERE r.restore_inventory AND p.qty>0
       ON CONFLICT(source_type,source_id,product_id) DO NOTHING RETURNING id),
     cancelled AS(UPDATE sales s SET status='cancelled',cancelled_at=now() FROM done r WHERE s.id=r.sale_id AND r.restore_inventory AND s.status='confirmed' RETURNING s.id,s.order_id,s.customer_id),
     order_cancelled AS(UPDATE orders o SET status='cancelled',cancelled_at=now(),updated_at=now() FROM cancelled x WHERE x.order_id=o.id AND o.status='confirmed' RETURNING o.id),
     stats AS(UPDATE customers c SET total_spent=COALESCE((SELECT SUM(s.total-COALESCE((SELECT SUM(rf.refund_amount_usd) FROM sale_refunds rf WHERE rf.sale_id=s.id AND rf.status='completed'),0)-CASE WHEN s.id=(SELECT sale_id FROM done) THEN (SELECT refund_amount_usd FROM done) ELSE 0 END) FROM sales s WHERE s.customer_id=c.id AND s.status='confirmed' AND s.id NOT IN (SELECT id FROM cancelled)),0),
       order_count=(SELECT COUNT(*) FROM sales s WHERE s.customer_id=c.id AND s.status='confirmed')+(SELECT COUNT(*) FROM orders o WHERE o.customer_id=c.id AND o.status='pending'),
       last_order_at=(SELECT MAX(s.created_at) FROM sales s WHERE s.customer_id=c.id AND s.status='confirmed'),updated_at=now()
       WHERE c.id=(SELECT customer_id FROM valid) RETURNING c.id)
     SELECT r.id,r.status,r.refund_amount_usd AS "refundAmountUsd",EXISTS(SELECT 1 FROM cancelled) AS "saleCancelled" FROM done r`,
    [refundId,restore]);
  if(!row?.id) throw Object.assign(new Error('No se pudo completar el reembolso. Actualiza e inténtalo de nuevo.'),{status:409});
  return row;
}

async function updateCustomer(id, body) {
  const patch = asObject(body);
  const fields = {
    name: 'name', firstName: 'first_name', lastName: 'last_name',
    address: 'address', delivery: 'delivery', deliveryTime: 'delivery_time', payment: 'payment',
  };
  const current = (await query('SELECT * FROM customers WHERE id=$1::uuid', [id]))[0];
  if (!current) throw Object.assign(new Error('No se encontró el cliente.'), { status: 404 });
  const values = {};
  for (const [key, column] of Object.entries(fields)) if (patch[key] !== undefined) values[column] = String(patch[key] ?? '');
  const paymentPreferences = patch.paymentPreferences === undefined
    ? (Array.isArray(current.payment_preferences) ? current.payment_preferences : [])
    : [...new Set((Array.isArray(patch.paymentPreferences) ? patch.paymentPreferences : [])
      .map(value => String(value || '').trim().slice(0,120)).filter(Boolean))].slice(0,20);
  const preferredCurrencies = patch.preferredCurrencies === undefined
    ? (Array.isArray(current.preferred_currencies) ? current.preferred_currencies : [])
    : [...new Set((Array.isArray(patch.preferredCurrencies) ? patch.preferredCurrencies : [])
      .map(value => String(value || '').toUpperCase()).filter(value => ['USD','VES','COP'].includes(value)))];
  values.first_name = values.first_name ?? current.first_name;
  values.last_name = values.last_name ?? current.last_name;
  values.name = values.name ?? ([values.first_name, values.last_name].filter(Boolean).join(' ') || current.name);

  const incomingPhones = Array.isArray(patch.phones)
    ? patch.phones
    : [{ phone: patch.phone ?? current.phone, label: 'Principal', isPrimary: true }];
  const phoneMap = new Map();
  for (const item of incomingPhones) {
    const raw = String(item?.phone || '').trim();
    const normalized = digits(raw);
    if (!normalized) continue;
    if (normalized.length < 7 || normalized.length > 15) {
      throw Object.assign(new Error('Uno de los números telefónicos no es válido.'), { status: 400 });
    }
    if (!phoneMap.has(normalized)) phoneMap.set(normalized, {
      phone: raw.startsWith('+') ? '+' + normalized : '+' + normalized,
      label: String(item?.label || 'Alternativo').trim().slice(0, 40) || 'Alternativo',
      isPrimary: !!item?.isPrimary,
    });
  }
  const phones = Array.from(phoneMap.values());
  if (phones.length) {
    let primaryIndex = phones.findIndex(item => item.isPrimary);
    if (primaryIndex < 0) primaryIndex = 0;
    phones.forEach((item,index) => { item.isPrimary = index === primaryIndex; });
  }
  const primary = phones.find(item => item.isPrimary) || null;
  const phone = primary?.phone || '';
  const phoneNormalized = primary ? digits(phone) : null;

  const normalizedList = [...phoneMap.keys()];
  if (normalizedList.length) {
    const [duplicate] = await query(
      `SELECT c.id FROM customers c
        WHERE c.id<>$1::uuid AND (
          c.phone_normalized=ANY($2::text[]) OR EXISTS (
            SELECT 1 FROM jsonb_array_elements(COALESCE(c.phones,'[]'::jsonb)) p
            WHERE regexp_replace(COALESCE(p->>'phone',''),'\\D','','g')=ANY($2::text[])
          )
        ) LIMIT 1`,
      [id, pgTextArray(normalizedList)],
    );
    if (duplicate) throw Object.assign(new Error('Uno de esos números ya está asociado a otro cliente. Combina los perfiles o revisa el contacto.'), { status: 409 });
  }

  const [row] = await query(
    `UPDATE customers SET name=$2,first_name=$3,last_name=$4,phone=$5,phone_normalized=$6,phones=$7::jsonb,
      address=$8,delivery=$9,delivery_time=$10,payment=$11,payment_preferences=$12::jsonb,
      preferred_currencies=$13::text[],updated_at=now()
      WHERE id=$1::uuid RETURNING *`,
    [id,values.name,values.first_name,values.last_name,phone,phoneNormalized,JSON.stringify(phones),
      values.address ?? current.address,values.delivery ?? current.delivery,values.delivery_time ?? current.delivery_time,
      values.payment ?? current.payment,JSON.stringify(paymentPreferences),pgTextArray(preferredCurrencies)],
  );
  return mapCustomer(row);
}

async function mergeCustomers(primaryId, secondaryIds) {
  const secondaryList = Array.isArray(secondaryIds) ? secondaryIds : [secondaryIds];
  const uniqueSecondaryIds = [...new Set(secondaryList.map((id) => String(id || '')).filter((id) => id && id !== primaryId))];
  if (!primaryId || !uniqueSecondaryIds.length) {
    throw Object.assign(new Error('Selecciona al menos dos clientes.'), { status: 400 });
  }

  const [valid] = await query(
    'SELECT COUNT(*)::int AS count FROM customers WHERE id=ANY($1::uuid[])',
    [pgUuidArray([primaryId, ...uniqueSecondaryIds])],
  );
  if (safeNumber(valid?.count) !== uniqueSecondaryIds.length + 1) {
    throw Object.assign(new Error('No se pudieron combinar los clientes. Actualiza y vuelve a intentarlo.'), { status: 404 });
  }

  await transaction([
    {
      query: `UPDATE customers c SET
        phones=(
          SELECT COALESCE(jsonb_agg(DISTINCT entry.value),'[]'::jsonb)
          FROM customers source
          CROSS JOIN LATERAL jsonb_array_elements(COALESCE(source.phones,'[]'::jsonb)) AS entry(value)
          WHERE source.id=ANY($2::uuid[]) OR source.id=$1::uuid
        ),
        phone=CASE WHEN COALESCE(c.phone,'')='' THEN COALESCE((
          SELECT NULLIF(source.phone,'') FROM customers source
          WHERE source.id=ANY($2::uuid[]) AND COALESCE(source.phone,'')<>''
          ORDER BY source.created_at ASC LIMIT 1
        ),c.phone) ELSE c.phone END,
        phone_normalized=CASE WHEN COALESCE(c.phone_normalized,'')='' THEN (
          SELECT NULLIF(source.phone_normalized,'') FROM customers source
          WHERE source.id=ANY($2::uuid[]) AND COALESCE(source.phone_normalized,'')<>''
          ORDER BY source.created_at ASC LIMIT 1
        ) ELSE c.phone_normalized END,
        payment_preferences=(
          SELECT COALESCE(jsonb_agg(DISTINCT pref.value),'[]'::jsonb)
          FROM customers source
          CROSS JOIN LATERAL jsonb_array_elements(COALESCE(source.payment_preferences,'[]'::jsonb)) pref(value)
          WHERE source.id=ANY($2::uuid[]) OR source.id=$1::uuid
        ),
        preferred_currencies=COALESCE((
          SELECT array_agg(DISTINCT currency)
          FROM customers source
          CROSS JOIN LATERAL unnest(COALESCE(source.preferred_currencies,ARRAY[]::text[])) pref(currency)
          WHERE source.id=ANY($2::uuid[]) OR source.id=$1::uuid
        ),ARRAY[]::text[]),
        updated_at=now()
       WHERE c.id=$1::uuid RETURNING id`,
      params: [primaryId, pgUuidArray(uniqueSecondaryIds)],
    },
    {
      query: 'UPDATE orders SET customer_id=$1::uuid,updated_at=now() WHERE customer_id=ANY($2::uuid[]) RETURNING id',
      params: [primaryId, pgUuidArray(uniqueSecondaryIds)],
    },
    {
      query: 'UPDATE sales SET customer_id=$1::uuid WHERE customer_id=ANY($2::uuid[]) RETURNING id',
      params: [primaryId, pgUuidArray(uniqueSecondaryIds)],
    },
    {
      query: 'DELETE FROM customers WHERE id=ANY($1::uuid[]) RETURNING id',
      params: [pgUuidArray(uniqueSecondaryIds)],
    },
    {
      query: `UPDATE customers c SET
        total_spent=COALESCE((SELECT SUM(s.total-COALESCE((SELECT SUM(rf.refund_amount_usd) FROM sale_refunds rf WHERE rf.sale_id=s.id AND rf.status='completed'),0)) FROM sales s WHERE s.customer_id=c.id AND s.status='confirmed'),0),
        order_count=(SELECT COUNT(*) FROM sales s WHERE s.customer_id=c.id AND s.status='confirmed')
          +(SELECT COUNT(*) FROM orders o WHERE o.customer_id=c.id AND o.status='pending'),
        last_order_at=(SELECT MAX(s.created_at) FROM sales s WHERE s.customer_id=c.id AND s.status='confirmed'),
        last_order_submitted_at=(SELECT MAX(o.created_at) FROM orders o WHERE o.customer_id=c.id),
        updated_at=now()
        WHERE c.id=$1::uuid RETURNING id`,
      params: [primaryId],
    },
  ]);

  const [row] = await query('SELECT id FROM customers WHERE id=$1::uuid', [primaryId]);
  if (!row) throw Object.assign(new Error('No se pudo completar la operación.'), { status: 404 });
  return { id: row.id, mergedCount: uniqueSecondaryIds.length };
}

async function updatePaymentComponent(kind,paymentId,body) {
  const id=String(paymentId||'').trim();
  if(!/^[0-9a-f-]{36}$/i.test(id))throw Object.assign(new Error('El componente de pago no es válido.'),{status:400});
  const definitions={
    sale:{table:'sale_payments',parentColumn:'sale_id',parentTable:'sales',parentStatus:'confirmed',entityType:'sale_payment',statuses:['pending','verified','rejected']},
    order:{table:'order_payments',parentColumn:'order_id',parentTable:'orders',parentStatus:'pending',entityType:'order_payment',statuses:['reported','pending','verified','rejected']},
    purchase:{table:'purchase_payments',parentColumn:'purchase_id',parentTable:'purchases',parentStatus:'confirmed',entityType:'purchase_payment',statuses:['pending','verified','rejected']},
    expense:{table:'expense_payments',parentColumn:'expense_id',parentTable:'expenses',parentStatus:'confirmed',entityType:'expense_payment',statuses:['pending','verified','rejected']},
  };
  const definition=definitions[kind];
  if(!definition)throw Object.assign(new Error('Tipo de pago no reconocido.'),{status:400});
  const [current]=await query(
    `SELECT p.*,p.${definition.parentColumn} AS parent_id
       FROM ${definition.table} p
       JOIN ${definition.parentTable} owner ON owner.id=p.${definition.parentColumn}
      WHERE p.id=$1::uuid AND owner.status=$2
      LIMIT 1`,
    [id,definition.parentStatus],
  );
  if(!current)throw Object.assign(new Error(kind==='order'?'El pedido ya no está pendiente. Actualiza el estado del cobro desde la venta confirmada.':'No se encontró el pago o su registro asociado ya no está activo.'),{status:409});
  const paymentStatus=String(body.paymentStatus??body.status??current.payment_status).toLowerCase();
  if(!definition.statuses.includes(paymentStatus))throw Object.assign(new Error('El estado de pago seleccionado no es válido.'),{status:400});
  const reference=body.reference===undefined?current.payment_reference:String(body.reference||'').trim().slice(0,160);
  const bankName=body.bankName===undefined?current.bank_name:String(body.bankName||'').trim().slice(0,120);
  const payerName=body.payerName===undefined?current.payer_name:String(body.payerName||'').trim().slice(0,120);
  const note=body.note===undefined?current.note:String(body.note||'').trim().slice(0,500);
  const [updated]=await query(
    `WITH old AS MATERIALIZED (
       SELECT p.* FROM ${definition.table} p
        JOIN ${definition.parentTable} owner ON owner.id=p.${definition.parentColumn}
       WHERE p.id=$1::uuid AND owner.status=$7
       FOR UPDATE OF p
     ), changed AS (
       UPDATE ${definition.table} p SET
         payment_status=$2,payment_reference=$3,bank_name=$4,payer_name=$5,note=$6,
         verified_at=CASE WHEN $2='verified' THEN COALESCE(old.verified_at,now()) ELSE NULL END
        FROM old WHERE p.id=old.id
       RETURNING p.*
     ), audit AS (
       INSERT INTO admin_audit_log(action,entity_type,entity_id,details)
       SELECT 'payment_component_updated',$8,old.${definition.parentColumn},
         jsonb_build_object('paymentId',old.id,'before',to_jsonb(old),'after',to_jsonb(changed))
         FROM old JOIN changed ON changed.id=old.id
       RETURNING id
     )
     SELECT changed.* FROM changed`,
    [id,paymentStatus,reference,bankName,payerName,note,definition.parentStatus,definition.entityType],
  );
  if(!updated)throw Object.assign(new Error('No se pudo actualizar el componente de pago. Refresca el panel e inténtalo nuevamente.'),{status:409});
  return {
    id:updated.id,parentId:updated[definition.parentColumn],currency:updated.currency,amount:safeNumber(updated.amount),
    amountUsd:safeNumber(updated.amount_usd),exchangeRate:updated.exchange_rate==null?null:safeNumber(updated.exchange_rate),
    paymentMethod:updated.payment_method,paymentStatus:updated.payment_status,reference:updated.payment_reference,
    bankName:updated.bank_name,payerName:updated.payer_name,note:updated.note,verifiedAt:updated.verified_at||null,
  };
}

async function route(request) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method.toUpperCase();
  if (method === 'OPTIONS') return new Response(null, { status: 204 });

  if (method === 'GET' && path === '/health') {
    const [row] = await query('SELECT current_database() AS database, now() AS checked_at');
    const storageReady = !!(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY && process.env.AWS_ENDPOINT_URL_S3);
    return json({ ok: true, database: row?.database || null, storageReady, checkedAt: row?.checked_at || new Date().toISOString() });
  }
  if (method === 'GET' && path === '/api/catalog') {
    const [config, products] = await Promise.all([getConfig(),getProducts({ activeOnly: false })]);
    return json({ config, products });
  }
  if (method === 'GET' && path === '/api/exchange-rates/cop') {
    const rate = await getCopSpotRate();
    return json({ currency:'COP',rate:rate.rate,source:rate.source,updatedAt:rate.updatedAt,stale:rate.stale });
  }
  if (method === 'POST' && path === '/api/auth/login') {
    const body = await request.json().catch(() => ({}));
    const credentials = await getAdminCredentials();
    const incomingUser = String(body.username || '').trim();
    const incomingPass = String(body.password ?? '');
    const expectedUser = Buffer.from(credentials.username);
    const suppliedUser = Buffer.from(incomingUser);
    const userOk = expectedUser.length > 0 && suppliedUser.length === expectedUser.length && timingSafeEqual(suppliedUser, expectedUser);
    const passOk = await passwordMatches(incomingPass, credentials);
    if (!userOk || !passOk) return json({ error: 'Usuario o contraseña incorrectos.' }, 401);
    return json({ token: createToken(credentials.username, credentials.sessionVersion), expiresIn: 43200 });
  }

  const protectedPaths = path.startsWith('/api/admin/');
  if (protectedPaths && !(await verifyToken(request))) return json({ error: 'Tu sesión no es válida o ha expirado. Ingresa nuevamente.' }, 401);

  if (method === 'GET' && path === '/api/admin/exchange-rates/cop') return json(await getCopSpotRate());
  if (method === 'GET' && path === '/api/admin/bootstrap') return json(await getAdminBootstrap());
  if (method === 'POST' && path === '/api/admin/credentials') {
    const body = asObject(await request.json());
    const current = await getAdminCredentials();
    const currentPassword = String(body.currentPassword ?? '');
    if (!(await passwordMatches(currentPassword, current))) {
      throw Object.assign(new Error('La contraseña actual no es correcta.'), { status: 403 });
    }

    const username = String(body.username || '').trim();
    if (!/^[A-Za-z0-9._-]{3,32}$/.test(username)) {
      throw Object.assign(new Error('El usuario debe tener entre 3 y 32 caracteres: letras, números, punto, guion o guion bajo.'), { status: 400 });
    }

    const newPassword = String(body.newPassword ?? '');
    let passwordHash = current.passwordHash;
    let passwordSalt = current.passwordSalt;
    let passwordIterations = current.passwordIterations;
    if (newPassword) {
      if (newPassword.length < 12 || newPassword.length > 128) {
        throw Object.assign(new Error('La nueva contraseña debe tener entre 12 y 128 caracteres.'), { status: 400 });
      }
      passwordIterations = 310000;
      passwordSalt = randomBytes(32).toString('hex');
      passwordHash = (await pbkdf2(newPassword, Buffer.from(passwordSalt, 'hex'), passwordIterations, 32, 'sha256')).toString('hex');
    }

    const sessionVersion = current.sessionVersion + 1;
    await query(
      `INSERT INTO admin_credentials (id,username,password_hash,password_salt,password_iterations,session_version,updated_at)
       VALUES (1,$1,$2,$3,$4,$5,now())
       ON CONFLICT (id) DO UPDATE SET username=EXCLUDED.username,password_hash=EXCLUDED.password_hash,
         password_salt=EXCLUDED.password_salt,password_iterations=EXCLUDED.password_iterations,
         session_version=admin_credentials.session_version+1,updated_at=now()`,
      [username,passwordHash,passwordSalt,passwordIterations,sessionVersion],
    );
    return json({ ok: true, username, sessionInvalidated: true });
  }
  if (method === 'POST' && path === '/api/orders') return json(await createOrder(await request.json()), 201);
  if (method === 'POST' && path === '/api/admin/orders/confirm') {
    const body = await request.json();
    return json(await confirmOrder(String(body.id || ''), body));
  }
  const orderMatch = path.match(/^\/api\/admin\/orders\/([0-9a-f-]{36})$/i);
  if (orderMatch && method === 'DELETE') {
    const [row] = await query(`DELETE FROM orders WHERE id=$1::uuid AND status='pending' RETURNING id`, [orderMatch[1]]);
    if (!row) throw Object.assign(new Error('Solo se pueden eliminar pedidos pendientes.'), { status: 404 });
    return json({ id: row.id, deleted: true });
  }
  if (orderMatch && method === 'PATCH') return json(await updatePendingOrder(orderMatch[1],await request.json()));

  if (method === 'POST' && path === '/api/admin/products') {
    const row = await saveProduct(await request.json());
    return json(row, 201);
  }
  const productMatch = path.match(/^\/api\/admin\/products\/([0-9a-f-]{36})$/i);
  if (productMatch && method === 'PATCH') {
    const body = asObject(await request.json());
    if (typeof body.active !== 'boolean') throw Object.assign(new Error('El estado del producto no es válido.'), { status: 400 });
    const row = await setProductActive(productMatch[1], body.active);
    if (!row) throw Object.assign(new Error('No se encontró el producto.'), { status: 404 });
    return json(row);
  }
  if (productMatch && method === 'PUT') {
    const row = await saveProduct(await request.json(),productMatch[1]);
    if (!row) throw Object.assign(new Error('No se encontró el producto.'), { status: 404 });
    return json(row);
  }
  if (productMatch && method === 'DELETE') {
    const [row] = await query('DELETE FROM products WHERE id=$1::uuid RETURNING id',[productMatch[1]]);
    if (!row) throw Object.assign(new Error('No se encontró el producto.'), { status: 404 });
    return json({ id: row.id, deleted: true });
  }
  if (method === 'POST' && path === '/api/admin/images') return json(await uploadImage(await request.json()),201);
  if (method === 'POST' && path === '/api/admin/config') {
    const body = asObject(await request.json());
    const methods = Array.isArray(body.paymentMethods) ? body.paymentMethods.map((v)=>String(v).trim()).filter(Boolean) : DEFAULT_CONFIG.paymentMethods;
    const [row] = await query(
      `UPDATE business_settings SET business_name=$1,whatsapp=$2,hero_text=$3,hero_subtext=$4,about_text=$5,payment_methods=$6::text[],logo_key=$7,delivery_date=$8::date,ves_rate=COALESCE($9::numeric,ves_rate),cop_rate=COALESCE($10::numeric,cop_rate),updated_at=now() WHERE id=1 RETURNING *,to_json(payment_methods) AS payment_methods_json`,
      [String(body.businessName || DEFAULT_CONFIG.businessName),String(body.whatsapp || '').replace(/\D/g,''),String(body.heroText || ''),String(body.heroSubtext || ''),String(body.aboutText || ''),pgTextArray(methods.length?methods:['Efectivo']),String(body.logoKey || '') || null,String(body.deliveryDate || '') || null,body.vesRate === undefined ? null : Math.max(0,Number(body.vesRate)||0),body.copRate === undefined ? null : Math.max(0,Number(body.copRate)||0)],
    );
    return json({ config: configFromRow(row) });
  }
  if (method === 'POST' && path === '/api/admin/sales/manual') return json(await manualSale(await request.json()),201);
  if (method === 'POST' && path === '/api/admin/purchases') return json(await createPurchase(await request.json()),201);
  if (method === 'POST' && path === '/api/admin/expenses') return json(await createExpense(await request.json()),201);
  if (method === 'GET' && path === '/api/admin/finance/report') {
    return json(await getFinancialReport(url.searchParams.get('from'),url.searchParams.get('to')));
  }
  const cancelSaleMatch = path.match(/^\/api\/admin\/sales\/([0-9a-f-]{36})\/cancel$/i);
  if (cancelSaleMatch && method === 'POST') return json(await cancelSale(cancelSaleMatch[1]));
  const refundCreateMatch=path.match(/^\/api\/admin\/sales\/([0-9a-f-]{36})\/refunds$/i);
  if(refundCreateMatch&&method==='POST') return json(await createSaleRefund(refundCreateMatch[1],await request.json()),201);
  const refundMatch=path.match(/^\/api\/admin\/refunds\/([0-9a-f-]{36})$/i);
  if(refundMatch&&method==='PATCH') return json(await updateSaleRefund(refundMatch[1],await request.json()));
  const saleMatch = path.match(/^\/api\/admin\/sales\/([0-9a-f-]{36})$/i);
  if (saleMatch && method === 'PATCH') return json(await updateSale(saleMatch[1],await request.json()));
  const customerMatch = path.match(/^\/api\/admin\/customers\/([0-9a-f-]{36})$/i);
  if (customerMatch && method === 'PATCH') return json(await updateCustomer(customerMatch[1],await request.json()));
  const paymentComponentMatch=path.match(/^\/api\/admin\/payments\/(sale|order|purchase|expense)\/([0-9a-f-]{36})$/i);
  if(paymentComponentMatch&&method==='PATCH') {
    return json(await updatePaymentComponent(paymentComponentMatch[1].toLowerCase(),paymentComponentMatch[2],asObject(await request.json())));
  }
  if (method === 'POST' && path === '/api/admin/customers/merge') {
    const body = await request.json();
    return json(await mergeCustomers(String(body.primaryId || ''), body.secondaryIds || body.secondaryId || []));
  }
  return json({ error: 'Ruta no encontrada.' },404);
}

export default {
  async fetch(request) {
    const headers = corsHeaders(request);
    try {
      const response = await route(request);
      const merged = new Headers(response.headers);
      for (const [key,value] of Object.entries(headers)) merged.set(key,value);
      return new Response(response.body,{status:response.status,statusText:response.statusText,headers:merged});
    } catch (error) {
      console.error('[karyneapi]',error?.stack || error?.message || String(error));
      const status = Number(error?.status) || (error?.message?.includes('duplicate key') ? 409 : 500);
      const message = status >= 500 ? 'Ocurrió un error interno al procesar la solicitud.' : error.message;
      return json({ error: message },status,headers);
    }
  },
};
