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

  // Navegación interna: mismo desplazamiento progresivo que la web principal.
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var activeScrollFrame = 0;
  var nav = document.querySelector('.nav');

  function smoothScrollTo(target) {
    if (activeScrollFrame) window.cancelAnimationFrame(activeScrollFrame);

    var startY = window.pageYOffset;
    var navOffset = nav ? nav.getBoundingClientRect().height + 14 : 0;
    var endY = target.getBoundingClientRect().top + startY - navOffset;

    if (prefersReduced) {
      window.scrollTo(0, endY);
      return;
    }

    var distance = endY - startY;
    var duration = 2000;
    var startTime = performance.now();
    var root = document.documentElement;
    var previousScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';

    function easeOutCubic(progress) {
      return 1 - Math.pow(1 - progress, 3);
    }

    function step(now) {
      var progress = Math.min((now - startTime) / duration, 1);
      window.scrollTo(0, startY + distance * easeOutCubic(progress));
      if (progress < 1) {
        activeScrollFrame = window.requestAnimationFrame(step);
      } else {
        activeScrollFrame = 0;
        root.style.scrollBehavior = previousScrollBehavior;
      }
    }

    // Primer frame inmediato: evita el impulso brusco del scroll nativo.
    step(startTime);
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      var href = link.getAttribute('href') || '';
      if (!href || href === '#') return;
      var target;
      try { target = document.querySelector(href); } catch (_) { return; }
      if (!target) return;

      event.preventDefault();
      smoothScrollTo(target);
      if (!target.matches('a[href], button, input, select, textarea, [tabindex]')) {
        target.setAttribute('tabindex', '-1');
      }
      target.focus({ preventScroll: true });
    });
  });

})();