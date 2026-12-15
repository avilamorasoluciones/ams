(() => {
  "use strict";

  const GTM_ID = "GTM-TGQ6ZDZQ";
  const GA4_ID = "G-Q140P121C3";
  const CONSENT_KEY = "ams-analytics-consent-v1";
  const AMS_WHATSAPP = "573052547072";
  const AMS_EMAIL = "equipo@avilamorasoluciones.com";
  const PROJECT_FORM_ID = "nrTBEJ1E3C";

  let choice = null;
  let containerRequested = false;

  try {
    choice = localStorage.getItem(CONSENT_KEY);
  } catch (_) {}

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () {
    window.dataLayer.push(arguments);
  };

  const hasAnalyticsConsent = () => choice === "accepted";

  const loadTagManager = () => {
    if (!hasAnalyticsConsent() || containerRequested) return;
    containerRequested = true;

    window["ga-disable-" + GA4_ID] = false;
    window.gtag("consent", "update", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });

    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtm.js?id=" + GTM_ID;
    script.dataset.amsGtm = "true";
    script.onerror = () => { containerRequested = false; };
    document.head.appendChild(script);
  };

  const updateConsent = (nextChoice) => {
    choice = nextChoice;
    try {
      localStorage.setItem(CONSENT_KEY, nextChoice);
    } catch (_) {}

    if (nextChoice === "accepted") {
      window["ga-disable-" + GA4_ID] = false;
      window.gtag("consent", "update", {
        analytics_storage: "granted",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied"
      });
      loadTagManager();
    } else {
      window["ga-disable-" + GA4_ID] = true;
      window.gtag("consent", "update", {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied"
      });
    }

    renderConsentState();
  };

  const track = (eventName, params = {}) => {
    if (!hasAnalyticsConsent() || typeof window.gtag !== "function") return;
    window.gtag("event", eventName, {
      ...params,
      page_path: location.pathname,
      page_title: document.title
    });
  };

  const getLinkSection = (link) => {
    const section = link.closest("section[id]");
    if (section) return section.id;
    if (link.closest("header, nav")) return "header";
    if (link.closest("footer")) return "footer";
    return "content";
  };

  const getLinkText = (element) =>
    (element.getAttribute("aria-label") || element.textContent || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 80);

  const trackContactClick = (event) => {
    const target = event.target;
    if (!target || typeof target.closest !== "function") return;

    const emailButton = target.closest('[onclick*="AMSContact.openEmail"]');
    if (emailButton) {
      const handler = emailButton.getAttribute("onclick") || "";
      const provider = handler.includes("'gmail'") ? "gmail" :
        handler.includes("'outlook'") ? "outlook" : "default";
      track("email_click", {
        contact_method: "email",
        email_provider: provider,
        link_text: getLinkText(emailButton),
        link_section: getLinkSection(emailButton)
      });
      return;
    }

    const link = target.closest("a[href]");
    if (!link) return;

    const href = (link.getAttribute("href") || "").trim();
    if (!href) return;

    if (href.toLowerCase().startsWith("mailto:")) {
      let recipient = "";
      try {
        recipient = decodeURIComponent(href.slice(7).split("?")[0]).toLowerCase();
      } catch (_) {}
      if (recipient !== AMS_EMAIL) return;
      track("email_click", {
        contact_method: "email",
        link_text: getLinkText(link),
        link_section: getLinkSection(link)
      });
      return;
    }

    if (href.toLowerCase().startsWith("tel:")) {
      const number = href.slice(4).replace(/\D/g, "");
      if (!number.endsWith(AMS_WHATSAPP)) return;
      track("phone_click", {
        contact_method: "phone",
        link_text: getLinkText(link),
        link_section: getLinkSection(link)
      });
      return;
    }

    let url;
    try {
      url = new URL(href, location.href);
    } catch (_) {
      return;
    }

    const host = url.hostname.toLowerCase();
    if (host === "wa.me" || host.endsWith(".wa.me") || host === "api.whatsapp.com") {
      const number = host === "api.whatsapp.com"
        ? (url.searchParams.get("phone") || "").replace(/\D/g, "")
        : url.pathname.replace(/\D/g, "");
      if (number !== AMS_WHATSAPP) return;
      track("whatsapp_click", {
        contact_method: "whatsapp",
        link_text: getLinkText(link),
        link_section: getLinkSection(link)
      });
      return;
    }

    if (
      (host === "forms.cloud.microsoft" || host === "forms.office.com" || host === "forms.microsoft.com") &&
      url.pathname.includes(PROJECT_FORM_ID)
    ) {
      track("project_form_open", {
        contact_method: "microsoft_forms",
        link_text: getLinkText(link),
        link_section: getLinkSection(link)
      });
    }
  };

  const addStyles = () => {
    if (document.getElementById("ams-consent-styles")) return;
    const style = document.createElement("style");
    style.id = "ams-consent-styles";
    style.textContent = [
      "#ams-consent-root[hidden],#ams-consent-manager[hidden]{display:none!important}",
      "#ams-consent-root{position:fixed;z-index:2147483000;left:16px;right:16px;bottom:16px;display:flex;justify-content:center;font-family:inherit}",
      "#ams-consent-root .ams-consent-card{box-sizing:border-box;width:min(100%,760px);padding:18px 20px;border:1px solid rgba(148,163,184,.3);border-radius:18px;background:rgba(15,23,42,.97);color:#f8fafc;box-shadow:0 18px 60px rgba(0,0,0,.35);backdrop-filter:blur(18px)}",
      "#ams-consent-root .ams-consent-title{display:block;margin:0 0 6px;font-size:1rem;font-weight:750}",
      "#ams-consent-root p{margin:0;color:#cbd5e1;font-size:.88rem;line-height:1.55}",
      "#ams-consent-root a{display:inline-block;margin-top:8px;color:#93c5fd;font-size:.82rem;text-decoration:underline}",
      "#ams-consent-root .ams-consent-actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:14px}",
      "#ams-consent-root button,#ams-consent-manager{min-height:42px;padding:9px 14px;border:1px solid rgba(148,163,184,.35);border-radius:11px;font:inherit;font-size:.84rem;font-weight:700;cursor:pointer}",
      "#ams-consent-root [data-ams-consent=reject]{background:transparent;color:#e2e8f0}",
      "#ams-consent-root [data-ams-consent=accept]{border-color:#2563eb;background:#2563eb;color:white}",
      "#ams-consent-manager{position:fixed;z-index:2147482999;right:14px;bottom:14px;background:rgba(15,23,42,.94);color:#e2e8f0;box-shadow:0 5px 20px rgba(0,0,0,.22);backdrop-filter:blur(12px)}",
      "@media(max-width:560px){#ams-consent-root{left:10px;right:10px;bottom:10px}#ams-consent-root .ams-consent-card{padding:15px;border-radius:15px}#ams-consent-root .ams-consent-actions{display:grid;grid-template-columns:1fr 1fr}#ams-consent-root button{padding:9px 8px;font-size:.78rem}#ams-consent-manager{right:10px;bottom:10px}}",
      "@media(prefers-color-scheme:light){#ams-consent-root .ams-consent-card{background:rgba(255,255,255,.98);color:#0f172a}#ams-consent-root p{color:#475569}#ams-consent-root [data-ams-consent=reject]{color:#334155}#ams-consent-manager{background:rgba(255,255,255,.96);color:#0f172a}}"
    ].join("\n");
    document.head.appendChild(style);
  };

  let consentRoot;
  let managerButton;

  const renderConsentState = () => {
    if (!consentRoot || !managerButton) return;
    const undecided = choice !== "accepted" && choice !== "rejected";
    consentRoot.hidden = !undecided;
    managerButton.hidden = undecided;
  };

  const createConsentUI = () => {
    if (document.getElementById("ams-consent-root")) return;
    addStyles();

    consentRoot = document.createElement("div");
    consentRoot.id = "ams-consent-root";
    consentRoot.innerHTML =
      '<section class="ams-consent-card" role="dialog" aria-modal="false" aria-labelledby="ams-consent-title">' +
        '<strong class="ams-consent-title" id="ams-consent-title">Tu privacidad importa</strong>' +
        '<p>AMS utiliza Google Analytics 4 para conocer cómo se usa el sitio y mejorar sus servicios. La analítica solo se activa si la aceptas. No usamos estos datos para publicidad personalizada. Puedes rechazarla o cambiar tu elección cuando quieras.</p>' +
        '<a href="/legal/cookies.html">Leer la política de cookies</a>' +
        '<div class="ams-consent-actions">' +
          '<button type="button" data-ams-consent="reject">Rechazar analítica</button>' +
          '<button type="button" data-ams-consent="accept">Aceptar analítica</button>' +
        '</div>' +
      '</section>';

    managerButton = document.createElement("button");
    managerButton.id = "ams-consent-manager";
    managerButton.type = "button";
    managerButton.textContent = "Preferencias de cookies";
    managerButton.setAttribute("aria-label", "Cambiar preferencias de cookies y analítica");

    document.body.append(consentRoot, managerButton);

    consentRoot.addEventListener("click", (event) => {
      const button = event.target.closest("[data-ams-consent]");
      if (!button) return;
      updateConsent(button.getAttribute("data-ams-consent") === "accept" ? "accepted" : "rejected");
    });

    managerButton.addEventListener("click", () => {
      consentRoot.hidden = false;
      managerButton.hidden = true;
      const firstButton = consentRoot.querySelector('[data-ams-consent="reject"]');
      if (firstButton) firstButton.focus();
    });

    renderConsentState();
  };

  const init = () => {
    createConsentUI();
    document.addEventListener("click", trackContactClick, true);

    if (hasAnalyticsConsent()) {
      window["ga-disable-" + GA4_ID] = false;
      loadTagManager();
    } else {
      window["ga-disable-" + GA4_ID] = true;
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
