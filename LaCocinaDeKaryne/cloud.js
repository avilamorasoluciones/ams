// cloud.js — Adaptador remoto para GitHub Pages + Neon API.
// No contiene contraseñas ni credenciales de PostgreSQL/Storage.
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
    histories: {},
    initialized: false
  };

  let token = sessionStorage.getItem(TOKEN_KEY) || '';

  const emitUpdate = () => window.dispatchEvent(new CustomEvent('db-updated'));
  const normalizePhone = (value) => {
    let digits = String(value || '').replace(/\D/g, '');
    if (digits.startsWith('00')) digits = digits.slice(2);
    if (digits.length === 12 && digits.startsWith('57')) digits = digits.slice(2);
    if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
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
      }
      throw new Error(data.error || 'Error del servidor (' + response.status + ').');
    }
    return data;
  }

  function setAdminState(data) {
    state.config = { ...DEFAULT_CONFIG, ...(data.config || {}) };
    state.products = Array.isArray(data.products) ? data.products : [];
    state.customers = Array.isArray(data.customers) ? data.customers : [];
    state.pendingOrders = Array.isArray(data.pendingOrders) ? data.pendingOrders : [];
    state.sales = Array.isArray(data.sales) ? data.sales : [];
    state.histories = data.histories && typeof data.histories === 'object' ? data.histories : {};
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

  // DB es un binding global léxico creado por db.js (no una propiedad de window).
  // Los scripts clásicos comparten ese entorno global.
  DB.initPublic = refreshPublic;
  DB.refreshAdmin = refreshAdmin;
  DB.isCloud = true;

  DB.getConfig = () => ({ ...DEFAULT_CONFIG, ...state.config });
  DB.getProducts = (activeOnly = false) => {
    const items = state.products.slice();
    return activeOnly ? items.filter(item => item.active) : items;
  };
  DB.getProduct = (id) => state.products.find(item => String(item.id) === String(id)) || null;
  DB.getPendingOrders = () => state.pendingOrders.filter(order => order.status === 'pending');
  DB.getSales = () => state.sales.slice();
  DB.getCustomers = () => state.customers.slice();
  DB.getCustomerHistory = (id) => (state.histories[id] || []).slice();
  DB.reconcileCustomers = () => state.customers;

  DB.findCustomer = (name, phone) => {
    const normalizedPhone = normalizePhone(phone);
    if (normalizedPhone.length >= 7) {
      const match = state.customers.find(item => normalizePhone(item.phone) === normalizedPhone);
      if (match) return match;
    }
    const normalized = normalizeName(name);
    return normalized ? state.customers.find(item => normalizeName(item.name) === normalized) || null : null;
  };

  // Solo prepara el modal. El servidor vuelve a resolver la ficha por teléfono al guardar.
  DB.getOrCreateCustomer = (name, phone, profile = {}) => {
    const existing = DB.findCustomer(name, phone);
    if (existing) return { ...existing, ...profile };
    return {
      id: profile.id || (crypto.randomUUID ? crypto.randomUUID() : ('local-' + Date.now())),
      name: String(name || '').trim(),
      phone: String(phone || '').trim(),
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
      // Separar un rechazo del endpoint de login de un fallo posterior de sesión.
      // No registrar ni mostrar la contraseña ni el contenido de la solicitud.
      throw new Error('La API rechazó la solicitud de acceso en /api/auth/login: ' +
        (error?.message || 'error desconocido'));
    }

    token = result.token || '';
    if (!token) throw new Error('El endpoint de acceso respondió correctamente, pero no devolvió un token de sesión.');
    sessionStorage.setItem(TOKEN_KEY, token);
    try {
      await refreshAdmin();
      return true;
    } catch (error) {
      token = '';
      sessionStorage.removeItem(TOKEN_KEY);
      throw new Error('El endpoint de acceso aceptó las credenciales, pero /api/admin/bootstrap rechazó la sesión: ' +
        (error?.message || 'error desconocido'));
    }
  };

  DB.logout = () => {
    token = '';
    sessionStorage.removeItem(TOKEN_KEY);
    state.customers = [];
    state.pendingOrders = [];
    state.sales = [];
    state.histories = {};
    emitUpdate();
  };
  DB.isLoggedIn = () => !!token;

  DB.createPendingOrder = async (order) => api('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      requestId: order.requestId || (crypto.randomUUID ? crypto.randomUUID() : (Date.now() + '-' + Math.random())),
      customer: order.customer || {},
      items: order.items || []
    })
  });

  DB.confirmPendingOrder = async (id) => {
    const result = await api('/api/admin/orders/confirm', {
      method: 'POST',
      body: JSON.stringify({ id })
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
        items: patch.items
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
      body: JSON.stringify({ ...current, ...patch })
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

  DB.updateSale = async (id, patch) => {
    const result = await api('/api/admin/sales/' + encodeURIComponent(id), {
      method: 'PATCH',
      body: JSON.stringify(patch)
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

  DB.clearTestData = async (options) => {
    const result = await api('/api/admin/test-data/clear', {
      method: 'POST',
      body: JSON.stringify(options || {})
    }, true);
    await refreshAdmin();
    return result;
  };

  DB.apiHealth = async () => api('/health');

  // Actualizar el panel mientras está abierto y visible para recibir pedidos
  // de otros dispositivos sin mantener consultas cuando el usuario se ausenta.
  if (location.pathname.includes('/admin/')) {
    let refreshInFlight = false;
    setInterval(async () => {
      if (!token || document.visibilityState !== 'visible' || refreshInFlight) return;
      refreshInFlight = true;
      try { await refreshAdmin(); }
      catch (error) { console.warn('No se pudo sincronizar el panel:', error); }
      finally { refreshInFlight = false; }
    }, 20000);
  }

  window.KaryneCloud = { api, refreshPublic, refreshAdmin, state, get apiBase() { return API_BASE; } };
})();