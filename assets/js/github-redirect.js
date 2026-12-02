// github-redirect.js — Redirección transparente desde GitHub Pages al dominio oficial
(function() {
  if (typeof window === 'undefined' || !window.location) return;
  var host = window.location.hostname;
  if (host.endsWith('.github.io')) {
    var path = window.location.pathname.replace(/^\/[^/]+/, '');
    var dest = 'https://avilamorasoluciones.com' + (path || '/') + window.location.search + window.location.hash;
    window.location.replace(dest);
  }
})();
