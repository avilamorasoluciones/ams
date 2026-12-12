/* Contacto central de Avila Mora Soluciones.
   Funciona tanto en GitHub Pages (/ams) como en el dominio propio. */
(() => {
  const PHONE = "573052547072";
  const EMAIL = "equipo@avilamorasoluciones.com";
  const DEFAULT_WA = "Hola Avila Mora Soluciones, quiero información sobre sus servicios y me gustaría recibir orientación para mi proyecto.";
  const SUBJECT = "Consulta · Avila Mora Soluciones";
  const BODY = "Hola Avila Mora Soluciones,\n\nQuiero información sobre sus servicios y me gustaría recibir orientación para mi proyecto.\n\nMi nombre / negocio es:\n\nSaludos.";
  const openWhatsApp = (message = DEFAULT_WA) => {
    const text = encodeURIComponent(message || DEFAULT_WA);
    window.open("https://wa.me/" + PHONE + "?text=" + text, "_blank", "noopener,noreferrer");
  };
  const openEmail = (provider = "default", extra = {}) => {
    const subject = encodeURIComponent(extra.subject || SUBJECT);
    const body = encodeURIComponent(extra.body || BODY);
    const to = encodeURIComponent(EMAIL);
    let url;
    if (provider === "gmail") {
      url = "https://mail.google.com/mail/?view=cm&fs=1&to=" + to + "&su=" + subject + "&body=" + body;
      window.open(url, "_blank", "noopener,noreferrer");
      return;
    }
    if (provider === "outlook") {
      url = "https://outlook.office.com/mail/deeplink/compose?to=" + to + "&subject=" + subject + "&body=" + body;
      window.open(url, "_blank", "noopener,noreferrer");
      return;
    }
    const mailto = "mailto:" + EMAIL + "?subject=" + subject + "&body=" + body;
    window.open(mailto, "_blank");
  };
  const applyBlankTargets = (root = document) => {
    const anchors = [];
    if (root.nodeType === 1 && root.matches && root.matches('a[href]')) anchors.push(root);
    if (root.querySelectorAll) anchors.push(...root.querySelectorAll('a[href]'));
    if (root === document) anchors.push(...document.querySelectorAll('a[href]'));
    [...new Set(anchors)].forEach((a) => {
      const href = (a.getAttribute("href") || "").trim();
      if (!href || href.toLowerCase().startsWith("javascript:")) return;
      let url;
      try { url = new URL(href, location.href); } catch (_) { return; }
      // Solo abrir en otra pestaña los enlaces HTTP(S) que salen del dominio.
      // Los anclajes y las rutas internas deben permanecer en esta misma pestaña.
      if (url.protocol !== "http:" && url.protocol !== "https:") return;
      if (url.origin === location.origin) {
        if (a.target.toLowerCase() === "_blank") a.removeAttribute("target");
        return;
      }
      a.target = "_blank";
      const rel = new Set((a.getAttribute("rel") || "").split(/\s+/).filter(Boolean));
      rel.add("noopener");
      rel.add("noreferrer");
      a.rel = Array.from(rel).join(" ");
    });
  };

  const decorateWhatsapp = () => {
    applyBlankTargets();
    document.querySelectorAll('a[href*="wa.me/"]').forEach((a) => {
      const href = a.getAttribute("href") || "";
      if (!href.includes(PHONE)) return;
      try {
        const current = new URL(href);
        const msg = current.searchParams.get("text") || DEFAULT_WA;
        a.dataset.amsWhatsapp = msg;
        a.addEventListener("click", (event) => {
          event.preventDefault();
          openWhatsApp(a.dataset.amsWhatsapp || DEFAULT_WA);
        });
      } catch (_) {}
    });
  };
  window.AMSContact = { PHONE, EMAIL, openWhatsApp, openEmail };
  const animateInternalAnchors = () => {
    document.addEventListener("click", (event) => {
      if (event.defaultPrevented) return;
      const link = event.target.closest && event.target.closest('a[href]');
      if (!link || link.hasAttribute("data-payment-trigger")) return;

      const href = (link.getAttribute("href") || "").trim();
      if (!href || !href.includes("#")) return;

      let url;
      try { url = new URL(href, location.href); } catch (_) { return; }
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;

      let target;
      try { target = document.getElementById(decodeURIComponent(url.hash.slice(1))); } catch (_) { return; }
      if (!target) return;

      event.preventDefault();
      if (location.hash !== url.hash) history.pushState(null, "", url.hash);

      const startY = window.pageYOffset;
      const stickyNav = document.querySelector("nav, header[role='banner']");
      const navStyle = stickyNav ? window.getComputedStyle(stickyNav) : null;
      const navOffset = navStyle && (navStyle.position === "sticky" || navStyle.position === "fixed")
        ? stickyNav.getBoundingClientRect().height + 14
        : 18;
      const endY = target.getBoundingClientRect().top + startY - navOffset;
      const distance = endY - startY;
      const duration = 1200; // Aproximadamente el doble de una transición convencional.
      const startTime = performance.now();
      const easeInOutCubic = (p) => p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        window.scrollTo(0, endY);
        return;
      }

      const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        window.scrollTo(0, startY + distance * easeInOutCubic(progress));
        if (progress < 1) window.requestAnimationFrame(step);
      };
      window.requestAnimationFrame(step);
    });
  };

  const boot = () => {
    decorateWhatsapp();
    animateInternalAnchors();
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === 1) applyBlankTargets(node);
        });
      });
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();