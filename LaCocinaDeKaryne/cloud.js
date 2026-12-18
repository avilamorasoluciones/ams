(() => {
  'use strict';

  const API_BASE = 'https://br-purple-waterfall-bdfe7g5d-karyneapi.compute.c-8.us-east-2.aws.neon.tech';
  const TOKEN_KEY = 'karyne_admin_token';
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
    logoKey: ''
  };

  const state = {
    config: { ...DEFAULT_CONFIG },
    products: [],
    customers: [],
    pendingOrders: [],
    sales: [],
    refunds: [],
    purchases: [],
    expenses: [],
    suppliers: [],
    histories: {},
    adminUsername: '',
    initialized: false
  };

  let token = sessionStorage.getItem(TOKEN_KEY) || '';

  const emitUpdate = () => window.dispatchEvent(new CustomEvent('db-updated'));
  const normalizePhone = (value) => {
    let digits = String(value || '').replace(/\D/g, '');
    if (digits.startsWith('00')) digits = digits.slice(2);
    if (digits.startsWith('593') && digits.length >= 11) return digits;
    if (digits.startsWith('57') && digits.length === 12) return digits;
    if (digits.startsWith('58') && digits.length === 12) return digits;
    if (digits.startsWith('1') && digits.length === 11) return digits;
    if (digits.length === 11 && digits.startsWith('0')) {
      const national = digits.slice(1);
      if (/^4(?:12|14|16|24|26)\d{7}$/.test(national)) return '58' + national;
      if (/^9\d{8}$/.test(national)) return '593' + national;
      digits = national;
    }
    if (digits.length === 10 && /^3\d{9}$/.test(digits)) return '57' + digits;
    if (digits.length === 10 && /^4(?:12|14|16|24|26)\d{7}$/.test(digits)) return '58' + digits;
    return digits;
  };
  const normalizeName = (value) => String(value || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();

  async function api(path, options = {}, authenticated = false) {
    const headers = new Headers(options.headers || {});
    if (options.body !== undefined && !(options.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }
    if (authenticated) {
      if (!token) throw new Error('Tu sesión no está iniciada. Ingresa nuevamente al panel.');
      headers.set('Authorization', 'Bearer ' + token);
    }

    let response;
    try {
      response = await fetch(API_BASE + path, { ...options, headers, cache: 'no-store' });
    } catch (error) {
      throw new Error('No se pudo conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo.');
    }

    let data;
    try { data = await response.json(); }
    catch { data = {}; }

    if (!response.ok) {
      if (response.status === 401 && authenticated) {
        token = '';
        sessionStorage.removeItem(TOKEN_KEY);
        throw new Error('Tu sesión ha finalizado. Ingresa nuevamente.');
      }

      // Never show infrastructure, provider, SQL, endpoint, or raw server diagnostics in the interface.
      const safeMessages = new Map([
        ['Usuario o contraseña incorrectos.', 'Usuario o contraseña incorrectos.'],
        ['La contraseña actual no es correcta.', 'La contraseña actual no es correcta.'],
        ['El nombre de usuario no es válido.', 'Revisa el nombre de usuario e inténtalo nuevamente.'],
        ['El nombre de usuario ya está en uso.', 'Ese nombre de usuario ya está en uso. Elige otro.'],
        ['La nueva contraseña debe tener al menos 12 caracteres.', 'La nueva contraseña debe tener al menos 12 caracteres.'],
        ['La confirmación no coincide con la nueva contraseña.', 'La confirmación no coincide con la nueva contraseña.'],
        ['No se encontró el cliente.', 'No se encontró el cliente.'],
        ['Solo se pueden eliminar pedidos pendientes.', 'Solo se pueden eliminar pedidos pendientes.'],
        ['El pedido no existe o ya fue procesado.', 'El pedido no existe o ya fue procesado.'],
        ['Revisa la moneda, el importe y la tasa del reembolso.', 'Revisa la moneda, el importe y la tasa del reembolso.'],
        ['Indica el medio, el motivo y el estado del reembolso.', 'Completa el medio, el motivo y el estado del reembolso.'],
        ['El reembolso debe estar completado para devolver productos al inventario.', 'Completa primero el reembolso para devolver productos al inventario.'],
        ['El importe del reembolso es demasiado pequeño.', 'El importe es demasiado pequeño para registrarlo.'],
        ['El importe supera el saldo pendiente o la cancelación no cumple las condiciones.', 'El importe supera el saldo que queda por devolver. Revisa los reembolsos anteriores.'],
        ['Esta venta tiene reembolsos registrados. No se puede editar su importe o productos.', 'Esta venta ya tiene reembolsos. No se pueden editar sus productos o total.'],
        ['El reembolso ya fue procesado o no existe.', 'Este reembolso ya fue procesado o no existe.']
      ]);
      const safeMessage = typeof data.error === 'string' ? safeMessages.get(data.error) : '';
      if (safeMessage) throw new Error(safeMessage);
      if (response.status === 400 || response.status === 422) {
        throw new Error('Revisa la información ingresada e inténtalo nuevamente.');
      }
      if (response.status === 404) {
        throw new Error('No se encontró la información solicitada. Actualiza la página e inténtalo nuevamente.');
      }
      if (response.status === 409) {
        throw new Error('No se pudo completar la operación porque la información cambió. Actualiza la página e inténtalo nuevamente.');
      }
      if (response.status === 413) {
        throw new Error('El archivo es demasiado grande. Selecciona uno más pequeño.');
      }
      throw new Error('No pudimos completar la operación en este momento. Inténtalo nuevamente más tarde.');
    }
    return data;
  }

  function setAdminState(data) {
    state.config = { ...DEFAULT_CONFIG, ...(data.config || {}) };
    state.products = Array.isArray(data.products) ? data.products : [];
    state.customers = Array.isArray(data.customers) ? data.customers : [];
    state.pendingOrders = Array.isArray(data.pendingOrders) ? data.pendingOrders : [];
    state.sales = Array.isArray(data.sales) ? data.sales : [];
    state.refunds = Array.isArray(data.refunds) ? data.refunds : [];
    state.purchases = Array.isArray(data.purchases) ? data.purchases : [];
    state.expenses = Array.isArray(data.expenses) ? data.expenses : [];
    state.suppliers = Array.isArray(data.suppliers) ? data.suppliers : [];
    state.histories = data.histories && typeof data.histories === 'object' ? data.histories : {};
    state.adminUsername = String(data.credentials?.username || '');
    state.initialized = true;
    emitUpdate();
  }

  async function refreshAdmin() {
    const data = await api('/api/admin/bootstrap', {}, true);
    setAdminState(data);
    return data;
  }

  async function refreshPublic() {
    const data = await api('/api/catalog');
    state.config = { ...DEFAULT_CONFIG, ...(data.config || {}) };
    state.products = Array.isArray(data.products) ? data.products : [];
    state.initialized = true;
    emitUpdate();
    return data;
  }

  DB.initPublic = refreshPublic;
  DB.refreshAdmin = refreshAdmin;
  DB.isCloud = true;

  DB.getConfig = () => ({ ...DEFAULT_CONFIG, ...state.config });
  DB.getAdminUsername = () => state.adminUsername;
  DB.getProducts = (activeOnly = false) => {
    const items = state.products.slice();
    return activeOnly ? items.filter(item => item.active) : items;
  };
  DB.getProduct = (id) => state.products.find(item => String(item.id) === String(id)) || null;
  DB.getPendingOrders = () => state.pendingOrders.filter(order => order.status === 'pending');
  DB.getSales = () => state.sales.slice();
  DB.getRefunds = () => state.refunds.slice();
  DB.getPurchases = () => state.purchases.slice();
  DB.getExpenses = () => state.expenses.slice();
  DB.getSuppliers = () => state.suppliers.slice();
  DB.getCustomers = () => state.customers.slice();
  DB.getCustomerHistory = (id) => (state.histories[id] || []).slice();
  DB.reconcileCustomers = () => state.customers;

  DB.findCustomer = (name, phone) => {
    const normalizedPhone = normalizePhone(phone);
    if (normalizedPhone.length >= 7) {
      const match = state.customers.find(item =>
        normalizePhone(item.phone) === normalizedPhone ||
        (Array.isArray(item.phones) && item.phones.some(contact => normalizePhone(contact.phone) === normalizedPhone))
      );
      if (match) return match;
    }
    const normalized = normalizeName(name);
    return normalized ? state.customers.find(item => normalizeName(item.name) === normalized) || null : null;
  };

  DB.getOrCreateCustomer = (name, phone, profile = {}) => {
    const existing = DB.findCustomer(name, phone);
    if (existing) return { ...existing, ...profile };
    return {
      id: profile.id || (crypto.randomUUID ? crypto.randomUUID() : ('local-' + Date.now())),
      name: String(name || '').trim(),
      phone: String(phone || '').trim(),
      phones: Array.isArray(profile.phones) ? profile.phones.slice() : (phone ? [{ phone: String(phone).trim(), label: 'Principal', isPrimary: true }] : []),
      firstName: profile.firstName || '',
      lastName: profile.lastName || '',
      address: profile.address || '',
      delivery: profile.delivery || '',
      deliveryTime: profile.deliveryTime || '',
      payment: profile.payment || '',
      totalSpent: 0,
      orderCount: 0,
      lastOrder: 0,
      lastOrderSubmittedAt: Date.now()
    };
  };

  DB.login = async (username, password) => {
    let result;
    try {
      result = await api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          username: String(username || '').trim(),
          password: String(password ?? '')
        })
      });
    } catch (error) {
      // Only credential rejection is safe and useful to show in the login form.
      if (error?.message === 'Usuario o contraseña incorrectos.') {
        throw new Error('Usuario o contraseña incorrectos.');
      }
      console.error('Karyne login request failed:', error);
      throw new Error('No se pudo validar el acceso en este momento. Inténtalo de nuevo.');
    }

    token = result.token || '';
    if (!token) {
      console.error('Karyne login endpoint returned no session token.');
      throw new Error('No se pudo completar el inicio de sesión. Inténtalo de nuevo.');
    }
    sessionStorage.setItem(TOKEN_KEY, token);
    try {
      await refreshAdmin();
      return true;
    } catch (error) {
      token = '';
      sessionStorage.removeItem(TOKEN_KEY);
      console.error('Karyne admin bootstrap failed after login:', error);
      throw new Error('No se pudo cargar el panel de administración. Inténtalo de nuevo.');
    }
  };

  DB.logout = () => {
    token = '';
    sessionStorage.removeItem(TOKEN_KEY);
    state.customers = [];
    state.pendingOrders = [];
    state.sales = [];
    state.refunds = [];
    state.purchases = [];
    state.expenses = [];
    state.suppliers = [];
    state.histories = {};
    state.adminUsername = '';
    emitUpdate();
  };
  DB.isLoggedIn = () => !!token;

  DB.createPendingOrder = async (order) => api('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      requestId: order.requestId || (crypto.randomUUID ? crypto.randomUUID() : (Date.now() + '-' + Math.random())),
      customer: order.customer || {},
      items: order.items || [],
      payments: order.payments || [],
      paymentMethods: order.paymentMethods || []
    })
  });

  DB.confirmPendingOrder = async (id, payment = {}) => {
    const result = await api('/api/admin/orders/confirm', {
      method: 'POST',
      body: JSON.stringify({ id, ...payment })
    }, true);
    await refreshAdmin();
    return result;
  };

  DB.deletePendingOrder = async (id) => {
    const result = await api('/api/admin/orders/' + encodeURIComponent(id), { method: 'DELETE' }, true);
    await refreshAdmin();
    return result;
  };

  DB.updatePendingOrder = async (id, patch) => {
    const result = await api('/api/admin/orders/' + encodeURIComponent(id), {
      method: 'PATCH',
      body: JSON.stringify({
        customer: patch.customer || {},
        items: patch.items,
        payments: patch.payments
      })
    }, true);
    await refreshAdmin();
    return result;
  };

  DB.addProduct = async (product) => {
    const result = await api('/api/admin/products', { method: 'POST', body: JSON.stringify(product) }, true);
    await refreshAdmin();
    return result;
  };

  DB.setProductActive = async (id, active) => {
    const result = await api('/api/admin/products/' + encodeURIComponent(id), {
      method: 'PATCH',
      body: JSON.stringify({ active: !!active })
    }, true);
    const product = state.products.find(item => String(item.id) === String(id));
    if (product) product.active = !!active;
    emitUpdate();
    return result;
  };

  DB.updateProduct = async (id, patch) => {
    const current = DB.getProduct(id) || {};
    const result = await api('/api/admin/products/' + encodeURIComponent(id), {
      method: 'PUT',
      body: JSON.stringify(Object.fromEntries(Object.entries({ ...current, ...patch }).filter(([key]) => key !== 'copRate')))
    }, true);
    await refreshAdmin();
    return result;
  };

  DB.deleteProduct = async (id) => {
    const result = await api('/api/admin/products/' + encodeURIComponent(id), { method: 'DELETE' }, true);
    await refreshAdmin();
    return result;
  };

  DB.uploadImage = async (dataUrl) => api('/api/admin/images', {
    method: 'POST',
    body: JSON.stringify({ dataUrl })
  }, true);

  DB.updateAdminCredentials = async ({ currentPassword, username, newPassword }) => api('/api/admin/credentials', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, username, newPassword: newPassword || '' })
  }, true);

  DB.getCopSpotRate = async () => api('/api/admin/exchange-rates/cop', {}, true);
  DB.getPublicCopSpotRate = async () => api('/api/exchange-rates/cop');

  DB.updateConfig = async (patch) => {
    const current = DB.getConfig();
    const result = await api('/api/admin/config', {
      method: 'POST',
      body: JSON.stringify({ ...current, ...patch })
    }, true);
    if (result.config) state.config = { ...DEFAULT_CONFIG, ...result.config };
    else await refreshAdmin();
    emitUpdate();
    return state.config;
  };

  DB.addManualSale = async (sale) => {
    const result = await api('/api/admin/sales/manual', { method: 'POST', body: JSON.stringify(sale) }, true);
    await refreshAdmin();
    return result;
  };

  DB.createPurchase = async (purchase) => {
    const result = await api('/api/admin/purchases', { method:'POST', body:JSON.stringify(purchase) }, true);
    await refreshAdmin();
    return result;
  };

  DB.createExpense = async (expense) => {
    const result = await api('/api/admin/expenses', { method:'POST', body:JSON.stringify(expense) }, true);
    await refreshAdmin();
    return result;
  };

  DB.getFinanceReport = async (from,to) => api(
    '/api/admin/finance/report?from=' + encodeURIComponent(from) + '&to=' + encodeURIComponent(to),
    {},
    true
  );

  DB.updatePayment = async (kind,id,patch) => {
    const allowed=['sale','order','purchase','expense'];
    if(!allowed.includes(kind))throw new Error('Tipo de pago no válido.');
    const result=await api('/api/admin/payments/'+kind+'/'+encodeURIComponent(id),{
      method:'PATCH',body:JSON.stringify(patch)
    },true);
    await refreshAdmin();
    return result;
  };

  DB.updateSale = async (id, patch) => {
    const result = await api('/api/admin/sales/' + encodeURIComponent(id), {
      method: 'PATCH',
      body: JSON.stringify(patch)
    }, true);
    await refreshAdmin();
    return result;
  };

  DB.createSaleRefund = async (saleId, refund) => {
    const result = await api('/api/admin/sales/' + encodeURIComponent(saleId) + '/refunds', {
      method: 'POST', body: JSON.stringify(refund)
    }, true);
    await refreshAdmin();
    return result;
  };

  DB.updateSaleRefund = async (refundId, patch) => {
    const result = await api('/api/admin/refunds/' + encodeURIComponent(refundId), {
      method: 'PATCH', body: JSON.stringify(patch)
    }, true);
    await refreshAdmin();
    return result;
  };

  DB.cancelSale = async (id) => {
    const result = await api('/api/admin/sales/' + encodeURIComponent(id) + '/cancel', { method: 'POST' }, true);
    await refreshAdmin();
    return result;
  };

  DB.updateCustomerProfile = async (id, patch) => {
    const result = await api('/api/admin/customers/' + encodeURIComponent(id), {
      method: 'PATCH',
      body: JSON.stringify(patch)
    }, true);
    await refreshAdmin();
    return result;
  };

  DB.mergeCustomers = async (primaryId, secondaryIds) => {
    const ids = Array.isArray(secondaryIds) ? secondaryIds : [secondaryIds];
    const result = await api('/api/admin/customers/merge', {
      method: 'POST',
      body: JSON.stringify({ primaryId, secondaryIds: ids })
    }, true);
    await refreshAdmin();
    return result;
  };

  DB.apiHealth = async () => api('/health');

  if (location.pathname.includes('/admin/')) {
    let refreshInFlight = false;
    setInterval(async () => {
      const activeElement = document.activeElement;
      const editingField = activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(activeElement.tagName);
      const currentView = document.querySelector('.admin-view.active')?.dataset.view;
      const productForm = document.getElementById('productForm');
      const unsavedProduct = currentView === 'productos' && productForm?.dataset.dirty === 'true';
      if (!token || document.visibilityState !== 'visible' || refreshInFlight || editingField || unsavedProduct) return;
      refreshInFlight = true;
      try { await refreshAdmin(); }
      catch (error) { console.warn('No se pudo sincronizar el panel:', error); }
      finally { refreshInFlight = false; }
    }, 20000);
  }

  window.KaryneCloud = { api, refreshPublic, refreshAdmin, state, get apiBase() { return API_BASE; } };
})();
