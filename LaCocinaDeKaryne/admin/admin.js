(function () {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);
  const fmt = (n) => '$' + Number(n || 0).toFixed(2);
  const PHONE_COUNTRIES = [
    { code: '57', label: '🇨🇴 Colombia (+57)' },
    { code: '58', label: '🇻🇪 Venezuela (+58)' },
    { code: '1', label: '🇺🇸 Estados Unidos (+1)' },
    { code: '593', label: '🇪🇨 Ecuador (+593)' }
  ];
  function phoneDigits(value) { return String(value || '').replace(/\D/g, '').replace(/^00/, ''); }
  function detectPhoneCountry(value) {
    const digits = phoneDigits(value);
    if (digits.startsWith('593')) return '593';
    if (digits.startsWith('58') || /^0?4(?:12|14|16|24|26)\d{7}$/.test(digits)) return '58';
    if (digits.startsWith('57') || /^3\d{9}$/.test(digits)) return '57';
    if (digits.startsWith('1') && digits.length === 11) return '1';
    if (/^09\d{8}$/.test(digits)) return '593';
    return '57';
  }
  function splitPhoneForEditor(value) {
    let digits = phoneDigits(value);
    const country = detectPhoneCountry(value);
    if (digits.startsWith(country)) digits = digits.slice(country.length);
    if ((country === '58' || country === '593') && digits.startsWith('0')) digits = digits.slice(1);
    return { country, local: digits };
  }
  function buildInternationalPhone(value, countryCode) {
    let local = phoneDigits(value);
    const code = String(countryCode || '57');
    if (local.startsWith(code) && local.length > code.length + 5) return '+' + local;
    if ((code === '58' || code === '593') && local.startsWith('0')) local = local.slice(1);
    return '+' + code + local;
  }
  function whatsappPhone(value) {
    const raw = phoneDigits(value);
    if (!raw) return '';
    const country = detectPhoneCountry(raw);
    if (raw.startsWith(country) && raw.length > country.length + 5) return raw;
    return phoneDigits(buildInternationalPhone(raw, country));
  }
  function fillCountrySelect(select, selected) {
    if (!select) return;
    const current = String(selected || select.value || '57');
    select.innerHTML = PHONE_COUNTRIES.map(country => '<option value="' + country.code + '">' + country.label + '</option>').join('');
    select.value = PHONE_COUNTRIES.some(country => country.code === current) ? current : '57';
  }
  function countryOptions(selected = '57') {
    return PHONE_COUNTRIES.map(country => '<option value="' + country.code + '" ' + (country.code === String(selected) ? 'selected' : '') + '>' + country.label + '</option>').join('');
  }
  function categoryKey(value) { return String(value || '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es').replace(/\s+/g, ' '); }
  function syncCategoryOptions(selectedValue) {
    const select = $('#productForm select[name="category"]'); if (!select) return;
    const current = String(selectedValue || select.value || '').trim().replace(/\s+/g, ' '), categories = new Map();
    DB.getProducts(false).forEach(product => { const label = String(product.category || '').trim().replace(/\s+/g, ' '), key = categoryKey(label); if (label && key && !categories.has(key)) categories.set(key, label); });
    const currentKey = categoryKey(current); if (current && currentKey && !categories.has(currentKey)) categories.set(currentKey, current);
    select.innerHTML = '<option value="">Selecciona una categoría</option>' + Array.from(categories.values()).sort((x,y) => x.localeCompare(y,'es')).map(label => '<option value="' + esc(label) + '">' + esc(label) + '</option>').join('');
    select.value = current ? (categories.get(currentKey) || '') : '';
  }
  function normalizeTimeInput(value) {
    const raw = String(value || '').trim().toLowerCase().replace(/\s+/g, '').replace(/\./g, '');
    if (!raw) return '';
    const match = raw.match(/^(\d{1,2})(?::?(\d{2}))?(am|pm)?$/);
    if (!match) return '';
    let hour = Number(match[1]);
    const minute = Number(match[2] || 0);
    if (!Number.isInteger(hour) || !Number.isInteger(minute) || minute > 59) return '';
    if (match[3]) {
      if (hour < 1 || hour > 12) return '';
      hour = (hour % 12) + (match[3] === 'pm' ? 12 : 0);
    } else if (hour > 23) return '';
    return String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0');
  }
  function formatTimeLabel(value) {
    const normalized = normalizeTimeInput(value);
    if (!normalized) return String(value || '').trim();
    const [hour, minute] = normalized.split(':').map(Number);
    const date = new Date();
    date.setHours(hour, minute, 0, 0);
    return new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit', hour12: true }).format(date);
  }
  function bogotaDateKey(value) {
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return '';
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(date);
    const get = (type) => parts.find(part => part.type === type)?.value || '';
    return `${get('year')}-${get('month')}-${get('day')}`;
  }
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
    );

  let currentLogo = '';
  let currentLogoKey = '';
  let logoNeedsSave = false;
  let editingId = null;
  let editingOrderId = null;
  let editingSaleId = null;
  let editingCustomerId = null;
  let confirmingOrderId = null;
  let selectedClients = new Set();
  let mergeSelectionIds = [];
  let posCart = [];
  let posSelectedCustomerId = '';
  let posNewCustomerMode = false;
  let purchaseDraftItems = [];
  let cachedFinanceReport = null;
  let cachedSalesReport = null;
  const adminPagination = {
    products: { page: 1, pageSize: 10, container: 'productsPagination' },
    sales: { page: 1, pageSize: 10, container: 'salesPagination' },
    clients: { page: 1, pageSize: 10, container: 'clientsPagination' },
    refunds: { page: 1, pageSize: 10, container: 'refundsPagination' },
    pending: { page: 1, pageSize: 10, container: 'pendingPagination' },
    quick: { page: 1, pageSize: 10, container: 'quickPagination' },
    purchases: { page: 1, pageSize: 10, container: 'purchasesPagination' },
    expenses: { page: 1, pageSize: 10, container: 'expensesPagination' }
  };
  let panelAuthenticated = false;
  let refundSaleId = null;
  let refundRequestKey = null;
  let refundRequestSignature = '';

  let currentImages = [{ url: '', variantName: '' }];

  function toast(msg, type = 'ok') {
    const t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.style.background = type === 'error' ? 'var(--danger)' : 'var(--text)';
    t.classList.add('show');
    clearTimeout(t._t);
    t._t = setTimeout(() => t.classList.remove('show'), 2600);
  }

  async function refreshAdminFromButton(button) {
    if (!button || button.disabled) return;
    const original = button.innerHTML;
    button.disabled = true;
    button.textContent = '⏳ Actualizando…';
    try {
      await DB.refreshAdmin();
      toast('Datos actualizados ✅');
    } catch (error) {
      toast(error?.message || 'No se pudieron actualizar los datos.', 'error');
    } finally {
      button.disabled = false;
      button.innerHTML = original;
    }
  }

  function processImageFile(file) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error('Selecciona una imagen.'));
      const supportedTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!supportedTypes.includes(String(file.type || '').toLowerCase())) {
        return reject(new Error('Usa una imagen JPG, PNG o WebP.'));
      }
      if (file.size > 8 * 1024 * 1024) {
        return reject(new Error('La imagen supera el límite de 8 MB. Elige una más ligera.'));
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const originalDataUrl = String(event.target?.result || '');
        const img = new Image();
        img.onload = () => {
          let { width, height } = img;
          if (!width || !height) return reject(new Error('La imagen no tiene dimensiones válidas.'));

          const MAX = 1400;
          if (width <= MAX && height <= MAX) return resolve(originalDataUrl);

          const scale = MAX / Math.max(width, height);
          width = Math.max(1, Math.round(width * scale));
          height = Math.max(1, Math.round(height * scale));

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) return reject(new Error('No se pudo preparar la imagen en este navegador.'));
          if (file.type === 'image/jpeg') {
            ctx.fillStyle = '#fff';
            ctx.fillRect(0, 0, width, height);
          }
          ctx.drawImage(img, 0, 0, width, height);
          try {
            const output = file.type === 'image/png'
              ? canvas.toDataURL('image/png')
              : canvas.toDataURL(file.type, 0.93);
            resolve(output);
          } catch (error) {
            reject(new Error('No se pudo procesar la imagen seleccionada.'));
          }
        };
        img.onerror = () => reject(new Error('No se pudo abrir la imagen. Prueba con JPG, PNG o WebP.'));
        img.src = originalDataUrl;
      };
      reader.onerror = () => reject(new Error('No se pudo leer el archivo seleccionado.'));
      reader.readAsDataURL(file);
    });
  }

  function businessInitial() {
    const field = $('#configForm')?.elements?.businessName;
    const name = field?.value?.trim() || DB.getConfig().businessName || 'Karyne';
    return Array.from(name)[0]?.toUpperCase() || 'K';
  }

  function renderLogoPreview() {
    const preview = $('#logoPreview');
    if (!preview) return;

    if (currentLogo) {
      preview.innerHTML = `<img src="${esc(currentLogo)}" alt="Vista previa del logo" />`;
    } else {
      preview.innerHTML = '<span class="logo-placeholder" aria-hidden="true">📷</span>';
    }

    const status = $('#logoStatus');
    if (status) {
      status.textContent = currentLogo
        ? (logoNeedsSave ? 'Imagen seleccionada; guarda los cambios' : 'Logo actualmente configurado')
        : (logoNeedsSave ? 'El logo se quitará al guardar' : 'No hay un logo personalizado');
    }

    const removeButton = $('#removeLogo');
    if (removeButton) removeButton.disabled = !currentLogo;
  }

  function showLogin() {
    panelAuthenticated = false;
    $('#loginScreen').style.display = 'flex';
    $('#adminPanel').hidden = true;
  }
  function showPanel() {
    panelAuthenticated = true;
    $('#loginScreen').style.display = 'none';
    $('#adminPanel').hidden = false;
    initPanel();
  }

  async function handleLogin(e) {
    e.preventDefault();
    const f = e.target;
    const submit = f.querySelector('button[type="submit"]');
    submit.disabled = true;
    try {
      const ok = await DB.login(f.elements.user.value.trim(), f.elements.pass.value);
      if (!ok) throw new Error('Usuario o contraseña incorrectos.');
      $('#loginError').classList.remove('show');
      $('#loginError').textContent = '';
      f.reset();
      showPanel();
    } catch (error) {
      const invalidCredentials = error?.message === 'Usuario o contraseña incorrectos.';
      $('#loginError').textContent = invalidCredentials
        ? 'Usuario o contraseña incorrectos.'
        : 'No se pudo iniciar sesión en este momento. Inténtalo de nuevo.';
      $('#loginError').classList.add('show');
      if (invalidCredentials) {
        f.elements.pass.value = '';
        f.elements.pass.focus();
      }
      DB.logout();
    } finally {
      submit.disabled = false;
    }
  }

  function bindThemeToggle() {
    const apply = theme => {
      const selected = theme === 'dark' ? 'dark' : 'light';
      document.documentElement.dataset.theme = selected;
      try { localStorage.setItem('karyne_theme', selected); } catch (_) {}
      document.querySelectorAll('[data-theme-toggle]').forEach(button => {
        const dark = selected === 'dark';
        button.textContent = dark ? '☀️' : '🌙';
        button.setAttribute('aria-label', dark ? 'Activar tema claro' : 'Activar tema oscuro');
        button.title = dark ? 'Activar tema claro' : 'Activar tema oscuro';
      });
    };
    let saved = 'light';
    try { saved = localStorage.getItem('karyne_theme') || 'light'; } catch (_) {}
    apply(saved);
    document.querySelectorAll('[data-theme-toggle]').forEach(button => {
      button.addEventListener('click', () => apply(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
    });
  }

  function bindNav() {
    $$('.admin-nav button').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchView(btn.dataset.view);
        if (window.innerWidth <= 900) $('#adminSidebar').classList.remove('open');
      });
    });
    $('#logoutBtn').addEventListener('click', () => {
      if (confirm('¿Cerrar sesión?')) {
        panelAuthenticated = false;
        DB.logout();
        location.reload();
      }
    });
    $('#adminMenuToggle').addEventListener('click', () => {
      $('#adminSidebar').classList.toggle('open');
    });
  }

  function switchView(view) {
    $$('.admin-nav button').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
    $$('.admin-view').forEach((v) => v.classList.toggle('active', v.dataset.view === view));

    const titles = {
      dashboard: ['Inicio rápido', 'Activa, ajusta precio y stock en un solo lugar.'],
      productos: ['Productos', 'Gestiona tu catálogo, precios e inventario.'],
      ventas: ['Ventas', 'Consulta ingresos y registra ventas manuales.'],
      conciliacion: ['Conciliación de pagos', 'Revisa referencias y estados de cada componente de cobro o desembolso.'],
      clientes: ['Clientes', 'Directorio de clientes guardados automáticamente.'],
      compras: ['Compras', 'Registra entradas de inventario, proveedores y pagos.'],
      reportes: ['Reportes de ventas', 'Qué preparaciones se venden, cómo se cobran y quién compra.'],
      finanzas: ['Finanzas de la cocina', 'Cuánto cuesta vender, qué gastos se registran y qué dinero queda.'],
      config: ['Configuración', 'Datos del negocio y del catálogo público.'],
    };
    const [t, s] = titles[view] || ['Panel', ''];
    $('#viewTitle').textContent = t;
    $('#viewSub').textContent = s;

    if (view === 'dashboard') renderDashboard();
    if (view === 'productos') { renderProductsList(); resetProductForm(); }
    if (view === 'ventas') renderSales();
    if (view === 'conciliacion') renderPaymentReconciliation();
    if (view === 'clientes') { selectedClients.clear(); renderClients(); }
    if (view === 'compras') {
      setReportDateDefaults();
      if(!adminPaymentRows('purchasePaymentRows').length)renderAdminPaymentRows('purchasePaymentRows',[{currency:'USD',amount:'',autoAmount:true,paymentMethod:DB.getConfig().paymentMethods?.[0]||'Efectivo'}]);
      if(!$('#purchaseCostRate').dataset.currency)updatePurchaseCostCurrency(false);
      if(!$('#purchaseExtraChargeRate').dataset.currency)updatePurchaseExtraChargeCurrency();
      renderPurchaseItems();renderPurchases();
    }
    if (view === 'reportes') renderSalesReport();
    if (view === 'finanzas') {
      setReportDateDefaults();
      if(!adminPaymentRows('expensePaymentRows').length)renderAdminPaymentRows('expensePaymentRows');
      renderExpenses();renderFinanceReport();
    }
    if (view === 'config') fillConfigForm();
  }

  function applySidebarBrand() {
    const config = DB.getConfig();
    const sidebarLogo = $('#sidebarLogo');
    const loginLogo = $('#loginLogo');
    const letter = businessInitial();

    [sidebarLogo, loginLogo].forEach((element) => {
      if (!element) return;
      if (config.logo) {
        element.innerHTML = `<img src="${esc(config.logo)}" alt="Logo de ${esc(config.businessName || 'el negocio')}" />`;
      } else {
        element.innerHTML = `<span>${letter}</span>`;
      }
    });
  }

  function renderDashboard() {
    renderRefunds();

    const products = DB.getProducts(false);
    const sales = DB.getSales().filter(sale => sale.status !== 'cancelled');
    const pending = DB.getPendingOrders();
    const pagePending = paginateAdminItems(pending,'pending');
    const pageQuickProducts = paginateAdminItems(products,'quick');
    const totalSales = sales.reduce((sum, sale) => sum + Math.max(0, (Number(sale.total) || 0) - (Number(sale.refundedTotalUsd) || 0)), 0);
    const activeCount = products.filter((p) => p.active).length;
    const lowStock = products.filter((p) => p.active && Number(p.stock) > 0 && Number(p.stock) <= 5).length;

    $('#statsGrid').innerHTML = `
      <div class="stat-card"><div class="stat-label">Ventas totales</div><div class="stat-value">${fmt(totalSales)}</div></div>
      <div class="stat-card"><div class="stat-label">Productos activos</div><div class="stat-value">${activeCount}</div></div>
      <div class="stat-card"><div class="stat-label">Pedidos pendientes</div><div class="stat-value ${pending.length ? 'warn' : ''}">${pending.length}</div></div>
      <div class="stat-card ${lowStock ? 'warn' : ''}"><div class="stat-label">Stock bajo</div><div class="stat-value">${lowStock}</div></div>
    `;

    if (pending.length) {
      $('#pendingSection').hidden = false;
      $('#pendingList').innerHTML = pagePending
        .map((o) => {
          const items = (o.items || []).map((it) => `<li>${it.qty}x ${esc(it.name)}</li>`).join('');
          const paymentDetails=(o.payments||[]).map(payment=>{
            const amount=formatReceivedAmount(payment.currency,payment.amount);
            const metadata=[payment.bankName,payment.reference?'Ref. '+payment.reference:'',payment.payerName?'Titular '+payment.payerName:''].filter(Boolean).join(' · ');
            const paymentStatus=payment.paymentStatus||'reported';
            const paymentStatusClass=paymentStatus==='verified'?'is-verified':paymentStatus==='rejected'?'is-rejected':paymentStatus==='pending'?'is-pending':'is-reported';
            return '<div class="pending-payment-detail"><strong>'+esc(amount)+'</strong> · '+esc(payment.paymentMethod||'Método no especificado')+(metadata?' · '+esc(metadata):'')+' <span class="payment-status-pill '+paymentStatusClass+'">'+esc(reconciliationStatusLabel(paymentStatus).toUpperCase())+'</span></div>';
          }).join('');
          return `
            <div class="pending-order">
              <div class="po-header">
                <strong>Pedido #${o.id.slice(-4).toUpperCase()}</strong>
                <span class="po-total">${fmt(o.total)}</span>
              </div>
              <ul>${items}</ul>
              ${o.customer?.name ? `<div style="font-size:12px;"><strong>Cliente:</strong> ${esc(o.customer.name)}</div>` : ''}
              ${o.customer?.phone ? `<div style="font-size:12px;"><strong>Cel:</strong> ${esc(o.customer.phone)}</div>` : ''}
              ${o.customer?.payment ? `<div style="font-size:12px;"><strong>Medios elegidos:</strong> ${esc(o.customer.payment)}</div>` : ''}
              ${paymentDetails ? `<div class="pending-payment-details"><strong>Desglose comunicado por el cliente</strong>${paymentDetails}<small>No se considera dinero recibido hasta comprobar el abono.</small></div>` : ''}
              ${o.customer?.delivery ? `<div style="font-size:12px;"><strong>Entrega:</strong> ${esc(o.customer.delivery)}</div>` : ''}
              ${o.customer?.address ? `<div style="font-size:12px;"><strong>Dirección:</strong> ${esc(o.customer.address)}</div>` : ''}
              ${o.customer?.deliveryTime ? `<div style="font-size:12px;"><strong>Hora:</strong> ${esc(o.customer.deliveryTime)}</div>` : ''}
              <div class="po-actions">
                <button class="btn-primary small" data-confirm="${o.id}">✅ Confirmar</button>
                <button class="btn-secondary small" data-edit-order="${o.id}">✏️ Editar</button>
                <button class="btn-danger small" data-delete-order="${o.id}">🗑️ Eliminar</button>
              </div>
            </div>`;
        })
        .join('');
    } else {
      $('#pendingSection').hidden = true;
    }

    if (products.length === 0) {
      $('#quickList').innerHTML = `<div class="admin-empty"><span>🍽️</span>Sin productos. Ve a la pestaña Productos para crear el primero.</div>`;
    } else {
      $('#quickList').innerHTML = pageQuickProducts
        .map((p) => `
          <div class="quick-row">
            <div class="qr-name">${p.active ? '🟢' : '⚪'} ${esc(p.name)}</div>
            <div class="qr-field">
              <label>Precio</label>
              <input type="number" min="0" step="0.01" value="${Number(p.price).toFixed(2)}" data-q-price="${p.id}" />
            </div>
            <div class="qr-field">
              <label>Stock</label>
              <input type="number" min="0" step="1" value="${Number(p.stock) || 0}" data-q-stock="${p.id}" />
            </div>
            <button class="qr-toggle ${p.active ? 'on' : ''}" data-q-toggle="${p.id}" title="Activar/desactivar"></button>
            <button class="btn-secondary small" data-q-edit="${p.id}">Editar</button>
          </div>`)
        .join('');
    }
  }

  function renderClients() {
    const search = posSearchKey($('#clientsSearch')?.value || '');
    const sort = $('#clientsSort')?.value || 'recent';
    const metrics = new Map(DB.getCustomers().map(client => {
      const history = DB.getCustomerHistory(client.id);
      const completed = history.filter(order => order.type === 'sale');
      const units = completed.reduce((sum, order) => sum + (order.items || []).reduce((itemSum,item) => itemSum + Math.max(0,Number(item.qty)||0),0),0);
      const lastPurchase = completed.reduce((latest,order) => Math.max(latest, new Date(order.createdAt || order.updatedAt || 0).getTime() || 0),0);
      return [String(client.id), { history, orders: completed.length, units, spent: Number(client.totalSpent)||0, lastPurchase }];
    }));
    const clients = DB.getCustomers().filter(client => {
      const phones = [client.phone,...(client.phones || []).map(contact => contact.phone)].join(' ');
      const haystack = posSearchKey([client.name,client.firstName,client.lastName,phones,client.address].join(' '));
      return !search || haystack.includes(search);
    });
    clients.sort((a,b) => {
      const am = metrics.get(String(a.id)) || {};
      const bm = metrics.get(String(b.id)) || {};
      const an = [a.firstName,a.lastName].filter(Boolean).join(' ') || a.name || '';
      const bn = [b.firstName,b.lastName].filter(Boolean).join(' ') || b.name || '';
      if (sort === 'spent-high') return (bm.spent||0)-(am.spent||0);
      if (sort === 'spent-low') return (am.spent||0)-(bm.spent||0);
      if (sort === 'orders-high') return (bm.orders||0)-(am.orders||0);
      if (sort === 'orders-low') return (am.orders||0)-(bm.orders||0);
      if (sort === 'units-high') return (bm.units||0)-(am.units||0);
      if (sort === 'units-low') return (am.units||0)-(bm.units||0);
      if (sort === 'az') return an.localeCompare(bn,'es',{sensitivity:'base'});
      if (sort === 'za') return bn.localeCompare(an,'es',{sensitivity:'base'});
      if (sort === 'last-high') return (bm.lastPurchase||0)-(am.lastPurchase||0);
      if (sort === 'last-low') return (am.lastPurchase||0)-(bm.lastPurchase||0);
      return Math.max(b.lastOrderSubmittedAt || 0, b.lastOrder || 0) - Math.max(a.lastOrderSubmittedAt || 0, a.lastOrder || 0);
    });
    const pageClients = paginateAdminItems(clients,'clients');
    const resultCount = $('#clientsResultCount');
    if (resultCount) resultCount.textContent = clients.length + ' de ' + DB.getCustomers().length + ' clientes';
    const list = $('#clientsList');
    const mergeBtn = $('#mergeClientsBtn');

    if (clients.length === 0) {
      list.innerHTML = search
        ? `<div class="admin-empty"><span>🔎</span>No hay clientes que coincidan con la búsqueda.</div>`
        : `<div class="admin-empty"><span>👥</span>Aún no hay clientes registrados.</div>`;
      mergeBtn.style.display = 'none';
      return;
    }

    mergeBtn.style.display = selectedClients.size >= 2 ? 'block' : 'none';
    const businessName = 'Karyne';

    list.innerHTML = pageClients.map((client) => {
      const history = metrics.get(String(client.id))?.history || DB.getCustomerHistory(client.id);
      const latestOrder = history[0] || null;
      const latestDetails = latestOrder?.customer || {};
      const nameParts = String(client.name || '').trim().split(/\s+/).filter(Boolean);
      const firstName = client.firstName || latestDetails.firstName || nameParts[0] || '';
      const lastName = client.lastName || latestDetails.lastName || nameParts.slice(1).join(' ');
      const fullName = [firstName, lastName].filter(Boolean).join(' ') || client.name || 'Cliente sin nombre';
      const phone = client.phone || latestDetails.phone || '';
      const contacts = Array.isArray(client.phones) && client.phones.length
        ? client.phones
        : (phone ? [{ phone, label: 'Principal', isPrimary: true }] : []);
      const phoneDetails = contacts.map(contact => {
        const value = String(contact.phone || '').trim();
        return value ? `${esc(value)}${contact.label && contact.label !== 'Principal' ? ' · ' + esc(contact.label) : ''}` : '';
      }).filter(Boolean).join('<br>') || 'Sin celular';
      const address = client.address || latestDetails.address || '';
      const delivery = client.delivery || latestDetails.delivery || '';
      const payment = client.payment || latestDetails.payment || '';
      const paymentPreferences=Array.isArray(client.paymentPreferences)?client.paymentPreferences:[];
      const preferredCurrencies=Array.isArray(client.preferredCurrencies)?client.preferredCurrencies:[];
      const configuredPaymentMethods=Array.isArray(DB.getConfig().paymentMethods)?DB.getConfig().paymentMethods:[];
      const legacyPaymentMethods=String(payment||'').split(/[;,|+\n]+/).map(value=>value.trim()).filter(Boolean);
      const shownPaymentPreferences=paymentPreferences.length?paymentPreferences:legacyPaymentMethods.filter(method=>configuredPaymentMethods.includes(method));
      const paymentNote=shownPaymentPreferences.length===legacyPaymentMethods.length&&legacyPaymentMethods.length?'':payment;
      const deliveryTime = client.deliveryTime || latestDetails.deliveryTime || '';
      const pendingCount = history.filter(order => order.type === 'pending').length;
      const confirmedCount = history.filter(order => order.type === 'sale').length;
      const cancelledCount = history.filter(order => order.type === 'cancelled').length;

      let waBtn = '';
      if (phone) {
        const cleanPhone = whatsappPhone(phone);

        const first = firstName || fullName.split(/\s+/)[0] || 'hola';
        const message = delivery === 'Recoger'
          ? `Hola ${first}. Tu pedido de ${businessName} está listo para recoger. Por favor, mantente pendiente. Muchas gracias.`
          : `Hola ${first}. Tu pedido de ${businessName} va en camino. Por favor, mantente pendiente para recibirlo. Muchas gracias.`;
        const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
        waBtn = `<a href="${esc(url)}" target="_blank" rel="noopener" class="btn-wa-chat" title="Avisar al cliente por WhatsApp" aria-label="Enviar WhatsApp a ${esc(fullName)}"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i></a>`;
      }

      const pendingLabel = pendingCount
        ? `<span style="display:inline-block;background:#fef3c7;color:#92400e;padding:3px 8px;border-radius:999px;font-size:11px;font-weight:800;">⏳ ${pendingCount} pendiente${pendingCount === 1 ? '' : 's'}</span>`
        : '';
      const confirmedLabel = confirmedCount
        ? `<span style="display:inline-block;background:#d1fae5;color:#065f46;padding:3px 8px;border-radius:999px;font-size:11px;font-weight:800;">✅ ${confirmedCount} confirmado${confirmedCount === 1 ? '' : 's'}</span>`
        : '';
      const cancelledLabel = cancelledCount
        ? `<span style="display:inline-block;background:#f3f4f6;color:#6b7280;padding:3px 8px;border-radius:999px;font-size:11px;font-weight:800;">🚫 ${cancelledCount} anulado${cancelledCount === 1 ? '' : 's'}</span>`
        : '';

      return `
        <div class="sale-row client-row" style="grid-template-columns:auto minmax(0,1fr) auto;align-items:center;">
          <label style="display:flex;align-items:center;height:100%;padding:0 8px;">
            <input type="checkbox" class="client-checkbox" data-client-id="${esc(client.id)}" ${selectedClients.has(client.id) ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--pink-500);cursor:pointer;">
          </label>

          <div class="client-details" style="min-width:0;">
            <div style="font-weight:900;font-size:15px;color:var(--pink-600);">${esc(fullName)}</div>
            <div style="font-size:12px;color:var(--text);margin-top:4px;line-height:1.65;">
              👤 Nombre: ${esc(firstName || 'No registrado')}<br>
              🪪 Apellido: ${esc(lastName || 'No registrado')}<br>
              📱 Teléfonos:<br>${phoneDetails}<br>
              📍 Dirección: ${esc(address || 'Sin dirección registrada')}
              ${delivery ? `<br>🚚 Entrega: ${esc(delivery)}` : ''}
              ${shownPaymentPreferences.length ? `<br>💳 Medios habituales: ${esc(shownPaymentPreferences.join(' · '))}` : ''}
              ${preferredCurrencies.length ? `<br>💱 Monedas habituales: ${esc(preferredCurrencies.join(' · '))}` : ''}
              ${paymentNote ? `<br>📝 Nota de pago: ${esc(paymentNote)}` : ''}
              ${deliveryTime ? `<br>🕒 Hora solicitada: ${esc(deliveryTime)}` : ''}
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:8px;">
              ${pendingLabel}
              ${confirmedLabel}
              ${cancelledLabel}
              ${!pendingCount && !confirmedCount && !cancelledCount ? '<span style="font-size:11px;color:var(--text-muted);">Sin pedidos registrados</span>' : ''}
            </div>
          </div>

          <div style="text-align:right;display:flex;flex-direction:column;gap:6px;align-items:flex-end;">
            <div style="font-size:12px;font-weight:900;color:var(--success);">${fmt(client.totalSpent || 0)}</div>
            <div style="font-size:10px;color:var(--text-muted);">Total confirmado</div>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end;">
              ${waBtn}
              <button class="btn-secondary small" data-edit-client="${esc(client.id)}" style="padding:5px 9px;font-size:11px;">✏️ Editar</button>
              <button class="btn-secondary small" data-view-history="${esc(client.id)}" style="padding:5px 9px;font-size:11px;">📋 Historial</button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }


  function addPurchaseProduct(productId) {
    const product=DB.getProduct(productId);
    if(!product)return;
    const existing=purchaseDraftItems.find(item=>String(item.productId)===String(product.id));
    if(existing)existing.qty+=1;
    else {
      const rate=getPurchaseCostRate()||1;
      purchaseDraftItems.push({
        productId:product.id,qty:1,
        unitCostAmount:Number(((Number(product.averageCostUsd)||0)*rate).toFixed(4)),
      });
    }
    renderPurchaseItems();
    $('#purchaseProductSearch').value='';
    $('#purchaseProductResults').innerHTML='';
  }

  function renderPurchaseProductSearch(query='') {
    const container=$('#purchaseProductResults');
    if(!container)return;
    const q=posSearchKey(query);
    if(!q){container.innerHTML='';return;}
    const products=DB.getProducts(false).filter(product=>
      posSearchKey([product.name,product.category].join(' ')).includes(q)
    ).sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),'es',{sensitivity:'base'})).slice(0,14);
    container.innerHTML=products.length?products.map(product=>`
      <button type="button" class="purchase-product-choice" data-purchase-add="${esc(product.id)}">
        <strong>${esc(product.name)}</strong><span>${fmt(product.price)} · Stock ${Number(product.stock)||0}</span>
      </button>`).join(''):'<div class="admin-empty">No encontramos productos con ese nombre.</div>';
  }

  function renderPurchaseItems() {
    const container=$('#purchaseItems');
    if(!container)return;
    const currency=getPurchaseCostCurrency();
    if(!purchaseDraftItems.length) {
      container.innerHTML='<div class="admin-empty">Aún no agregas productos.</div>';
    } else {
      container.innerHTML=purchaseDraftItems.map(item=>{
        const product=DB.getProduct(item.productId);
        return `
          <div class="purchase-item-row" data-purchase-item="${esc(item.productId)}">
            <strong>${esc(product?.name||'Producto no disponible')}</strong>
            <label>Cantidad<input type="number" min="1" step="1" value="${item.qty}" data-purchase-qty /></label>
            <label>Costo unitario ${currency}<input type="number" min="0" step="0.0001" value="${item.unitCostAmount}" data-purchase-cost /></label>
            <button type="button" class="btn-danger small" data-purchase-remove="${esc(item.productId)}" aria-label="Quitar producto">×</button>
          </div>`;
      }).join('');
    }
    renderPurchaseTotalSummary();
  }

  function renderPurchases() {
    const query=posSearchKey($('#purchasesSearch')?.value||'');
    const sort=$('#purchasesSort')?.value||'newest';
    const purchases=DB.getPurchases().filter(purchase=>{
      const searchable=posSearchKey([
        purchase.supplierName,purchase.reference,purchase.notes,purchase.extraChargeLabel,
        ...(purchase.items||[]).map(item=>item.name)
      ].join(' '));
      return !query||searchable.includes(query);
    }).sort((a,b)=>{
      if(sort==='oldest')return new Date(a.purchasedAt)-new Date(b.purchasedAt);
      if(sort==='total-high')return Number(b.totalUsd)-Number(a.totalUsd);
      if(sort==='total-low')return Number(a.totalUsd)-Number(b.totalUsd);
      if(sort==='supplier')return String(a.supplierName||'').localeCompare(String(b.supplierName||''),'es',{sensitivity:'base'});
      return new Date(b.purchasedAt)-new Date(a.purchasedAt);
    });
    const page=pagnateAdminItemsForRender(purchases,'purchases');
    const list=$('#purchasesList');
    if(!list)return;
    if(!purchases.length) {
      list.innerHTML='<div class="admin-empty">No hay compras que coincidan con la búsqueda.</div>';
      return;
    }
    list.innerHTML=page.map(purchase=>{
      const items=(purchase.items||[]).map(item=>{
        const amount=formatReceivedAmount(item.unitCostCurrency||'USD',item.unitCostAmount??item.unitCostUsd);
        const rate=item.unitCostCurrency&&item.unitCostCurrency!=='USD'&&item.unitCostExchangeRate
          ? ' · tasa '+Number(item.unitCostExchangeRate).toLocaleString('es-CO')+' '+item.unitCostCurrency+'/USD' : '';
        return item.qty+' × '+esc(item.name)+' · '+esc(amount)+' c/u'+esc(rate)+' · '+fmt(item.unitCostUsd)+' USD c/u';
      }).join('<br>');
      const extraChargeRate=purchase.extraChargeCurrency&&purchase.extraChargeCurrency!=='USD'&&purchase.extraChargeExchangeRate
        ? ' · tasa '+Number(purchase.extraChargeExchangeRate).toLocaleString('es-CO')+' '+esc(purchase.extraChargeCurrency)+'/USD' : '';
      const extraCharge=Number(purchase.extraChargeAmount)>0
        ? '<div class="purchase-extra-charge-history">Cargo adicional · '+esc(purchase.extraChargeLabel||'Cargo')+': '+esc(formatReceivedAmount(purchase.extraChargeCurrency||'USD',purchase.extraChargeAmount))+' ('+fmt(purchase.extraChargeUsd||0)+' USD)'+extraChargeRate+'</div>'
        : '';
      const payments=(purchase.payments||[]).map(payment=>'<div class="saved-payment-row"><span>'+esc(formatReceivedAmount(payment.currency,payment.amount))+' · '+esc(payment.paymentMethod||'')+(payment.reference?' · Ref. '+esc(payment.reference):'')+(payment.bankName?' · '+esc(payment.bankName):'')+'</span>'+paymentStatusSelect('purchase',payment)+'</div>').join('');
      const date=new Date(purchase.purchasedAt).toLocaleDateString('es-CO');
      return `<div class="sale-row purchase-history-row">
        <div style="min-width:0;flex:1;">
          <strong>${esc(purchase.supplierName||'Proveedor no indicado')}</strong>
          <div class="sale-date">${date}${purchase.reference?' · '+esc(purchase.reference):''}</div>
          <div class="sale-items">${items}</div>
          ${extraCharge}
          <div class="sale-date">Pagos: ${payments||'No indicados'}</div>
        </div>
        <strong class="sale-total">${fmt(purchase.totalUsd)} USD</strong>
      </div>`;
    }).join('');
  }

  function pagnateAdminItemsForRender(items,key) {
    const state=adminPagination[key];
    renderAdminPagination(key,items.length);
    const start=(state.page-1)*state.pageSize;
    return items.slice(start,start+state.pageSize);
  }

  async function submitPurchase(event) {
    event.preventDefault();
    if(!purchaseDraftItems.length)return toast('Agrega al menos un producto a la compra.','error');
    const costCurrency=getPurchaseCostCurrency();
    const costExchangeRate=costCurrency==='USD'?null:getPurchaseCostRate();
    const items=purchaseDraftItems.map(item=>({
      productId:item.productId,qty:Math.floor(Number(item.qty)||0),unitCostAmount:Number(item.unitCostAmount)
    }));
    if(items.some(item=>item.qty<=0||!Number.isFinite(item.unitCostAmount)||item.unitCostAmount<0) ||
       (costCurrency!=='USD'&&(!Number.isFinite(costExchangeRate)||costExchangeRate<=0))) {
      return toast('Revisa las cantidades, costos y tasa de la compra.','error');
    }
    const rawExtraChargeAmount=$('#purchaseExtraChargeAmount').value.trim();
    const extraChargeAmount=rawExtraChargeAmount===''?0:Number(rawExtraChargeAmount);
    if(!Number.isFinite(extraChargeAmount)||extraChargeAmount<0)return toast('Ingresa un importe de cargo adicional válido.','error');
    const extraChargeCurrency=getPurchaseExtraChargeCurrency();
    const extraChargeExchangeRate=getPurchaseExtraChargeRate();
    const extraChargeLabel=$('#purchaseExtraChargeLabel').value.trim();
    if(extraChargeAmount>0&&(!extraChargeLabel||(extraChargeCurrency!=='USD'&&(!Number.isFinite(extraChargeExchangeRate)||extraChargeExchangeRate<=0)))) {
      return toast('Completa el concepto y la tasa del cargo adicional.','error');
    }
    const total=getPurchaseTotal();
    if(total<=0)return toast('El total de la compra debe ser mayor que cero.','error');
    let payments;
    try {
      const split=getAdminPaymentComponents('purchasePaymentRows');
      if(Math.abs(split.totalUsd-total)>0.02)throw new Error('Los pagos deben equivaler al total de la compra ('+fmt(total)+' USD).');
      payments=split.payments;
    } catch(error) {return toast(error.message,'error');}
    const button=$('#savePurchaseBtn');
    button.disabled=true;button.textContent='Registrando compra…';
    try {
      await DB.createPurchase({
        supplierName:$('#purchaseSupplier').value.trim(),
        reference:$('#purchaseReference').value.trim(),
        purchasedAt:$('#purchaseDate').value,
        notes:$('#purchaseNotes').value.trim(),
        costCurrency,costExchangeRate,
        extraChargeLabel,extraChargeAmount,extraChargeCurrency,
        extraChargeExchangeRate:extraChargeCurrency==='USD'?null:extraChargeExchangeRate,
        items,payments
      });
      purchaseDraftItems=[];
      $('#purchaseForm').reset();
      $('#purchaseDate').value=adminDateInputValue();
      $('#purchaseCostCurrency').value='USD';
      $('#purchaseCostRate').dataset.currency='USD';
      $('#purchaseCostRate').dataset.rate='1';
      $('#purchaseExtraChargeLabel').value='';
      $('#purchaseExtraChargeAmount').value='';
      $('#purchaseExtraChargeCurrency').value='USD';
      $('#purchaseExtraChargeRate').dataset.currency='USD';
      $('#purchaseExtraChargeRate').dataset.rate='1';
      await updatePurchaseCostCurrency(false);
      await updatePurchaseExtraChargeCurrency();
      renderAdminPaymentRows('purchasePaymentRows',[{currency:'USD',amount:'',autoAmount:true,paymentMethod:DB.getConfig().paymentMethods?.[0]||'Efectivo'}]);
      renderPurchaseItems();
      renderPurchaseProductSearch('');
      renderPurchases();
      renderProductsList();
      renderDashboard();
      toast('Compra registrada e inventario actualizado ✅');
    } catch(error) {
      toast(error?.message||'No se pudo registrar la compra.','error');
    } finally {
      button.disabled=false;button.textContent='Registrar compra y actualizar inventario';
    }
  }

  function renderExpenses() {
    const query=posSearchKey($('#expensesSearch')?.value||'');
    const expenses=DB.getExpenses().filter(expense=>
      !query||posSearchKey([expense.title,expense.category,expense.notes].join(' ')).includes(query)
    ).sort((a,b)=>new Date(b.spentAt)-new Date(a.spentAt));
    const page=pagnateAdminItemsForRender(expenses,'expenses');
    const list=$('#expensesList');
    if(!list)return;
    if(!expenses.length) {
      list.innerHTML='<div class="admin-empty">Aún no hay gastos operativos registrados.</div>';
      return;
    }
    list.innerHTML=page.map(expense=>{
      const payments=(expense.payments||[]).map(payment=>
        '<div class="saved-payment-row"><span>'+esc(formatReceivedAmount(payment.currency,payment.amount))+' · '+esc(payment.paymentMethod||'')+(payment.reference?' · Ref. '+esc(payment.reference):'')+(payment.bankName?' · '+esc(payment.bankName):'')+'</span>'+paymentStatusSelect('expense',payment)+'</div>'
      ).join('');
      return `<div class="sale-row">
        <div style="min-width:0;flex:1;">
          <strong>${esc(expense.title)}</strong>
          <div class="sale-date">${new Date(expense.spentAt).toLocaleDateString('es-CO')} · ${esc(expense.category||'Otros')}</div>
          ${expense.notes?'<div class="sale-date">'+esc(expense.notes)+'</div>':''}
          <div class="sale-date">${payments}</div>
        </div>
        <strong class="sale-total">${fmt(expense.totalUsd)} USD</strong>
      </div>`;
    }).join('');
  }


  function reportUsd(value){return '$'+Number(value||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});}
  function reportCount(value){return Math.round(Number(value||0)).toLocaleString('es-CO');}

  function renderHorizontalBars(targetId,rows,labelKey,valueKey,formatter){
    const target=$('#'+targetId);if(!target)return;
    const items=Array.isArray(rows)?rows.filter(row=>Number.isFinite(Number(row[valueKey]))):[];
    if(!items.length){target.innerHTML='<div class="admin-empty">Todavía no hay movimientos suficientes en este período.</div>';return;}
    const max=Math.max(1,...items.map(row=>Math.abs(Number(row[valueKey])||0)));
    target.innerHTML='<div class="karyne-horizontal-chart">'+items.map(row=>{
      const value=Number(row[valueKey])||0,width=Math.min(100,Math.abs(value)/max*100);
      const detail=row.detail?'<small>'+esc(row.detail)+'</small>':'';
      return '<div class="karyne-horizontal-row"><div class="karyne-horizontal-label"><strong>'+esc(row[labelKey]||'Sin clasificar')+'</strong>'+detail+'</div><div class="karyne-horizontal-track"><span class="karyne-horizontal-fill '+(value<0?'negative':'')+'" style="width:'+width.toFixed(2)+'%"></span></div><strong class="karyne-horizontal-value">'+esc(formatter?formatter(value,row):String(value))+'</strong></div>';
    }).join('')+'</div>';
  }

  function renderLineTrendChart(targetId,rows,series){
    const target=$('#'+targetId);if(!target)return;
    if(!Array.isArray(rows)||!rows.length){target.innerHTML='<div class="admin-empty">No hay actividad para graficar en este período.</div>';return;}
    let data=rows.map(row=>({...row,chartLabel:String(row.day||'').slice(5)}));
    if(data.length>45){
      const months=new Map();
      data.forEach(row=>{
        const key=String(row.day||'').slice(0,7);
        if(!months.has(key)){const entry={day:key,chartLabel:key};series.forEach(s=>entry[s.key]=0);months.set(key,entry);}
        const entry=months.get(key);series.forEach(s=>entry[s.key]+=Number(row[s.key])||0);
      });
      data=Array.from(months.values());
    }
    const w=900,h=270,l=60,r=20,t=18,b=44,pw=w-l-r,ph=h-t-b;
    const max=Math.max(1,...data.flatMap(row=>series.map(s=>Number(row[s.key])||0)))*1.12;
    const x=i=>data.length===1?l+pw/2:l+i/(data.length-1)*pw;
    const y=v=>t+ph-Math.max(0,Number(v)||0)/max*ph;
    let svg='<svg viewBox="0 0 '+w+' '+h+'" class="karyne-line-svg" role="img" aria-label="Tendencia diaria del período">';
    for(let i=0;i<=4;i++){const yy=t+ph*i/4;svg+='<line x1="'+l+'" y1="'+yy+'" x2="'+(w-r)+'" y2="'+yy+'" class="karyne-chart-gridline"></line><text x="'+(l-8)+'" y="'+(yy+4)+'" text-anchor="end" class="karyne-chart-axis">$'+Math.round(max*(1-i/4)).toLocaleString('en-US')+'</text>';}
    series.forEach(s=>{
      const points=data.map((row,i)=>x(i).toFixed(1)+','+y(row[s.key]).toFixed(1)).join(' ');
      svg+='<polyline points="'+points+'" fill="none" stroke="'+s.color+'" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"></polyline>';
      data.forEach((row,i)=>svg+='<circle cx="'+x(i).toFixed(1)+'" cy="'+y(row[s.key]).toFixed(1)+'" r="3.4" fill="'+s.color+'"></circle>');
    });
    Array.from(new Set([0,Math.floor((data.length-1)/2),data.length-1])).forEach(i=>{
      svg+='<text x="'+x(i).toFixed(1)+'" y="'+(h-13)+'" text-anchor="middle" class="karyne-chart-axis">'+esc(data[i].chartLabel)+'</text>';
    });
    svg+='</svg>';
    target.innerHTML='<div class="karyne-line-chart">'+svg+'<div class="karyne-chart-legend">'+series.map(s=>'<span><i style="background:'+s.color+'"></i>'+esc(s.label)+'</span>').join('')+'</div></div>';
  }

  function renderCurrencyBreakdown(report,targetId){
    const target=$('#'+targetId);if(!target)return;
    const values=Array.isArray(report?.byCurrency)?report.byCurrency:[];
    if(!values.length){target.innerHTML='<div class="admin-empty">No hay componentes de pago registrados en el período.</div>';return;}
    const labels={USD:'Dólares (USD)',VES:'Bolívares (VES)',COP:'Pesos colombianos (COP)'};
    const statuses={verified:'Verificado / recibido',pending:'Pendiente de verificar',rejected:'Rechazado / no recibido',reported:'Declarado por cliente'};
    const charts=values.map(row=>({
      label:(labels[row.currency]||row.currency)+' · '+(statuses[row.paymentStatus]||row.paymentStatus||'Sin estado'),
      value:Number(row.amountUsd)||0
    }));
    target.innerHTML='<div id="salesCurrencyChart"></div><div class="report-table-wrap"><table class="report-table"><thead><tr><th>Moneda</th><th>Estado</th><th>Importe original</th><th>Equivalente USD</th><th>Ventas asociadas</th></tr></thead><tbody>'+
      values.map(row=>'<tr><td>'+esc(labels[row.currency]||row.currency)+'</td><td>'+esc(statuses[row.paymentStatus]||row.paymentStatus||'No especificado')+'</td><td>'+esc(formatReceivedAmount(row.currency,row.amount))+'</td><td>'+reportUsd(row.amountUsd)+'</td><td>'+reportCount(row.salesCount)+'</td></tr>').join('')+
      '</tbody></table></div><p class="field-help">Solo los componentes verificados cuentan como dinero recibido. Los pendientes y rechazados se muestran por separado.</p>';
    renderHorizontalBars('salesCurrencyChart',charts,'label','value',value=>reportUsd(value));
  }

  function renderCustomerSalesReport(report,targetId){
    const target=$('#'+targetId);if(!target)return;
    const rows=Array.isArray(report?.byCustomer)?report.byCustomer:[];
    if(!rows.length){target.innerHTML='<div class="admin-empty">No hay clientes ni devoluciones asociadas a este período.</div>';return;}
    target.innerHTML='<div class="report-table-wrap"><table class="report-table"><thead><tr><th>Cliente</th><th>Ventas</th><th>Venta bruta USD</th><th>Devoluciones USD</th><th>Venta neta USD</th><th>Cobrado verificado USD eq.</th><th>Pendiente USD eq.</th><th>Rechazado USD eq.</th><th>Recibido USD</th><th>Recibido VES</th><th>Recibido COP</th></tr></thead><tbody>'+
      rows.map(row=>'<tr><td>'+esc(row.customerName)+'</td><td>'+reportCount(row.salesCount)+'</td><td>'+reportUsd(row.grossSalesUsd)+'</td><td>'+reportUsd(row.refundedUsd)+'</td><td><strong>'+reportUsd(row.netSalesUsd)+'</strong></td><td>'+reportUsd(row.collectedUsd)+'</td><td>'+reportUsd(row.pendingCollectedUsd)+'</td><td>'+reportUsd(row.rejectedCollectedUsd)+'</td><td>'+reportUsd(row.receivedUsd)+'</td><td>'+esc(formatReceivedAmount('VES',row.receivedVes))+'</td><td>'+esc(formatReceivedAmount('COP',row.receivedCop))+'</td></tr>').join('')+
      '</tbody></table></div><p class="field-help">Las columnas recibidas incluyen solo pagos verificados. Los importes en USD equivalente usan la tasa guardada en cada componente de pago.</p>';
  }

  function renderSalesPaymentReport(report){
    const rows=Array.isArray(report?.byPaymentMethod)?report.byPaymentMethod:[];
    const statuses={verified:'Verificado / recibido',pending:'Pendiente',rejected:'Rechazado',reported:'Declarado'};
    const totals=new Map();
    rows.forEach(row=>{
      const key=String(row.paymentMethod||'No especificado')+' · '+(statuses[row.paymentStatus]||row.paymentStatus||'Sin estado');
      if(!totals.has(key))totals.set(key,{label:key,value:0});
      totals.get(key).value+=Number(row.amountUsd)||0;
    });
    renderHorizontalBars('salesPaymentMethods',Array.from(totals.values()).sort((a,b)=>b.value-a.value),'label','value',value=>reportUsd(value));
    const target=$('#salesPaymentMethodTable');if(!target)return;
    target.innerHTML=rows.length?'<div class="report-table-wrap"><table class="report-table"><thead><tr><th>Medio</th><th>Estado</th><th>Moneda</th><th>Importe original</th><th>Equivalente USD</th><th>Ventas</th></tr></thead><tbody>'+
      rows.map(row=>'<tr><td>'+esc(row.paymentMethod)+'</td><td>'+esc(statuses[row.paymentStatus]||row.paymentStatus||'No especificado')+'</td><td>'+esc(row.currency)+'</td><td>'+esc(formatReceivedAmount(row.currency,row.amount))+'</td><td>'+reportUsd(row.amountUsd)+'</td><td>'+reportCount(row.salesCount)+'</td></tr>').join('')+
      '</tbody></table></div>':'<div class="admin-empty">Aún no hay medios de pago registrados.</div>';
  }

  function reportSourceLabel(source){return source==='manual'?'Ventas registradas en el panel':source==='web'?'Pedidos desde la tienda en línea':String(source||'Otro canal');}

  function fetchPeriodReport(fromInput,toInput){
    const from=$('#'+fromInput)?.value||'',to=$('#'+toInput)?.value||'';
    if(!from||!to||from>to)throw new Error('Selecciona fechas válidas. La fecha inicial no puede ser posterior a la final.');
    return DB.getFinanceReport(from,to);
  }

  async function renderSalesReport(){
    setReportDateDefaults();
    const status=$('#salesReportStatus'),button=$('#loadSalesReportBtn');
    if(status)status.textContent='Consultando ventas registradas…';
    if(button){button.disabled=true;button.textContent='Consultando…';}
    try{
      const report=await fetchPeriodReport('salesReportFrom','salesReportTo');cachedSalesReport=report;
      const average=report.salesCount?report.grossSalesUsd/report.salesCount:0;
      const paymentRows=Array.isArray(report.byPaymentMethod)?report.byPaymentMethod:[];
      const verifiedUsd=paymentRows.filter(row=>row.paymentStatus==='verified').reduce((sum,row)=>sum+Number(row.amountUsd||0),0);
      const pendingUsd=paymentRows.filter(row=>row.paymentStatus==='pending').reduce((sum,row)=>sum+Number(row.amountUsd||0),0);
      const rejectedUsd=paymentRows.filter(row=>row.paymentStatus==='rejected').reduce((sum,row)=>sum+Number(row.amountUsd||0),0);
      $('#salesReportStats').innerHTML=
        '<div class="stat-card"><div class="stat-label">Ventas confirmadas</div><div class="stat-value">'+reportCount(report.salesCount)+'</div><div class="stat-help">Pedidos web y ventas manuales</div></div>'+
        '<div class="stat-card"><div class="stat-label">Venta bruta</div><div class="stat-value">'+reportUsd(report.grossSalesUsd)+' USD</div><div class="stat-help">Antes de descontar devoluciones</div></div>'+
        '<div class="stat-card"><div class="stat-label">Devoluciones completadas</div><div class="stat-value">'+reportUsd(report.refundsUsd)+' USD</div><div class="stat-help">'+reportCount(report.refundsCount)+' devoluciones en el período</div></div>'+
        '<div class="stat-card"><div class="stat-label">Venta neta del período</div><div class="stat-value">'+reportUsd(report.revenueUsd)+' USD</div><div class="stat-help">Venta bruta menos devoluciones completadas</div></div>'+
        '<div class="stat-card"><div class="stat-label">Ticket promedio</div><div class="stat-value">'+reportUsd(average)+' USD</div><div class="stat-help">Venta bruta ÷ ventas confirmadas</div></div>'+
        '<div class="stat-card"><div class="stat-label">Cobros verificados</div><div class="stat-value">'+reportUsd(verifiedUsd)+' USD</div><div class="stat-help">Dinero confirmado como recibido</div></div>'+
        '<div class="stat-card"><div class="stat-label">Cobros pendientes</div><div class="stat-value">'+reportUsd(pendingUsd)+' USD</div><div class="stat-help">No cuentan como caja hasta verificar</div></div>'+
        '<div class="stat-card"><div class="stat-label">Cobros rechazados</div><div class="stat-value">'+reportUsd(rejectedUsd)+' USD</div><div class="stat-help">Referencias no confirmadas o pagos fallidos</div></div>';
      renderLineTrendChart('salesTrendChart',report.daily||[],[{key:'grossSalesUsd',label:'Ventas brutas',color:'var(--pink-500)'},{key:'refundsUsd',label:'Devoluciones completadas',color:'var(--danger)'}]);
      renderHorizontalBars('salesTopProducts',(report.topProducts||[]).map(row=>({label:row.productName+(row.variantName?' · '+row.variantName:''),value:Number(row.quantitySold)||0,detail:(row.category?row.category+' · ':'')+reportUsd(row.grossSalesUsd)+' USD vendido'})),'label','value',value=>reportCount(value)+' unidades');
      renderCurrencyBreakdown(report,'salesReportCurrencies');renderSalesPaymentReport(report);
      const channelRows=(report.bySource||[]).map(row=>({label:reportSourceLabel(row.source),value:Number(row.grossSalesUsd)||0,detail:reportCount(row.salesCount)+' ventas'}));
      renderHorizontalBars('salesChannels',channelRows,'label','value',value=>reportUsd(value));
      renderCustomerSalesReport(report,'salesReportCustomers');
      if(status)status.textContent='';
    }catch(error){if(status)status.textContent=error?.message||'No se pudo cargar el reporte.';toast(error?.message||'No se pudo cargar el reporte.','error');}
    finally{if(button){button.disabled=false;button.textContent='Consultar reporte';}}
  }

  async function renderFinanceReport(){
    setReportDateDefaults();const button=$('#loadFinanceBtn');
    if(button){button.disabled=true;button.textContent='Calculando…';}
    try{
      const report=await fetchPeriodReport('financeFrom','financeTo');cachedFinanceReport=report;
      const cashOut=Number(report.cashOutPurchasesUsd||0)+Number(report.cashOutExpensesUsd||0)+Number(report.cashOutRefundsUsd||0);
      const cashOutPending=Number(report.cashOutPurchasesPendingUsd||0)+Number(report.cashOutExpensesPendingUsd||0);
      $('#financeStats').innerHTML=
        '<div class="stat-card"><div class="stat-label">Venta neta</div><div class="stat-value">'+reportUsd(report.revenueUsd)+' USD</div><div class="stat-help">Ventas menos devoluciones del período</div></div>'+
        '<div class="stat-card"><div class="stat-label">Costo de productos vendidos</div><div class="stat-value">'+reportUsd(report.costOfGoodsSoldUsd)+' USD</div><div class="stat-help">Costo guardado al momento de vender</div></div>'+
        '<div class="stat-card"><div class="stat-label">Gastos operativos</div><div class="stat-value">'+reportUsd(report.expensesUsd)+' USD</div><div class="stat-help">Servicios, transporte, empaques y otros</div></div>'+
        '<div class="stat-card"><div class="stat-label">Resultado operativo estimado</div><div class="stat-value '+(report.profitUsd<0?'negative-value':'')+'>'+reportUsd(report.profitUsd)+' USD</div><div class="stat-help">Neta − costo vendido − gastos.</div></div>'+
        '<div class="stat-card"><div class="stat-label">Dinero recibido</div><div class="stat-value">'+reportUsd(report.cashInUsd)+' USD</div><div class="stat-help">Equivalente de cobros registrados</div></div>'+
        '<div class="stat-card"><div class="stat-label">Dinero desembolsado</div><div class="stat-value">'+reportUsd(cashOut)+' USD</div><div class="stat-help">Compras, gastos y devoluciones pagadas</div></div>'+
        '<div class="stat-card"><div class="stat-label">Flujo neto de caja</div><div class="stat-value '+(report.cashFlowUsd<0?'negative-value':'')+'>'+reportUsd(report.cashFlowUsd)+' USD</div><div class="stat-help">Cobros verificados − pagos.</div></div>'+
        '<div class="stat-card"><div class="stat-label">Compras de inventario</div><div class="stat-value">'+reportUsd(report.purchasesUsd)+' USD</div><div class="stat-help">'+reportCount(report.purchaseCount)+' compras; incluye cargos registrados.</div></div>'+
        '<div class="stat-card"><div class="stat-label">Cobros por verificar</div><div class="stat-value">'+reportUsd(report.cashInPendingUsd)+' USD</div><div class="stat-help">No forman parte del dinero recibido ni del flujo</div></div>'+
        '<div class="stat-card"><div class="stat-label">Pagos pendientes de salida</div><div class="stat-value">'+reportUsd(cashOutPending)+' USD</div><div class="stat-help">Compras y gastos aún no marcados como pagados</div></div>';
      const warning=$('#financeCostWarning'),notices=[];
      if(report.estimatedCostLines)notices.push(reportCount(report.estimatedCostLines)+' línea(s) de venta usa(n) costo estimado.');
      if(report.unknownCostLines)notices.push(reportCount(report.unknownCostLines)+' línea(s) no tiene(n) costo registrado; no se descuenta ese costo.');
      if(report.refundsCount)notices.push('Hay devoluciones completadas. Se descuentan en la fecha en que se completan; el sistema no calcula automáticamente el costo de los artículos devueltos ni verifica toda su reposición en inventario.');
      if(warning){warning.hidden=notices.length===0;warning.innerHTML=notices.length?'<strong>El resultado operativo es orientativo, no definitivo.</strong> '+notices.join(' ')+' Registra los costos unitarios de compra para mejorar el cálculo. Las compras de inventario son salidas de caja; su costo se reconoce cuando vendes el producto.':'';}
      const resultRows=[
        {label:'Venta neta',value:Number(report.revenueUsd)||0},
        {label:'Costo de productos vendidos',value:-Number(report.costOfGoodsSoldUsd||0)},
        {label:'Gastos operativos',value:-Number(report.expensesUsd||0)},
        {label:'Resultado operativo',value:Number(report.profitUsd)||0}
      ];
      renderHorizontalBars('financeResultChart',resultRows,'label','value',value=>reportUsd(value));
      renderHorizontalBars('financeCashflowChart',[
        {label:'Cobros de ventas',value:Number(report.cashInUsd)||0},
        {label:'Compras de inventario pagadas',value:-Number(report.cashOutPurchasesUsd)||0},
        {label:'Gastos operativos pagados',value:-Number(report.cashOutExpensesUsd)||0},
        {label:'Devoluciones pagadas',value:-Number(report.cashOutRefundsUsd)||0},
        {label:'Flujo neto',value:Number(report.cashFlowUsd)||0}
      ],'label','value',value=>reportUsd(value));
      renderHorizontalBars('financeExpenseCategories',report.expensesByCategory||[],'category','amountUsd',value=>reportUsd(value));
      renderLineTrendChart('financeTrendChart',report.daily||[],[
        {key:'grossSalesUsd',label:'Ventas brutas',color:'var(--pink-500)'},
        {key:'expensesUsd',label:'Gastos operativos',color:'var(--warning)'}
      ]);
      $('#financeBreakdown').innerHTML=
        '<div class="finance-breakdown-card"><h3>💰 Movimiento de dinero</h3><p>Son cobros y pagos registrados en el panel. No representa el saldo bancario ni incluye movimientos no registrados.</p>'+
        '<div><span>Cobros verificados</span><strong>'+reportUsd(report.cashInUsd)+' USD</strong></div>'+
        '<div><span>Cobros pendientes de verificación</span><strong>'+reportUsd(report.cashInPendingUsd)+' USD</strong></div>'+
        '<div><span>Cobros rechazados</span><strong>'+reportUsd(report.cashInRejectedUsd)+' USD</strong></div>'+
        '<div><span>Compras de inventario pagadas</span><strong>− '+reportUsd(report.cashOutPurchasesUsd)+' USD</strong></div>'+
         '<div><span>Cargos adicionales incluidos en compras</span><strong>'+reportUsd(report.purchaseExtraChargesUsd||0)+' USD</strong></div>'+
        '<div><span>Gastos operativos pagados</span><strong>− '+reportUsd(report.cashOutExpensesUsd)+' USD</strong></div>'+
        '<div><span>Devoluciones pagadas</span><strong>− '+reportUsd(report.cashOutRefundsUsd)+' USD</strong></div>'+
        '<div class="finance-breakdown-total"><span>Flujo neto</span><strong>'+reportUsd(report.cashFlowUsd)+' USD</strong></div></div>'+
        '<div class="finance-breakdown-card"><h3>🍽️ Cómo se calcula el resultado</h3><p>El resultado estima lo que dejan las ventas después del costo de la comida vendida y los gastos registrados.</p>'+
        '<div><span>Ventas brutas</span><strong>'+reportUsd(report.grossSalesUsd)+' USD</strong></div>'+
        '<div><span>Devoluciones del período</span><strong>− '+reportUsd(report.refundsUsd)+' USD</strong></div>'+
        '<div><span>Venta neta</span><strong>'+reportUsd(report.revenueUsd)+' USD</strong></div>'+
        '<div><span>Costo conocido de productos vendidos</span><strong>− '+reportUsd(report.knownCostOfGoodsSoldUsd)+' USD</strong></div>'+
        '<div><span>Costo estimado de productos vendidos</span><strong>− '+reportUsd(report.estimatedCostOfGoodsSoldUsd)+' USD</strong></div>'+
        '<div><span>Gastos operativos</span><strong>− '+reportUsd(report.expensesUsd)+' USD</strong></div>'+
        '<div class="finance-breakdown-total"><span>Resultado operativo estimado</span><strong>'+reportUsd(report.profitUsd)+' USD</strong></div></div>';
      const status=$('#financeReportStatus');if(status)status.textContent='';
    }catch(error){
      $('#financeStats').innerHTML='<div class="admin-empty">'+esc(error?.message||'No se pudo calcular el período.')+'</div>';
      $('#financeBreakdown').innerHTML='';if($('#financeCostWarning'))$('#financeCostWarning').hidden=true;
      toast(error?.message||'No se pudo cargar finanzas.','error');
    }finally{if(button){button.disabled=false;button.textContent='Calcular período';}}
  }

  function csvCell(value){let s=String(value??'');if(/^[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
  function downloadCsv(filename,rows){
    const content='\uFEFF'+rows.map(row=>row.map(csvCell).join(';')).join('\r\n');
    const url=URL.createObjectURL(new Blob([content],{type:'text/csv;charset=utf-8;'}));
    const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function exportSalesReport(){
    const r=cachedSalesReport;if(!r)return toast('Primero consulta el reporte de ventas.','error');
    const rows=[['LA COCINA DE KARYNE · REPORTE DE VENTAS'],['Desde',r.from],['Hasta',r.to],['Zona horaria','America/Bogota'],[],
      ['RESUMEN'],['Indicador','Valor USD'],['Ventas brutas',r.grossSalesUsd],['Devoluciones completadas',r.refundsUsd],['Ventas netas',r.revenueUsd],['Ventas confirmadas',r.salesCount],[],
      ['COBROS POR MONEDA'],['Moneda','Importe original','Equivalente USD','Ventas'],...(r.byCurrency||[]).map(x=>[x.currency,x.amount,x.amountUsd,x.salesCount]),[],
      ['PRODUCTOS MÁS VENDIDOS'],['Producto','Variante','Categoría','Unidades','Venta bruta USD'],...(r.topProducts||[]).map(x=>[x.productName,x.variantName,x.category,x.quantitySold,x.grossSalesUsd]),[],
      ['MEDIOS DE PAGO'],['Medio','Moneda','Importe original','Equivalente USD','Ventas'],...(r.byPaymentMethod||[]).map(x=>[x.paymentMethod,x.currency,x.amount,x.amountUsd,x.salesCount]),[],
      ['CLIENTES'],['Cliente','Ventas','Venta bruta USD','Devoluciones USD','Venta neta USD','Cobrado USD eq.','Recibido USD','Recibido VES','Recibido COP'],...(r.byCustomer||[]).map(x=>[x.customerName,x.salesCount,x.grossSalesUsd,x.refundedUsd,x.netSalesUsd,x.collectedUsd,x.receivedUsd,x.receivedVes,x.receivedCop])];
    downloadCsv('reporte-ventas-'+r.from+'-'+r.to+'.csv',rows);
  }
  function exportFinanceReport(){
    const r=cachedFinanceReport;if(!r)return toast('Primero calcula el período financiero.','error');
    const rows=[['LA COCINA DE KARYNE · REPORTE FINANCIERO'],['Desde',r.from],['Hasta',r.to],['Zona horaria','America/Bogota'],[],
      ['RESULTADO OPERATIVO'],['Indicador','Valor USD'],['Ventas brutas',r.grossSalesUsd],['Devoluciones',r.refundsUsd],['Ventas netas',r.revenueUsd],
      ['Costo conocido de productos vendidos',r.knownCostOfGoodsSoldUsd],['Costo estimado de productos vendidos',r.estimatedCostOfGoodsSoldUsd],['Gastos operativos',r.expensesUsd],['Resultado operativo estimado',r.profitUsd],[],
      ['COMPRAS Y CARGOS DE ADQUISICIÓN'],['Total de compras de inventario',r.purchasesUsd],['Cargos adicionales incluidos en compras',r.purchaseExtraChargesUsd||0],[],
      ['FLUJO DE CAJA'],['Cobros de ventas',r.cashInUsd],['Compras de inventario pagadas',r.cashOutPurchasesUsd],['Gastos operativos pagados',r.cashOutExpensesUsd],['Devoluciones pagadas',r.cashOutRefundsUsd],['Flujo neto',r.cashFlowUsd],[],
      ['MOVIMIENTO DIARIO'],['Fecha','Venta bruta USD','Devoluciones USD','Venta neta USD','Costo de venta USD','Gastos USD','Compras USD','Ventas'],...(r.daily||[]).map(x=>[x.day,x.grossSalesUsd,x.refundsUsd,x.netSalesUsd,x.costOfGoodsSoldUsd,x.expensesUsd,x.purchasesUsd,x.salesCount]),[],
      ['GASTOS POR CATEGORÍA'],['Categoría','Total USD','Registros'],...(r.expensesByCategory||[]).map(x=>[x.category,x.amountUsd,x.expensesCount])];
    downloadCsv('finanzas-'+r.from+'-'+r.to+'.csv',rows);
  }
  function reportDateKey(date){return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');}
  function applyReportPreset(scope,preset){
    const today=adminDateInputValue(),d=new Date(today+'T12:00:00');let from=new Date(d),to=new Date(d);
    if(preset==='last7')from.setDate(from.getDate()-6);
    else if(preset==='last30')from.setDate(from.getDate()-29);
    else if(preset==='month')from=new Date(d.getFullYear(),d.getMonth(),1,12);
    else if(preset==='previousMonth'){to=new Date(d.getFullYear(),d.getMonth(),0,12);from=new Date(to.getFullYear(),to.getMonth(),1,12);}
    else if(preset==='year')from=new Date(d.getFullYear(),0,1,12);
    const prefix=scope==='sales'?'salesReport':'finance';
    $('#'+prefix+'From').value=reportDateKey(from);$('#'+prefix+'To').value=reportDateKey(to);
    if(scope==='sales')renderSalesReport();else renderFinanceReport();
  }

  async function submitExpense(event) {
    event.preventDefault();
    let paymentComponents;
    try {
      paymentComponents=getAdminPaymentComponents('expensePaymentRows');
    } catch(error) {return toast(error.message,'error');}
    const button=$('#saveExpenseBtn');
    button.disabled=true;button.textContent='Registrando gasto…';
    try {
      const result=await DB.createExpense({
        title:$('#expenseTitle').value.trim(),category:$('#expenseCategory').value,
        spentAt:$('#expenseDate').value,notes:$('#expenseNotes').value.trim(),
        payments:paymentComponents.payments
      });
      $('#expenseForm').reset();
      $('#expenseDate').value=adminDateInputValue();
      renderAdminPaymentRows('expensePaymentRows');
      renderExpenses();
      if(document.querySelector('.admin-view.active')?.dataset.view==='finanzas')await renderFinanceReport();
      toast('Gasto registrado · '+fmt(result.totalUsd)+' USD ✅');
    } catch(error) {
      toast(error?.message||'No se pudo registrar el gasto.','error');
    } finally {
      button.disabled=false;button.textContent='Registrar gasto';
    }
  }

  function renderExtraCustomerPhones(phones = []) {
    const container = $('#editClientExtraPhones');
    if (!container) return;
    container.innerHTML = (phones || []).map(contact => {
      const parts = splitPhoneForEditor(contact.phone || '');
      return `<div class="extra-phone-row" data-extra-phone-row>
        <select data-extra-phone-country aria-label="País del teléfono">${countryOptions(parts.country)}</select>
        <input data-extra-phone-number type="tel" inputmode="tel" placeholder="Número sin indicativo" value="${esc(parts.local)}" aria-label="Número adicional" />
        <input data-extra-phone-label type="text" maxlength="40" placeholder="Etiqueta (trabajo, casa…)" value="${esc(contact.label || 'Alternativo')}" aria-label="Etiqueta del teléfono" />
        <button type="button" class="btn-danger small" data-remove-extra-phone aria-label="Quitar número">×</button>
      </div>`;
    }).join('');
  }

  function renderCustomerPaymentPreferences(customer) {
    const configuredMethods=Array.isArray(DB.getConfig().paymentMethods)?DB.getConfig().paymentMethods:[];
    const savedMethods=Array.isArray(customer?.paymentPreferences)?customer.paymentPreferences:[];
    const legacyMethods=String(customer.payment||'').split(/[;,|+\n]+/).map(value=>value.trim()).filter(Boolean);
    const methods=[...new Set([...configuredMethods,...savedMethods,...legacyMethods])].filter(Boolean);
    const selectedMethods=new Set([...savedMethods,...legacyMethods]);
    $('#editClientPaymentPreferences').innerHTML=methods.length?methods.map(method=>`
      <label class="customer-preference-option"><input type="checkbox" value="${esc(method)}" ${selectedMethods.has(method)?'checked':''}><span>${esc(method)}</span></label>
    `).join(''):'<p class="field-help">Configura primero los medios de pago en Configuración.</p>';
    const currencies=['USD','VES','COP'];
    const selectedCurrencies=new Set(Array.isArray(customer?.preferredCurrencies)?customer.preferredCurrencies:[]);
    $('#editClientPreferredCurrencies').innerHTML=currencies.map(currency=>`
      <label class="customer-preference-option"><input type="checkbox" value="${currency}" ${selectedCurrencies.has(currency)?'checked':''}><span>${currency}</span></label>
    `).join('');
  }

  function openEditCustomerModal(id) {
    const customer = DB.getCustomers().find(item => item.id === id);
    if (!customer) return toast('No se encontró el cliente.', 'error');

    editingCustomerId = id;
    $('#editClientFirstName').value = customer.firstName || '';
    $('#editClientLastName').value = customer.lastName || '';
    const contacts = Array.isArray(customer.phones) && customer.phones.length
      ? customer.phones
      : (customer.phone ? [{ phone: customer.phone, label: 'Principal', isPrimary: true }] : []);
    const primary = contacts.find(item => item.isPrimary) || contacts[0] || { phone: customer.phone || '' };
    const phoneParts = splitPhoneForEditor(primary.phone || customer.phone || '');
    fillCountrySelect($('#editClientCountry'), phoneParts.country);
    $('#editClientPhone').value = phoneParts.local;
    renderExtraCustomerPhones(contacts.filter(item => phoneDigits(item.phone) !== phoneDigits(primary.phone)));
    $('#editClientAddress').value = customer.address || '';
    $('#editClientDelivery').value = customer.delivery || '';
    $('#editClientTime').value = normalizeTimeInput(customer.deliveryTime || '');
    const configuredMethods=Array.isArray(DB.getConfig().paymentMethods)?DB.getConfig().paymentMethods:[];
    const legacyPaymentMethods=String(customer.payment||'').split(/[;,|+\n]+/).map(value=>value.trim()).filter(Boolean);
    const legacyPaymentIsMethods=legacyPaymentMethods.length>0&&legacyPaymentMethods.every(method=>configuredMethods.includes(method));
    $('#editClientPayment').value = legacyPaymentIsMethods ? '' : (customer.payment || '');
    renderCustomerPaymentPreferences(customer);
    $('#editClientModal').classList.add('open');
  }

  async function saveEditCustomer() {
    if (!editingCustomerId) return;
    const firstName = $('#editClientFirstName').value.trim();
    const lastName = $('#editClientLastName').value.trim();
    const phone = buildInternationalPhone($('#editClientPhone').value, $('#editClientCountry').value);
    if (!firstName && !lastName) return toast('Ingresa al menos un nombre o apellido.', 'error');
    if ($('#editClientPhone').value.trim() && (phoneDigits(phone).length < 7 || phoneDigits(phone).length > 15)) {
      return toast('Ingresa un teléfono válido.', 'error');
    }

    const phones = [];
    if ($('#editClientPhone').value.trim()) phones.push({ phone, label: 'Principal', isPrimary: true });
    for (const row of Array.from($('#editClientExtraPhones [data-extra-phone-row]'))) {
      const local = row.querySelector('[data-extra-phone-number]').value.trim();
      if (!local) continue;
      const extraPhone = buildInternationalPhone(local, row.querySelector('[data-extra-phone-country]').value);
      if (phoneDigits(extraPhone).length < 7 || phoneDigits(extraPhone).length > 15) return toast('Uno de los teléfonos adicionales no es válido.', 'error');
      phones.push({
        phone: extraPhone,
        label: row.querySelector('[data-extra-phone-label]').value.trim() || 'Alternativo',
        isPrimary: false,
      });
    }
    if (phones.length && !phones.some(contact => contact.isPrimary)) {
      phones[0].isPrimary = true;
      phones[0].label = 'Principal';
    }
    const uniquePhones = [];
    const seenPhones = new Set();
    for (const contact of phones) {
      const key = phoneDigits(contact.phone);
      if (!seenPhones.has(key)) { seenPhones.add(key); uniquePhones.push(contact); }
    }

    const button = $('#saveEditClient');
    button.disabled = true;
    const patch = {
      name: [firstName, lastName].filter(Boolean).join(' '),
      firstName,
      lastName,
      phone: uniquePhones.find(contact => contact.isPrimary)?.phone || '',
      phones: uniquePhones,
      address: $('#editClientAddress').value.trim(),
      delivery: $('#editClientDelivery').value,
      deliveryTime: normalizeTimeInput($('#editClientTime').value),
      payment: $('#editClientPayment').value.trim(),
      paymentPreferences: Array.from($('#editClientPaymentPreferences').querySelectorAll('input:checked')).map(input=>input.value),
      preferredCurrencies: Array.from($('#editClientPreferredCurrencies').querySelectorAll('input:checked')).map(input=>input.value)
    };

    try {
      await DB.updateCustomerProfile(editingCustomerId, patch);
      $('#editClientModal').classList.remove('open');
      editingCustomerId = null;
      toast('Perfil del cliente actualizado.');
      renderClients();
    } catch (error) {
      toast(error?.message || 'No se pudo actualizar el perfil.', 'error');
    } finally {
      button.disabled = false;
    }
  }

  function openMergeCustomerModal(ids) {
    const clients = DB.getCustomers();
    mergeSelectionIds = ids.filter(id => clients.some(client => client.id === id));
    if (mergeSelectionIds.length < 2) return toast('Selecciona al menos dos clientes.', 'error');

    const options = mergeSelectionIds.map((id, index) => {
      const client = clients.find(item => item.id === id);
      const history = DB.getCustomerHistory(id);
      const fullName = [client.firstName, client.lastName].filter(Boolean).join(' ') || client.name || 'Cliente sin nombre';
      return `
        <label class="merge-primary-option">
          <input type="radio" name="mergePrimary" value="${esc(client.id)}" ${index === 0 ? 'checked' : ''} />
          <span>
            <strong>${esc(fullName)}</strong>
            <span>Celular: ${esc(client.phone || 'Sin celular')}</span>
            <span>Dirección: ${esc(client.address || 'Sin dirección')}</span>
            <small>${history.length} registro(s) en su historial · Total confirmado: ${fmt(client.totalSpent || 0)}</small>
          </span>
        </label>`;
    }).join('');

    $('#mergePrimaryOptions').innerHTML = options;
    $('#mergeClientModal').classList.add('open');
  }

  async function performMergeCustomers() {
    const primaryId = document.querySelector('input[name="mergePrimary"]:checked')?.value;
    if (!primaryId) return toast('Selecciona un cliente.', 'error');
    const secondaryIds = mergeSelectionIds.filter(id => id !== primaryId);
    if (!secondaryIds.length) return toast('Selecciona otro cliente.', 'error');

    if (!confirm('¿Combinar los clientes seleccionados?')) return;

    const button = $('#confirmMergeClients');
    button.disabled = true;
    try {
      await DB.mergeCustomers(primaryId, secondaryIds);
      $('#mergeClientModal').classList.remove('open');
      selectedClients.clear();
      mergeSelectionIds = [];
      toast('Clientes combinados.');
      renderClients();
    } catch (error) {
      toast(error?.message || 'No se pudo completar la operación.', 'error');
    } finally {
      button.disabled = false;
    }
  }

  function openHistoryModal(id) {
    const customer = DB.getCustomers().find(item => item.id === id);
    const history = DB.getCustomerHistory(id);
    if (!customer) return toast('No se encontró el cliente.', 'error');

    const customerName = customer.name || [customer.firstName, customer.lastName].filter(Boolean).join(' ') || 'Cliente';
    $('#historyTitle').textContent = `Historial de ${customerName}`;

    if (history.length === 0) {
      $('#historyList').innerHTML = '<p style="text-align:center;color:var(--text-muted);">No hay pedidos registrados.</p>';
    } else {
      $('#historyList').innerHTML = history.map((order) => {
        const orderCustomer = order.customer || {};
        const date = new Date(order.createdAt).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' });
        const itemsText = (order.items || [])
          .map(item => `${item.qty}x ${esc(item.name)}`)
          .join(', ');
        const isPending = order.type === 'pending';
        const isCancelled = order.type === 'cancelled';
        const isRefund = order.type === 'refund';
        const badge = isRefund ? (order.refund?.status === 'pending' ? '⏳ Reembolso pendiente' : '↩️ Reembolso completado') : isPending ? '⏳ Pedido pendiente de confirmar' : isCancelled ? '🚫 Venta anulada' : '✅ Pedido confirmado';
        const color = isPending || (isRefund && order.refund?.status === 'pending') ? 'var(--warning)' : isCancelled ? 'var(--text-muted)' : isRefund ? 'var(--danger)' : 'var(--success)';
        const address = orderCustomer.address || (orderCustomer.delivery === 'Recoger' ? 'Recoge en el local' : 'No registrada');

        return `
          <div style="border:1px solid var(--border);border-radius:12px;padding:13px;margin-bottom:10px;background:var(--bg);">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
              <strong style="color:${color};font-size:12px;">${badge}</strong>
              <span style="font-size:11px;color:var(--text-muted);">${esc(date)}</span>
            </div>
            <div style="font-size:13px;line-height:1.6;margin-bottom:8px;">
              <strong>Cliente:</strong> ${esc(orderCustomer.name || customerName)}<br>
              <strong>Celular:</strong> ${esc(orderCustomer.phone || customer.phone || 'No registrado')}<br>
              <strong>Entrega:</strong> ${esc(orderCustomer.delivery || 'No especificada')}<br>
              <strong>Dirección:</strong> ${esc(address)}<br>
              <strong>Pago:</strong> ${esc(orderCustomer.payment || 'No especificado')}
              ${orderCustomer.deliveryTime ? `<br><strong>Hora solicitada:</strong> ${esc(orderCustomer.deliveryTime)}` : ''}
              ${isRefund ? `<br><strong>Importe devuelto:</strong> ${esc(formatReceivedAmount(order.refund?.refundCurrency || 'USD', order.refund?.refundAmount || 0))} · ${fmt(order.refund?.refundAmountUsd || 0)} USD<br><strong>Motivo:</strong> ${esc(order.refund?.reason || '')}<br><strong>Medio de devolución:</strong> ${esc(order.refund?.paymentMethod || '')}<br><strong>Estado:</strong> ${esc(order.refund?.status || '')}` : ''}
            </div>
              ${isRefund ? '' : `<div style="font-size:13px;padding:9px;background:#fff;border-radius:8px;margin-bottom:8px;">${itemsText || 'Sin detalle de productos'}</div>`}
            <div style="font-weight:900;color:var(--pink-600);font-size:15px;text-align:right;">${isRefund ? '−' + fmt(order.total) : fmt(order.total)}</div>
          </div>
        `;
      }).join('');
    }

    $('#historyModal').classList.add('open');
  }

  function updateEditedSalePaymentPreview() {
    if (!editingSaleId) return;
    updateAdminPaymentSummary('editSalePaymentRows','editSalePaymentPreview',getEditingSaleTotal());
  }

  async function openEditModal(data, type) {
    editingOrderId = type === 'order' ? data.id : null;
    editingSaleId = type === 'sale' ? data.id : null;

    $('#editModalTitle').textContent = type === 'order' ? '✏️ Editar Pedido Pendiente' : '✏️ Editar Venta Confirmada';

    const c = data.customer || {};
    $('#editCustName').value = c.name || '';
    const editOrderPhone = splitPhoneForEditor(c.phone || '');
    fillCountrySelect($('#editCustCountry'), editOrderPhone.country);
    $('#editCustPhone').value = editOrderPhone.local;
    $('#editCustAddress').value = c.address || '';
    $('#editCustTime').value = normalizeTimeInput(c.deliveryTime);
    $('#editCustPayment').value = c.payment || '';
    $('#editCustDelivery').value = c.delivery || 'Domicilio';
    const salePaymentSection = $('#editSalePaymentSection');
    const orderPaymentSection = $('#editOrderPaymentSection');
    salePaymentSection.hidden = type !== 'sale';
    orderPaymentSection.hidden = type !== 'order';
    if (type === 'order') {
      const storedPayments=Array.isArray(data.payments)&&data.payments.length?data.payments:[{
        currency:'USD',amount:data.total,exchangeRate:null,paymentMethod:c.payment||'No especificado',autoAmount:true
      }];
      renderAdminPaymentRows('editOrderPaymentRows',storedPayments);
    }
    if (type === 'sale') {
      const storedPayments=Array.isArray(data.payments)&&data.payments.length?data.payments:[{
        currency:data.paymentCurrency||'USD',amount:data.paidTotal??data.total,
        exchangeRate:data.exchangeRate,paymentMethod:c.payment||'No especificado'
      }];
      renderAdminPaymentRows('editSalePaymentRows',storedPayments);
    }

    if (type === 'sale') {
      const items = Array.isArray(data.items) ? data.items : [];
      $('#editOrderItems').innerHTML = items.map(item => `
        <div class="edit-order-item">
          <span>${esc(item.name)} · ${fmt(item.price)} c/u</span>
          <input type="number" min="0" step="1" value="${Math.max(0, Number(item.qty) || 0)}"
            data-sale-item-id="${esc(item.itemId || '')}" data-sale-item-price="${Number(item.price) || 0}" ${item.itemId ? '' : 'disabled'}
            title="Cambiar la cantidad ajusta el inventario automáticamente." />
        </div>
      `).join('') + '<p class="field-help">Al reducir unidades, el stock se devuelve. Al aumentar, se descuenta del stock disponible. La venta debe conservar al menos un producto.</p>';
    } else {
      const products = DB.getProducts(false);
      $('#editOrderItems').innerHTML = products
        .map(p => {
          const item = (data.items || []).find(it => it.productId === p.id);
          const qty = item ? item.qty : 0;
          return `
            <div class="edit-order-item">
              <span>${esc(p.name)} (${fmt(p.price)})</span>
              <input type="number" min="0" step="1" value="${qty}" data-order-prod="${p.id}" data-price="${p.price}" />
            </div>
          `;
        }).join('');
    }

    $('#editOrderModal').classList.add('open');
    if(type==='order')updateAdminPaymentSummary('editOrderPaymentRows','editOrderPaymentPreview',getEditingOrderTotal());
    else updateEditedSalePaymentPreview();
  }

  async function saveEditModal() {
    const actionName = editingSaleId ? 'venta confirmada' : 'pedido pendiente';
    if (!confirm(`¿Guardar los cambios de este ${actionName}?\n\nSe actualizarán los datos del cliente y, en el caso de una venta, también las existencias.`)) return;
    const saveButton = $('#saveEditOrder');
    saveButton.disabled = true;
    try {
    const newCustomer = {
      name: $('#editCustName').value.trim(),
      phone: buildInternationalPhone($('#editCustPhone').value, $('#editCustCountry').value),
      address: $('#editCustAddress').value.trim(),
      deliveryTime: $('#editCustTime').value.trim(),
      payment: $('#editCustPayment').value.trim(),
      delivery: $('#editCustDelivery').value,
    };
    const nameParts = newCustomer.name.split(/\s+/).filter(Boolean);
    newCustomer.firstName = nameParts.shift() || '';
    newCustomer.lastName = nameParts.join(' ');

    if (editingOrderId) {
      const inputs = $$('#editOrderItems input');
      const newItems = [];
      let newTotal = 0;

      inputs.forEach(input => {
        const qty = parseInt(input.value, 10) || 0;
        if (qty > 0) {
          const productId = input.dataset.orderProd;
          const price = parseFloat(input.dataset.price);
          const p = DB.getProduct(productId);
          if (p) {
            newItems.push({ productId: p.id, name: p.name, qty, price });
            newTotal += price * qty;
          }
        }
      });

      if (newItems.length === 0) return toast('El pedido no puede quedar vacío', 'error');

      const o = DB.getPendingOrders().find(x => x.id === editingOrderId);
      const oldCustomer = o ? o.customer : {};

      const detectedCustomer = DB.getOrCreateCustomer(newCustomer.name, newCustomer.phone, newCustomer);
      let paymentComponents;
      try {
        paymentComponents=getAdminPaymentComponents('editOrderPaymentRows');
        if(Math.abs(paymentComponents.totalUsd-newTotal)>0.02) throw new Error('Los pagos deben equivaler al nuevo total del pedido ('+fmt(newTotal)+' USD).');
      } catch(error) { toast(error.message,'error');return; }

      await DB.updatePendingOrder(editingOrderId, {
        items: newItems,
        payments:paymentComponents.payments,
        customerId: detectedCustomer.id,
        customer: { ...oldCustomer, ...newCustomer, id: detectedCustomer.id }
      });
      toast('Pedido actualizado ✅');

    } else if (editingSaleId) {
      const s = DB.getSales().find(x => x.id === editingSaleId);
      const oldCustomer = s ? s.customer : {};
      const inputs = $('#editOrderItems input[data-sale-item-id]');
      const saleItems = Array.from(inputs).map(input => ({
        itemId: input.dataset.saleItemId,
        qty: Number.parseInt(input.value, 10)
      }));
      if (!saleItems.length || saleItems.some(item => !item.itemId || !Number.isInteger(item.qty) || item.qty < 0) ||
          !saleItems.some(item => item.qty > 0)) {
        return toast('La venta debe conservar al menos un producto y las cantidades deben ser válidas.', 'error');
      }

      const detectedCustomer = DB.getOrCreateCustomer(newCustomer.name, newCustomer.phone, newCustomer);

      let paymentComponents;
      const newTotal= getEditingSaleTotal();
      try {
        paymentComponents=getAdminPaymentComponents('editSalePaymentRows');
        if(Math.abs(paymentComponents.totalUsd-newTotal)>0.02) throw new Error('Los pagos deben equivaler al nuevo total de la venta ('+fmt(newTotal)+' USD).');
      } catch(error) { toast(error.message,'error');return; }
      await DB.updateSale(editingSaleId, {
        items: saleItems,
        customerId: detectedCustomer.id,
        payments: paymentComponents.payments,
        customer: { ...oldCustomer, ...newCustomer, id: detectedCustomer.id }
      });
      toast('Venta y existencias actualizadas ✅');
    }

    $('#editOrderModal').classList.remove('open');
    editingOrderId = null;
    editingSaleId = null;
    renderDashboard();
    renderSales();
    renderClients();
    } catch (error) {
      toast(error?.message || 'No se pudieron guardar los cambios.', 'error');
    } finally {
      saveButton.disabled = false;
    }
  }

  function renderProductImages() {
    const container = $('#imagesList');
    const hasVariants = $('#hasVariantsToggle').checked;

    container.innerHTML = currentImages.map((img, i) => `
      <div class="dynamic-image-row">
        <div class="img-preview" ${img.url ? `style="background-image:url('${esc(img.url)}')"` : ''}>
          ${!img.url ? '<span>📷</span>' : ''}
        </div>
        ${hasVariants ? `<input type="text" class="variant-input" placeholder="Nombre variante (Ej: Pollo)" value="${esc(img.variantName)}" data-idx="${i}" data-field="variantName">` : ''}
        <div style="display:flex; flex-direction:column; gap:4px;">
          <input type="file" id="imgFile-${i}" accept="image/*" class="img-input" data-idx="${i}">
          <label for="imgFile-${i}" class="btn-secondary small">Subir</label>
        </div>
        <button type="button" class="remove-row" data-idx="${i}" title="Eliminar imagen">×</button>
      </div>
    `).join('');

    container.querySelectorAll('.img-input').forEach(input => {
      input.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const idx = parseInt(e.target.dataset.idx, 10);
        try {
          const dataUrl = await processImageFile(file);
          const uploaded = await DB.uploadImage(dataUrl);
          currentImages[idx] = { ...currentImages[idx], key: uploaded.key, url: uploaded.url, mimeType: uploaded.mimeType, size: uploaded.size };
          renderProductImages();
          toast('Imagen subida y guardada ✅');
        } catch (err) {
          toast(err?.message || 'Error con la imagen', 'error');
        }
      });
    });

    container.querySelectorAll('.variant-input').forEach(input => {
      input.addEventListener('input', (e) => {
        const idx = parseInt(e.target.dataset.idx, 10);
        currentImages[idx].variantName = e.target.value;
      });
    });

    container.querySelectorAll('.remove-row').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (currentImages.length === 1) return toast('Debe haber al menos una imagen', 'error');
        const idx = parseInt(e.target.dataset.idx, 10);
        currentImages.splice(idx, 1);
        renderProductImages();
      });
    });
  }



  function paymentMethodOptions(selected='') {
    const methods=Array.isArray(DB.getConfig().paymentMethods)?DB.getConfig().paymentMethods:[];
    const configured=methods.map(value=>String(value||'').trim()).filter(Boolean);
    const hasCombinedVes=configured.some(value=>categoryKey(value)==='transferencia y/o pago movil en bolivares');
    const granularVes=hasCombinedVes?['Transferencia bancaria VES','Pago Móvil VES']:[];
    const values=[...new Set([...configured,...granularVes,'Efectivo','Transferencia','Zelle'].map(value=>String(value||'').trim()).filter(Boolean))];
    if(selected&&!values.includes(selected))values.unshift(selected);
    return values.map(method=>'<option value="'+esc(method)+'" '+(method===selected?'selected':'')+'>'+esc(method)+'</option>').join('');
  }

  function adminPaymentRows(containerId) {
    return Array.from(document.getElementById(containerId)?.querySelectorAll('[data-admin-payment-row]')||[]);
  }

  function renderAdminPaymentRows(containerId,entries) {
    const container=document.getElementById(containerId);
    if(!container)return;
    const rows=Array.isArray(entries)&&entries.length?entries:[{
      currency:'USD',amount:'',exchangeRate:null,paymentMethod:DB.getConfig().paymentMethods?.[0]||'Efectivo'
    }];
    const initialStatus=containerId==='confirmPaymentRows'||containerId==='editOrderPaymentRows'?'pending':'verified';
    container.innerHTML=rows.map(entry=>{
      const currency=String(entry.currency||'USD').toUpperCase();
      const rate=entry.exchangeRate==null?'':String(entry.exchangeRate);
      const incomingStatus=String(entry.paymentStatus||entry.status||'').toLowerCase();
      const paymentStatus=incomingStatus==='reported'?'pending':(['pending','verified','rejected'].includes(incomingStatus)?incomingStatus:initialStatus);
      return `
        <div class="admin-payment-row" data-admin-payment-row data-auto-amount="${entry.autoAmount?'true':'false'}">
          <label>Moneda
            <select data-admin-payment-currency>
              <option value="USD" ${currency==='USD'?'selected':''}>USD</option>
              <option value="VES" ${currency==='VES'?'selected':''}>VES</option>
              <option value="COP" ${currency==='COP'?'selected':''}>COP</option>
            </select>
          </label>
          <label>Importe
            <input data-admin-payment-amount type="number" min="0.01" step="0.01" inputmode="decimal" value="${entry.amount==null?'':esc(entry.amount)}" placeholder="0.00" />
          </label>
          <label class="admin-payment-method">Medio de pago
            <select data-admin-payment-method>${paymentMethodOptions(entry.paymentMethod||'')}</select>
          </label>
          <label class="admin-payment-rate">Tasa / USD
            <input data-admin-payment-rate type="number" min="0.000001" step="any" inputmode="decimal" value="${esc(rate)}" ${currency==='USD'||currency==='COP'?'readonly':''} />
          </label>
          <label>Estado del pago
            <select data-admin-payment-status>
              <option value="pending" ${paymentStatus==='pending'?'selected':''}>Pendiente de verificar</option>
              <option value="verified" ${paymentStatus==='verified'?'selected':''}>Verificado / recibido</option>
              <option value="rejected" ${paymentStatus==='rejected'?'selected':''}>Rechazado / no recibido</option>
            </select>
          </label>
          <label>Banco / plataforma
            <input data-admin-payment-bank type="text" maxlength="120" value="${esc(entry.bankName||'')}" placeholder="Banesco, Mercantil, Zelle…" />
          </label>
          <label>Referencia / operación
            <input data-admin-payment-reference type="text" maxlength="160" value="${esc(entry.reference||entry.paymentReference||'')}" placeholder="Número de referencia" />
          </label>
          <label>Pagador (opcional)
            <input data-admin-payment-payer type="text" maxlength="120" value="${esc(entry.payerName||'')}" placeholder="Nombre del titular" />
          </label>
          <label class="full">Observación del pago
            <input data-admin-payment-note type="text" maxlength="500" value="${esc(entry.note||'')}" placeholder="Detalle para conciliación interna (opcional)" />
          </label>
          <button type="button" class="btn-danger small" data-admin-payment-remove aria-label="Quitar pago" ${rows.length===1?'disabled':''}>×</button>
          <small class="admin-payment-rate-status" data-admin-payment-rate-status></small>
          <small class="admin-payment-equivalent" data-admin-payment-equivalent></small>
        </div>`;
    }).join('');
    container.querySelectorAll('[data-admin-payment-row]').forEach(row=>refreshAdminPaymentRow(row));
  }

  async function refreshAdminPaymentRow(row) {
    const currency=row.querySelector('[data-admin-payment-currency]')?.value||'USD';
    const rateInput=row.querySelector('[data-admin-payment-rate]');
    const status=row.querySelector('[data-admin-payment-rate-status]');
    if(!rateInput)return;
    if(currency==='USD') {
      rateInput.value='1';rateInput.readOnly=true;
      if(status)status.textContent='Sin conversión';
    } else if(currency==='VES') {
      rateInput.readOnly=false;
      if(!(Number(rateInput.value)>0))rateInput.value=String(Number(DB.getConfig().vesRate)||'');
      if(status)status.textContent=Number(rateInput.value)>0?'Tasa configurable':'Configura la tasa VES en Configuración.';
    } else {
      rateInput.readOnly=true;
      await loadCopRateInto(rateInput,status);
    }
    updateAdminPaymentRowEquivalent(row);
    updateAdminPaymentSummaryForContainer(row.closest('[id]')?.id);
  }

  function updateAdminPaymentRowEquivalent(row) {
    const currency=row.querySelector('[data-admin-payment-currency]')?.value||'USD';
    const amount=Number(row.querySelector('[data-admin-payment-amount]')?.value);
    const rate=Number(row.querySelector('[data-admin-payment-rate]')?.value);
    const equivalent=currency==='USD'?amount:(rate>0?amount/rate:0);
    const display=row.querySelector('[data-admin-payment-equivalent]');
    if(display)display.textContent=Number.isFinite(equivalent)&&equivalent>0?'≈ '+fmt(equivalent)+' USD':'';
  }

  function appendAdminPaymentRow(containerId) {
    const rows=adminPaymentRows(containerId).map(row=>({
      currency:row.querySelector('[data-admin-payment-currency]').value,
      amount:row.querySelector('[data-admin-payment-amount]').value,
      exchangeRate:Number(row.querySelector('[data-admin-payment-rate]').value)||null,
      paymentMethod:row.querySelector('[data-admin-payment-method]').value,
      paymentStatus:row.querySelector('[data-admin-payment-status]')?.value||'verified',
      bankName:row.querySelector('[data-admin-payment-bank]')?.value||'',
      reference:row.querySelector('[data-admin-payment-reference]')?.value||'',
      payerName:row.querySelector('[data-admin-payment-payer]')?.value||'',
      note:row.querySelector('[data-admin-payment-note]')?.value||''
    }));
    if(rows.length>=6)return toast('Puedes combinar hasta seis componentes de pago.','error');
    rows.push({currency:'USD',amount:'',paymentMethod:DB.getConfig().paymentMethods?.[0]||'Efectivo',
      paymentStatus:containerId==='confirmPaymentRows'?'pending':'verified'});
    renderAdminPaymentRows(containerId,rows);
  }

  function getAdminPaymentComponents(containerId) {
    const components=adminPaymentRows(containerId).map(row=>{
      const currency=row.querySelector('[data-admin-payment-currency]').value||'USD';
      const amount=Number(row.querySelector('[data-admin-payment-amount]').value);
      const rate=currency==='USD'?null:Number(row.querySelector('[data-admin-payment-rate]').value);
      const paymentMethod=row.querySelector('[data-admin-payment-method]').value.trim();
      const paymentStatus=row.querySelector('[data-admin-payment-status]')?.value||'verified';
      return {
        currency,amount,exchangeRate:rate,paymentMethod,paymentStatus,
        bankName:row.querySelector('[data-admin-payment-bank]')?.value.trim()||'',
        reference:row.querySelector('[data-admin-payment-reference]')?.value.trim()||'',
        payerName:row.querySelector('[data-admin-payment-payer]')?.value.trim()||'',
        note:row.querySelector('[data-admin-payment-note]')?.value.trim()||''
      };
    });
    if(!components.length)throw new Error('Agrega al menos un componente de pago.');
    for(const payment of components) {
      if(!Number.isFinite(payment.amount)||payment.amount<=0)throw new Error('Completa el importe de cada componente de pago.');
      if(!payment.paymentMethod)throw new Error('Selecciona un medio de pago para cada componente.');
      if(!['pending','verified','rejected'].includes(payment.paymentStatus))throw new Error('Selecciona un estado válido para cada pago.');
      if(payment.currency!=='USD'&&(!Number.isFinite(payment.exchangeRate)||payment.exchangeRate<=0))throw new Error('Ingresa una tasa válida para cada pago en moneda distinta de USD.');
    }
    const totalUsd=components.reduce((sum,payment)=>sum+(payment.currency==='USD'?payment.amount:payment.amount/payment.exchangeRate),0);
    const verifiedUsd=components.filter(payment=>payment.paymentStatus==='verified').reduce((sum,payment)=>sum+(payment.currency==='USD'?payment.amount:payment.amount/payment.exchangeRate),0);
    const pendingUsd=components.filter(payment=>payment.paymentStatus==='pending').reduce((sum,payment)=>sum+(payment.currency==='USD'?payment.amount:payment.amount/payment.exchangeRate),0);
    const rejectedUsd=components.filter(payment=>payment.paymentStatus==='rejected').reduce((sum,payment)=>sum+(payment.currency==='USD'?payment.amount:payment.amount/payment.exchangeRate),0);
    return {payments:components,totalUsd:Number(totalUsd.toFixed(2)),verifiedUsd:Number(verifiedUsd.toFixed(2)),pendingUsd:Number(pendingUsd.toFixed(2)),rejectedUsd:Number(rejectedUsd.toFixed(2))};
  }

  function updateAdminPaymentSummary(containerId,summaryId,expectedUsd=null) {
    const summary=document.getElementById(summaryId);
    if(!summary)return;
    const rows=adminPaymentRows(containerId);
    if(expectedUsd!=null&&rows.length===1&&rows[0].dataset.autoAmount==='true') {
      const row=rows[0],currency=row.querySelector('[data-admin-payment-currency]').value||'USD';
      const rate=currency==='USD'?1:Number(row.querySelector('[data-admin-payment-rate]').value);
      if(rate>0) {
        row.querySelector('[data-admin-payment-amount]').value=(Number(expectedUsd)*rate).toFixed(2);
        updateAdminPaymentRowEquivalent(row);
      }
    }
    let result;
    try { result=getAdminPaymentComponents(containerId); }
    catch(error) { summary.textContent=error.message;summary.classList.remove('is-valid');summary.classList.add('is-invalid');return; }
    if(expectedUsd==null) {
      summary.textContent='Total: '+fmt(result.totalUsd)+' USD eq. · Verificado: '+fmt(result.verifiedUsd)+' · Pendiente: '+fmt(result.pendingUsd)+' · Rechazado: '+fmt(result.rejectedUsd)+'.';
      summary.classList.add('is-valid');summary.classList.remove('is-invalid');
      return;
    }
    const delta=result.totalUsd-Number(expectedUsd||0);
    if(Math.abs(delta)<=0.02) {
      summary.textContent='Distribuido: '+fmt(result.totalUsd)+' de '+fmt(expectedUsd)+' USD · Verificado: '+fmt(result.verifiedUsd)+' · Pendiente: '+fmt(result.pendingUsd)+' · Rechazado: '+fmt(result.rejectedUsd)+'.';
      summary.classList.add('is-valid');summary.classList.remove('is-invalid');
    } else {
      summary.textContent=delta<0?'Faltan '+fmt(Math.abs(delta))+' USD por distribuir.':'Hay un excedente de '+fmt(delta)+' USD.';
      summary.classList.remove('is-valid');summary.classList.add('is-invalid');
    }
  }


  function updateAdminPaymentSummaryForContainer(containerId) {
    const contexts={
      posPaymentRows:['posPaymentPreview',getPosTotal()],
      confirmPaymentRows:['confirmPaymentPreview',DB.getPendingOrders().find(item=>item.id===confirmingOrderId)?.total??null],
      purchasePaymentRows:['purchasePaymentSummary',getPurchaseTotal()],
      expensePaymentRows:['expensePaymentSummary',null],
      editSalePaymentRows:['editSalePaymentPreview',getEditingSaleTotal()],
      editOrderPaymentRows:['editOrderPaymentPreview',getEditingOrderTotal()],
    };
    const context=contexts[containerId];
    if(context)updateAdminPaymentSummary(containerId,context[0],context[1]);
  }

  function getPurchaseCostCurrency() {
    return $('#purchaseCostCurrency')?.value || 'USD';
  }

  function getPurchaseCostRate() {
    const currency=getPurchaseCostCurrency();
    return currency==='USD'?1:Number($('#purchaseCostRate')?.value)||0;
  }

  function getPurchaseItemsSubtotalUsd() {
    const currency=getPurchaseCostCurrency(),rate=getPurchaseCostRate();
    if(currency!=='USD'&&(!Number.isFinite(rate)||rate<=0))return 0;
    return purchaseDraftItems.reduce((sum,item)=>{
      const amount=Number(item.unitCostAmount)||0;
      return sum+(Number(item.qty)||0)*(currency==='USD'?amount:amount/rate);
    },0);
  }

  function getPurchaseExtraChargeCurrency() {
    return $('#purchaseExtraChargeCurrency')?.value||'USD';
  }

  function getPurchaseExtraChargeRate() {
    const currency=getPurchaseExtraChargeCurrency();
    return currency==='USD'?1:Number($('#purchaseExtraChargeRate')?.value)||0;
  }

  function getPurchaseExtraChargeUsd() {
    const amount=Number($('#purchaseExtraChargeAmount')?.value)||0;
    if(amount<=0)return 0;
    const currency=getPurchaseExtraChargeCurrency(),rate=getPurchaseExtraChargeRate();
    if(currency!=='USD'&&(!Number.isFinite(rate)||rate<=0))return 0;
    return currency==='USD'?amount:amount/rate;
  }

  function getPurchaseTotal() {
    return Number((getPurchaseItemsSubtotalUsd()+getPurchaseExtraChargeUsd()).toFixed(2));
  }

  function renderPurchaseTotalSummary() {
    const subtotal=getPurchaseItemsSubtotalUsd(),charge=getPurchaseExtraChargeUsd(),total=getPurchaseTotal();
    const subtotalTarget=$('#purchaseItemsSubtotal'),chargeTarget=$('#purchaseExtraChargeSummary');
    if(subtotalTarget)subtotalTarget.textContent=fmt(subtotal)+' USD';
    if(chargeTarget)chargeTarget.textContent=charge>0?'+'+fmt(charge)+' USD':'—';
    $('#purchaseTotal').textContent=fmt(total)+' USD';
    updateAdminPaymentSummary('purchasePaymentRows','purchasePaymentSummary',total);
  }

  async function updatePurchaseExtraChargeCurrency() {
    const currency=getPurchaseExtraChargeCurrency();
    const wrap=$('#purchaseExtraChargeRateWrap'),rateInput=$('#purchaseExtraChargeRate');
    const status=$('#purchaseExtraChargeRateStatus');
    let rate=1;
    if(currency==='VES') {
      wrap.hidden=false;rateInput.readOnly=false;
      rate=Number(DB.getConfig().vesRate)||0;
      if(!(rate>0)&&rateInput.dataset.currency==='VES')rate=Number(rateInput.value)||0;
      rateInput.value=rate>0?String(rate):'';
      status.textContent=rate>0?'Tasa editable para este cargo.':'Configura la tasa VES en Configuración.';
    } else if(currency==='COP') {
      wrap.hidden=false;rateInput.readOnly=true;status.textContent='Consultando tasa COP…';rateInput.value='';
      try { await loadCopRateInto(rateInput,status); } catch(error) { status.textContent='No se pudo consultar la tasa COP.'; }
      rate=Number(rateInput.value)||0;
    } else {
      wrap.hidden=true;rateInput.readOnly=true;rateInput.value='1';
    }
    rateInput.dataset.currency=currency;
    rateInput.dataset.rate=String(rate||0);
    renderPurchaseItems();
  }

  async function updatePurchaseCostCurrency(convertExisting=true) {
    const currency=getPurchaseCostCurrency();
    const rateWrap=$('#purchaseCostRateWrap');
    const rateInput=$('#purchaseCostRate');
    const rateStatus=$('#purchaseCostRateStatus');
    const previousCurrency=rateInput.dataset.currency||'USD';
    const previousRate=previousCurrency==='USD'?1:Number(rateInput.dataset.rate)||1;
    let nextRate=1;
    if(currency==='VES') {
      rateWrap.hidden=false;rateInput.readOnly=false;
      nextRate=Number(DB.getConfig().vesRate)||0;
      if(!(nextRate>0)&&previousCurrency==='VES')nextRate=Number(rateInput.value)||0;
      rateInput.value=nextRate>0?String(nextRate):'';
      rateStatus.textContent=nextRate>0?'Tasa editable para esta compra.':'Configura la tasa VES en Configuración.';
    } else if(currency==='COP') {
      rateWrap.hidden=false;rateInput.readOnly=true;rateStatus.textContent='Consultando tasa COP…';
      rateInput.value='';
      try { await loadCopRateInto(rateInput,rateStatus); } catch(error) { rateStatus.textContent='No se pudo consultar la tasa COP.'; }
      nextRate=Number(rateInput.value)||0;
    } else {
      rateWrap.hidden=true;rateInput.value='1';rateInput.readOnly=true;
    }
    if(convertExisting&&previousCurrency!==currency&&purchaseDraftItems.length&&nextRate>0) {
      const oldRate=previousCurrency==='USD'?1:previousRate;
      purchaseDraftItems.forEach(item=>{
        const oldAmount=Number(item.unitCostAmount)||0;
        item.unitCostAmount=Number(((oldAmount/oldRate)*nextRate).toFixed(4));
      });
    }
    rateInput.dataset.currency=currency;
    rateInput.dataset.rate=String(nextRate||0);
    renderPurchaseItems();
  }

  function getEditingOrderTotal() {
    if(!editingOrderId)return null;
    return Array.from($('#editOrderItems')?.querySelectorAll('input[data-order-prod]')||[]).reduce((sum,input)=>{
      const product=DB.getProduct(input.dataset.orderProd);
      return sum+Math.max(0,Number(input.value)||0)*Number(product?.price??input.dataset.price??0);
    },0);
  }

  function getEditingSaleTotal() {
    if(!editingSaleId)return null;
    const sale=DB.getSales().find(item=>String(item.id)===String(editingSaleId));
    if(!sale)return null;
    const inputs=Array.from($('#editOrderItems')?.querySelectorAll('input[type="number"]')||[]);
    return inputs.reduce((sum,input,index)=>{
      const item=sale.items?.[index];
      const price=Number(input.getAttribute('data-sale-item-price')??item?.price)||0;
      return sum+Math.max(0,Number(input.value)||0)*price;
    },0);
  }

  function adminDateInputValue(date=new Date()) {
    const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Bogota',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
    const get=type=>parts.find(part=>part.type===type)?.value||'';
    return get('year')+'-'+get('month')+'-'+get('day');
  }

  function setReportDateDefaults() {
    const today=adminDateInputValue();
    const month=today.slice(0,8)+'01';
    ['salesReportTo','financeTo','purchaseDate','expenseDate'].forEach(id=>{
      const input=document.getElementById(id);
      if(input&&!input.value)input.value=today;
    });
    ['salesReportFrom','financeFrom'].forEach(id=>{
      const input=document.getElementById(id);
      if(input&&!input.value)input.value=month;
    });
  }

  function resetAdminPage(key) {
    if (adminPagination[key]) adminPagination[key].page = 1;
  }

  function renderAdminPagination(key, total) {
    const state = adminPagination[key];
    if (!state) return;
    const container = document.getElementById(state.container);
    if (!container) return;
    const pages = Math.max(1,Math.ceil(total / state.pageSize));
    state.page = Math.min(Math.max(1,state.page),pages);
    const start = total ? ((state.page - 1) * state.pageSize) + 1 : 0;
    const end = Math.min(total,state.page * state.pageSize);
    container.innerHTML = `
      <div class="admin-pagination-summary">Mostrando <strong>${start}–${end}</strong> de <strong>${total}</strong></div>
      <div class="admin-pagination-controls">
        <label>Por página
          <select data-admin-page-size="${key}" aria-label="Elementos por página">
            ${[10,20,50,100].map(size => `<option value="${size}" ${state.pageSize===size?'selected':''}>${size}</option>`).join('')}
          </select>
        </label>
        <button type="button" class="btn-secondary small" data-admin-page="${key}" data-page-action="prev" ${state.page<=1?'disabled':''}>Anterior</button>
        <span class="admin-pagination-current">Página ${state.page} de ${pages}</span>
        <button type="button" class="btn-secondary small" data-admin-page="${key}" data-page-action="next" ${state.page>=pages?'disabled':''}>Siguiente</button>
      </div>`;
  }

  function paginateAdminItems(items, key) {
    const state = adminPagination[key];
    if (!state) return items;
    renderAdminPagination(key,items.length);
    const start = (state.page - 1) * state.pageSize;
    return items.slice(start,start + state.pageSize);
  }

  function renderAdminPage(key) {
    if (key === 'products') renderProductsList();
    else if (key === 'sales') renderSales();
    else if (key === 'clients') renderClients();
    else if (key === 'refunds') renderRefunds();
    else if (key === 'pending' || key === 'quick') renderDashboard();
    else if (key === 'purchases') renderPurchases();
    else if (key === 'expenses') renderExpenses();
  }

  function renderProductsList() {
    const products = DB.getProducts(false);
    const sort = $('#adminProductSort')?.value || 'az';
    const query = posSearchKey($('#adminProductSearch')?.value || '');
    const status = $('#adminProductStatus')?.value || 'all';
    const filteredProducts = products.filter(product => {
      const searchable = posSearchKey([product.name,product.category,product.description].join(' '));
      if (query && !searchable.includes(query)) return false;
      if (status === 'active' && !product.active) return false;
      if (status === 'inactive' && product.active) return false;
      if (status === 'low' && ((Number(product.stock)||0) <= 0 || (Number(product.stock)||0) > 5)) return false;
      if (status === 'out' && (Number(product.stock)||0) > 0) return false;
      return true;
    });
    filteredProducts.sort((a,b) => {
      if (sort === 'za') return String(b.name || '').localeCompare(String(a.name || ''),'es',{sensitivity:'base'});
      if (sort === 'newest') return (new Date(b.createdAt || 0).getTime()||0)-(new Date(a.createdAt || 0).getTime()||0);
      if (sort === 'price-low') return Number(a.price||0)-Number(b.price||0);
      if (sort === 'price-high') return Number(b.price||0)-Number(a.price||0);
      return String(a.name || '').localeCompare(String(b.name || ''),'es',{sensitivity:'base'});
    });
    const pageProducts = paginateAdminItems(filteredProducts,'products');
    syncCategoryOptions($('#productForm select[name="category"]')?.value || '');
    const list = $('#productsList');
    if (products.length === 0) {
      list.innerHTML = `<div class="admin-empty"><span>🍽️</span>Aún no hay productos.</div>`;
      return;
    }
    if (!filteredProducts.length) {
      list.innerHTML = `<div class="admin-empty"><span>🔎</span>No hay productos que coincidan con esos filtros.</div>`;
      return;
    }
    list.innerHTML = pageProducts
      .map((p) => {
        const stock = Number(p.stock) || 0;
        const stockClass = stock <= 0 ? 'out' : stock <= 5 ? 'low' : '';
        const img = p.images && p.images.length > 0 ? p.images[0].url : '';
        return `
          <div class="ap-row">
            <div class="ap-img" ${img ? `style="background-image:url('${esc(img)}')"` : ''}>
              ${!img ? esc((p.name || '?').charAt(0).toUpperCase()) : ''}
            </div>
            <div class="ap-info">
              <strong>${esc(p.name)} ${p.hasVariants ? '🎠' : ''}</strong>
              <span>${fmt(p.price)} · ${esc(p.category || 'Sin categoría')}</span>
            </div>
            <span class="ap-stock-pill ${stockClass}">Stock: ${stock}</span>
            <label class="switch" title="Visible/activo">
              <input type="checkbox" data-toggle="${p.id}" ${p.active ? 'checked' : ''} />
              <span class="switch-track"></span>
            </label>
            <div class="ap-actions">
              <button class="btn-secondary small" data-edit="${p.id}">Editar</button>
              <button class="btn-danger small" data-del="${p.id}">Eliminar</button>
            </div>
          </div>`;
      })
      .join('');
  }

  function resetProductForm() {
    editingId = null;
    currentImages = [{ url: '', variantName: '' }];
    const form = $('#productForm');
    form.reset();
    form.dataset.dirty = 'false';
    form.elements.id.value = '';
    syncCategoryOptions('');
    form.elements.active.checked = true;
    form.elements.hasVariants.checked = false;
    $('#productFormTitle').textContent = '➕ Nuevo producto';
    $('#cancelEdit').hidden = true;
    $('#saveProduct').textContent = 'Guardar producto';
    renderProductImages();
  }

  function editProduct(id) {
    const p = DB.getProduct(id);
    if (!p) return;
    editingId = id;
    currentImages = Array.isArray(p.images) && p.images.length > 0 ? p.images.map(i => ({...i})) : [{ url: '', variantName: '' }];

    const form = $('#productForm');
    form.elements.id.value = p.id;
    form.elements.name.value = p.name || '';
    form.elements.price.value = p.price ?? '';
    form.elements.averageCostUsd.value = p.averageCostUsd ?? '';
    form.elements.stock.value = p.stock ?? '';
    syncCategoryOptions(p.category || '');
    const matchingCategory = Array.from(form.elements.category.options).find(option => categoryKey(option.value) === categoryKey(p.category));
    form.elements.category.value = matchingCategory?.value || '';
    form.elements.description.value = p.description || '';
    form.elements.active.checked = !!p.active;
    form.elements.hasVariants.checked = !!p.hasVariants;
    form.dataset.dirty = 'false';

    $('#productFormTitle').textContent = '✏️ Editar producto';
    $('#cancelEdit').hidden = false;
    $('#saveProduct').textContent = 'Guardar cambios';
    renderProductImages();
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function handleProductSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const data = {
      name: form.elements.name.value.trim(),
      price: parseFloat(form.elements.price.value) || 0,
      averageCostUsd: form.elements.averageCostUsd.value.trim()===''?null:Number(form.elements.averageCostUsd.value),
      stock: parseInt(form.elements.stock.value, 10) || 0,
      category: form.elements.category.value.trim(),
      description: form.elements.description.value.trim(),
      active: form.elements.active.checked,
      hasVariants: form.elements.hasVariants.checked,
      images: currentImages.filter(i => i.url || i.variantName),
    };
    if (!data.name) return toast('El nombre es obligatorio', 'error');
    if (data.images.length === 0) data.images = [{ url: '', variantName: '' }];

    const submit = $('#saveProduct');
    submit.disabled = true;
    try {
      if (editingId) {
        await DB.updateProduct(editingId, data);
        toast('Producto actualizado ✅');
      } else {
        await DB.addProduct(data);
        toast('Producto creado ✅');
      }
      resetProductForm();
      renderProductsList();
      renderDashboard();
    } catch (error) {
      toast(error?.message || 'No se pudo guardar el producto.', 'error');
    } finally {
      submit.disabled = false;
    }
  }

  function formatBolivares(value) {
    return 'Bs. ' + Number(value || 0).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function formatPesos(value) {
    return '$' + Number(value || 0).toLocaleString('es-CO', { maximumFractionDigits: 0 }) + ' COP';
  }

  function formatReceivedAmount(currency, value) {
    return currency === 'VES' ? formatBolivares(value) : currency === 'COP' ? formatPesos(value) : fmt(value) + ' USD';
  }


  function rateStatusText(info) {
    const date = info?.updatedAt && Number.isFinite(Date.parse(info.updatedAt))
      ? new Date(info.updatedAt).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' })
      : 'hora no disponible';
    return (info?.stale ? '⚠️ Sin actualización; usando última tasa válida. ' : 'Actualizada automáticamente. ')
      + 'Fuente: ' + (info?.source || 'Dólar en Colombia') + ' · ' + date;
  }

  async function loadCopRateInto(input, status) {
    if (!input) return null;
    input.readOnly = true;
    if (status) status.textContent = 'Consultando tasa COP…';
    input.disabled = true;
    try {
      const info = await DB.getCopSpotRate();
      input.value = String(info.rate);
      input.dataset.savedRate = 'COP:' + String(info.rate);
      if (status) status.textContent = rateStatusText(info);
      const configStatus = $('#copRateStatus');
      if (configStatus) configStatus.textContent = rateStatusText(info);
      return info;
    } catch (error) {
      input.value = '';
      if (status) status.textContent = error?.message || 'No se pudo obtener una tasa COP válida.';
      return null;
    } finally {
      input.disabled = false;
    }
  }

function openConfirmPaymentModal(order) {
    confirmingOrderId = order.id;
    $('#confirmPaymentOrderTotal').textContent = 'Pedido de ' + (order.customer?.name || 'cliente') + ' · Total base: ' + fmt(order.total) + ' USD. El cliente eligió los medios de pago; registra aquí los importes y monedas acordados antes de confirmar.';
    const selectedMethods = String(order.customer?.payment || '').split(/\s*\+\s*/).filter(Boolean);
    const preferredCurrencies=(Array.isArray(order.customer?.preferredCurrencies)?order.customer.preferredCurrencies:[])
      .filter(currency=>['USD','VES','COP'].includes(currency));
    const defaultCurrency=preferredCurrencies[0]||'USD';
    const stored = Array.isArray(order.payments) && order.payments.length
      ? order.payments
      : selectedMethods.map((method,index) => ({
          currency: preferredCurrencies[index]||defaultCurrency,
          amount: selectedMethods.length === 1 && (preferredCurrencies[index]||defaultCurrency)==='USD' ? order.total : '',
          autoAmount: selectedMethods.length===1,
          exchangeRate: (preferredCurrencies[index]||defaultCurrency)==='VES' ? (Number(DB.getConfig().vesRate)||null) : null,
          paymentMethod: method
        }));
    if (!stored.length) stored.push({
      currency: defaultCurrency,
      amount: defaultCurrency==='USD'?order.total:'',
      autoAmount:true,
      exchangeRate: defaultCurrency==='VES'?(Number(DB.getConfig().vesRate)||null):null,
      paymentMethod: DB.getConfig().paymentMethods?.[0] || 'Efectivo'
    });
    renderAdminPaymentRows('confirmPaymentRows', stored);
    $('#confirmPaymentModal').classList.add('open');
    updateConfirmPaymentPreview();
  }

  function closeConfirmPaymentModal() {
    $('#confirmPaymentModal').classList.remove('open');
    confirmingOrderId = null;
  }

  async function handleConfirmPendingPayment() {
    const order = DB.getPendingOrders().find(item => item.id === confirmingOrderId);
    if (!order) {
      closeConfirmPaymentModal();
      return toast('Este pedido ya no está pendiente. Actualiza el panel.', 'error');
    }
    let payments;
    try {
      const split=getAdminPaymentComponents('confirmPaymentRows');
      if(Math.abs(split.totalUsd-Number(order.total))>0.02) throw new Error('El desglose debe equivaler exactamente al total del pedido ('+fmt(order.total)+' USD).');
      payments=split.payments;
    } catch(error) { toast(error.message,'error');return; }
    const button = $('#confirmPendingPayment');
    button.disabled = true;
    try {
      const sale = await DB.confirmPendingOrder(order.id, { payments });
      if (!sale) {
        closeConfirmPaymentModal();
        toast('Este pedido ya fue procesado. Actualiza el panel.', 'error');
        renderDashboard();
        return;
      }
      closeConfirmPaymentModal();
      toast('Venta confirmada y stock descontado · '+fmt(order.total)+' USD base · '+payments.length+' componente(s) de pago ✅');
      renderDashboard();
      renderClients();
      const activeView = document.querySelector('.admin-view.active')?.dataset.view;
      if (activeView === 'ventas') renderSales();
    } catch (error) {
      toast(error?.message || 'No se pudo confirmar el pedido.', 'error');
      await DB.refreshAdmin();
      renderDashboard();
    } finally {
      button.disabled = false;
    }
  }

  function updateManualSalePreview() {
    const form = $('#manualSaleForm');
    if (!form) return;
    const product = DB.getProduct(form.elements.productId.value);
    const qty = Math.max(0, parseInt(form.elements.qty.value, 10) || 0);
    const total = product ? Number(product.price || 0) * qty : 0;
    const currency = form.elements.paymentCurrency.value || 'USD';
    const rateWrap = $('#manualSaleRateWrap');
    const rateInput = $('#manualSaleExchangeRate');
    const bsPreview = $('#manualSaleBsPreview');
    rateWrap.hidden = currency === 'USD';
    bsPreview.hidden = currency === 'USD';
    $('#manualSaleRateLabel').textContent = currency === 'VES' ? 'Tasa del momento (Bs. por USD)' : 'Tasa del momento (COP por USD)';
    $('#manualSaleTotalPreview').textContent = fmt(total) + ' USD';
    if (currency !== 'USD') {
      const rate = Number(rateInput.value);
      const suffix = currency === 'VES' ? 'Bs/USD' : 'COP/USD';
      bsPreview.textContent = Number.isFinite(rate) && rate > 0
        ? formatReceivedAmount(currency, total * rate) + ' · Tasa: ' + rate.toLocaleString(currency === 'VES' ? 'es-VE' : 'es-CO') + ' ' + suffix
        : 'Ingresa la tasa para calcular el importe.';
    }
  }

  function closeRefundModal() {
    $('#refundModal').classList.remove('open');
    $('#refundForm').reset();
    refundSaleId = null;
    refundRequestKey = null;
    refundRequestSignature = '';
  }

  function updateRefundPreview() {
    const sale = DB.getSales().find(item => item.id === refundSaleId);
    if (!sale) return;
    const currency = $('#refundCurrency').value || 'USD';
    const amount = Number($('#refundAmount').value);
    const rate = currency === 'USD' ? 1 : Number($('#refundExchangeRate').value);
    const valid = Number.isFinite(amount) && amount > 0 && (currency === 'USD' || (Number.isFinite(rate) && rate > 0));
    const amountUsd = valid ? Number((currency === 'USD' ? amount : amount / rate).toFixed(2)) : 0;
    const remaining = Math.max(0, Number(sale.total || 0) - Number(sale.refundedTotalUsd || 0) - Number(sale.reservedRefundUsd || 0));
    $('#refundRateWrap').hidden = currency === 'USD';
    $('#refundPreview').textContent = valid
      ? 'Equivalente: ' + fmt(amountUsd) + ' USD · Saldo restante: ' + fmt(Math.max(0, remaining - amountUsd))
      : 'Introduce un importe y una tasa válidos.';
    const canRestock = $('#refundStatus').value === 'completed' && sale.status === 'confirmed'
      && amountUsd > 0 && Number(sale.refundedTotalUsd || 0) + Number(sale.reservedRefundUsd || 0) + amountUsd >= Number(sale.total || 0) - 0.01;
    $('#refundRestoreWrap').hidden = !canRestock;
    if (!canRestock) $('#refundRestoreInventory').checked = false;
  }

  function openRefundModal(sale) {
    if (!sale) return;
    refundSaleId = sale.id;
    refundRequestKey = null;
    refundRequestSignature = '';
    const config = DB.getConfig();
    const currency = sale.paymentCurrency || 'USD';
    const rate = currency === 'VES' ? (Number(sale.exchangeRate) || Number(config.vesRate) || 0)
      : currency === 'COP' ? (Number(sale.exchangeRate) || Number(config.copRate) || 0) : 1;
    const remaining = Math.max(0, Number(sale.total || 0) - Number(sale.refundedTotalUsd || 0) - Number(sale.reservedRefundUsd || 0));
    $('#refundSaleId').value = sale.id;
    $('#refundSaleSummary').textContent = (sale.customer?.name || 'Cliente') + ' · Pedido #' + sale.id.slice(-6).toUpperCase() + ' · Saldo: ' + fmt(remaining) + ' USD';
    $('#refundCurrency').value = currency;
    $('#refundExchangeRate').value = currency === 'USD' ? '' : (rate || '');
    $('#refundAmount').value = currency === 'USD' ? remaining.toFixed(2) : (rate > 0 ? (remaining * rate).toFixed(2) : '');
    $('#refundPaymentMethod').value = '';
    $('#refundReason').value = 'Cancelación de preventa solicitada por el cliente';
    $('#refundStatus').value = 'pending';
    $('#refundNotes').value = '';
    $('#refundRestoreInventory').checked = false;
    updateRefundPreview();
    $('#refundModal').classList.add('open');
    if (currency === 'COP' && !rate) {
      loadCopRateInto($('#refundExchangeRate'), null).then(info => {
        $('#refundExchangeRate').readOnly = false;
        if (!info || refundSaleId !== sale.id) return;
        $('#refundAmount').value = (remaining * Number(info.rate)).toFixed(2);
        updateRefundPreview();
      });
    }
  }

  function renderRefunds() {
    const refunds = DB.getRefunds().slice().sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
    const completed = refunds.filter(item => item.status === 'completed');
    const pending = refunds.filter(item => item.status === 'pending');
    const totalUsd = completed.reduce((sum,item) => sum + (Number(item.refundAmountUsd) || 0),0);
    $('#refundStats').innerHTML = `
      <div class="stat-card"><div class="stat-label">Reembolsos completados</div><div class="stat-value">${completed.length}</div></div>
      <div class="stat-card"><div class="stat-label">Pendientes</div><div class="stat-value">${pending.length}</div></div>
      <div class="stat-card"><div class="stat-label">Dinero devuelto</div><div class="stat-value">${fmt(totalUsd)}</div></div>`;
    const pageRefunds = paginateAdminItems(refunds,'refunds');
    if (!refunds.length) {
      $('#refundsList').innerHTML = '<div class="admin-empty"><span>↩️</span>Aún no hay reembolsos registrados.</div>';
      return;
    }
    $('#refundsList').innerHTML = pageRefunds.map(refund => {
      const sale = DB.getSales().find(item => item.id === refund.saleId);
      const customer = sale?.customer?.name || 'Cliente';
      const date = new Date(refund.completedAt || refund.createdAt).toLocaleString('es-CO',{dateStyle:'short',timeStyle:'short'});
      const label = refund.status === 'completed' ? 'COMPLETADO' : refund.status === 'pending' ? 'PENDIENTE' : 'ANULADO';
      const color = refund.status === 'completed' ? 'var(--success)' : 'var(--warning)';
      const rateLabel = refund.refundCurrency !== 'USD' ? ' · Tasa ' + Number(refund.exchangeRate || 0).toLocaleString(refund.refundCurrency === 'VES' ? 'es-VE' : 'es-CO') + ' ' + refund.refundCurrency + '/USD' : '';
      return `<div class="sale-row" style="align-items:flex-start;">
        <span>↩️</span><div style="min-width:0;flex:1;">
          <div class="sale-items">${esc(customer)} · #${String(refund.saleId).slice(-6).toUpperCase()}</div>
          <div class="sale-date">${date} · ${esc(refund.reason)}</div>
          <div style="font-size:11px;color:var(--text-muted);">${esc(refund.paymentMethod)}${esc(rateLabel)} · ${fmt(refund.refundAmountUsd)} USD equivalente · ${esc(refund.notes || '')}</div>
          <strong style="font-size:11px;color:${color};">${label}</strong>
        </div>
        <div style="text-align:right;white-space:nowrap;font-weight:800;">${esc(formatReceivedAmount(refund.refundCurrency,refund.refundAmount))}</div>
        ${refund.status === 'pending' ? `<div style="display:flex;flex-direction:column;gap:5px;"><button class="btn-primary small" data-complete-refund="${refund.id}">Marcar devuelto</button><button class="btn-secondary small" data-void-refund="${refund.id}">Anular registro</button></div>` : ''}
      </div>`;
    }).join('');
  }

  async function handleRefundSubmit(event) {
    event.preventDefault();
    const sale = DB.getSales().find(item => item.id === refundSaleId);
    if (!sale) return toast('No se encontró la venta. Actualiza el panel.','error');
    const currency = $('#refundCurrency').value;
    const status = $('#refundStatus').value;
    const amount = Number($('#refundAmount').value);
    const rate = currency === 'USD' ? null : Number($('#refundExchangeRate').value);
    if (!Number.isFinite(amount) || amount <= 0 || (currency !== 'USD' && (!Number.isFinite(rate) || rate <= 0))) return toast('Revisa el importe y la tasa.','error');
    const signature = JSON.stringify([currency,amount,rate,$('#refundPaymentMethod').value.trim(),$('#refundReason').value.trim(),$('#refundNotes').value.trim(),status,$('#refundRestoreInventory').checked]);
    if (!refundRequestKey || signature !== refundRequestSignature) {
      refundRequestKey = crypto.randomUUID();
      refundRequestSignature = signature;
    }
    const button = $('#saveRefundBtn');
    button.disabled = true;
    try {
      await DB.createSaleRefund(sale.id,{
        requestKey: refundRequestKey,
        refundCurrency: currency,
        refundAmount: amount,
        exchangeRate: rate,
        paymentMethod: $('#refundPaymentMethod').value.trim(),
        reason: $('#refundReason').value.trim(),
        notes: $('#refundNotes').value.trim(),
        status,
        restoreInventory: $('#refundRestoreInventory').checked
      });
      closeRefundModal();
      toast(status === 'completed' ? 'Reembolso registrado ✅' : 'Reembolso pendiente registrado.');
      renderDashboard(); renderSales(); renderClients();
    } catch(error) {
      toast(error?.message || 'No se pudo registrar el reembolso.','error');
    } finally {
      button.disabled = false;
    }
  }

  async function completePendingRefund(refundId) {
    const refund = DB.getRefunds().find(item => item.id === refundId);
    if (!refund || refund.status !== 'pending') return;
    const sale = DB.getSales().find(item => item.id === refund.saleId);
    let restoreInventory = false;
    const full = sale && sale.status === 'confirmed'
      && Number(sale.refundedTotalUsd || 0) + Number(refund.refundAmountUsd || 0) >= Number(sale.total || 0) - 0.01;
    if (!confirm('¿Confirmas que el dinero de este reembolso ya fue entregado al cliente?')) return;
    if (full) restoreInventory = confirm('¿También se cancela la venta y deben volver los productos al inventario?');
    try {
      await DB.updateSaleRefund(refundId,{status:'completed',restoreInventory});
      toast('Reembolso actualizado ✅');
      renderDashboard(); renderSales(); renderClients();
    } catch(error) {
      toast(error?.message || 'No se pudo actualizar el reembolso.','error');
    }
  }

  async function voidPendingRefund(refundId) {
    if (!confirm('¿Anular este registro pendiente? No se registrará como dinero devuelto.')) return;
    try {
      await DB.updateSaleRefund(refundId,{status:'voided'});
      toast('Registro anulado.');
      renderSales();
    } catch(error) {
      toast(error?.message || 'No se pudo anular el registro.','error');
    }
  }

function paymentStatusSelect(kind,payment) {
    if(!payment?.id)return '<span class="payment-status-pill is-reported">SIN TRAZABILIDAD</span>';
    const options=kind==='order'
      ? [['reported','Declarado por cliente'],['pending','Pendiente de verificar'],['verified','Verificado / recibido'],['rejected','Rechazado / no recibido']]
      : [['pending','Pendiente de verificar'],['verified','Verificado / recibido'],['rejected','Rechazado / no recibido']];
    const initial=String(payment.paymentStatus|| (kind==='order'?'reported':'verified')).toLowerCase();
    const status=options.some(option=>option[0]===initial)?initial:(kind==='order'?'reported':'pending');
    return '<label class="payment-status-control"><span>Estado del abono</span><select data-payment-component-status data-payment-kind="'+kind+'" data-payment-id="'+esc(payment.id)+'" data-current-status="'+status+'">'+
      options.map(([value,label])=>'<option value="'+value+'" '+(status===value?'selected':'')+'>'+label+'</option>').join('')+
      '</select></label>';
  }

  function paymentReconciliationRows() {
    const rows=[];
    const push=(kind,parentId,payment,record)=>{
      rows.push({
        kind,paymentId:payment.id,parentId:String(parentId||''),date:record.date||payment.createdAt||null,
        record:record.label||'',counterparty:record.counterparty||'',isCancelled:!!record.isCancelled,method:payment.paymentMethod||'No especificado',
        currency:payment.currency||'USD',amount:Number(payment.amount)||0,amountUsd:Number(payment.amountUsd)||0,
        paymentStatus:payment.paymentStatus||(kind==='order'?'reported':'verified'),
        bankName:payment.bankName||'',reference:payment.reference||'',payerName:payment.payerName||'',note:payment.note||''
      });
    };
    DB.getPendingOrders().forEach(order=>(order.payments||[]).forEach(payment=>push('order',order.id,payment,{
      date:order.createdAt,label:'Pedido web #'+String(order.id).slice(-6).toUpperCase(),counterparty:order.customer?.name||'Cliente no identificado'
    })));
    DB.getSales().forEach(sale=>(sale.payments||[]).forEach(payment=>push('sale',sale.id,payment,{
      date:sale.createdAt,label:(sale.status==='cancelled'?'Venta anulada #':'Venta #')+String(sale.id).slice(-6).toUpperCase(),
      counterparty:sale.customer?.name||'Venta sin cliente',isCancelled:sale.status==='cancelled'
    })));
    DB.getPurchases().forEach(purchase=>(purchase.payments||[]).forEach(payment=>push('purchase',purchase.id,payment,{
      date:purchase.purchasedAt,label:'Compra #'+String(purchase.id).slice(-6).toUpperCase(),
      counterparty:purchase.supplierName||'Proveedor no indicado'
    })));
    DB.getExpenses().forEach(expense=>(expense.payments||[]).forEach(payment=>push('expense',expense.id,payment,{
      date:expense.spentAt,label:'Gasto #'+String(expense.id).slice(-6).toUpperCase(),
      counterparty:expense.title||'Gasto operativo'
    })));
    return rows.sort((a,b)=>new Date(b.date||0)-new Date(a.date||0));
  }

  function reconciliationStatusLabel(status) {
    return ({reported:'Declarado por cliente',pending:'Pendiente de verificar',verified:'Verificado / recibido',rejected:'Rechazado / no recibido'})[status]||'Sin estado';
  }

  function filterPaymentReconciliationRows(rows) {
    const search=posSearchKey($('#paymentReconciliationSearch')?.value||'');
    const kindFilter=$('#paymentReconciliationKind')?.value||'all';
    const statusFilter=$('#paymentReconciliationStatus')?.value||'all';
    const currencyFilter=$('#paymentReconciliationCurrency')?.value||'all';
    const methodFilter=$('#paymentReconciliationMethod')?.value||'all';
    return rows.filter(row=>{
      if(kindFilter!=='all'&&row.kind!==kindFilter)return false;
      if(currencyFilter!=='all'&&row.currency!==currencyFilter)return false;
      if(methodFilter!=='all'&&row.method!==methodFilter)return false;
      if(statusFilter==='pending'&&!['reported','pending'].includes(row.paymentStatus))return false;
      if(statusFilter==='verified'&&row.paymentStatus!=='verified')return false;
      if(statusFilter==='rejected'&&row.paymentStatus!=='rejected')return false;
      const haystack=posSearchKey([row.record,row.counterparty,row.method,row.bankName,row.reference,row.payerName,row.note,row.parentId].join(' '));
      return !search||haystack.includes(search);
    });
  }

  function renderPaymentReconciliation() {
    const stats=$('#paymentReconciliationStats'),list=$('#paymentReconciliationList'),summary=$('#paymentReconciliationSummary');
    if(!stats||!list||!summary)return;
    const rows=paymentReconciliationRows();
    const methodSelect=$('#paymentReconciliationMethod');
    const chosenMethod=methodSelect?.value||'all';
    if(methodSelect) {
      const methods=Array.from(new Set(rows.map(row=>row.method).filter(Boolean))).sort((a,b)=>a.localeCompare(b,'es'));
      methodSelect.innerHTML='<option value="all">Todos</option>'+methods.map(method=>'<option value="'+esc(method)+'">'+esc(method)+'</option>').join('');
      methodSelect.value=methods.includes(chosenMethod)?chosenMethod:'all';
    }
    const matches=filterPaymentReconciliationRows(rows);
    const flows={
      in:{verified:0,pending:0,rejected:0},
      out:{verified:0,pending:0,rejected:0}
    };
    rows.forEach(row=>{
      if(row.isCancelled)return;
      const direction=['sale','order'].includes(row.kind)?'in':'out';
      const status=['reported','pending'].includes(row.paymentStatus)?'pending':row.paymentStatus;
      if(Object.prototype.hasOwnProperty.call(flows[direction],status))flows[direction][status]+=row.amountUsd;
    });
    const pendingCount=rows.filter(row=>['reported','pending'].includes(row.paymentStatus)).length;
    stats.innerHTML=
      '<div class="stat-card"><div class="stat-label">Componentes registrados</div><div class="stat-value">'+reportCount(rows.length)+'</div><div class="stat-help">Pedidos, ventas, compras y gastos</div></div>'+
      '<div class="stat-card"><div class="stat-label">Cobros verificados</div><div class="stat-value">'+reportUsd(flows.in.verified)+' USD</div><div class="stat-help">Dinero recibido por ventas</div></div>'+
      '<div class="stat-card"><div class="stat-label">Cobros por verificar</div><div class="stat-value">'+reportUsd(flows.in.pending)+' USD</div><div class="stat-help">Incluye '+reportCount(pendingCount)+' movimientos pendientes en total</div></div>'+
      '<div class="stat-card"><div class="stat-label">Desembolsos verificados</div><div class="stat-value">'+reportUsd(flows.out.verified)+' USD</div><div class="stat-help">Compras y gastos pagados</div></div>'+
      '<div class="stat-card"><div class="stat-label">Desembolsos pendientes</div><div class="stat-value">'+reportUsd(flows.out.pending)+' USD</div><div class="stat-help">Compras y gastos por pagar</div></div>'+
      '<div class="stat-card"><div class="stat-label">Movimientos rechazados</div><div class="stat-value">'+reportUsd(flows.in.rejected+flows.out.rejected)+' USD</div><div class="stat-help">No se cuentan como dinero recibido ni pagado</div></div>';
    const byCurrency=new Map();
    rows.forEach(row=>{
      if(row.isCancelled)return;
      if(!byCurrency.has(row.currency))byCurrency.set(row.currency,{currency:row.currency,inVerified:0,inPending:0,inRejected:0,outVerified:0,outPending:0,outRejected:0});
      const item=byCurrency.get(row.currency);
      const direction=['sale','order'].includes(row.kind)?'in':'out';
      const status=['reported','pending'].includes(row.paymentStatus)?'pending':row.paymentStatus;
      const key=direction+(status==='verified'?'Verified':status==='pending'?'Pending':'Rejected');
      if(Object.prototype.hasOwnProperty.call(item,key))item[key]+=row.amount;
    });
    const fmtOriginal=(currency,amount)=>formatReceivedAmount(currency,amount);
    summary.innerHTML='<div class="payment-currency-summary"><strong>Totales originales por moneda · entradas y salidas separadas</strong><div class="report-table-wrap"><table class="report-table"><thead><tr><th>Moneda</th><th>Cobrado verificado</th><th>Cobro pendiente</th><th>Cobro rechazado</th><th>Pagado verificado</th><th>Pago pendiente</th><th>Pago rechazado</th></tr></thead><tbody>'+
      Array.from(byCurrency.values()).map(item=>'<tr><td>'+esc(item.currency)+'</td><td>'+esc(fmtOriginal(item.currency,item.inVerified))+'</td><td>'+esc(fmtOriginal(item.currency,item.inPending))+'</td><td>'+esc(fmtOriginal(item.currency,item.inRejected))+'</td><td>'+esc(fmtOriginal(item.currency,item.outVerified))+'</td><td>'+esc(fmtOriginal(item.currency,item.outPending))+'</td><td>'+esc(fmtOriginal(item.currency,item.outRejected))+'</td></tr>').join('')+
      '</tbody></table></div></div>';
    if(!matches.length) {
      list.innerHTML='<div class="admin-empty">No hay componentes de pago para estos filtros.</div>';
      return;
    }
    list.innerHTML='<div class="report-table-wrap"><table class="report-table payment-reconciliation-table"><thead><tr><th>Fecha</th><th>Movimiento / contraparte</th><th>Método y referencia</th><th>Importe original</th><th>Equivalente USD</th><th>Estado / acción</th></tr></thead><tbody>'+
      matches.map(row=>{
        const date=row.date?new Date(row.date).toLocaleString('es-CO',{dateStyle:'short',timeStyle:'short'}):'Sin fecha';
        const details=[row.bankName,row.reference?'Ref. '+row.reference:'',row.payerName?'Titular '+row.payerName:'',row.note].filter(Boolean).join(' · ');
        const stateControl=row.isCancelled
          ? '<span class="payment-status-pill is-rejected">VENTA ANULADA · HISTÓRICO</span><small>Se conserva para consulta; no se incluye en los totales activos.</small>'
          : paymentStatusSelect(row.kind,{id:row.paymentId,paymentStatus:row.paymentStatus});
        return '<tr><td>'+esc(date)+'</td><td><strong>'+esc(row.record)+'</strong><small>'+esc(row.counterparty)+'</small></td><td>'+esc(row.method)+(details?'<small>'+esc(details)+'</small>':'')+'</td><td>'+esc(formatReceivedAmount(row.currency,row.amount))+'</td><td>'+reportUsd(row.amountUsd)+'</td><td>'+stateControl+'</td></tr>';
      }).join('')+
      '</tbody></table></div><p class="field-help">'+reportCount(matches.length)+' componente(s) visibles de '+reportCount(rows.length)+'. Cambiar el estado registra quién/qué cambió y actualiza los reportes financieros.</p>';
  }

  function exportPaymentReconciliation() {
    const rows=filterPaymentReconciliationRows(paymentReconciliationRows());
    const headers=['Fecha','Tipo','Registro','Contraparte','Medio','Moneda','Importe original','Equivalente USD','Estado','Banco/plataforma','Referencia','Pagador','Observación','ID movimiento'];
    const csvCell=value=>'"'+String(value??'').replace(/"/g,'""')+'"';
    const lines=[headers.map(csvCell).join(';'),...rows.map(row=>[
      row.date||'',row.isCancelled?'Venta anulada / histórico':row.kind,row.record,row.counterparty,row.method,row.currency,
      row.amount,row.amountUsd,row.isCancelled?'Venta anulada · excluida de totales':reconciliationStatusLabel(row.paymentStatus),row.bankName,row.reference,row.payerName,row.note,row.paymentId
    ].map(csvCell).join(';'))];
    const blob=new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/csv;charset=utf-8;'});
    const url=URL.createObjectURL(blob);
    const link=document.createElement('a');link.href=url;link.download='conciliacion-pagos-'+adminDateInputValue()+'.csv';
    document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);
    toast('Conciliación exportada en CSV.');
  }

    function renderSales() {
    const rateInput = $('#manualSaleExchangeRate');
    if (rateInput) {
      const currency = $('#manualSalePaymentCurrency').value || 'USD';
      const config = DB.getConfig();
      const savedRate = Number(currency === 'COP' ? config.copRate : config.vesRate) || 0;
      const savedRateKey = currency + ':' + (savedRate > 0 ? String(savedRate) : '');
      if (rateInput.dataset.savedRate !== savedRateKey) {
        rateInput.value = savedRate > 0 ? String(savedRate) : '';
        rateInput.dataset.savedRate = savedRateKey;
      }
    }
    const allSales = DB.getSales().slice();
    const searchSales = posSearchKey($('#salesSearch')?.value || '');
    const statusFilter = $('#salesStatusFilter')?.value || 'all';
    const sourceFilter = $('#salesSourceFilter')?.value || 'all';
    const salesSort = $('#salesSort')?.value || 'newest';
    const filteredSales = allSales.filter(sale => {
      if (statusFilter === 'completed' && sale.status === 'cancelled') return false;
      if (statusFilter === 'cancelled' && sale.status !== 'cancelled') return false;
      if (sourceFilter === 'manual' && sale.source !== 'manual') return false;
      if (sourceFilter === 'web' && sale.source === 'manual') return false;
      const customerName = sale.customer?.name || '';
      const itemNames = (sale.items || []).map(item => item.name || '').join(' ');
      const haystack = posSearchKey([customerName,itemNames,sale.id].join(' '));
      return !searchSales || haystack.includes(searchSales);
    });
    filteredSales.sort((a,b) => {
      if (salesSort === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (salesSort === 'total-high') return Number(b.total || 0) - Number(a.total || 0);
      if (salesSort === 'total-low') return Number(a.total || 0) - Number(b.total || 0);
      if (salesSort === 'customer-az') return String(a.customer?.name || '').localeCompare(String(b.customer?.name || ''),'es',{sensitivity:'base'});
      if (salesSort === 'customer-za') return String(b.customer?.name || '').localeCompare(String(a.customer?.name || ''),'es',{sensitivity:'base'});
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    const pageSales = paginateAdminItems(filteredSales,'sales');
    const sales = allSales.filter(sale => sale.status !== 'cancelled');
    const resultCount = $('#salesResultCount');
    if (resultCount) resultCount.textContent = filteredSales.length + ' de ' + allSales.length + ' ventas';

    const netSale = sale => Math.max(0,(Number(sale.total)||0)-(Number(sale.refundedTotalUsd)||0));
    const total = sales.reduce((sum, sale) => sum + netSale(sale), 0);
    const todayKey = bogotaDateKey(new Date());
    const todaySales = sales.filter((sale) => bogotaDateKey(sale.createdAt) === todayKey);
    const refundsToday = DB.getRefunds().filter(refund => refund.status === 'completed' && bogotaDateKey(refund.completedAt || refund.createdAt) === todayKey).reduce((sum, refund) => sum + (Number(refund.refundAmountUsd) || 0), 0);
    const todayGross = allSales.filter(sale => bogotaDateKey(sale.createdAt) === todayKey).reduce((sum, sale) => sum + (Number(sale.total) || 0), 0);
    const todayTotal = todayGross - refundsToday;

    $('#salesStats').innerHTML = `
      <div class="stat-card"><div class="stat-label">Ingresos totales</div><div class="stat-value">${fmt(total)}</div></div>
      <div class="stat-card"><div class="stat-label">Ventas totales</div><div class="stat-value">${sales.length}</div></div>
      <div class="stat-card"><div class="stat-label">Ingresos hoy</div><div class="stat-value">${fmt(todayTotal)}</div></div>
      <div class="stat-card"><div class="stat-label">Ventas hoy</div><div class="stat-value">${todaySales.length}</div></div>
    `;

    if (allSales.length === 0) {
      $('#salesList').innerHTML = `<div class="admin-empty"><span>💸</span>Aún no hay ventas registradas.</div>`;
    } else if (!filteredSales.length) {
      $('#salesList').innerHTML = `<div class="admin-empty"><span>🔎</span>No hay ventas que coincidan con esos filtros.</div>`;
    } else {
      $('#salesList').innerHTML = pageSales.map((s) => {
        const cancelled = s.status === 'cancelled';
        const itemsText = (s.items || []).map((it) => `${it.qty}x ${esc(it.name)}`).join(', ');
        const date = new Date(s.createdAt).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' });
        const badge = cancelled ? '🚫' : s.source === 'manual' ? '🔧' : '🌐';
        const paymentRows = Array.isArray(s.payments) && s.payments.length
          ? s.payments
          : [{currency:s.paymentCurrency||'USD',amount:s.paidTotal==null?s.total:s.paidTotal,exchangeRate:s.exchangeRate,paymentMethod:s.customer?.payment||'No especificado'}];
        const paymentStatusLabel={verified:'VERIFICADO',pending:'PENDIENTE',rejected:'RECHAZADO',reported:'DECLARADO'};
        const verifiedPaymentsUsd=paymentRows.filter(payment=>(payment.paymentStatus||'verified')==='verified').reduce((sum,payment)=>sum+Number(payment.amountUsd||0),0);
        const pendingPaymentsUsd=paymentRows.filter(payment=>['pending','reported'].includes(payment.paymentStatus||'verified')).reduce((sum,payment)=>sum+Number(payment.amountUsd||0),0);
        const paymentSummary = `<div class="sale-payment-breakdown">${paymentRows.map(payment => {
          const amount=formatReceivedAmount(payment.currency,payment.amount);
          const rate=payment.currency==='USD'?'':(payment.exchangeRate?' · tasa '+Number(payment.exchangeRate).toLocaleString(payment.currency==='VES'?'es-VE':'es-CO')+' '+payment.currency+'/USD':'');
          const status=paymentStatusLabel[payment.paymentStatus||'verified']||'PENDIENTE';
          const details=[payment.bankName,payment.reference?'Ref. '+payment.reference:'',payment.payerName?'Titular '+payment.payerName:''].filter(Boolean).join(' · ');
          return '<div class="sale-payment-component"><span><strong>'+esc(status)+'</strong> · '+esc(amount)+' · '+esc(payment.paymentMethod||'No especificado')+esc(rate)+(details?' · '+esc(details):'')+'</span>'+paymentStatusSelect('sale',payment)+'</div>';
        }).join('')}</div><div style="font-size:11px;color:var(--text-muted);">Distribuido: ${fmt(paymentRows.reduce((sum,payment)=>sum+Number(payment.amountUsd||0),0) || s.total)} USD · Verificado: ${fmt(verifiedPaymentsUsd)} · Pendiente: ${fmt(pendingPaymentsUsd)}</div>`;
        const refunded = Number(s.refundedTotalUsd || 0), reserved = Number(s.reservedRefundUsd || 0);
        const hasRefunds = (s.refunds || []).some(item => item.status === 'pending' || item.status === 'completed');
        const balance = Math.max(0,Number(s.total || 0)-refunded-reserved);
        return `
          <div class="sale-row ${cancelled ? 'sale-row-cancelled' : ''}" ${cancelled ? 'style="opacity:.75;background:#f9fafb;"' : ''}>
            <span>${badge}</span>
            <div style="min-width:0;">
              <div class="sale-items">${itemsText}</div>
              <div class="sale-date">${date} · ${esc(s.customer?.name || 'N/A')} ${s.customer?.phone ? `(${esc(s.customer.phone)})` : ''}</div>
              ${paymentSummary}
              ${refunded > 0 ? `<div style="font-size:11px;color:var(--success);font-weight:800;">Devuelto: ${fmt(refunded)} USD</div>` : ''}
              ${reserved > 0 ? `<div style="font-size:11px;color:var(--warning);font-weight:800;">Reembolso pendiente: ${fmt(reserved)} USD</div>` : ''}
              ${s.customer?.deliveryTime ? `<div style="font-size:11px; color:var(--pink-600);">⏰ ${esc(formatTimeLabel(s.customer.deliveryTime))}</div>` : ''}
              ${cancelled ? '<div style="font-size:11px;font-weight:900;color:var(--text-muted);margin-top:3px;">VENTA ANULADA</div>' : ''}
            </div>
            <span class="sale-total" ${cancelled ? 'style="text-decoration:line-through;color:var(--text-muted);"' : ''}>${fmt(s.total)}</span>
            <div style="display:flex; flex-direction:column; gap:4px;">
              <span style="font-size:11px;color:var(--text-muted);text-align:right;">#${s.id.slice(-4).toUpperCase()}</span>
              ${!cancelled && !hasRefunds ? `<button class="btn-secondary small" style="padding:4px 8px;font-size:10px;" data-edit-sale="${s.id}">✏️ Editar</button>` : ''}
              ${!cancelled ? `<button class="btn-danger small" style="padding:4px 8px;font-size:10px;" data-cancel-sale="${s.id}">🚫 Anular</button>` : '<span style="font-size:11px;color:var(--text-muted);text-align:right;">Anulada</span>'}
              ${balance > 0.01 ? `<button class="btn-primary small" style="padding:4px 8px;font-size:10px;" data-refund-sale="${s.id}">↩️ Reembolsar</button>` : ''}
            </div>
          </div>`;
      }).join('');
    }

    const products = DB.getProducts(false);
    const sel = $('#manualProductSelect');
    if (products.length === 0) {
      sel.innerHTML = '<option value="">Sin productos creados</option>';
    } else {
      sel.innerHTML = products
        .map((p) => {
          const flag = p.active ? '🟢' : '⚪';
          return `<option value="${p.id}">${flag} ${esc(p.name)} — ${fmt(p.price)} (stock ${p.stock})</option>`;
        })
        .join('');
    }
    updateManualSalePreview();
  }

  async function handleManualSale(e) {
    e.preventDefault();
    const f = e.target;
    const productId = f.elements.productId.value;
    const qty = parseInt(f.elements.qty.value, 10) || 0;
    if (!productId || qty <= 0) return toast('Datos inválidos', 'error');
    const p = DB.getProduct(productId);
    if (!p) return toast('Producto no encontrado', 'error');

    const customerName = f.elements.customerName.value.trim() || 'Venta manual';
    const customerPhoneRaw = f.elements.customerPhone.value.trim();
    const customerPhone = customerPhoneRaw ? buildInternationalPhone(customerPhoneRaw, f.elements.customerCountry.value) : '';
    if (customerPhoneRaw && phoneDigits(customerPhone).length < 9) return toast('Ingresa un celular válido.', 'error');
    const total = Number(p.price) * qty;
    const paymentCurrency = f.elements.paymentCurrency.value || 'USD';
    const exchangeRate = Number(f.elements.exchangeRate.value);
    if (paymentCurrency !== 'USD' && (!Number.isFinite(exchangeRate) || exchangeRate <= 0)) {
      toast('Ingresa una tasa válida para calcular el importe.', 'error');
      f.elements.exchangeRate.focus();
      return;
    }
    const paidTotal = paymentCurrency === 'USD' ? total : total * exchangeRate;
    const paymentLabel = paymentCurrency === 'USD'
      ? `${fmt(total)} USD`
      : `${formatReceivedAmount(paymentCurrency, paidTotal)} (tasa ${exchangeRate.toLocaleString(paymentCurrency === 'VES' ? 'es-VE' : 'es-CO')} ${paymentCurrency}/USD)`;
    const stockMessage = qty > Number(p.stock)
      ? `La cantidad supera las existencias actuales (${p.stock}); el stock quedará en cero.`
      : `Se descontarán ${qty} unidades del inventario.`;
    if (!confirm(`¿Registrar esta venta manual?\n\nProducto: ${p.name}\nCantidad: ${qty}\nTotal base: ${fmt(total)} USD\nPago recibido: ${paymentLabel}\nCliente: ${customerName}\nCelular: ${customerPhone || 'No indicado'}\n\n${stockMessage}`)) return;

    try {
      const savedSale = await DB.addManualSale({
        items: [{ productId: p.id, name: p.name, qty, price: p.price }],
        total: p.price * qty,
        paymentCurrency,
        exchangeRate: paymentCurrency !== 'USD' ? exchangeRate : null,
        customer: { name: customerName, phone: customerPhone },
      });
      const finalPaidTotal = Number(savedSale?.paidTotal ?? paidTotal);
      const finalRate = Number(savedSale?.exchangeRate ?? exchangeRate);
      const finalPaymentLabel = paymentCurrency === 'USD' ? `${fmt(finalPaidTotal)} USD` : `${formatReceivedAmount(paymentCurrency, finalPaidTotal)} (tasa ${finalRate.toLocaleString(paymentCurrency === 'VES' ? 'es-VE' : 'es-CO')} ${paymentCurrency}/USD)`;
      toast(`Venta registrada · ${finalPaymentLabel}${savedSale?.rateStale ? ' · tasa guardada anterior' : ''} ✅`);
      f.reset();
      const savedRate = paymentCurrency === 'COP' ? DB.getConfig().copRate : DB.getConfig().vesRate;
      $('#manualSaleExchangeRate').value = savedRate > 0 ? String(savedRate) : '';
      $('#manualSaleExchangeRate').dataset.savedRate = paymentCurrency + ':' + (savedRate > 0 ? String(savedRate) : '');
      updateManualSalePreview();
      renderSales();
      renderDashboard();
    } catch (error) {
      toast(error?.message || 'No se pudo registrar la venta.', 'error');
    }
  }


  function posSearchKey(value) {
    return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }

  function posCustomerDisplayName(customer) {
    return [customer.firstName, customer.lastName].filter(Boolean).join(' ') || customer.name || 'Cliente sin nombre';
  }

  function posCustomerPhones(customer) {
    const values = [
      customer.phone,
      ...(Array.isArray(customer.phones) ? customer.phones.map(contact => contact.phone) : [])
    ];
    return [...new Set(values.map(value => String(value || '').trim()).filter(Boolean))];
  }

  function canonicalCustomerPhone(value, countryHint) {
    let digits = phoneDigits(value);
    if (!digits) return '';
    if (digits.startsWith('00')) digits = digits.slice(2);
    const known = [...PHONE_COUNTRIES].sort((a,b) => b.code.length-a.code.length)
      .find(country => digits.startsWith(country.code) && digits.length >= country.code.length + 7);
    if (known) return digits;
    const country = String(countryHint || detectPhoneCountry(digits) || '57');
    if ((country === '58' || country === '593') && digits.startsWith('0')) digits = digits.slice(1);
    return country + digits;
  }

  function findPosCustomersByPhone(rawPhone,countryCode) {
    const key = canonicalCustomerPhone(rawPhone,countryCode);
    if (!key || phoneDigits(rawPhone).length < 7) return [];
    return DB.getCustomers().filter(customer =>
      posCustomerPhones(customer).some(phone =>
        canonicalCustomerPhone(phone,detectPhoneCountry(phone)) === key
      )
    );
  }

  function posCustomerLabel(customer) {
    const phone = posCustomerPhones(customer)[0] || '';
    return posCustomerDisplayName(customer) + (phone ? ' · ' + phone : '');
  }

  function renderPosCustomerSelect(search = '',open = true) {
    const input = $('#posCustomerSelect');
    const options = $('#posCustomerOptions');
    if (!input || !options) return;
    const query = posSearchKey(search);
    const customers = DB.getCustomers().filter(customer => {
      const phones = posCustomerPhones(customer).join(' ');
      const haystack = posSearchKey(posCustomerDisplayName(customer) + ' ' + phones);
      return !query || haystack.includes(query);
    }).sort((a,b) => posCustomerDisplayName(a).localeCompare(posCustomerDisplayName(b),'es',{sensitivity:'base'}));
    const visible = customers.slice(0,50);
    options.innerHTML = `
      <button type="button" class="pos-customer-option" role="option" aria-selected="false" data-pos-customer-empty>
        <strong>Sin cliente identificado</strong><small>Registrar venta sin asociar un perfil</small>
      </button>
      ${visible.map(customer => {
        const phones = posCustomerPhones(customer).join(' · ');
        const selected = String(customer.id) === String(posSelectedCustomerId);
        return `<button type="button" class="pos-customer-option" role="option" aria-selected="${selected}" data-pos-customer-id="${esc(customer.id)}">
          <strong>${esc(posCustomerDisplayName(customer))}${selected ? ' · Seleccionado' : ''}</strong>
          <small>${esc(phones || 'Sin teléfono registrado')}</small>
        </button>`;
      }).join('')}
      ${!visible.length && query ? '<div class="pos-customer-options-empty">No encontramos coincidencias. Puedes crear un cliente nuevo.</div>' : ''}
      ${customers.length > visible.length ? '<div class="pos-customer-options-empty">Mostrando 50 resultados. Escribe más para afinar la búsqueda.</div>' : ''}`;
    options.hidden = !open;
    input.setAttribute('aria-expanded',String(open));
  }

  function selectPosCustomer(customerId,matchedByPhone = false,returnFocus = true) {
    const customer = customerId
      ? DB.getCustomers().find(item => String(item.id) === String(customerId))
      : null;
    posSelectedCustomerId = customer ? customer.id : '';
    posNewCustomerMode = false;
    const input = $('#posCustomerSelect');
    if (input) {
      input.value = customer ? posCustomerLabel(customer) : '';
      if (returnFocus) input.focus({preventScroll:true});
    }
    const options = $('#posCustomerOptions');
    if (options) options.hidden = true;
    if (input) input.setAttribute('aria-expanded','false');
    const fields = $('#posNewCustomerFields');
    if (fields) fields.hidden = true;
    updatePosCustomerSelection({matchedByPhone});
    applyPosCustomerPaymentPreferences(customer);
  }

  function applyPosCustomerPaymentPreferences(customer) {
    const configured=Array.isArray(DB.getConfig().paymentMethods)?DB.getConfig().paymentMethods:[];
    const savedMethods=(Array.isArray(customer.paymentPreferences)?customer.paymentPreferences:[])
      .filter(method=>configured.includes(method));
    const savedCurrencies=(Array.isArray(customer.preferredCurrencies)?customer.preferredCurrencies:[])
      .filter(currency=>['USD','VES','COP'].includes(currency));
    const count=Math.min(6,Math.max(savedMethods.length,savedCurrencies.length));
    const existing=adminPaymentRows('posPaymentRows');
    const edited=existing.some(row=>{
      const amount=row.querySelector('[data-admin-payment-amount]')?.value;
      return row.dataset.autoAmount!=='true'&&String(amount||'').trim()!=='';
    });
    if(edited)return;
    const defaultMethod=configured[0]||'Efectivo';
    const rows=count
      ? Array.from({length:count},(_,index)=>({
          currency:savedCurrencies[index]||savedCurrencies[0]||'USD',
          amount:'',
          autoAmount:count===1,
          paymentMethod:savedMethods[index]||savedMethods[0]||defaultMethod,
          paymentStatus:'verified'
        }))
      : [{currency:'USD',amount:'',autoAmount:true,paymentMethod:defaultMethod,paymentStatus:'verified'}];
    renderAdminPaymentRows('posPaymentRows',rows);
    updatePosPaymentPreview();
  }

  function updatePosCustomerSelection({matchedByPhone = false} = {}) {
    const info = $('#posSelectedCustomerInfo');
    const fields = $('#posNewCustomerFields');
    const notice = $('#posCustomerDuplicateNotice');
    if (!info || !fields) return;
    fields.hidden = !posNewCustomerMode;
    if (!posNewCustomerMode && notice) {
      notice.hidden = true;
      notice.innerHTML = '';
    }
    const customer = posSelectedCustomerId
      ? DB.getCustomers().find(item => String(item.id) === String(posSelectedCustomerId))
      : null;
    if (!customer) {
      info.hidden = true;
      info.innerHTML = '';
      return;
    }
    const phones = posCustomerPhones(customer);
    info.hidden = false;
    const paymentPreferences=Array.isArray(customer.paymentPreferences)?customer.paymentPreferences:[];
    const preferredCurrencies=Array.isArray(customer.preferredCurrencies)?customer.preferredCurrencies:[];
    info.innerHTML = `
      <strong>${esc(posCustomerDisplayName(customer))}</strong>
      ${matchedByPhone ? '<span>Este teléfono ya estaba registrado. La venta se vinculará a esta ficha y no se creará un cliente duplicado.</span>' : ''}
      <span>${esc(phones.join(' · ') || 'Sin teléfono registrado')}</span>
      ${customer.address ? '<span>' + esc(customer.address) + '</span>' : ''}
      ${paymentPreferences.length ? '<span>Medios habituales: '+esc(paymentPreferences.join(' · '))+'</span>' : ''}
      ${preferredCurrencies.length ? '<span>Monedas habituales: '+esc(preferredCurrencies.join(' · '))+'</span>' : ''}
      <button type="button" class="btn-secondary small" data-pos-change-customer>Cambiar cliente</button>`;
  }

  function renderPosDuplicateCandidates(matches,message,matchedByPhone = false) {
    const notice = $('#posCustomerDuplicateNotice');
    if (!notice) return;
    notice.hidden = false;
    notice.innerHTML = `<strong>Revisa si este cliente ya existe</strong><span>${esc(message)}</span>` +
      matches.slice(0,8).map(customer => `
        <button type="button" class="pos-customer-option" data-pos-use-customer="${esc(customer.id)}" data-pos-match-phone="${matchedByPhone ? 'true' : 'false'}">
          <strong>${esc(posCustomerDisplayName(customer))}</strong>
          <small>${esc(posCustomerPhones(customer).join(' · ') || 'Sin teléfono registrado')}</small>
        </button>`).join('');
  }

  function detectPosExistingCustomer() {
    if (!posNewCustomerMode) return;
    const rawPhone = $('#posCustomerPhone')?.value.trim() || '';
    const country = $('#posCustomerCountry')?.value || '57';
    if (phoneDigits(rawPhone).length >= 7) {
      const phoneMatches = findPosCustomersByPhone(rawPhone,country);
      if (phoneMatches.length === 1) {
        const match = phoneMatches[0];
        selectPosCustomer(match.id,true,false);
        toast('Ese teléfono ya está registrado. Se seleccionó el cliente existente.');
        return;
      }
      if (phoneMatches.length > 1) {
        renderPosDuplicateCandidates(phoneMatches,'Este teléfono aparece en varias fichas. Selecciona la correcta para no crear otro registro.',true);
        return;
      }
    }

    const first = $('#posCustomerFirstName')?.value.trim() || '';
    const last = $('#posCustomerLastName')?.value.trim() || '';
    const name = posSearchKey([first,last].filter(Boolean).join(' '));
    if (name.length >= 4) {
      const nameMatches = DB.getCustomers().filter(customer =>
        posSearchKey(posCustomerDisplayName(customer)) === name
      );
      if (nameMatches.length) {
        renderPosDuplicateCandidates(nameMatches,'Ya existe una ficha con este nombre. Comprueba si corresponde a la misma persona antes de crear otra.');
        return;
      }
    }
    const notice = $('#posCustomerDuplicateNotice');
    if (notice) { notice.hidden = true; notice.innerHTML = ''; }
  }

  function renderPosCategories() {
    const select = $('#posCategoryFilter');
    if (!select) return;
    const current = select.value;
    const categories = [...new Set(DB.getProducts(false).map(item => String(item.category || '').trim()).filter(Boolean))]
      .sort((a,b) => a.localeCompare(b,'es',{sensitivity:'base'}));
    select.innerHTML = '<option value="">Todas las categorías</option>' +
      categories.map(category => '<option value="' + esc(category) + '">' + esc(category) + '</option>').join('');
    select.value = categories.includes(current) ? current : '';
  }

  function renderPosProducts() {
    const grid = $('#posProductsGrid');
    if (!grid) return;
    const query = posSearchKey($('#posProductSearch')?.value || '');
    const category = $('#posCategoryFilter')?.value || '';
    const sort = $('#posProductSort')?.value || 'az';
    const products = DB.getProducts(false).filter(product => {
      const matchesCategory = !category || String(product.category || '') === category;
      const searchable = posSearchKey([product.name, product.category, product.description].join(' '));
      return matchesCategory && (!query || searchable.includes(query));
    }).sort((a,b) => {
      if (!!a.active !== !!b.active) return a.active ? -1 : 1;
      if (sort === 'za') return String(b.name || '').localeCompare(String(a.name || ''),'es',{sensitivity:'base'});
      if (sort === 'price-low') return Number(a.price||0)-Number(b.price||0);
      if (sort === 'price-high') return Number(b.price||0)-Number(a.price||0);
      if (sort === 'stock-low') return Number(a.stock||0)-Number(b.stock||0);
      if (sort === 'stock-high') return Number(b.stock||0)-Number(a.stock||0);
      return String(a.name || '').localeCompare(String(b.name || ''),'es',{sensitivity:'base'});
    });
    if (!products.length) {
      grid.innerHTML = '<div class="pos-empty">No hay productos que coincidan con la búsqueda.</div>';
      return;
    }
    grid.innerHTML = products.map(product => {
      const image = product.images?.[0]?.url || '';
      const variants = product.hasVariants && Array.isArray(product.images) && product.images.length
        ? '<label class="pos-variant-label">Variante<select data-pos-variant="' + esc(product.id) + '">' +
          product.images.map((item,index) => '<option value="' + index + '">' + esc(item.variantName || ('Opción ' + (index + 1))) + '</option>').join('') +
          '</select></label>'
        : '';
      const stock = Math.max(0,Number(product.stock)||0);
      const stockText = stock <= 0 ? 'Sin existencias' : stock <= 5 ? 'Quedan ' + stock : 'Stock: ' + stock;
      return `<article class="pos-product-card">
        <div class="pos-product-image">${image ? `<img src="${esc(image)}" alt="${esc(product.name)}" loading="lazy" />` : '<span>🍲</span>'}</div>
        <div class="pos-product-info">
          <strong>${esc(product.name)}</strong>
          <span>${esc(product.category || 'Sin categoría')}</span>
          <div class="pos-product-price">${fmt(product.price)} USD</div>
          <small class="${stock <= 5 ? 'is-low' : ''}">${stockText}${!product.active ? ' · Inactivo' : ''}</small>
          ${variants}
          <button type="button" class="btn-primary small" data-pos-add="${esc(product.id)}">Agregar</button>
        </div>
      </article>`;
    }).join('');
  }

  function getPosTotal() {
    return posCart.reduce((sum,item) => {
      const product = DB.getProduct(item.productId);
      return sum + (product ? Number(product.price || 0) * Math.max(0,Number(item.qty)||0) : 0);
    },0);
  }

  function updatePosPaymentPreview() {
    updateAdminPaymentSummary('posPaymentRows','posPaymentPreview',getPosTotal());
  }

  function updateConfirmPaymentPreview() {
    if (!confirmingOrderId) return;
    const order = DB.getPendingOrders().find(item => item.id === confirmingOrderId);
    if (!order) return;
    updateAdminPaymentSummary('confirmPaymentRows','confirmPaymentPreview',Number(order.total)||0);
  }

  function renderPosCart() {
    const container = $('#posCartItems');
    if (!container) return;
    posCart = posCart.filter(item => DB.getProduct(item.productId) && Number(item.qty) > 0);
    if (!posCart.length) {
      container.innerHTML = '<div class="pos-empty">Aún no agregas productos.</div>';
    } else {
      container.innerHTML = posCart.map(item => {
        const product = DB.getProduct(item.productId);
        const lineTotal = Number(product.price || 0) * item.qty;
        return `<div class="pos-cart-item">
          <div class="pos-cart-item-main">
            <strong>${esc(product.name)}</strong>
            ${item.variantName ? '<small>' + esc(item.variantName) + '</small>' : ''}
            <small>${fmt(product.price)} c/u</small>
          </div>
          <div class="pos-cart-item-controls">
            <button type="button" data-pos-decrease="${esc(item.productId)}" data-pos-variant="${esc(item.variantName)}" aria-label="Quitar una unidad">−</button>
            <strong>${item.qty}</strong>
            <button type="button" data-pos-increase="${esc(item.productId)}" data-pos-variant="${esc(item.variantName)}" aria-label="Agregar una unidad">＋</button>
            <button type="button" class="pos-remove-item" data-pos-remove="${esc(item.productId)}" data-pos-variant="${esc(item.variantName)}" aria-label="Quitar producto">×</button>
          </div>
          <strong class="pos-line-total">${fmt(lineTotal)}</strong>
        </div>`;
      }).join('');
    }
    const totalQty = posCart.reduce((sum,item) => sum + Number(item.qty||0),0);
    const total = getPosTotal();
    $('#posCartCount').textContent = totalQty + ' artículo' + (totalQty === 1 ? '' : 's');
    $('#posSubtotal').textContent = fmt(total) + ' USD';
    $('#posTotal').textContent = fmt(total) + ' USD';
    $('#posFooterTotal').textContent = fmt(total) + ' USD';
    const warnings = posCart.filter(item => {
      const product = DB.getProduct(item.productId);
      return product && item.qty > Number(product.stock || 0);
    });
    const warning = $('#posStockWarning');
    if (warning) {
      warning.hidden = !warnings.length;
      warning.textContent = warnings.length
        ? 'Atención: ' + warnings.map(item => DB.getProduct(item.productId).name).join(', ') +
          ' supera las existencias. La venta se registrará y el stock de esos productos quedará en cero.'
        : '';
    }
    updatePosPaymentPreview();
  }

  function addPosProduct(productId, variantName = '') {
    const product = DB.getProduct(productId);
    if (!product) return toast('No se encontró el producto.', 'error');
    const item = posCart.find(entry => String(entry.productId) === String(productId) && String(entry.variantName || '') === String(variantName || ''));
    if (item) item.qty += 1;
    else posCart.push({ productId: product.id, variantName, qty: 1 });
    renderPosCart();
  }

  function openManualSaleModal() {
    posCart = [];
    posSelectedCustomerId = '';
    posNewCustomerMode = false;
    $('#posCustomerSelect').value = '';
    posSelectedCustomerId = '';
    renderPosCustomerSelect('',false);
    $('#posCustomerOptions').hidden = true;
    $('#posCustomerSelect').setAttribute('aria-expanded','false');
    $('#posCustomerDuplicateNotice').hidden = true;
    $('#posCustomerDuplicateNotice').innerHTML = '';
    posNewCustomerMode = false;
    $('#posNewCustomerFields').hidden = true;
    updatePosCustomerSelection();
    $('#posProductSearch').value = '';
    $('#posCategoryFilter').value = '';
    $('#posProductSort').value = 'az';
    renderPosCategories();
    renderPosProducts();
    renderPosCart();
    const config = DB.getConfig();
    renderAdminPaymentRows('posPaymentRows',[{currency:'USD',amount:'',autoAmount:true,paymentMethod:DB.getConfig().paymentMethods?.[0]||'Efectivo'}]);
    $('#manualSaleModal').classList.add('open');
    $('#manualSaleModal').setAttribute('aria-hidden','false');
    document.body.classList.add('pos-modal-open');
    updatePosPaymentPreview();
    $('#posProductSearch').focus();
  }

  function closeManualSaleModal() {
    const modal = $('#manualSaleModal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden','true');
    document.body.classList.remove('pos-modal-open');
  }

  async function submitPosSale() {
    if (!posCart.length) return toast('Agrega al menos un producto al carrito.', 'error');
    const total = getPosTotal();
    let payments;
    try {
      const split=getAdminPaymentComponents('posPaymentRows');
      if(Math.abs(split.totalUsd-total)>0.02) throw new Error('Los pagos deben equivaler al total de la venta ('+fmt(total)+' USD).');
      payments=split.payments;
    } catch(error) { toast(error.message,'error');return; }

    const selectedId = posNewCustomerMode ? '' : (posSelectedCustomerId || '');
    let customer = {};
    if (selectedId) {
      const selected = DB.getCustomers().find(item => String(item.id) === String(selectedId));
      if (!selected) return toast('El cliente ya no está disponible. Actualiza la lista e inténtalo de nuevo.', 'error');
      customer = {
        id: selected.id,
        name: selected.name || posCustomerDisplayName(selected),
        firstName: selected.firstName || '',
        lastName: selected.lastName || '',
        phone: selected.phone || '',
        address: selected.address || '',
        delivery: selected.delivery || '',
        deliveryTime: selected.deliveryTime || '',
        payment: selected.payment || ''
      };
    } else if (posNewCustomerMode) {
      const firstName = $('#posCustomerFirstName').value.trim();
      const lastName = $('#posCustomerLastName').value.trim();
      const phoneRaw = $('#posCustomerPhone').value.trim();
      const countryCode = $('#posCustomerCountry').value || '57';
      const duplicateMatches = phoneRaw ? findPosCustomersByPhone(phoneRaw,countryCode) : [];
      if (duplicateMatches.length) {
        if (duplicateMatches.length === 1) selectPosCustomer(duplicateMatches[0].id,true,false);
        else renderPosDuplicateCandidates(duplicateMatches,'Este teléfono aparece en varias fichas. Selecciona la correcta para no crear otro registro.',true);
        toast('Ese teléfono ya está registrado. Selecciona el cliente existente antes de continuar.','error');
        return;
      }
      const phone = phoneRaw ? buildInternationalPhone(phoneRaw,countryCode) : '';
      if (!firstName && !lastName && !phone) return toast('Ingresa al menos un nombre o un teléfono para guardar al cliente.', 'error');
      if (phone && (phoneDigits(phone).length < 7 || phoneDigits(phone).length > 15)) return toast('Ingresa un teléfono válido.', 'error');
      customer = {
        name: [firstName,lastName].filter(Boolean).join(' '),
        firstName,
        lastName,
        phone,
        address: $('#posCustomerAddress').value.trim()
      };
    }

    const items = posCart.map(item => ({
      productId: item.productId,
      variantName: item.variantName || '',
      qty: item.qty
    }));
    const overStock = posCart.filter(item => {
      const product = DB.getProduct(item.productId);
      return product && item.qty > Number(product.stock || 0);
    });
    customer.payment = payments.map(payment=>payment.paymentMethod+' ('+payment.currency+')').join(' + ');
    const customerLabel = customer.name || (selectedId ? 'Cliente seleccionado' : 'Venta sin cliente guardado');
    const stockMessage = overStock.length
      ? '\n\nATENCIÓN: ' + overStock.map(item => DB.getProduct(item.productId).name).join(', ') + ' supera las existencias y el stock quedará en cero.'
      : '';
    const paymentLabel = payments.map(payment=>payment.amount.toLocaleString('es-CO')+' '+payment.currency+' · '+payment.paymentMethod+' · '+({verified:'VERIFICADO',pending:'PENDIENTE',rejected:'RECHAZADO'}[payment.paymentStatus]||'VERIFICADO')+(payment.exchangeRate?' · tasa '+payment.exchangeRate.toLocaleString('es-CO'):'')+(payment.reference?' · Ref. '+payment.reference:'')+(payment.bankName?' · '+payment.bankName:'')).join('\n');
    const itemSummary = items.map(item => {
      const product = DB.getProduct(item.productId);
      return item.qty + ' × ' + product.name + (item.variantName ? ' (' + item.variantName + ')' : '');
    }).join('\n');
    if (!confirm('¿Registrar esta venta?\n\n' + itemSummary + '\n\nTotal base: ' + fmt(total) + ' USD\nPago recibido: ' + paymentLabel + '\nCliente: ' + customerLabel + stockMessage)) return;

    const button = $('#posSubmitSaleBtn');
    button.disabled = true;
    button.textContent = 'Registrando…';
    try {
      const saved = await DB.addManualSale({
        customerId: selectedId || undefined,
        customer,
        items,
        payments
      });
      toast('Venta registrada · '+fmt(total)+' USD base · '+payments.length+' componente(s) de pago ✅');
      if (saved?.customerId) posSelectedCustomerId = saved.customerId;
      closeManualSaleModal();
      renderSales();
      renderDashboard();
      renderClients();
    } catch (error) {
      toast(error?.message || 'No se pudo registrar la venta.', 'error');
    } finally {
      button.disabled = false;
      button.textContent = 'Registrar venta';
    }
  }

  function initPosModule() {
    $('#openManualSaleBtn')?.addEventListener('click',openManualSaleModal);
    $('#closeManualSaleBtn')?.addEventListener('click',closeManualSaleModal);
    $('#manualSaleModal')?.addEventListener('click',event => {
      if (event.target === $('#manualSaleModal')) closeManualSaleModal();
    });
    const customerInput = $('#posCustomerSelect');
    const customerOptions = $('#posCustomerOptions');
    customerInput?.addEventListener('focus',() => {
      renderPosCustomerSelect(posSelectedCustomerId ? '' : customerInput.value,true);
    });
    customerInput?.addEventListener('input',event => {
      posSelectedCustomerId = '';
      posNewCustomerMode = false;
      updatePosCustomerSelection();
      renderPosCustomerSelect(event.target.value,true);
    });
    customerInput?.addEventListener('keydown',event => {
      if (event.key === 'Escape') {
        customerOptions.hidden = true;
        customerInput.setAttribute('aria-expanded','false');
      } else if (event.key === 'ArrowDown') {
        const first = customerOptions.querySelector('[data-pos-customer-id],[data-pos-customer-empty]');
        if (first) { event.preventDefault(); first.focus(); }
      }
    });
    customerOptions?.addEventListener('mousedown',event => {
      if (event.target.closest('button')) event.preventDefault();
    });
    customerOptions?.addEventListener('click',event => {
      const useButton = event.target.closest('[data-pos-customer-id],[data-pos-use-customer]');
      if (useButton) {
        selectPosCustomer(useButton.dataset.posCustomerId || useButton.dataset.posUseCustomer);
        return;
      }
      if (event.target.closest('[data-pos-customer-empty]')) selectPosCustomer('');
    });
    $('#posCustomerDuplicateNotice')?.addEventListener('click',event => {
      const button = event.target.closest('[data-pos-use-customer]');
      if (button) selectPosCustomer(button.dataset.posUseCustomer,button.dataset.posMatchPhone === 'true');
    });
    $('#posSelectedCustomerInfo')?.addEventListener('click',event => {
      if (!event.target.closest('[data-pos-change-customer]')) return;
      selectPosCustomer('');
      $('#posCustomerSelect').focus();
    });
    $('#posNewCustomerBtn')?.addEventListener('click',() => {
      posSelectedCustomerId = '';
      posNewCustomerMode = true;
      $('#posCustomerSelect').value = '';
      $('#posCustomerOptions').hidden = true;
      $('#posCustomerSelect').setAttribute('aria-expanded','false');
      updatePosCustomerSelection();
      $('#posCustomerFirstName').focus();
    });
    $('#posCancelNewCustomer')?.addEventListener('click',() => {
      posNewCustomerMode = false;
      ['posCustomerFirstName','posCustomerLastName','posCustomerPhone','posCustomerAddress'].forEach(id => { const input=document.getElementById(id); if(input) input.value=''; });
      updatePosCustomerSelection();
    });
    ['posCustomerFirstName','posCustomerLastName','posCustomerPhone'].forEach(id => {
      document.getElementById(id)?.addEventListener('input',detectPosExistingCustomer);
    });
    $('#posCustomerCountry')?.addEventListener('change',detectPosExistingCustomer);
    document.addEventListener('click',event => {
      if (event.target.closest('.pos-customer-combobox')) return;
      const options = $('#posCustomerOptions');
      if (options) options.hidden = true;
      $('#posCustomerSelect')?.setAttribute('aria-expanded','false');
    });
    $('#posProductSearch')?.addEventListener('input',renderPosProducts);
    $('#posCategoryFilter')?.addEventListener('change',renderPosProducts);
    $('#posProductSort')?.addEventListener('change',renderPosProducts);
    $('#posProductsGrid')?.addEventListener('click',event => {
      const button = event.target.closest('[data-pos-add]');
      if (!button) return;
      const card = button.closest('.pos-product-card');
      const variantSelect = card?.querySelector('[data-pos-variant]');
      const variantName = variantSelect ? (DB.getProduct(button.dataset.posAdd)?.images?.[Number(variantSelect.value)]?.variantName || ('Opción ' + (Number(variantSelect.value)+1))) : '';
      addPosProduct(button.dataset.posAdd,variantName);
    });
    $('#posCartItems')?.addEventListener('click',event => {
      const button = event.target.closest('[data-pos-increase],[data-pos-decrease],[data-pos-remove]');
      if (!button) return;
      const productId = button.dataset.posIncrease || button.dataset.posDecrease || button.dataset.posRemove;
      const variantName = button.dataset.posVariant || '';
      const item = posCart.find(entry => String(entry.productId) === String(productId) && String(entry.variantName || '') === String(variantName));
      if (!item) return;
      if (button.hasAttribute('data-pos-remove')) posCart = posCart.filter(entry => entry !== item);
      else if (button.hasAttribute('data-pos-increase')) item.qty += 1;
      else { item.qty -= 1; if (item.qty <= 0) posCart = posCart.filter(entry => entry !== item); }
      renderPosCart();
    });
    $('#posAddPaymentBtn')?.addEventListener('click',()=>appendAdminPaymentRow('posPaymentRows'));
    $('#confirmAddPaymentBtn')?.addEventListener('click',()=>appendAdminPaymentRow('confirmPaymentRows'));
    $('#editSaleAddPaymentBtn')?.addEventListener('click',()=>appendAdminPaymentRow('editSalePaymentRows'));
    $('#editOrderAddPaymentBtn')?.addEventListener('click',()=>appendAdminPaymentRow('editOrderPaymentRows'));
    $('#purchaseAddPaymentBtn')?.addEventListener('click',()=>appendAdminPaymentRow('purchasePaymentRows'));
    $('#expenseAddPaymentBtn')?.addEventListener('click',()=>appendAdminPaymentRow('expensePaymentRows'));
    document.addEventListener('click',event=>{
      const remove=event.target.closest('[data-admin-payment-remove]');
      if(!remove)return;
      const row=remove.closest('[data-admin-payment-row]');
      const container=row?.parentElement;
      if(!container||adminPaymentRows(container.id).length<=1)return;
      row.remove();updateAdminPaymentSummaryForContainer(container.id);
    });
    document.addEventListener('input',event=>{
      const row=event.target.closest('[data-admin-payment-row]');
      if(!row)return;
      if(event.target.matches('[data-admin-payment-amount]'))row.dataset.autoAmount='false';
      if(event.target.matches('[data-admin-payment-amount],[data-admin-payment-rate]')) {
        updateAdminPaymentRowEquivalent(row);updateAdminPaymentSummaryForContainer(row.parentElement?.id);
      }
    });
    document.addEventListener('change',async event=>{
      const paymentControl=event.target.closest('[data-payment-component-status]');
      if(paymentControl) {
        const kind=paymentControl.dataset.paymentKind;
        const paymentId=paymentControl.dataset.paymentId;
        const previous=paymentControl.dataset.currentStatus||'pending';
        const next=paymentControl.value;
        paymentControl.disabled=true;
        try {
          const saved=await DB.updatePayment(kind,paymentId,{paymentStatus:next});
          paymentControl.dataset.currentStatus=saved.paymentStatus||next;
          toast(saved.paymentStatus==='verified'?'Abono verificado y conciliado.':'Estado del abono actualizado.');
          renderDashboard();
          renderSales();
          renderPurchases();
          renderExpenses();
          const activeView=$('.admin-view.active')?.dataset.view||'';
          if(activeView==='conciliacion')renderPaymentReconciliation();
          if(activeView==='reportes')renderSalesReport();
          if(activeView==='finanzas')renderFinanceReport();
        } catch(error) {
          paymentControl.value=previous;
          toast(error?.message||'No se pudo actualizar el estado del pago.','error');
        } finally { paymentControl.disabled=false; }
        return;
      }
      const row=event.target.closest('[data-admin-payment-row]');
      if(!row)return;
      if(event.target.matches('[data-admin-payment-currency]')) {
        row.dataset.autoAmount='true';
        const currency=event.target.value;
        const rate=row.querySelector('[data-admin-payment-rate]');
        if(currency==='USD'){rate.value='1';refreshAdminPaymentRow(row);}
        else if(currency==='VES'){rate.value=String(Number(DB.getConfig().vesRate)||'');refreshAdminPaymentRow(row);}
        else {rate.value='';refreshAdminPaymentRow(row);}
      } else updateAdminPaymentSummaryForContainer(row.parentElement?.id);
    });
    ['paymentReconciliationSearch','paymentReconciliationKind','paymentReconciliationStatus','paymentReconciliationCurrency','paymentReconciliationMethod'].forEach(id=>{
      const control=$('#'+id);
      control?.addEventListener(id==='paymentReconciliationSearch'?'input':'change',renderPaymentReconciliation);
    });
    $('#refreshPaymentReconciliationBtn')?.addEventListener('click',async event=>{
      const button=event.currentTarget;button.disabled=true;
      try { await DB.refreshAdmin();renderPaymentReconciliation();toast('Conciliación actualizada.'); }
      catch(error){toast(error?.message||'No se pudo actualizar la conciliación.','error');}
      finally{button.disabled=false;}
    });
    $('#exportPaymentReconciliationBtn')?.addEventListener('click',exportPaymentReconciliation);
    $('#posSubmitSaleBtn')?.addEventListener('click',submitPosSale);
    $('#posClearCartBtn')?.addEventListener('click',() => { posCart = []; renderPosCart(); });
    $('#purchaseForm')?.addEventListener('submit',submitPurchase);
    $('#expenseForm')?.addEventListener('submit',submitExpense);
    $('#purchaseCostCurrency')?.addEventListener('change',()=>updatePurchaseCostCurrency(true));
    $('#purchaseExtraChargeCurrency')?.addEventListener('change',updatePurchaseExtraChargeCurrency);
    $('#purchaseExtraChargeAmount')?.addEventListener('input',renderPurchaseTotalSummary);
    $('#purchaseExtraChargeRate')?.addEventListener('input',()=>{
      const rate=Number($('#purchaseExtraChargeRate').value)||0;
      $('#purchaseExtraChargeRate').dataset.rate=String(rate);
      renderPurchaseTotalSummary();
    });
    $('#purchaseCostRate')?.addEventListener('input',()=>{
      const rate=Number($('#purchaseCostRate').value)||0;
      $('#purchaseCostRate').dataset.rate=String(rate);
      renderPurchaseTotalSummary();
    });
    $('#purchaseProductSearch')?.addEventListener('input',event=>renderPurchaseProductSearch(event.target.value));
    $('#purchaseProductResults')?.addEventListener('click',event=>{
      const button=event.target.closest('[data-purchase-add]');
      if(button)addPurchaseProduct(button.dataset.purchaseAdd);
    });
    $('#purchaseItems')?.addEventListener('input',event=>{
      const row=event.target.closest('[data-purchase-item]');
      if(!row)return;
      const item=purchaseDraftItems.find(entry=>String(entry.productId)===String(row.dataset.purchaseItem));
      if(!item)return;
      if(event.target.matches('[data-purchase-qty]'))item.qty=Math.max(1,Math.floor(Number(event.target.value)||1));
      if(event.target.matches('[data-purchase-cost]'))item.unitCostAmount=Math.max(0,Number(event.target.value)||0);
      $('#purchaseTotal').textContent=fmt(getPurchaseTotal())+' USD';
      updateAdminPaymentSummary('purchasePaymentRows','purchasePaymentSummary',getPurchaseTotal());
    });
    $('#purchaseItems')?.addEventListener('click',event=>{
      const button=event.target.closest('[data-purchase-remove]');
      if(!button)return;
      purchaseDraftItems=purchaseDraftItems.filter(item=>String(item.productId)!==String(button.dataset.purchaseRemove));
      renderPurchaseItems();
    });
    $('#purchasesSearch')?.addEventListener('input',()=>{resetAdminPage('purchases');renderPurchases();});
    $('#purchasesSort')?.addEventListener('change',()=>{resetAdminPage('purchases');renderPurchases();});
    $('#expensesSearch')?.addEventListener('input',()=>{resetAdminPage('expenses');renderExpenses();});
    $('#loadSalesReportBtn')?.addEventListener('click',renderSalesReport);
    $('#loadFinanceBtn')?.addEventListener('click',renderFinanceReport);
    $('#exportSalesReportBtn')?.addEventListener('click',exportSalesReport);
    $('#exportFinanceReportBtn')?.addEventListener('click',exportFinanceReport);
    $('#salesReportPreset')?.addEventListener('change',event=>{if(event.target.value)applyReportPreset('sales',event.target.value);event.target.value='';});
    $('#financePreset')?.addEventListener('change',event=>{if(event.target.value)applyReportPreset('finance',event.target.value);event.target.value='';});
    ['adminProductSort','adminProductStatus'].forEach(id => document.getElementById(id)?.addEventListener('change',() => { resetAdminPage('products'); renderProductsList(); }));
    $('#adminProductSearch')?.addEventListener('input',() => { resetAdminPage('products'); renderProductsList(); });
    ['salesStatusFilter','salesSourceFilter','salesSort'].forEach(id => document.getElementById(id)?.addEventListener('change',() => { resetAdminPage('sales'); renderSales(); }));
    $('#salesSearch')?.addEventListener('input',() => { resetAdminPage('sales'); renderSales(); });
    $('#clientsSort')?.addEventListener('change',() => { resetAdminPage('clients'); renderClients(); });
    $('#clientsSearch')?.addEventListener('input',() => { resetAdminPage('clients'); renderClients(); });
    document.addEventListener('click',event => {
      const button = event.target.closest('[data-admin-page][data-page-action]');
      if (!button) return;
      const state = adminPagination[button.dataset.adminPage];
      if (!state) return;
      state.page += button.dataset.pageAction === 'next' ? 1 : -1;
      renderAdminPage(button.dataset.adminPage);
    });
    document.addEventListener('change',event => {
      const select = event.target.closest('[data-admin-page-size]');
      if (!select) return;
      const state = adminPagination[select.dataset.adminPageSize];
      if (!state) return;
      state.pageSize = [10,20,50,100].includes(Number(select.value)) ? Number(select.value) : 10;
      state.page = 1;
      renderAdminPage(select.dataset.adminPageSize);
    });
    $('#addClientPhoneBtn')?.addEventListener('click',() => {
      const rows = Array.from($('#editClientExtraPhones [data-extra-phone-row]')).map(row => ({
        phone: buildInternationalPhone(row.querySelector('[data-extra-phone-number]').value,row.querySelector('[data-extra-phone-country]').value),
        label: row.querySelector('[data-extra-phone-label]').value
      })).filter(item => phoneDigits(item.phone).length > 0);
      rows.push({phone:'',label:'Alternativo'});
      renderExtraCustomerPhones(rows);
    });
    $('#editClientExtraPhones')?.addEventListener('click',event => {
      const button = event.target.closest('[data-remove-extra-phone]');
      if (button) button.closest('[data-extra-phone-row]')?.remove();
    });
    document.addEventListener('keydown',event => {
      if (event.key === 'Escape' && $('#manualSaleModal')?.classList.contains('open')) closeManualSaleModal();
    });
  }

  function fillConfigForm() {
    const config = DB.getConfig();
    const form = $('#configForm');
    form.elements.businessName.value = config.businessName || '';
    form.elements.whatsapp.value = config.whatsapp || '';
    form.elements.heroText.value = config.heroText || '';
    form.elements.heroSubtext.value = config.heroSubtext || '';
    form.elements.aboutText.value = config.aboutText || '';
    form.elements.deliveryDate.value = config.deliveryDate || '';
    form.elements.vesRate.value = config.vesRate > 0 ? String(config.vesRate) : '';
    form.elements.copRate.value = config.copRate > 0 ? String(config.copRate) : '';
    if ($('#copRateStatus')) loadCopRateInto(form.elements.copRate, $('#copRateStatus'));
    form.elements.paymentMethods.value = (config.paymentMethods || ['Efectivo']).join(', ');
    const credentialsForm = $('#credentialsForm');
    credentialsForm.elements.adminUsername.value = DB.getAdminUsername() || '';

    currentLogo = config.logo || '';
    currentLogoKey = config.logoKey || '';
    logoNeedsSave = false;
    renderLogoPreview();
  }

  async function handleConfigSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const methods = Array.from(new Set(
      form.elements.paymentMethods.value
        .split(',')
        .map((method) => method.trim())
        .filter(Boolean)
    ));

    try {
      await DB.updateConfig({
      businessName: form.elements.businessName.value.trim(),
      whatsapp: form.elements.whatsapp.value.replace(/\D/g, ''),
      heroText: form.elements.heroText.value.trim(),
      heroSubtext: form.elements.heroSubtext.value.trim(),
      aboutText: form.elements.aboutText.value.trim(),
      deliveryDate: form.elements.deliveryDate.value || '',
      vesRate: Math.max(0, Number(form.elements.vesRate.value) || 0),
      // La tasa COP se administra desde la fuente automática; no se sobrescribe desde este formulario.
      paymentMethods: methods.length ? methods : ['Efectivo'],
      logo: currentLogo,
      logoKey: currentLogoKey
      });

      logoNeedsSave = false;
      form.elements.paymentMethods.value = (DB.getConfig().paymentMethods || ['Efectivo']).join(', ');
      form.elements.deliveryDate.value = DB.getConfig().deliveryDate || '';
      renderLogoPreview();
      applySidebarBrand();
      toast('Configuración y métodos de pago guardados ✅');
    } catch (error) {
      toast(error?.message || 'No se pudo guardar la configuración.', 'error');
    }
  }

  async function handleCredentialsSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const submit = form.querySelector('button[type="submit"]');
    const username = form.elements.adminUsername.value.trim();
    const currentPassword = form.elements.currentPassword.value;
    const newPassword = form.elements.newPassword.value;
    const confirmPassword = form.elements.confirmPassword.value;

    if (newPassword && newPassword.length < 12) {
      toast('La nueva contraseña debe tener al menos 12 caracteres.', 'error');
      form.elements.newPassword.focus();
      return;
    }
    if (newPassword !== confirmPassword) {
      toast('La confirmación no coincide con la nueva contraseña.', 'error');
      form.elements.confirmPassword.focus();
      return;
    }

    submit.disabled = true;
    try {
      const result = await DB.updateAdminCredentials({ currentPassword, username, newPassword });
      DB.logout();
      form.reset();
      const loginForm = $('#loginForm');
      loginForm.elements.user.value = result.username || username;
      loginForm.elements.pass.value = '';
      showLogin();
      $('#loginError').textContent = 'Credenciales actualizadas. Inicia sesión con tu nuevo usuario y contraseña.';
      $('#loginError').classList.add('show');
    } catch (error) {
      toast(error?.message || 'No se pudieron actualizar las credenciales.', 'error');
    } finally {
      submit.disabled = false;
    }
  }

  function bindPasswordVisibility() {
    $$('[data-password-toggle]').forEach((button) => {
      button.addEventListener('click', () => {
        const input = document.getElementById(button.dataset.passwordToggle);
        if (!input) return;
        const visible = input.type === 'password';
        input.type = visible ? 'text' : 'password';
        button.setAttribute('aria-label', visible ? 'Ocultar contraseña' : 'Mostrar contraseña');
        button.setAttribute('aria-pressed', String(visible));
        const icon = button.querySelector('i');
        if (icon) icon.className = visible ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
      });
    });
  }

  function bindEvents() {
    $('#loginForm').addEventListener('submit', handleLogin);
    $('#credentialsForm').addEventListener('submit', handleCredentialsSubmit);
    bindPasswordVisibility();

    $('#hasVariantsToggle').addEventListener('change', renderProductImages);

    $('#addImageBtn').addEventListener('click', () => {
      currentImages.push({ url: '', variantName: '' });
      renderProductImages();
    });

    $('#logoInput').addEventListener('change', async (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      try {
        const dataUrl = await processImageFile(file);
        const uploaded = await DB.uploadImage(dataUrl);
        currentLogo = uploaded.url;
        currentLogoKey = uploaded.key;
        logoNeedsSave = true;
        renderLogoPreview();
        toast('Logo subido. Guarda los cambios para aplicarlo ✅');
      } catch (error) {
        toast(error?.message || 'No se pudo subir el logo.', 'error');
      } finally {
        event.target.value = '';
      }
    });

    $('#removeLogo').addEventListener('click', () => {
      if (!currentLogo) return;
      if (!confirm('¿Quitar el logo actual? El cambio se aplicará cuando guardes la configuración.')) return;
      currentLogo = '';
      currentLogoKey = '';
      logoNeedsSave = true;
      renderLogoPreview();
      toast('El logo se quitará cuando guardes los cambios.');
    });

    const productForm = $('#productForm');
    productForm.dataset.dirty = 'false';
    productForm.addEventListener('input', () => { productForm.dataset.dirty = 'true'; });
    productForm.addEventListener('change', () => { productForm.dataset.dirty = 'true'; });
    productForm.addEventListener('click', () => { productForm.dataset.dirty = 'true'; });
    productForm.addEventListener('submit', handleProductSubmit);
    $('#addCategoryBtn').addEventListener('click', () => { const raw = window.prompt('Nombre de la nueva categoría:'); const label = String(raw || '').trim().replace(/\s+/g, ' '); if (!label) return; const key = categoryKey(label); const options = Array.from($('#productForm').elements.category.options); const existing = options.find(option => categoryKey(option.value) === key); syncCategoryOptions(existing ? existing.value : label); $('#productForm').elements.category.value = existing ? existing.value : label; });
    fillCountrySelect($('#manualCustomerCountry')); fillCountrySelect($('#editClientCountry')); fillCountrySelect($('#editCustCountry'));
    $('#cancelEdit').addEventListener('click', resetProductForm);
    $('#refundForm').addEventListener('submit', handleRefundSubmit);
    $('#closeRefundModal').addEventListener('click', closeRefundModal);
    $('#refundModal').addEventListener('click', event => { if (event.target === $('#refundModal')) closeRefundModal(); });
    $('#refundAmount').addEventListener('input', updateRefundPreview);
    $('#refundExchangeRate').addEventListener('input', updateRefundPreview);
    $('#refundStatus').addEventListener('change', updateRefundPreview);
    $('#refundCurrency').addEventListener('change', async () => {
      const sale = DB.getSales().find(item => item.id === refundSaleId);
      const currency = $('#refundCurrency').value;
      const config = DB.getConfig();
      if (!sale) return;
      const remaining = Math.max(0, Number(sale.total || 0) - Number(sale.refundedTotalUsd || 0) - Number(sale.reservedRefundUsd || 0));
      const saved = currency === sale.paymentCurrency ? Number(sale.exchangeRate) : 0;
      const rate = saved || Number(currency === 'VES' ? config.vesRate : config.copRate) || 0;
      $('#refundExchangeRate').readOnly = false;
      $('#refundExchangeRate').value = currency === 'USD' ? '' : (rate || '');
      if (currency === 'USD') {
        $('#refundAmount').value = remaining.toFixed(2);
      } else if (rate > 0) {
        $('#refundAmount').value = (remaining * rate).toFixed(2);
      } else if (currency === 'COP') {
        try {
          const info = await loadCopRateInto($('#refundExchangeRate'), null);
          $('#refundExchangeRate').readOnly = false;
          if (info && refundSaleId === sale.id) $('#refundAmount').value = (remaining * Number(info.rate)).toFixed(2);
        } catch (_) {}
      } else {
        $('#refundAmount').value = '';
      }
      updateRefundPreview();
    });

    $('#manualSaleForm').addEventListener('submit', handleManualSale);
    $('#manualSalePaymentCurrency').addEventListener('change', async () => {
      if ($('#manualSalePaymentCurrency').value === 'COP') await loadCopRateInto($('#manualSaleExchangeRate'), $('#manualSaleRateStatus'));
      else { $('#manualSaleExchangeRate').readOnly = false; $('#manualSaleRateStatus').textContent = ''; }
      updateManualSalePreview();
    });
    $('#cancelConfirmPayment').addEventListener('click', closeConfirmPaymentModal);
    $('#confirmPendingPayment').addEventListener('click', handleConfirmPendingPayment);
    $('#copyConfirmPaymentAmount').addEventListener('click', async () => {
      const order=DB.getPendingOrders().find(item=>item.id===confirmingOrderId);
      if(!order)return;
      try {
        const split=getAdminPaymentComponents('confirmPaymentRows');
        if(Math.abs(split.totalUsd-Number(order.total))>0.02)throw new Error('El desglose debe equivaler al total del pedido.');
        const lines=['Hola. Este es el desglose del pago de tu pedido:'];
        split.payments.forEach(payment=>{
          lines.push(formatReceivedAmount(payment.currency,payment.amount)+' · '+payment.paymentMethod);
          if(payment.currency!=='USD')lines.push('Tasa: '+Number(payment.exchangeRate).toLocaleString('es-CO')+' '+payment.currency+'/USD');
        });
        lines.push('Total equivalente: '+fmt(order.total)+' USD.');
        await navigator.clipboard.writeText(lines.join('\\n'));
        toast('Desglose de pago copiado ✅');
      } catch(error) { toast(error?.message||'No se pudo copiar el desglose.','error'); }
    });
    $('#copyManualSaleAmount').addEventListener('click', async () => {
      const form = $('#manualSaleForm');
      const product = DB.getProduct(form.elements.productId.value);
      const qty = Math.max(0, parseInt(form.elements.qty.value, 10) || 0);
      if (!product || !qty) return toast('Selecciona un producto y una cantidad.', 'error');
      const total = Number(product.price || 0) * qty;
      let message = `Hola. El total de tu compra es ${fmt(total)} USD.`;
      const currency = form.elements.paymentCurrency.value;
      if (currency !== 'USD') {
        const rate = Number(form.elements.exchangeRate.value);
        if (!Number.isFinite(rate) || rate <= 0) return toast('Ingresa una tasa válida.', 'error');
        const label = currency === 'VES' ? 'Bs/USD' : 'COP/USD';
        message = `Hola. El total de tu compra es ${formatReceivedAmount(currency, total * rate)}. Tasa aplicada: ${rate.toLocaleString(currency === 'VES' ? 'es-VE' : 'es-CO')} ${label}. Referencia: ${fmt(total)} USD.`;
      }
      try {
        await navigator.clipboard.writeText(message);
        toast('Importe copiado para el cliente ✅');
      } catch {
        toast('No se pudo copiar el importe.', 'error');
      }
    });
    $('#manualSaleForm').addEventListener('input', (event) => {
      if (['productId', 'qty', 'exchangeRate'].includes(event.target.name)) updateManualSalePreview();
    });
    $('#manualSaleForm').addEventListener('change', (event) => {
      if (event.target.name === 'paymentCurrency') {
        const config = DB.getConfig();
        const savedRate = event.target.value === 'COP' ? config.copRate : config.vesRate;
        const key = event.target.value + ':' + (savedRate > 0 ? String(savedRate) : '');
        const rateInput = $('#manualSaleExchangeRate');
        if (rateInput.dataset.savedRate !== key) {
          rateInput.value = savedRate > 0 ? String(savedRate) : '';
          rateInput.dataset.savedRate = key;
        }
      }
      if (['productId', 'qty', 'paymentCurrency'].includes(event.target.name)) updateManualSalePreview();
    });
    $('#configForm').addEventListener('submit', handleConfigSubmit);

    ['refreshDashboardBtn','refreshProductsBtn','refreshSalesBtn','refreshClientsBtn'].forEach(id => {
      const button = document.getElementById(id);
      if (button) button.addEventListener('click', () => refreshAdminFromButton(button));
    });

    $('#cancelEditOrder').addEventListener('click', () => {
      $('#editOrderModal').classList.remove('open');
      editingOrderId = null;
      editingSaleId = null;
    });
    $('#saveEditOrder').addEventListener('click', saveEditModal);
    // Keep the edited sale total and split-payment balance synchronized.
    $('#editOrderItems').addEventListener('input', updateEditedSalePaymentPreview);
    $('#editOrderItems').addEventListener('change', updateEditedSalePaymentPreview);
    $('#editSalePaymentRows').addEventListener('input',updateEditedSalePaymentPreview);
    $('#editSalePaymentRows').addEventListener('change',updateEditedSalePaymentPreview);
    $('#editOrderItems').addEventListener('input',()=>updateAdminPaymentSummary('editOrderPaymentRows','editOrderPaymentPreview',getEditingOrderTotal()));
    $('#editOrderItems').addEventListener('change',()=>updateAdminPaymentSummary('editOrderPaymentRows','editOrderPaymentPreview',getEditingOrderTotal()));
    $('#editOrderPaymentRows').addEventListener('input',()=>updateAdminPaymentSummary('editOrderPaymentRows','editOrderPaymentPreview',getEditingOrderTotal()));
    $('#editOrderPaymentRows').addEventListener('change',()=>updateAdminPaymentSummary('editOrderPaymentRows','editOrderPaymentPreview',getEditingOrderTotal()));

    $('#closeHistory').addEventListener('click', () => $('#historyModal').classList.remove('open'));
    $('#cancelEditClient').addEventListener('click', () => {
      $('#editClientModal').classList.remove('open');
      editingCustomerId = null;
    });
    $('#saveEditClient').addEventListener('click', saveEditCustomer);

    $('#mergeClientsBtn').addEventListener('click', () => openMergeCustomerModal(Array.from(selectedClients)));
    $('#cancelMergeClients').addEventListener('click', () => $('#mergeClientModal').classList.remove('open'));
    $('#confirmMergeClients').addEventListener('click', performMergeCustomers);

    document.body.addEventListener('click', async (e) => {
      const t = e.target;

      const conf = t.closest('[data-confirm]');
      if (conf) {
        const order = DB.getPendingOrders().find(item => item.id === conf.dataset.confirm);
        if (!order) return toast('Este pedido ya no está pendiente. Actualiza el panel.', 'error');
        openConfirmPaymentModal(order);
        return;
      }

      const delOrder = t.closest('[data-delete-order]');
      if (delOrder) {
        if (confirm('¿Eliminar este pedido por completo? (No se descuenta stock)')) {
          try {
            await DB.deletePendingOrder(delOrder.dataset.deleteOrder);
            toast('Pedido cancelado 🗑️');
            renderDashboard();
          } catch (error) {
            toast(error?.message || 'No se pudo cancelar el pedido.', 'error');
          }
        }
        return;
      }

      const editOrder = t.closest('[data-edit-order]');
      if (editOrder) {
        const o = DB.getPendingOrders().find(x => x.id === editOrder.dataset.editOrder);
        if (o) openEditModal(o, 'order');
        return;
      }

      const editSale = t.closest('[data-edit-sale]');
      if (editSale) {
        const s = DB.getSales().find(x => x.id === editSale.dataset.editSale);
        if (!s) return toast('No se encontró la venta. Actualiza el panel e inténtalo de nuevo.', 'error');
        try {
          await openEditModal(s, 'sale');
        } catch (error) {
          toast(error?.message || 'No se pudo abrir el editor de la venta.', 'error');
        }
        return;
      }

      const cancelSaleButton = t.closest('[data-cancel-sale]');
      if (cancelSaleButton) {
        const sale = DB.getSales().find(item => item.id === cancelSaleButton.dataset.cancelSale);
        if (!sale || sale.status === 'cancelled') return;
        const customerName = sale.customer?.name || 'el cliente';
        if (!confirm(`¿Anular la venta de ${customerName}?\n\nSe conservará en el historial y se devolverá al inventario la cantidad que realmente se descontó. Esta acción NO registra una devolución de dinero; usa «Reembolsar» para dejar constancia del dinero devuelto.`)) return;
        cancelSaleButton.disabled = true;
        try {
          await DB.cancelSale(sale.id);
          toast('Venta anulada e inventario actualizado ✅');
          renderDashboard();
          renderSales();
          renderClients();
        } catch (error) {
          toast(error?.message || 'No se pudo anular la venta.', 'error');
        } finally {
          cancelSaleButton.disabled = false;
        }
        return;
      }

      const refundButton = t.closest('[data-refund-sale]');
      if (refundButton) {
        const sale = DB.getSales().find(item => item.id === refundButton.dataset.refundSale);
        if (!sale) return toast('No se encontró la venta. Actualiza el panel.','error');
        openRefundModal(sale);
        return;
      }
      const completeRefundButton = t.closest('[data-complete-refund]');
      if (completeRefundButton) {
        completeRefundButton.disabled = true;
        try { await completePendingRefund(completeRefundButton.dataset.completeRefund); }
        finally { completeRefundButton.disabled = false; }
        return;
      }
      const voidRefundButton = t.closest('[data-void-refund]');
      if (voidRefundButton) {
        voidRefundButton.disabled = true;
        try { await voidPendingRefund(voidRefundButton.dataset.voidRefund); }
        finally { voidRefundButton.disabled = false; }
        return;
      }

      const editClient = t.closest('[data-edit-client]');
      if (editClient) {
        openEditCustomerModal(editClient.dataset.editClient);
        return;
      }

      const viewHist = t.closest('[data-view-history]');
      if (viewHist) {
        openHistoryModal(viewHist.dataset.viewHistory);
        return;
      }

      const qt = t.closest('[data-q-toggle]');
      if (qt) {
        const p = DB.getProduct(qt.dataset.qToggle);
        if (p) {
          try { await DB.setProductActive(p.id, !p.active); renderDashboard(); renderProductsList(); }
          catch (error) { toast(error?.message || 'No se pudo actualizar el producto.', 'error'); }
        }
        return;
      }
      const qe = t.closest('[data-q-edit]');
      if (qe) { switchView('productos'); setTimeout(() => editProduct(qe.dataset.qEdit), 50); return; }
      const ed = t.closest('[data-edit]');
      if (ed) return editProduct(ed.dataset.edit);
      const del = t.closest('[data-del]');
      if (del) {
        if (confirm('¿Eliminar este producto?')) {
          try {
            await DB.deleteProduct(del.dataset.del);
            toast('Producto eliminado');
            renderProductsList();
            renderDashboard();
          } catch (error) { toast(error?.message || 'No se pudo eliminar el producto.', 'error'); }
        }
        return;
      }
    });

    document.body.addEventListener('input', (e) => {
      if (e.target.matches('[data-sale-item-id]')) updateEditedSalePaymentPreview();
    });

    document.body.addEventListener('change', async (e) => {
      if (e.target.classList.contains('client-checkbox')) {
        const id = e.target.dataset.clientId;
        if (e.target.checked) selectedClients.add(id);
        else selectedClients.delete(id);

        const mergeBtn = $('#mergeClientsBtn');
        mergeBtn.style.display = selectedClients.size >= 2 ? 'block' : 'none';
        return;
      }

      if (e.target.id === 'manualSalePaymentCurrency') updateManualSalePreview();
      const price = e.target.closest('[data-q-price]');
      if (price) {
        const product = DB.getProduct(price.dataset.qPrice);
        const nextPrice = Math.max(0, parseFloat(price.value) || 0);
        if (product && nextPrice !== Number(product.price) && !confirm(`¿Cambiar el precio de ${product.name} de ${fmt(product.price)} a ${fmt(nextPrice)}?`)) {
          price.value = Number(product.price).toFixed(2);
          return;
        }
        try { await DB.updateProduct(price.dataset.qPrice, { price: nextPrice }); toast('Precio actualizado'); }
        catch (error) { toast(error?.message || 'No se pudo actualizar el precio.', 'error'); }
        return;
      }
      const stock = e.target.closest('[data-q-stock]');
      if (stock) {
        const product = DB.getProduct(stock.dataset.qStock);
        const nextStock = Math.max(0, parseInt(stock.value, 10) || 0);
        if (product && nextStock !== Number(product.stock) && !confirm(`¿Cambiar el stock de ${product.name} de ${product.stock} a ${nextStock} unidades?`)) {
          stock.value = Number(product.stock) || 0;
          return;
        }
        try { await DB.updateProduct(stock.dataset.qStock, { stock: nextStock }); toast('Stock actualizado'); }
        catch (error) { toast(error?.message || 'No se pudo actualizar el stock.', 'error'); }
        return;
      }
      const tg = e.target.closest('[data-toggle]');
      if (tg) {
        try { await DB.updateProduct(tg.dataset.toggle, { active: tg.checked }); toast(tg.checked ? 'Producto activado 🟢' : 'Producto desactivado ⚪'); renderDashboard(); }
        catch (error) { toast(error?.message || 'No se pudo actualizar el producto.', 'error'); }
        return;
      }
    });

    $('#exportSalesExcel').addEventListener('click', () => exportData('sales', 'excel'));
    $('#exportSalesPdf').addEventListener('click', () => exportData('sales', 'pdf'));
    $('#exportClientsExcel').addEventListener('click', () => exportData('clients', 'excel'));
    $('#exportClientsPdf').addEventListener('click', () => exportData('clients', 'pdf'));

    let refreshQueued = false;
    window.addEventListener('db-updated', () => {
      if (!panelAuthenticated || refreshQueued) return;
      refreshQueued = true;

      window.requestAnimationFrame(() => {
        refreshQueued = false;
        if (!panelAuthenticated) return;

        renderDashboard();
        const currentView = document.querySelector('.admin-view.active')?.dataset.view;
        if (currentView === 'ventas') renderSales();
        if (currentView === 'productos' &&
            !$('#productForm')?.contains(document.activeElement) &&
            $('#productForm')?.dataset.dirty !== 'true') renderProductsList();
        if (currentView === 'clientes') renderClients();
      });
    });
  }

  let pdfLibrariesPromise = null;

  function loadPdfScript(src, key) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.dataset.adminPdfLibrary = key;

      let settled = false;
      const timeout = setTimeout(() => {
        script.remove();
        finish(new Error('Tiempo de espera agotado al cargar la biblioteca PDF.'));
      }, 12000);

      function finish(error) {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        if (error) reject(error);
        else resolve();
      }

      script.onload = () => finish();
      script.onerror = () => {
        script.remove();
        finish(new Error('No se pudo descargar la biblioteca PDF.'));
      };
      document.head.appendChild(script);
    });
  }

  async function ensurePdfLibraries() {
    if (pdfLibrariesPromise) return pdfLibrariesPromise;

    pdfLibrariesPromise = (async () => {
      if (!window.jspdf?.jsPDF) {
        await loadPdfScript(
          'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
          'jspdf'
        );
      }

      if (!window.jspdf?.jsPDF) {
        throw new Error('La biblioteca jsPDF no quedó disponible.');
      }

      let probe = new window.jspdf.jsPDF();
      if (typeof probe.autoTable !== 'function') {
        await loadPdfScript(
          'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.28/jspdf.plugin.autotable.min.js',
          'jspdf-autotable'
        );
        probe = new window.jspdf.jsPDF();
      }

      if (typeof probe.autoTable !== 'function') {
        throw new Error('El complemento de tablas PDF no quedó disponible.');
      }
    })();

    try {
      await pdfLibrariesPromise;
    } catch (error) {
      pdfLibrariesPromise = null;
      throw error;
    }
  }

  async function exportData(type, format) {
    let data = [];
    let headers = [];
    let filename = '';

    if (type === 'sales') {
      data = DB.getSales().slice().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      if (data.length === 0) return toast('No hay ventas', 'error');
      headers = ['Fecha', 'Estado', 'Cliente', 'Celular', 'Hora Entrega', 'Dirección', 'Método', 'Moneda recibida', 'Importe recibido', 'Tasa aplicada', 'Productos', 'Total USD', 'Reembolsado USD', 'Pendiente USD', 'Neto USD', 'Historial de reembolsos'];
      filename = `Ventas_${new Date().toISOString().slice(0,10)}`;
    } else if (type === 'clients') {
      data = DB.getCustomers().sort((a, b) => b.lastOrder - a.lastOrder);
      if (data.length === 0) return toast('No hay clientes', 'error');
      headers = ['Nombre', 'Celular', 'Dirección', 'Pago', 'Pedidos', 'Total Gastado'];
      filename = `Clientes_${new Date().toISOString().slice(0,10)}`;
    }

    if (format === 'excel') {
      let csvContent = "data:text/csv;charset=utf-8,\uFEFF";
      csvContent += headers.join(",") + "\n";

      data.forEach(item => {
        let row = [];
        if (type === 'sales') {
          const c = item.customer || {};
          const items = (item.items || []).map(i => `${i.qty}x ${i.name}`).join(' | ');
          row = [
            new Date(item.createdAt).toLocaleString('es-CO'),
            item.status === 'cancelled' ? 'Anulada' : 'Confirmada',
            `"${c.name || 'N/A'}"`,
            `"${c.phone || 'N/A'}"`,
            `"${c.deliveryTime || 'N/A'}"`,
            `"${c.address || 'N/A'}"`,
            `"${c.payment || 'N/A'}"`,
            item.paymentCurrency || 'USD',
            `"${formatReceivedAmount(item.paymentCurrency || 'USD', item.paidTotal == null ? item.total : item.paidTotal)}"`,
            item.exchangeRate || '',
            `"${items}"`,
            item.total,
            Number(item.refundedTotalUsd || 0).toFixed(2),
            Number(item.reservedRefundUsd || 0).toFixed(2),
            Math.max(0,(item.status === 'cancelled' ? 0 : Number(item.total || 0))-Number(item.refundedTotalUsd || 0)).toFixed(2),
            `"${(item.refunds || []).map(r => [r.status, r.refundCurrency, r.refundAmount, r.paymentMethod, r.reason].join(' · ')).join(' | ')}"`
          ];
        } else {
          row = [
            `"${item.name}"`,
            `"${item.phone || 'N/A'}"`,
            `"${item.address || 'N/A'}"`,
            `"${item.payment || 'N/A'}"`,
            item.orderCount || 0,
            item.totalSpent || 0
          ];
        }
        csvContent += row.join(',') + "\n";
      });

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `${filename}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast('Excel descargado ✅');

    } else {
      try {
        await ensurePdfLibraries();
      } catch (error) {
        toast('No se pudo cargar el módulo PDF. Revisa la conexión e inténtalo de nuevo.', 'error');
        return;
      }

      const { jsPDF } = window.jspdf;
      const doc = new jsPDF(type === 'sales' ? 'landscape' : 'portrait');

      doc.setFontSize(16);
      doc.setTextColor(219, 39, 119);
      doc.text(type === 'sales' ? "Reporte de Ventas" : "Directorio de Clientes", 14, 20);
      doc.setFontSize(9);
      doc.setTextColor(100);
      doc.text(`Generado: ${new Date().toLocaleString('es-CO')}`, 14, 26);

      const tableBody = data.map(item => {
        if (type === 'sales') {
          const c = item.customer || {};
          const items = (item.items || []).map(i => `${i.qty}x ${i.name}`).join(', ');
          return [new Date(item.createdAt).toLocaleDateString('es-CO'), item.status === 'cancelled' ? 'ANULADA' : 'CONFIRMADA', c.name || 'N/A', c.phone || 'N/A', items, item.paymentCurrency || 'USD', formatReceivedAmount(item.paymentCurrency || 'USD', item.paidTotal == null ? item.total : item.paidTotal), item.exchangeRate || '-', `${item.total.toFixed(2)} USD`, `${Number(item.refundedTotalUsd || 0).toFixed(2)} USD`, `${Math.max(0,(item.status === 'cancelled' ? 0 : Number(item.total || 0))-Number(item.refundedTotalUsd || 0)).toFixed(2)} USD`];
        } else {
          return [item.name, item.phone || 'N/A', item.address || 'N/A', `${item.orderCount || 0}`, `$${item.totalSpent.toFixed(2)}`];
        }
      });

      doc.autoTable({
        startY: 32,
        head: [type === 'sales' ? ['Fecha', 'Estado', 'Cliente', 'Celular', 'Productos', 'Moneda', 'Recibido', 'Tasa', 'Total USD', 'Devuelto USD', 'Neto USD'] : ['Nombre', 'Celular', 'Dirección', 'Pedidos', 'Total']],
        body: tableBody,
        theme: 'grid',
        headStyles: { fillColor: [236, 72, 153], textColor: 255, fontStyle: 'bold' },
        alternateRowStyles: { fillColor: [253, 242, 248] },
        styles: { fontSize: 8, cellPadding: 3 },
      });

      doc.save(`${filename}.pdf`);
      toast('PDF descargado ✅');
    }
  }

  function initPanel() { applySidebarBrand(); switchView('dashboard'); }

  async function restoreSession() {

    if (!DB.isLoggedIn()) {

      try { await DB.initPublic(); } catch (error) { console.warn('No se pudo cargar el logo público:', error); }
      applySidebarBrand();
      showLogin();
      return;
    }

    const form = $('#loginForm');
    const submit = form?.querySelector('button[type="submit"]');
    const hint = $('.login-hint');
    if (submit) submit.disabled = true;
    if (hint) hint.textContent = 'Verificando tu sesión segura...';

    try {
      await DB.refreshAdmin();
      $('#loginError').classList.remove('show');
      showPanel();
    } catch (error) {

      const sessionStillStored = DB.isLoggedIn();
      if (!DB.getConfig()?.logo) {
        try { await DB.initPublic(); } catch (publicError) { console.warn('No se pudo cargar la configuración pública:', publicError); }
      }
      applySidebarBrand();
      showLogin();
      $('#loginError').textContent = sessionStillStored
        ? 'No se pudo comprobar tu sesión por un problema de conexión. Recarga la página o inicia sesión nuevamente.'
        : 'Tu sesión ha expirado o ya no es válida. Inicia sesión nuevamente.';
      $('#loginError').classList.add('show');
    } finally {
      if (submit) submit.disabled = false;
      if (hint) hint.textContent = 'La sesión se conserva mientras esta pestaña permanezca abierta.';
    }
  }

  function init() {
    bindThemeToggle();
    bindNav();
    bindEvents();
    initPosModule();
    restoreSession();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
