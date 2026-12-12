/* ams-shared.js — Experiencia compartida y sincronización de identidad visual AMS */
(function() {
  'use strict';
  var body = document.body;
  if (!body) return;

  var script = document.currentScript;
  var root = script && script.src ? new URL('../../', script.src).pathname : new URL('.', location.href).pathname;
  var path = location.pathname;
  var app = path.indexOf('/juegos/') !== -1 ? 'juegos' : (path.indexOf('/ayukcal/') !== -1 ? 'ayukcal' : 'herramientas');
  var isSubGame = app === 'juegos' && !path.endsWith('/juegos/') && !path.endsWith('/juegos/index.html');

  body.classList.add('ams-shared');
  body.setAttribute('data-ams-app', app);

  var THEME_KEY = 'ams-theme-preference';
  var DARK_DEFAULT_MIGRATION_KEY = 'ams-theme-dark-default-v2';
  var LEGACY_THEME_KEYS = [
    'ayukcal_theme',
    'ayukcal-theme',
    'avila_mora_theme_v3',
    'ams-herramientas-theme',
    'theme'
  ];

  // Start in dark once after this update, then preserve the user's own choice.
  try {
    if (localStorage.getItem(DARK_DEFAULT_MIGRATION_KEY) !== '1') {
      localStorage.setItem(THEME_KEY, 'dark');
      localStorage.setItem(DARK_DEFAULT_MIGRATION_KEY, '1');
    }
  } catch (_) {}

  // Sincronización de tema global (oscuro / claro)
  function getTheme() {
    var saved = null;
    var keys = [THEME_KEY].concat(LEGACY_THEME_KEYS);
    for (var i = 0; i < keys.length; i++) {
      try {
        var v = localStorage.getItem(keys[i]);
        if (v === 'light' || v === 'dark') { saved = v; break; }
      } catch (_) {}
    }
    if (saved) return saved;
    return body.classList.contains('light-theme') || document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function applyTheme(theme) {
    var isLight = theme === 'light';
    if (isLight) {
      body.classList.add('light-theme');
      document.documentElement.setAttribute('data-theme', 'light');
      document.documentElement.style.colorScheme = 'light';
    } else {
      body.classList.remove('light-theme');
      document.documentElement.setAttribute('data-theme', 'dark');
      document.documentElement.style.colorScheme = 'dark';
    }
    try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
    // Mantener solo la clave propia de cada app para compatibilidad con sus
    // versiones anteriores; la preferencia AMS compartida siempre prevalece.
    var appKey = app === 'ayukcal' ? 'ayukcal_theme' : (app === 'juegos' ? 'avila_mora_theme_v3' : 'ams-herramientas-theme');
    try { localStorage.setItem(appKey, theme); } catch (_) {}

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isLight ? '#f8fafc' : '#080b18');

    // Actualizar botones de cambio de tema
    document.querySelectorAll('.ams-shared-theme, [data-theme-toggle]').forEach(function(btn) {
      btn.setAttribute('aria-pressed', isLight ? 'true' : 'false');
      btn.setAttribute('title', isLight ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro');
      btn.setAttribute('aria-label', isLight ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro');
    });

  }

  // Inicializar tema guardado al cargar
  var initialTheme = getTheme();
  applyTheme(initialTheme);

  // Herramientas usa el mismo controlador compartido que el resto de AMS.
  // Evita controladores paralelos que escriban claves distintas.
  if (app === 'herramientas') {
    document.querySelectorAll('[data-theme-toggle]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        applyTheme(getTheme() === 'light' ? 'dark' : 'light');
      });
    });
  }

  // Mantener accesos AMS también dentro de los juegos individuales.
  if (app === 'juegos' && isSubGame) {
    var gameActions = document.querySelector('.topbar-actions');
    if (gameActions && !gameActions.querySelector('.nav-pwa-shortcuts')) {
      var shortcuts = document.createElement('nav');
      shortcuts.className = 'nav-pwa-shortcuts';
      shortcuts.setAttribute('aria-label', 'Soluciones AMS');
      shortcuts.innerHTML = [
        '<a class="nav-pwa-btn" href="' + root + '" title="Web Principal · Avila Mora Soluciones" aria-label="Web Principal">',
          '<svg class="nav-pwa-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg><span class="nav-pwa-label">Web</span>',
        '</a>',
        '<a class="nav-pwa-btn active" href="' + root + 'juegos/" title="Juegos (Actual)" aria-current="page" aria-label="Juegos">',
          '<svg class="nav-pwa-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21 6H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-10 7H8v3H6v-3H3v-2h3V8h2v3h3v2zm4.5 2c-.83 0-1.5-.67-1.5-1.5S14.67 13 15.5 13s1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm4-3c-.83 0-1.5-.67-1.5-1.5S18.17 9 19 9s1.5.67 1.5 1.5S19.83 12 19 12z"/></svg><span class="nav-pwa-label">Juegos</span>',
        '</a>',
        '<a class="nav-pwa-btn" href="' + root + 'ayukcal/" title="AyuKcal" aria-label="AyuKcal"><span aria-hidden="true">🥑</span><span class="nav-pwa-label">AyuKcal</span></a>',
        '<a class="nav-pwa-btn" href="' + root + 'herramientas/" title="Herramientas" aria-label="Herramientas">',
          '<svg class="nav-pwa-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z"/></svg><span class="nav-pwa-label">Herramientas</span>',
        '</a>'
      ].join('');
      gameActions.insertBefore(shortcuts, gameActions.querySelector('[data-theme-toggle]') || gameActions.firstChild);
    }
  }

  // En subpáginas de juegos si no tienen barra propia, inyectar barra mínima
  if (isSubGame && !document.querySelector('.ams-shared-bar') && !document.querySelector('.topbar')) {
    var bar = document.createElement('header');
    bar.className = 'ams-shared-bar';
    bar.setAttribute('role', 'banner');
    bar.innerHTML = [
      '<a class="ams-shared-brand" href="' + root + 'juegos/" aria-label="Volver a Juegos">',
        '<img class="ams-shared-brand-logo" src="' + root + 'img/AMS-circle.svg?v=2" alt="AMS" width="36" height="36" />',
        '<span class="ams-shared-brand-text">',
          '<span class="ams-shared-brand-name brand-text-animated">Avila Mora Soluciones</span>',
          '<span class="brand-badge-pwa">Juegos</span>',
        '</span>',
      '</a>',
      '<div class="ams-shared-links">',
        '<a href="' + root + 'juegos/" title="Menú de juegos"><i class="fa-solid fa-gamepad"></i> Menú</a>',
        '<a href="' + root + '" title="Web Principal"><i class="fa-solid fa-house"></i> Inicio</a>',
        '<button type="button" class="ams-shared-theme" aria-label="Cambiar tema">',
          (initialTheme === 'light' ? '☀️' : '🌙'),
        '</button>',
      '</div>'
    ].join('');

    bar.querySelector('.ams-shared-theme').addEventListener('click', function() {
      applyTheme(getTheme() === 'light' ? 'dark' : 'light');
    });

    body.insertBefore(bar, body.firstChild);
  }

  
  // Escuchar cambios de preferencia de sistema operativo
  if (window.matchMedia) {
    var colorPreference = window.matchMedia('(prefers-color-scheme: dark)');
    var onSystemThemeChange = function(e) {
      var saved = null;
      try { saved = localStorage.getItem(THEME_KEY); } catch (_) {}
      if (!saved) applyTheme(e.matches ? 'dark' : 'light');
    };
    if (colorPreference.addEventListener) colorPreference.addEventListener('change', onSystemThemeChange);
    else if (colorPreference.addListener) colorPreference.addListener(onSystemThemeChange);
  }

  // Sincronizar cambios de tema entre pestañas en tiempo real
  window.addEventListener('storage', function(e) {
    if (e.key === THEME_KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
      applyTheme(e.newValue);
    }
  });


  // Pistas automáticas solo para contenedores con desplazamiento horizontal real.
  var swipeHints = document.createElement('script');
  swipeHints.src = root + 'assets/js/ams-swipe-hints.js?v=20261212-1';
  swipeHints.defer = true;
  document.head.appendChild(swipeHints);

  // Exponer API global ams
  window.amsShared = {
    getTheme: getTheme,
    setTheme: applyTheme
  };
})();
