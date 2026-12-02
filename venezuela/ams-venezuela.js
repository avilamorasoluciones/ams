/* Sincroniza el tema de Venezuela con avilamorasoluciones.com. */
(function () {
  'use strict';

  var THEME_KEY = 'ams-theme-preference';
  var DARK_DEFAULT_MIGRATION_KEY = 'ams-theme-dark-default-v2';
  var buttons = document.querySelectorAll('[data-ve-theme-toggle]');
  var meta = document.querySelector('meta[name="theme-color"]');

  try {
    if (localStorage.getItem(DARK_DEFAULT_MIGRATION_KEY) !== '1') {
      localStorage.setItem(THEME_KEY, 'dark');
      localStorage.setItem(DARK_DEFAULT_MIGRATION_KEY, '1');
    }
  } catch (_) {}

  function readTheme() {
    try {
      var shared = localStorage.getItem(THEME_KEY);
      if (shared === 'light' || shared === 'dark') return shared;
    } catch (_) {}
    return 'dark';
  }

  function applyTheme(theme, persist) {
    var light = theme === 'light';
    document.body.classList.toggle('light-theme', light);
    document.documentElement.setAttribute('data-theme', light ? 'light' : 'dark');
    document.documentElement.style.colorScheme = light ? 'light' : 'dark';
    if (meta) meta.setAttribute('content', light ? '#f8fafc' : '#080b18');
    buttons.forEach(function (button) {
      button.setAttribute('aria-pressed', String(light));
      button.setAttribute('aria-label', light ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro');
      button.setAttribute('title', light ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro');
    });
    if (persist) {
      try { localStorage.setItem(THEME_KEY, light ? 'light' : 'dark'); } catch (_) {}
    }
  }

  applyTheme(readTheme(), false);
  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      applyTheme(document.body.classList.contains('light-theme') ? 'dark' : 'light', true);
    });
  });

  window.addEventListener('storage', function (event) {
    if (event.key === THEME_KEY && (event.newValue === 'light' || event.newValue === 'dark')) {
      applyTheme(event.newValue, false);
    }
  });
})();
