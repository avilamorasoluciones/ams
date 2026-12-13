(function() {
  'use strict';
  var body = document.body;
  if (!body) return;

  var faHref = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css';
  if (!document.querySelector('link[href*="font-awesome/6.4.2/css/all.min.css"]')) {
    var faLink = document.createElement('link');
    faLink.rel = 'stylesheet';
    faLink.href = faHref;
    document.head.appendChild(faLink);
  }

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

  try {
    if (localStorage.getItem(DARK_DEFAULT_MIGRATION_KEY) !== '1') {
      localStorage.setItem(THEME_KEY, 'dark');
      localStorage.setItem(DARK_DEFAULT_MIGRATION_KEY, '1');
    }
  } catch (_) {}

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

    var appKey = app === 'ayukcal' ? 'ayukcal_theme' : (app === 'juegos' ? 'avila_mora_theme_v3' : 'ams-herramientas-theme');
    try { localStorage.setItem(appKey, theme); } catch (_) {}

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isLight ? '#f8fafc' : '#080b18');

    document.querySelectorAll('.ams-shared-theme, [data-theme-toggle]').forEach(function(btn) {
      btn.setAttribute('aria-pressed', isLight ? 'true' : 'false');
      btn.setAttribute('title', isLight ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro');
      btn.setAttribute('aria-label', isLight ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro');
    });

  }

  var initialTheme = getTheme();
  applyTheme(initialTheme);

  if (app === 'herramientas') {
    document.querySelectorAll('[data-theme-toggle]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        applyTheme(getTheme() === 'light' ? 'dark' : 'light');
      });
    });
  }

  if (app === 'juegos' && isSubGame) {
    var gameActions = document.querySelector('.topbar-actions');
    if (gameActions && !gameActions.querySelector('.nav-pwa-shortcuts')) {
      var shortcuts = document.createElement('nav');
      shortcuts.className = 'nav-pwa-shortcuts';
      shortcuts.setAttribute('aria-label', 'Soluciones AMS');
      shortcuts.innerHTML = [
        '<a class="nav-pwa-btn active" href="' + root + 'juegos/" title="Juegos (Actual)" aria-current="page" aria-label="Juegos">',
          '<i class="nav-pwa-icon fa-solid fa-gamepad nav-icon-games" aria-hidden="true"></i><span class="nav-pwa-label">Juegos</span>',
        '</a>',
        '<a class="nav-pwa-btn" href="' + root + 'ayukcal/" title="AyuKcal" aria-label="AyuKcal"><i class="nav-pwa-icon fa-solid fa-heart-pulse nav-icon-health" aria-hidden="true"></i><span class="nav-pwa-label">AyuKcal</span></a>',
        '<a class="nav-pwa-btn" href="' + root + 'herramientas/" title="Herramientas" aria-label="Herramientas">',
          '<i class="nav-pwa-icon fa-solid fa-toolbox nav-icon-tools" aria-hidden="true"></i><span class="nav-pwa-label">Herramientas</span>',
        '</a>'
      ].join('');
      gameActions.insertBefore(shortcuts, gameActions.querySelector('[data-theme-toggle]') || gameActions.firstChild);
    }
  }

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

  window.addEventListener('storage', function(e) {
    if (e.key === THEME_KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
      applyTheme(e.newValue);
    }
  });

  window.amsShared = {
    getTheme: getTheme,
    setTheme: applyTheme
  };
})();
