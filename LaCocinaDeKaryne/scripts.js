(function () {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);

  let cart = loadCart();
  let products = [];
  let config = {};
  let checkoutPaymentMethods = ['Efectivo'];
  let checkoutCopRate = null;
  const selectedVariants = new Map();
  let carouselTimer = null;
  let catalogQuery = '';
  let catalogCategory = '';
  let catalogSort = 'default';
  let catalogLayout = (() => {
    try {
      const saved = localStorage.getItem('karyne_catalog_layout');
      return ['grid','one','list'].includes(saved) ? saved : 'grid';
    } catch (_) { return 'grid'; }
  })();

  function normalizeCatalogText(value) {
    return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es').trim();
  }
  function applyCatalogLayout() {
    const grid = $('#productsGrid');
    if (grid) grid.className = 'products-grid layout-' + catalogLayout;
    $$('[data-catalog-layout]').forEach(button => {
      const active = button.dataset.catalogLayout === catalogLayout;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }
  function updateCatalogToolbar(allProducts) {
    const categorySelect = $('#catalogCategory');
    if (categorySelect) {
      const current = catalogCategory;
      const categories = [...new Set(allProducts.map(item => String(item.category || '').trim()).filter(Boolean))]
        .sort((a,b) => a.localeCompare(b,'es',{sensitivity:'base'}));
      categorySelect.innerHTML = '<option value="">Todas las categorías</option>' +
        categories.map(category => '<option value="' + esc(category) + '">' + esc(category) + '</option>').join('');
      if (categories.includes(current)) categorySelect.value = current;
      else { catalogCategory = ''; categorySelect.value = ''; }
    }
    const search = $('#catalogSearch');
    if (search && search.value !== catalogQuery) search.value = catalogQuery;
    const sort = $('#catalogSort');
    if (sort) sort.value = catalogSort;
    applyCatalogLayout();
  }

  function loadCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); }
    catch { return []; }
  }
  function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartUI();
  }

  const fmt = (n) => '$' + Number(n || 0).toFixed(2);
  function phoneDigits(value) { return String(value || '').replace(/\D/g, '').replace(/^00/, ''); }
  function internationalPhone(value, countryCode) {
    let local = phoneDigits(value);
    const code = String(countryCode || '57');
    if ((code === '57' && local.startsWith('57') && local.length === 12) ||
        (code === '58' && local.startsWith('58') && local.length === 12) ||
        (code === '593' && local.startsWith('593') && local.length >= 11) ||
        (code === '1' && local.startsWith('1') && local.length === 11)) return '+' + local;
    if ((code === '58' || code === '593') && local.startsWith('0')) local = local.slice(1);
    return '+' + code + local;
  }
  function formatDeliveryDate(value) {
    const raw = String(value || '').slice(0, 10);
    const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return '';
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0);
    return Number.isNaN(date.getTime())
      ? ''
      : new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  }
  function formatTimeLabel(value) {
    const match = String(value || '').trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!match) return String(value || '').trim();
    const date = new Date();
    date.setHours(Number(match[1]), Number(match[2]), 0, 0);
    return new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit', hour12: true }).format(date);
  }
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
    );

  function toast(msg) {
    const t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._t);
    t._t = setTimeout(() => t.classList.remove('show'), 2600);
  }

  function getVariantName(product, index = 0) {
    if (!product?.hasVariants) return '';
    const images = Array.isArray(product.images) ? product.images : [];
    return String(images[index]?.variantName || ('Opción ' + (index + 1)));
  }

  function productActionHTML(product, variantName) {
    const stock = Math.max(0, Number(product.stock) || 0);
    if (!product.active) return '<button class="btn-add" disabled>No disponible</button>';
    if (stock <= 0) return '<button class="btn-add" disabled>Agotado</button>';

    const item = cart.find(entry =>
      String(entry.productId) === String(product.id) &&
      String(entry.variantName || '') === String(variantName || '')
    );
    if (item && item.qty > 0) {
      return `
        <div class="qty-controls">
          <button data-dec="${esc(product.id)}" data-variant="${esc(variantName || '')}" aria-label="Quitar uno">−</button>
          <span>${item.qty}</span>
          <button data-inc="${esc(product.id)}" data-variant="${esc(variantName || '')}" aria-label="Agregar uno">+</button>
        </div>`;
    }
    return `<button class="btn-add" data-add="${esc(product.id)}">Agregar</button>`;
  }

  function updateProductAction(card, product, index) {
    const footer = card?.querySelector('.product-footer');
    const current = footer?.querySelector('.btn-add, .qty-controls');
    if (current) current.outerHTML = productActionHTML(product, getVariantName(product, index));
  }

  function startCarouselAutoplay() {
    if (carouselTimer || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    carouselTimer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const now = Date.now();
      $$('.carousel-container').forEach(container => {
        if (now < Number(container.dataset.pauseUntil || 0)) return;
        const card = container.closest('.product-card');
        if (!card || card.matches(':hover') || card.contains(document.activeElement)) return;
        const track = container.querySelector('.carousel-track');
        const slides = track?.querySelectorAll('.carousel-slide') || [];
        if (!track || slides.length < 2 || track.clientWidth <= 0) return;
        const current = Math.round(track.scrollLeft / track.clientWidth);
        const next = (current + 1) % slides.length;
        track.scrollTo({ left: next * track.clientWidth, behavior: 'smooth' });
      });
    }, 4200);
  }


  function checkoutCartTotalUsd() {
    return cart.reduce((sum,item) => {
      const product=DB.getProduct(item.productId);
      return sum+(product?Number(product.price||0)*Number(item.qty||0):0);
    },0);
  }

  function checkoutCurrencyLabel(currency) {
    return currency==='VES'?'Bs.':currency==='COP'?'COP':'USD';
  }

  function checkoutFormatAmount(currency,amount) {
    const locale=currency==='VES'?'es-VE':currency==='COP'?'es-CO':'en-US';
    const value=Number(amount)||0;
    return new Intl.NumberFormat(locale,{minimumFractionDigits:2,maximumFractionDigits:2}).format(value)+' '+checkoutCurrencyLabel(currency);
  }

  async function checkoutRate(currency) {
    if(currency==='USD') return 1;
    if(currency==='VES') return Number(config.vesRate)||0;
    if(currency==='COP') {
      if(!checkoutCopRate||Date.now()-checkoutCopRate.loadedAt>30000) {
        const result=await DB.getPublicCopSpotRate();
        checkoutCopRate={rate:Number(result.rate)||0,source:result.source||'Dólar en Colombia',updatedAt:result.updatedAt||null,loadedAt:Date.now()};
      }
      return checkoutCopRate.rate;
    }
    return 0;
  }

  function currentCheckoutRows() {
    return Array.from($('#checkoutPaymentSplits')?.querySelectorAll('[data-checkout-payment-row]')||[]).map(row=>({
      currency:row.querySelector('[data-checkout-currency]')?.value||'USD',
      amount:row.querySelector('[data-checkout-amount]')?.value||'',
      paymentMethod:row.querySelector('[data-checkout-method]')?.value||checkoutPaymentMethods[0]||'Efectivo',
      bankName:row.querySelector('[data-checkout-bank]')?.value||'',
      reference:row.querySelector('[data-checkout-reference]')?.value||'',
      payerName:row.querySelector('[data-checkout-payer]')?.value||'',
      auto:row.dataset.autoAmount==='true',
    }));
  }

  function renderCheckoutPaymentRows(rows) {
    const container=$('#checkoutPaymentSplits');
    if(!container) return;
    const source=Array.isArray(rows)&&rows.length?rows:[{currency:'USD',amount:'',paymentMethod:checkoutPaymentMethods[0]||'Efectivo',auto:true}];
    container.innerHTML=source.map(row=>`
      <div class="checkout-payment-row" data-checkout-payment-row data-auto-amount="${row.auto?'true':'false'}">
        <label>Moneda
          <select data-checkout-currency aria-label="Moneda del pago">
            <option value="USD" ${row.currency==='USD'?'selected':''}>USD · Dólares</option>
            <option value="VES" ${row.currency==='VES'?'selected':''}>VES · Bolívares</option>
            <option value="COP" ${row.currency==='COP'?'selected':''}>COP · Pesos</option>
          </select>
        </label>
        <label>Importe
          <input data-checkout-amount type="number" min="0.01" step="0.01" inputmode="decimal" value="${esc(row.amount)}" placeholder="0.00" aria-label="Importe del pago" />
        </label>
        <label>Medio de pago
          <select data-checkout-method aria-label="Medio de pago">
            ${checkoutPaymentMethods.map(method=>'<option value="'+esc(method)+'" '+(method===row.paymentMethod?'selected':'')+'>'+esc(method)+'</option>').join('')}
          </select>
        </label>
        <label>Banco / plataforma (opcional)
          <input data-checkout-bank type="text" maxlength="120" value="${esc(row.bankName||'')}" placeholder="Banesco, Mercantil, Zelle…" />
        </label>
        <label>Referencia (si ya pagaste)
          <input data-checkout-reference type="text" maxlength="160" value="${esc(row.reference||'')}" placeholder="Número de operación" />
        </label>
        <label>Titular pagador (opcional)
          <input data-checkout-payer type="text" maxlength="120" value="${esc(row.payerName||'')}" placeholder="Nombre del titular" />
        </label>
        <div class="checkout-payment-rate" data-checkout-rate-display></div>
        <div class="checkout-payment-equivalent" data-checkout-equivalent></div>
        <button type="button" class="btn-danger small checkout-payment-remove" data-remove-checkout-payment aria-label="Quitar componente de pago" ${source.length===1?'disabled':''}>×</button>
      </div>`).join('');
    container.querySelectorAll('[data-checkout-payment-row]').forEach(row=>refreshCheckoutPaymentRow(row));
    updateCheckoutPaymentSummary();
  }

  async function refreshCheckoutPaymentRow(row) {
    const currency=row.querySelector('[data-checkout-currency]')?.value||'USD';
    const rateDisplay=row.querySelector('[data-checkout-rate-display]');
    const amountInput=row.querySelector('[data-checkout-amount]');
    const rate=await checkoutRate(currency).catch(()=>0);
    row.dataset.rate=String(rate||0);
    if(rateDisplay) {
      rateDisplay.textContent=currency==='USD'?'Sin conversión':rate>0
        ? '1 USD = '+Number(rate).toLocaleString(currency==='VES'?'es-VE':'es-CO')+' '+checkoutCurrencyLabel(currency)
        : 'No se pudo obtener una tasa. Inténtalo nuevamente.';
    }
    if(row.dataset.autoAmount==='true'&&amountInput) {
      const total=checkoutCartTotalUsd();
      amountInput.value=total>0&&rate>0?(total*rate).toFixed(2):'';
    }
    updateCheckoutPaymentSummary();
  }

  function updateCheckoutPaymentSummary() {
    const summary=$('#checkoutPaymentSummary');
    const container=$('#checkoutPaymentSplits');
    if(!summary||!container)return;
    const total=checkoutCartTotalUsd();
    const rows=Array.from(container.querySelectorAll('[data-checkout-payment-row]'));
    if(rows.length===1&&rows[0].dataset.autoAmount==='true') {
      const row=rows[0];
      const currency=row.querySelector('[data-checkout-currency]')?.value||'USD';
      const rate=currency==='USD'?1:Number(row.dataset.rate)||0;
      if(rate>0)row.querySelector('[data-checkout-amount]').value=(total*rate).toFixed(2);
    }
    let receivedUsd=0;
    let valid=true;
    rows.forEach(row=>{
      const currency=row.querySelector('[data-checkout-currency]')?.value||'USD';
      const amount=Number(row.querySelector('[data-checkout-amount]')?.value);
      const rate=Number(row.dataset.rate)||0;
      const equivalent=currency==='USD'?amount:rate>0?amount/rate:0;
      const display=row.querySelector('[data-checkout-equivalent]');
      if(display) display.textContent=Number.isFinite(equivalent)&&equivalent>0?'Equivale a '+fmt(equivalent)+' USD':'';
      if(!Number.isFinite(amount)||amount<=0||!Number.isFinite(equivalent)||equivalent<=0) valid=false;
      else receivedUsd+=equivalent;
    });
    const delta=receivedUsd-total;
    const remaining=total-receivedUsd;
    if(!total) summary.textContent='Agrega productos para calcular el pago.';
    else if(!valid) summary.textContent='Completa los importes y verifica las tasas de cada componente.';
    else if(Math.abs(delta)<=0.02) summary.textContent='Desglose completo · '+fmt(receivedUsd)+' USD equivalente. El negocio verificará cada pago antes de marcarlo como recibido.';
    else if(remaining>0) summary.textContent='Faltan '+fmt(remaining)+' USD por distribuir.';
    else summary.textContent='Hay un excedente de '+fmt(Math.abs(remaining))+' USD. Ajusta los importes.';
    summary.classList.toggle('is-valid',valid&&Math.abs(delta)<=0.02&&total>0);
    summary.classList.toggle('is-invalid',total>0&&(!valid||Math.abs(delta)>0.02));
  }

  async function collectCheckoutPayments(totalUsd) {
    const rows=Array.from($('#checkoutPaymentSplits')?.querySelectorAll('[data-checkout-payment-row]')||[]);
    if(!rows.length) throw new Error('Agrega al menos un componente de pago.');
    const payments=[];
    for(const row of rows) {
      const currency=row.querySelector('[data-checkout-currency]').value||'USD';
      const amount=Number(row.querySelector('[data-checkout-amount]').value);
      const paymentMethod=row.querySelector('[data-checkout-method]').value||'';
      const bankName=row.querySelector('[data-checkout-bank]')?.value.trim()||'';
      const reference=row.querySelector('[data-checkout-reference]')?.value.trim()||'';
      const payerName=row.querySelector('[data-checkout-payer]')?.value.trim()||'';
      const rate=currency==='USD'?null:await checkoutRate(currency);
      if(!Number.isFinite(amount)||amount<=0||!paymentMethod) throw new Error('Completa el importe y el medio de cada pago.');
      if(currency!=='USD'&&(!Number.isFinite(rate)||rate<=0)) throw new Error('No hay una tasa válida para '+currency+'.');
      payments.push({currency,amount,paymentMethod,exchangeRate:rate,bankName,reference,payerName});
    }
    const equivalent=payments.reduce((sum,payment)=>sum+(payment.currency==='USD'?payment.amount:payment.amount/payment.exchangeRate),0);
    if(Math.abs(equivalent-totalUsd)>0.02) throw new Error('Los pagos equivalen a '+fmt(equivalent)+' USD y el pedido suma '+fmt(totalUsd)+' USD. Ajusta los componentes.');
    return payments;
  }

  function checkoutPaymentDescription(payments) {
    return payments.map(payment=>payment.paymentMethod+' · '+payment.currency).join(' + ');
  }

  function applyConfig() {
    try {
      config = DB.getConfig();
      document.title = config.businessName || 'La Cocina de Karyne';
      if ($('#brandName')) $('#brandName').textContent = config.businessName || 'La Cocina de Karyne';
      if ($('#footerBrand')) $('#footerBrand').textContent = config.businessName || 'La Cocina de Karyne';

      if ($('#brandLogo')) {
        if (config.logo) {
          $('#brandLogo').innerHTML = `<img src="${esc(config.logo)}" alt="logo" />`;
        } else {
          $('#brandLogo').innerHTML = `<span class="brand-initial">${(config.businessName || 'K').charAt(0).toUpperCase()}</span>`;
        }
      }

      let wa = String(config.whatsapp || '').replace(/\D/g, '');

      if (wa.length === 10) wa = '57' + wa;
      const hasWhatsapp = wa.length >= 10;
      const whatsappUrl = hasWhatsapp ? `https://wa.me/${wa}` : '';
      ['navWhatsapp', 'heroWa', 'contactWa', 'waFloat'].forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        if (hasWhatsapp) {
          el.href = whatsappUrl;
          el.target = '_blank';
          el.rel = 'noopener';
          el.classList.remove('wa-unconfigured');
          el.removeAttribute('aria-disabled');
          el.removeAttribute('title');
        } else {

          el.href = '#';
          el.removeAttribute('target');
          el.setAttribute('aria-disabled', 'true');
          el.classList.add('wa-unconfigured');
          el.title = 'Configura el número de WhatsApp en Administración > Configuración.';
        }
      });

      if ($('#heroTitle')) $('#heroTitle').textContent = config.heroText || 'Bienvenido';
      if ($('#heroSub')) $('#heroSub').textContent = config.heroSubtext || '';
      if ($('#aboutText')) $('#aboutText').textContent = config.aboutText || '';
      const reminder = $('#deliveryDateReminder');
      if (reminder) {
        const deliveryDateText = formatDeliveryDate(config.deliveryDate);
        reminder.textContent = deliveryDateText
          ? 'Recuerda: el ' + deliveryDateText + ' se realizan las entregas y la preparación de cocina.'
          : '';
        reminder.hidden = !deliveryDateText;
      }
      if ($('#year')) $('#year').textContent = new Date().getFullYear();

      const configuredMethods=(Array.isArray(config.paymentMethods)?config.paymentMethods:[]).map(method=>String(method||'').trim()).filter(Boolean);
      const granularVesMethods=configuredMethods.some(method=>normalizeCatalogText(method)==='transferencia y/o pago movil en bolivares')
        ? ['Transferencia bancaria VES','Pago Móvil VES'] : [];
      checkoutPaymentMethods = Array.from(new Set([
        ...configuredMethods,...granularVesMethods,'Efectivo','Transferencia','Zelle'
      ].filter(Boolean)));
      const existingRows=currentCheckoutRows();
      renderCheckoutPaymentRows(existingRows.length?existingRows:undefined);

    } catch (e) {
      console.error("Error aplicando configuración:", e);
    }
  }

  function renderProducts() {
    try {
      products = DB.getProducts(false);
      const grid = $('#productsGrid');
      const empty = $('#emptyProducts');

      if (!grid || !empty) return;

      if (!Array.isArray(products) || products.length === 0) {
        grid.innerHTML = '';
        empty.hidden = false;
        const message = empty.querySelector('p');
        if (message) message.textContent = 'Aún no hay productos disponibles. Vuelve pronto.';
        if ($('#catalogResultCount')) $('#catalogResultCount').textContent = '0 productos';
        updateCatalogToolbar([]);
        return;
      }

      updateCatalogToolbar(products);
      const query = normalizeCatalogText(catalogQuery);
      const filtered = products.filter(product => {
        const matchesCategory = !catalogCategory || String(product.category || '') === catalogCategory;
        const name = normalizeCatalogText(product.name);
        const variants = Array.isArray(product.images) ? product.images.map(image => image.variantName || '').join(' ') : '';
        const searchable = normalizeCatalogText([product.name,product.category,product.description,variants].join(' '));
        return matchesCategory && (!query || searchable.includes(query));
      });
      const sorted = filtered.slice().sort((a,b) => {
        if (catalogSort === 'name-asc') return String(a.name || '').localeCompare(String(b.name || ''),'es',{sensitivity:'base'});
        if (catalogSort === 'name-desc') return String(b.name || '').localeCompare(String(a.name || ''),'es',{sensitivity:'base'});
        if (catalogSort === 'price-asc') return Number(a.price || 0)-Number(b.price || 0) ||
          String(a.name || '').localeCompare(String(b.name || ''),'es',{sensitivity:'base'});
        if (catalogSort === 'price-desc') return Number(b.price || 0)-Number(a.price || 0) ||
          String(a.name || '').localeCompare(String(b.name || ''),'es',{sensitivity:'base'});
        if (query) {
          const aPrefix = normalizeCatalogText(a.name).startsWith(query) ? 0 : 1;
          const bPrefix = normalizeCatalogText(b.name).startsWith(query) ? 0 : 1;
          if (aPrefix !== bPrefix) return aPrefix-bPrefix;
        }
        if (!!a.active !== !!b.active) return a.active ? -1 : 1;
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
      empty.hidden = sorted.length > 0;
      const emptyMessage = empty.querySelector('p');
      if (emptyMessage) emptyMessage.textContent = query || catalogCategory
        ? 'No encontramos productos con esos filtros. Prueba otra búsqueda.'
        : 'Aún no hay productos disponibles. Vuelve pronto.';
      if ($('#catalogResultCount')) $('#catalogResultCount').textContent = sorted.length + ' producto' + (sorted.length === 1 ? '' : 's');
      if (!sorted.length) {
        grid.innerHTML = '';
        return;
      }

      grid.innerHTML = sorted
        .map((p) => {
          if (!p) return '';

          const imgs = Array.isArray(p.images) && p.images.length > 0 ? p.images : [{ url: '', variantName: '' }];
          const selectedIndex = Math.min(
            Math.max(0, Number(selectedVariants.get(String(p.id)) || 0)),
            imgs.length - 1
          );
          selectedVariants.set(String(p.id), selectedIndex);
          const selectedVariantName = getVariantName({ ...p, images: imgs }, selectedIndex);
          const inCart = cart.find(c =>
            String(c.productId) === String(p.id) &&
            String(c.variantName || '') === String(selectedVariantName || '')
          );
          const qty = inCart ? inCart.qty : 0;
          const stock = Number(p.stock) || 0;
          const active = !!p.active;
          const soldOut = active && stock <= 0;
          const low = active && stock > 0 && stock <= 5;
          const inactive = !active;

          let badge = '';
          if (inactive) badge = '<span class="badge badge-inactive">No disponible</span>';
          else if (soldOut) badge = '<span class="badge badge-out">Agotado</span>';
          else if (low) badge = `<span class="badge badge-low">¡Quedan ${stock}!</span>`;

          const hasMultiple = imgs.length > 1;

          let carouselHTML = '';
          if (hasMultiple) {
            carouselHTML = `
              <div class="carousel-container" id="carousel-${p.id}">
                <div class="carousel-track" data-initial-index="${selectedIndex}">
                  ${imgs.map((img, idx) => `
                    <div class="carousel-slide" ${img.url ? `style="background-image:url('${esc(img.url)}')"` : ''} data-idx="${idx}">
                      ${!img.url ? `<span class="product-initial">${esc((p.name || '?').charAt(0).toUpperCase())}</span>` : ''}
                    </div>
                  `).join('')}
                </div>
                ${hasMultiple ? `
                  <div class="carousel-dots">
                    ${imgs.map((_, idx) => `<span class="dot ${idx === selectedIndex ? 'active' : ''}" data-target="${idx}"></span>`).join('')}
                  </div>
                ` : ''}
              </div>
            `;
          } else {
            carouselHTML = `
              <div class="product-image" ${imgs[0].url ? `style="background-image:url('${esc(imgs[0].url)}')"` : ''}>
                ${!imgs[0].url ? `<span class="product-initial">${esc((p.name || '?').charAt(0).toUpperCase())}</span>` : ''}
              </div>
            `;
          }

          let variantsHTML = '';
          if (p.hasVariants && imgs.length > 1) {
            variantsHTML = `
              <div class="variant-selector" data-product-id="${p.id}">
                ${imgs.map((img, idx) => `
                  <button class="variant-btn ${idx === selectedIndex ? 'active' : ''}" data-idx="${idx}" data-variant="${esc(img.variantName || 'Opción ' + (idx+1))}">
                    ${esc(img.variantName || 'Opción ' + (idx+1))}
                  </button>
                `).join('')}
              </div>
            `;
          }

          const buttonHTML = productActionHTML(p, selectedVariantName);

          let stockText = '';
          if (active && !soldOut) stockText = `<span class="product-stock-text ${low ? '' : ''}">Quedan ${stock}</span>`;

          return `
          <article class="product-card ${soldOut || inactive ? 'sold-out' : ''} ${inactive ? 'inactive' : ''}" data-product-id="${esc(p.id)}">
            <div class="product-image-wrap">
              ${badge}
              ${carouselHTML}
            </div>
            <div class="product-body">
              ${p.category ? `<span class="product-category">${esc(p.category)}</span>` : ''}
              <h3>${esc(p.name)}</h3>
              ${p.description ? `<p class="product-desc">${esc(p.description)}</p>` : ''}
              ${variantsHTML}
              <div class="product-footer">
                <div class="product-price-wrap">
                  <span class="product-price">${fmt(p.price)} <small>USD</small></span>
                  ${stockText}
                </div>
                ${buttonHTML}
              </div>
            </div>
          </article>`;
        })
        .join('');

      $$('.carousel-track').forEach(track => {
        const initialIndex = Math.max(0, Number(track.dataset.initialIndex) || 0);
        if (initialIndex && track.clientWidth) track.scrollLeft = initialIndex * track.clientWidth;
        const card = track.closest('.product-card');
        const product = products.find(item => String(item.id) === String(card?.dataset.productId));
        let framePending = false;
        track.addEventListener('scroll', () => {
          if (framePending) return;
          framePending = true;
          requestAnimationFrame(() => {
            framePending = false;
            const width = track.clientWidth || track.offsetWidth;
            if (!width || !card) return;
            const slides = track.querySelectorAll('.carousel-slide');
            const idx = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / width)));
            card.querySelectorAll('.carousel-dots .dot').forEach((dot, i) => dot.classList.toggle('active', i === idx));
            card.querySelectorAll('.variant-btn').forEach((btn, i) => btn.classList.toggle('active', i === idx));
            if (product && selectedVariants.get(String(product.id)) !== idx) {
              selectedVariants.set(String(product.id), idx);
              if (product.hasVariants) updateProductAction(card, product, idx);
            }
          });
        }, { passive: true });
      });
      $$('.carousel-container').forEach(container => {
        container.addEventListener('pointerdown', () => {
          container.dataset.pauseUntil = String(Date.now() + 6000);
        }, { passive: true });
      });
      startCarouselAutoplay();

    } catch (err) {
      console.error("Error crítico renderizando productos:", err);
    }
  }

  document.body.addEventListener('click', (e) => {
    const dot = e.target.closest('.dot');
    if (dot) {
      const idx = parseInt(dot.dataset.target, 10);
      const container = dot.closest('.carousel-container');
      const card = dot.closest('.product-card');
      const track = container?.querySelector('.carousel-track');
      const product = products.find(item => String(item.id) === String(card?.dataset.productId));
      if (container) container.dataset.pauseUntil = String(Date.now() + 5000);
      if (product) {
        selectedVariants.set(String(product.id), idx);
        card.querySelectorAll('.carousel-dots .dot').forEach((item, i) => item.classList.toggle('active', i === idx));
        card.querySelectorAll('.variant-btn').forEach((item, i) => item.classList.toggle('active', i === idx));
        if (product.hasVariants) updateProductAction(card, product, idx);
      }
      if (track) track.scrollTo({ left: idx * track.clientWidth, behavior: 'smooth' });
      return;
    }
    const varBtn = e.target.closest('.variant-btn');
    if (varBtn) {
      const idx = parseInt(varBtn.dataset.idx, 10);
      const selector = varBtn.closest('.variant-selector');
      const card = selector?.closest('.product-card');
      const container = card?.querySelector('.carousel-container');
      const track = container?.querySelector('.carousel-track');
      const product = products.find(item => String(item.id) === String(card?.dataset.productId));
      if (container) container.dataset.pauseUntil = String(Date.now() + 5000);
      if (product) {
        selectedVariants.set(String(product.id), idx);
        card.querySelectorAll('.variant-btn').forEach((item, i) => item.classList.toggle('active', i === idx));
        card.querySelectorAll('.carousel-dots .dot').forEach((item, i) => item.classList.toggle('active', i === idx));
        updateProductAction(card, product, idx);
      }
      if (track) track.scrollTo({ left: idx * track.clientWidth, behavior: 'smooth' });
      return;
    }
  });

  function addToCart(id) {
    const p = products.find((x) => x.id === id);
    if (!p || !p.active) return;

    const variantIndex = selectedVariants.get(String(id)) || 0;
    const variantName = getVariantName(p, variantIndex);

    const stock = Number(p.stock) || 0;
    const item = cart.find((c) => c.productId === id && c.variantName === variantName);

    if (item) {
      if (item.qty >= stock) return toast(`Solo quedan ${stock} unidades`);
      item.qty++;
    } else {
      if (stock <= 0) return toast('Producto agotado');
      cart.push({ productId: id, variantName, qty: 1 });
    }
    saveCart();
    renderProducts();
    toast('Agregado al pedido');
  }

  function changeQty(id, variantName, delta) {
    const item = cart.find((c) => c.productId === id && c.variantName === variantName);
    if (!item) return;
    const p = DB.getProduct(id);
    const stock = p ? Number(p.stock) || 0 : 0;
    if (delta > 0 && item.qty >= stock) return toast(`Solo quedan ${stock} unidades`);
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter((c) => !(c.productId === id && c.variantName === variantName));
    saveCart();
    renderProducts();
  }

  function removeFromCart(id, variantName) {
    cart = cart.filter((c) => !(c.productId === id && c.variantName === variantName));
    saveCart();
    renderProducts();
  }

  function updateCartUI() {
    try {
      const count = cart.reduce((s, c) => s + c.qty, 0);
      if ($('#cartCount')) {
        $('#cartCount').textContent = count;
        $('#cartCount').classList.toggle('visible', count > 0);
      }

      const itemsEl = $('#cartItems');
      if (!itemsEl) return;

      if (cart.length === 0) {
        itemsEl.innerHTML = `<div class="cart-empty"><span>🍲</span><p>Tu pedido está vacío</p></div>`;
        if ($('#cartTotal')) $('#cartTotal').textContent = '$0.00';
        return;
      }

      let total = 0;
      itemsEl.innerHTML = cart
        .map((c) => {
          const p = DB.getProduct(c.productId);
          if (!p) return '';
          const line = p.price * c.qty;
          total += line;

          let imgUrl = '';
          const productImages = Array.isArray(p.images) ? p.images : [];
          if (p.hasVariants && productImages.length > 0) {
            const variantIndex = productImages.findIndex((image, index) =>
              getVariantName(p, index) === String(c.variantName || '')
            );
            imgUrl = productImages[variantIndex >= 0 ? variantIndex : 0]?.url || '';
          } else if (productImages.length > 0) {
            imgUrl = productImages[0].url || '';
          }

          const displayName = c.variantName ? `${esc(p.name)} (${esc(c.variantName)})` : esc(p.name);

          return `
          <div class="cart-item">
            <div class="cart-item-img" ${imgUrl ? `style="background-image:url('${esc(imgUrl)}')"` : ''}>
              ${!imgUrl ? esc((p.name || '?').charAt(0).toUpperCase()) : ''}
            </div>
            <div class="cart-item-info">
              <strong>${displayName}</strong>
              <span>${fmt(p.price)} c/u</span>
            </div>
            <div class="cart-item-qty">
              <button data-dec="${p.id}" data-variant="${esc(c.variantName)}" aria-label="Quitar uno">−</button>
              <span>${c.qty}</span>
              <button data-inc="${p.id}" data-variant="${esc(c.variantName)}" aria-label="Agregar uno">+</button>
            </div>
            <div class="cart-item-total">${fmt(line)}</div>
            <button class="cart-item-remove" data-rm="${p.id}" data-variant="${esc(c.variantName)}" aria-label="Quitar">×</button>
          </div>`;
        })
        .join('');
      if ($('#cartTotal')) $('#cartTotal').textContent = fmt(total);
      updateCheckoutPaymentSummary();
    } catch (e) {
      console.error("Error actualizando carrito:", e);
    }
  }

  const openCart = () => {
    document.body.classList.add('cart-open');
    if ($('#cartDrawer')) {
      $('#cartDrawer').classList.add('open');
      $('#cartDrawer').setAttribute('aria-hidden', 'false');
    }
    if ($('#cartOverlay')) $('#cartOverlay').classList.add('open');
    if ($('#cartBtn')) $('#cartBtn').setAttribute('aria-expanded', 'true');
    updateCartUI();
    $('#closeCart')?.focus();
  };
  const closeCart = () => {
    document.body.classList.remove('cart-open');
    if ($('#cartDrawer')) {
      $('#cartDrawer').classList.remove('open');
      $('#cartDrawer').setAttribute('aria-hidden', 'true');
    }
    if ($('#cartOverlay')) $('#cartOverlay').classList.remove('open');
    if ($('#cartBtn')) {
      $('#cartBtn').setAttribute('aria-expanded', 'false');
      $('#cartBtn').focus();
    }
  };

  async function submitCheckout(e) {
    e.preventDefault();
    if (cart.length === 0) return toast('Tu pedido está vacío');

    const f = e.target;
    const submit = f.querySelector('button[type="submit"]');
    if (submit.disabled) return;

    const name = f.elements.customerName.value.trim();
    const lastName = f.elements.customerLastName.value.trim();
    const phone = internationalPhone(f.elements.customerPhone.value, f.elements.customerCountry.value);
    const delivery = f.elements.deliveryType.value;
    const address = f.elements.customerAddress.value.trim();
    const deliveryTime = f.elements.deliveryTime.value.trim();

    if (!name || !lastName) return toast('Por favor completa tu nombre');
    if (phoneDigits(phone).length < 9) return toast('Por favor ingresa un celular válido');
    if (delivery === 'Domicilio' && !address) return toast('Por favor completa la dirección de entrega');

    const total = checkoutCartTotalUsd();
    let payments;
    try { payments=await collectCheckoutPayments(total); }
    catch(error) { return toast(error.message); }
    const payment = checkoutPaymentDescription(payments);
    const customer = {
      firstName: name,
      lastName,
      name: (name + ' ' + lastName).trim(),
      phone,
      payment,
      delivery,
      address: delivery === 'Domicilio' ? address : 'Recoge en local',
      deliveryTime: deliveryTime || ''
    };

    const wa = (config.whatsapp || '').replace(/\D/g, '');
    if (!wa) return toast('Configura el WhatsApp del negocio en el panel de administración');

    const lines = [
      'Hola, Karyne.',
      'Deseo realizar este pedido:',
      ''
    ];
    const items = [];

    cart.forEach((c) => {
      const p = DB.getProduct(c.productId);
      if (!p) return;
      const lt = p.price * c.qty;
      const displayName = c.variantName ? p.name + ' (' + c.variantName + ')' : p.name;
      items.push({ productId: p.id, name: displayName, qty: c.qty, price: p.price, variantName: c.variantName });
      lines.push(
        'Producto: ' + displayName,
        'Cantidad solicitada: ' + c.qty + (c.qty === 1 ? ' unidad' : ' unidades'),
        'Precio por unidad: ' + fmt(p.price) + ' USD',
        'Subtotal del producto: ' + fmt(lt) + ' USD',
        ''
      );
    });

    if (!items.length) return toast('Los productos del pedido ya no están disponibles. Actualiza la página.');
    lines.push('', '*TOTAL DEL PEDIDO: ' + fmt(total) + ' USD*', '', '*DESGLOSE DEL PAGO*');
    lines.push('Estado de los pagos: declarados por el cliente; pendientes de verificación por el negocio.','');
    payments.forEach((paymentRow,index)=>{
      const rate=paymentRow.exchangeRate;
      const equivalent=paymentRow.currency==='USD'?paymentRow.amount:paymentRow.amount/rate;
      lines.push('Componente '+(index+1)+': '+checkoutFormatAmount(paymentRow.currency,paymentRow.amount)+' · '+paymentRow.paymentMethod);
      if(paymentRow.currency!=='USD') lines.push('Tasa aplicada: '+Number(rate).toLocaleString(paymentRow.currency==='VES'?'es-VE':'es-CO')+' '+checkoutCurrencyLabel(paymentRow.currency)+'/USD');
      if(paymentRow.bankName) lines.push('Banco / plataforma: '+paymentRow.bankName);
      if(paymentRow.reference) lines.push('Referencia: '+paymentRow.reference);
      if(paymentRow.payerName) lines.push('Titular pagador: '+paymentRow.payerName);
      lines.push('Equivalente: '+fmt(equivalent)+' USD','');
    });
    lines.push('', 'Datos del cliente');
    lines.push('Nombre: ' + customer.name);
    lines.push('Celular: ' + customer.phone);
    lines.push('Métodos de pago: ' + customer.payment);
    if (customer.delivery === 'Domicilio') {
      lines.push('Entrega: A domicilio');
      lines.push('Dirección: ' + customer.address);
    } else {
      lines.push('Entrega: Recoger en el local');
    }
    if (customer.deliveryTime) lines.push('Hora de entrega: ' + formatTimeLabel(customer.deliveryTime));

    const requestSignature = JSON.stringify({
      customer,
      payments,
      items: items.map(item => ({ productId: item.productId, qty: item.qty, variantName: item.variantName || '' }))
    });
    if (f.dataset.orderRequestSignature !== requestSignature || !f.dataset.orderRequestId) {
      f.dataset.orderRequestSignature = requestSignature;
      f.dataset.orderRequestId = crypto.randomUUID
        ? crypto.randomUUID()
        : (Date.now() + '-' + Math.random());
    }

    const whatsappTab = window.open('about:blank', '_blank');
    submit.disabled = true;
    submit.textContent = 'Guardando pedido...';

    try {
      await DB.createPendingOrder({
        requestId: f.dataset.orderRequestId,
        items,
        total,
        customer,
        payments
      });

      delete f.dataset.orderRequestSignature;
      delete f.dataset.orderRequestId;
      const whatsappUrl = 'https://wa.me/' + wa + '?text=' + encodeURIComponent(lines.join('\n'));

      cart = [];
      saveCart();
      f.reset();
      renderCheckoutPaymentRows();
      if ($('#addressLabel')) $('#addressLabel').style.display = 'flex';
      closeCart();
      renderProducts();
      if (whatsappTab) whatsappTab.location.href = whatsappUrl;
      else window.location.href = whatsappUrl;
      toast('Pedido registrado. Abriendo WhatsApp...');
    } catch (error) {
      if (whatsappTab) whatsappTab.close();
      toast(error?.message || 'No se pudo registrar el pedido. Tu carrito sigue intacto.');
    } finally {
      submit.disabled = false;
      submit.textContent = 'Comprar por WhatsApp';
    }
  }

  function bindEvents() {

    document.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target : event.target?.parentElement;
      const unavailableLink = target?.closest('a.wa-unconfigured');
      if (!unavailableLink) return;
      event.preventDefault();
      toast('WhatsApp aún no está configurado. En Administración > Configuración, guarda el número del negocio con el indicativo del país (Colombia: 57).');
    });

    const navLinks = $('#navLinks');
    const navToggle = $('#navToggle');
    const closeMenuBtn = $('#closeMenuBtn');

    const closeMobileMenu = () => {
      if (navLinks) navLinks.classList.remove('open');
      if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
    };

    if (navToggle) navToggle.addEventListener('click', () => {
      if (!navLinks) return;
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    if (closeMenuBtn) closeMenuBtn.addEventListener('click', closeMobileMenu);

    if (navLinks) {
      navLinks.addEventListener('click', (event) => {
        const link = event.target.closest('a');
        if (!link || !navLinks.contains(link)) return;
        closeMobileMenu();
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      closeCart();
      if ($('#navLinks')) $('#navLinks').classList.remove('open');
      if ($('#navToggle')) $('#navToggle').setAttribute('aria-expanded', 'false');
    });

    const catalogSearch = $('#catalogSearch');
    if (catalogSearch) catalogSearch.addEventListener('input',event => {
      catalogQuery = event.target.value || '';
      renderProducts();
    });
    const catalogCategorySelect = $('#catalogCategory');
    if (catalogCategorySelect) catalogCategorySelect.addEventListener('change',event => {
      catalogCategory = event.target.value || '';
      renderProducts();
    });
    const catalogSortSelect = $('#catalogSort');
    if (catalogSortSelect) catalogSortSelect.addEventListener('change',event => {
      catalogSort = event.target.value || 'default';
      renderProducts();
    });
    document.body.addEventListener('click',event => {
      const layoutButton = event.target.closest('[data-catalog-layout]');
      if (!layoutButton) return;
      catalogLayout = layoutButton.dataset.catalogLayout || 'grid';
      try { localStorage.setItem('karyne_catalog_layout',catalogLayout); } catch (_) {}
      applyCatalogLayout();
    });

    const refreshCatalogBtn = $('#refreshCatalogBtn');
    if (refreshCatalogBtn) refreshCatalogBtn.addEventListener('click', async () => {
      if (refreshCatalogBtn.disabled) return;
      const original = refreshCatalogBtn.innerHTML;
      refreshCatalogBtn.disabled = true;
      refreshCatalogBtn.textContent = '⏳ Actualizando…';
      try {
        await DB.initPublic();
        toast('Catálogo actualizado ✅');
      } catch (error) {
        toast(error?.message || 'No se pudo actualizar el catálogo.');
      } finally {
        refreshCatalogBtn.disabled = false;
        refreshCatalogBtn.innerHTML = original;
      }
    });

    if ($('#cartBtn')) $('#cartBtn').addEventListener('click', openCart);
    if ($('#cartOverlay')) $('#cartOverlay').addEventListener('click', closeCart);
    if ($('#closeCart')) $('#closeCart').addEventListener('click', closeCart);
    if ($('#checkoutForm')) $('#checkoutForm').addEventListener('submit', submitCheckout);
    $('#addCheckoutPayment')?.addEventListener('click',()=>{
      const rows=currentCheckoutRows();
      if(rows.length>=6)return toast('Puedes combinar hasta seis componentes de pago.');
      rows.push({currency:'USD',amount:'',paymentMethod:checkoutPaymentMethods[0]||'Efectivo',auto:false});
      renderCheckoutPaymentRows(rows);
    });
    $('#checkoutPaymentSplits')?.addEventListener('input',event=>{
      const row=event.target.closest('[data-checkout-payment-row]');
      if(!row)return;
      if(event.target.matches('[data-checkout-amount]')) row.dataset.autoAmount='false';
      updateCheckoutPaymentSummary();
    });
    $('#checkoutPaymentSplits')?.addEventListener('change',event=>{
      const row=event.target.closest('[data-checkout-payment-row]');
      if(!row)return;
      if(event.target.matches('[data-checkout-currency]')) {
        row.dataset.autoAmount='true';
        refreshCheckoutPaymentRow(row);
      } else updateCheckoutPaymentSummary();
    });
    $('#checkoutPaymentSplits')?.addEventListener('click',event=>{
      const button=event.target.closest('[data-remove-checkout-payment]');
      if(!button)return;
      const rows=currentCheckoutRows();
      const index=Array.from($('#checkoutPaymentSplits').querySelectorAll('[data-checkout-payment-row]')).indexOf(button.closest('[data-checkout-payment-row]'));
      if(index>=0) rows.splice(index,1);
      renderCheckoutPaymentRows(rows.length?rows:undefined);
    });

    const deliveryType = $('#deliveryType');
    if (deliveryType) {
      deliveryType.addEventListener('change', (e) => {
        const label = $('#addressLabel');
        if (label) label.style.display = e.target.value === 'Domicilio' ? 'flex' : 'none';
      });
    }

    document.body.addEventListener('click', (e) => {
      const add = e.target.closest('[data-add]');
      if (add) return addToCart(add.dataset.add);
      const inc = e.target.closest('[data-inc]');
      if (inc) return changeQty(inc.dataset.inc, inc.dataset.variant || '', 1);
      const dec = e.target.closest('[data-dec]');
      if (dec) return changeQty(dec.dataset.dec, dec.dataset.variant || '', -1);
      const rm = e.target.closest('[data-rm]');
      if (rm) return removeFromCart(rm.dataset.rm, rm.dataset.variant || '');
    });

    window.addEventListener('db-updated', () => { applyConfig(); renderProducts(); updateCartUI(); });
  }

  async function init() {
    bindEvents();
    try {
      await DB.initPublic();
      applyConfig();
      renderProducts();
      updateCartUI();
    } catch (error) {
      console.error('No se pudo iniciar el catálogo remoto:', error);
      if ($('#productsGrid')) $('#productsGrid').innerHTML = '<div class="admin-empty">No se pudo conectar con el catálogo. Comprueba tu conexión y vuelve a cargar la página.</div>';
      toast('No se pudo conectar con el servidor del catálogo.');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
