const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const aosDesktop = window.matchMedia("(min-width: 741px)").matches;

function initAOS() {
  if (prefersReduced || !aosDesktop || !window.AOS) {
    document.documentElement.classList.remove("aos-ready");
    return;
  }

  AOS.init({
    duration: 980,
    easing: "ease-out-cubic",
    once: true,
    offset: 90,
    anchorPlacement: "top-bottom"
  });

  document.documentElement.classList.add("aos-ready");
  window.setTimeout(() => AOS.refreshHard(), 60);
}

const tryInitAOS = () => {
  if (!aosDesktop || !window.AOS) return false;
  try {
    initAOS();
    return true;
  } catch (e) {
    document.documentElement.classList.remove("aos-ready");
    console.warn("AOS falló, se mostrará sin animaciones:", e);
    return false;
  }
};

if (aosDesktop && !prefersReduced) {
  if (!tryInitAOS()) {
    window.addEventListener("ams-aos-ready", tryInitAOS, { once: true });
  }
}

let aosRefreshTimer = 0;
const queueAOSRefresh = () => {
  if (!aosDesktop || !window.AOS || prefersReduced) return;
  window.clearTimeout(aosRefreshTimer);
  aosRefreshTimer = window.setTimeout(() => {
    try { AOS.refreshHard(); } catch (_) {}
  }, 160);
};

window.addEventListener("load", queueAOSRefresh, { once: true });
window.addEventListener("resize", queueAOSRefresh, { passive: true });
window.addEventListener("orientationchange", queueAOSRefresh, { passive: true });

if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", queueAOSRefresh, { passive: true });
}

const nav = document.getElementById("nav");
const toTop = document.getElementById("toTop");

window.addEventListener("scroll", () => {
  nav.classList.toggle("compact", window.scrollY > 40);
  toTop.classList.toggle("show", window.scrollY > 600);
});

toTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
});

const menuBtn = document.getElementById("menuBtn");
const mobilePanel = document.getElementById("mobilePanel");

const closeMobile = (restoreFocus = false) => {
  mobilePanel.classList.remove("open");
  mobilePanel.setAttribute("aria-hidden", "true");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.setAttribute("aria-label", "Abrir menú");
  document.body.classList.remove("menu-open");
  if (restoreFocus) menuBtn.focus();
};

menuBtn.addEventListener("click", () => {
  const isOpen = mobilePanel.classList.toggle("open");
  mobilePanel.setAttribute("aria-hidden", String(!isOpen));
  menuBtn.setAttribute("aria-expanded", String(isOpen));
  menuBtn.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
  document.body.classList.toggle("menu-open", isOpen);
  if (isOpen) mobilePanel.querySelector("a[href]")?.focus();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && mobilePanel.classList.contains("open")) {
    closeMobile(true);
  }
});

document.addEventListener("click", (e) => {
  const clickedInside = mobilePanel.contains(e.target) || menuBtn.contains(e.target);
  if (!clickedInside) closeMobile();
});

const navLinks = Array.from(document.querySelectorAll("#navLinks a"));

const allMenuLinks = Array.from(document.querySelectorAll('a[href^="#"]'));

const getNavOffset = () => {
  const isCompact = nav.classList.contains("compact");
  return (isCompact ? 72 : 88) + 14;
};

let activeScrollFrame = 0;
const smoothScrollTo = (target) => {
  if (activeScrollFrame) window.cancelAnimationFrame(activeScrollFrame);

  const startY = window.pageYOffset;
  const endY = target.getBoundingClientRect().top + startY - getNavOffset();
  if (prefersReduced) {
    window.scrollTo({ top: endY, behavior: "instant" });
    return;
  }

  const distance = endY - startY;
  const duration = 2000;
  const startTime = performance.now();
  const easeOutCubic = (p) => 1 - Math.pow(1 - p, 3);
  const root = document.documentElement;
  const previousScrollBehavior = root.style.scrollBehavior;

  root.style.scrollBehavior = "auto";

  const step = (now) => {
    const progress = Math.min((now - startTime) / duration, 1);
    window.scrollTo(0, startY + distance * easeOutCubic(progress));
    if (progress < 1) {
      activeScrollFrame = window.requestAnimationFrame(step);
    } else {
      activeScrollFrame = 0;
      root.style.scrollBehavior = previousScrollBehavior;
    }
  };

  step(startTime);
};

const replayAOSForSection = (sectionEl) => {
  if (prefersReduced || !window.AOS) return;
  sectionEl.querySelectorAll("[data-aos]").forEach((el) => el.classList.remove("aos-animate"));
  AOS.refreshHard();
};

allMenuLinks.forEach((a) => {
  a.addEventListener("click", (e) => {
    const href = a.getAttribute("href") || "";
    if (!href.startsWith("#")) return;

    const target = document.querySelector(href);
    if (!target) return;

    e.preventDefault();
    closeMobile();
    smoothScrollTo(target);
    if (!target.matches("a[href], button, input, select, textarea, [tabindex]")) {
      target.setAttribute("tabindex", "-1");
    }
    target.focus({ preventScroll: true });

    setTimeout(() => replayAOSForSection(target), prefersReduced ? 0 : 2020);
  });
});

const sections = ["inicio", "sistemas", "servicios", "planes", "gestion", "portafolio", "recursos", "proceso", "faq", "contacto"]
  .map((id) => document.getElementById(id))
  .filter(Boolean);

const setActive = (id) => {
  const updateLink = (a) => {
    const isActive = (a.getAttribute("href") || "") === "#" + id;
    a.classList.toggle("active", isActive);
    if (isActive) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  };

  navLinks.forEach(updateLink);
  document.querySelectorAll("#mobilePanel .menu-group-links a").forEach(updateLink);
};

let scrollSpyTick = false;

const updateActiveSection = () => {
  const marker = window.scrollY + getNavOffset() + 40;
  let current = sections[0]?.id || "inicio";

  sections.forEach((section) => {
    if (section.offsetTop <= marker) current = section.id;
  });

  setActive(current);
  scrollSpyTick = false;
};

const queueActiveSectionUpdate = () => {
  if (scrollSpyTick) return;
  scrollSpyTick = true;
  window.requestAnimationFrame(updateActiveSection);
};

window.addEventListener("scroll", queueActiveSectionUpdate, { passive: true });
window.addEventListener("resize", queueActiveSectionUpdate);
window.addEventListener("load", queueActiveSectionUpdate, { once: true });
setActive("inicio");

(() => {
  if (!window.matchMedia("(max-width: 740px)").matches) return;

  const initCarousels = () => {
    const carouselSelectors = [
      ".services-grid",
      ".demos-grid",
      ".portfolio-grid",
      ".process",
      ".grid-2",
      ".ams-resource-grid"
    ];

    const carousels = document.querySelectorAll(carouselSelectors.join(","));
    if (!carousels.length) return;

    carousels.forEach((carousel) => {
      let settleTimer = 0;
      let userGesture = false;

      const items = () => Array.from(carousel.children).filter((el) => el.offsetWidth > 0);
      const hasOverflow = () => carousel.scrollWidth > carousel.clientWidth + 8;
      const hideHint = () => carousel.classList.add("carousel-used");

      const centerNearestCard = (behavior = "smooth") => {
        const list = items();
        if (!list.length || !hasOverflow()) return;

        const viewportCenter = carousel.scrollLeft + carousel.clientWidth / 2;
        let nearest = list[0];
        let nearestDistance = Infinity;

        list.forEach((item) => {
          const center = item.offsetLeft + item.offsetWidth / 2;
          const distance = Math.abs(center - viewportCenter);
          if (distance < nearestDistance) {
            nearestDistance = distance;
            nearest = item;
          }
        });

        const target = nearest.offsetLeft - (carousel.clientWidth - nearest.offsetWidth) / 2;
        carousel.scrollTo({ left: Math.max(0, target), behavior });
        userGesture = false;
      };

      const scheduleSettle = () => {
        window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(() => centerNearestCard("smooth"), 120);
      };

      const startGesture = () => {
        userGesture = true;
        hideHint();
      };

      carousel.addEventListener("pointerdown", startGesture, { passive: true });
      carousel.addEventListener("touchstart", startGesture, { passive: true });
      carousel.addEventListener("wheel", startGesture, { passive: true });

      carousel.addEventListener("scroll", () => {
        if (!userGesture) return;
        scheduleSettle();
      }, { passive: true });

      carousel.addEventListener("touchend", scheduleSettle, { passive: true });
      carousel.addEventListener("pointerup", scheduleSettle, { passive: true });
      carousel.addEventListener("pointercancel", scheduleSettle, { passive: true });

      if (hasOverflow()) {
        window.requestAnimationFrame(() => centerNearestCard("auto"));
      }

      window.addEventListener("resize", () => {
        if (!hasOverflow()) return;
        window.requestAnimationFrame(() => centerNearestCard("auto"));
      }, { passive: true });
    });
  };

  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(initCarousels, { timeout: 1200 });
  } else {
    window.setTimeout(initCarousels, 700);
  }
})();

const THEME_KEY = "ams-theme-preference";
const themeColorMeta = document.querySelector('meta[name="theme-color"]');

function getAutoTheme() {
  return "dark";
}

function applyTheme(theme) {
  const isLight = theme === "light";
  const hasLight = document.body.classList.contains("light-theme");
  if (hasLight !== isLight) document.body.classList.toggle("light-theme", isLight);

  const desiredScheme = isLight ? "light" : "dark";
  if (document.documentElement.style.colorScheme !== desiredScheme) {
    document.documentElement.style.colorScheme = desiredScheme;
  }

  const themeLabel = isLight ? "Cambiar a tema oscuro" : "Cambiar a tema claro";
  document.querySelectorAll("#themeToggle, #themeToggleMobile").forEach((toggle) => {
    toggle.title = themeLabel;
    toggle.dataset.tooltip = themeLabel;
    toggle.setAttribute("aria-label", themeLabel);
  });

  const desiredBackground = isLight ? "#f1f5f9" : "#0f172a";
  if (document.documentElement.style.backgroundColor !== desiredBackground) {
    document.documentElement.style.backgroundColor = desiredBackground;
  }

  if (themeColorMeta && themeColorMeta.getAttribute("content") !== desiredBackground) {
    themeColorMeta.setAttribute("content", desiredBackground);
  }
}

function initTheme() {
  let savedTheme = null;
  try { savedTheme = localStorage.getItem(THEME_KEY); } catch {}
  applyTheme(savedTheme || getAutoTheme());
}

window.addEventListener("storage", (event) => {
  if (event.key === THEME_KEY && (event.newValue === "light" || event.newValue === "dark")) {
    applyTheme(event.newValue);
  }
});

const themeToggles = [
  document.getElementById("themeToggle"),
  document.getElementById("themeToggleMobile")
].filter(Boolean);

const MOTION_KEY = "ams-motion-preference";
const motionToggles = Array.from(document.querySelectorAll("[data-motion-toggle]"));

function setMotionEnabled(enabled, persist = false) {
  document.documentElement.classList.toggle("ams-motion-paused", !enabled);
  document.documentElement.classList.toggle("ams-motion-enabled", enabled);
  motionToggles.forEach((toggle) => {
    const icon = toggle.querySelector("i");
    const label = enabled ? "Detener animaciones" : "Activar animaciones";
    toggle.title = label;
    toggle.dataset.tooltip = label;
    toggle.setAttribute("aria-label", label);
    toggle.setAttribute("aria-pressed", enabled ? "true" : "false");
    if (icon) {
      icon.classList.toggle("fa-ban", enabled);
      icon.classList.toggle("fa-circle-play", !enabled);
    }
  });
  if (persist) {
    try { localStorage.setItem(MOTION_KEY, enabled ? "on" : "off"); } catch {}
  }
}

let savedMotion = null;
try { savedMotion = localStorage.getItem(MOTION_KEY); } catch {}
const initialMotionEnabled = savedMotion === "on"
  ? true
  : savedMotion === "off"
    ? false
    : !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
setMotionEnabled(initialMotionEnabled);

motionToggles.forEach((toggle) => {
  toggle.addEventListener("click", () => {
    const currentlyEnabled = !document.documentElement.classList.contains("ams-motion-paused");
    setMotionEnabled(!currentlyEnabled, true);
  });
});

themeToggles.forEach((toggle) => {
  toggle.addEventListener("click", () => {
    const nextTheme = document.body.classList.contains("light-theme") ? "dark" : "light";
    try { localStorage.setItem(THEME_KEY, nextTheme); } catch {}
    applyTheme(nextTheme);
  });
});

initTheme();

(() => {
  const modal = document.getElementById("paymentModal");
  if (!modal) return;

  const triggers = Array.from(document.querySelectorAll("[data-payment-trigger]"));
  const closers = Array.from(modal.querySelectorAll("[data-payment-close]"));
  const checkout = modal.querySelector(".payment-modal-action");
  let lastFocused = null;

  const closePaymentModal = () => {
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("payment-modal-open");
    if (lastFocused && typeof lastFocused.focus === "function") {
      window.setTimeout(() => lastFocused.focus(), 0);
    }
  };

  const openPaymentModal = (event) => {
    event.preventDefault();
    const fromMenu = Boolean(event.currentTarget.closest("#mobilePanel"));
    lastFocused = fromMenu ? menuBtn : event.currentTarget;
    closeMobile();
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("payment-modal-open");
    window.setTimeout(() => {
      const closeButton = modal.querySelector(".payment-modal-close");
      if (closeButton) closeButton.focus();
    }, 0);
  };

  triggers.forEach((trigger) => trigger.addEventListener("click", openPaymentModal));
  closers.forEach((close) => close.addEventListener("click", closePaymentModal));

  modal.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closePaymentModal();
      return;
    }

    if (event.key !== "Tab") return;

    const focusable = Array.from(modal.querySelectorAll(
      'button:not([disabled]), a[href]:not([disabled])'
    )).filter((el) => !el.closest("[hidden]"));

    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  if (checkout) {
    checkout.addEventListener("click", () => {
      window.setTimeout(closePaymentModal, 80);
    });
  }
})();
