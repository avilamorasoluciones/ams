/* PQR de Avila Mora Soluciones: prepara la solicitud para envío por WhatsApp. */
(() => {
  "use strict";

  const modal = document.getElementById("amsPqrModal");
  const form = document.getElementById("amsPqrForm");
  if (!modal || !form) return;

  const openers = Array.from(document.querySelectorAll("[data-ams-pqr-open]"));
  const closers = Array.from(modal.querySelectorAll("[data-ams-pqr-close]"));
  const dialog = modal.querySelector(".ams-pqr-dialog");
  const firstField = document.getElementById("amsPqrType");
  const description = document.getElementById("amsPqrDescription");
  const counter = document.getElementById("amsPqrDescriptionCount");
  const status = document.getElementById("amsPqrStatus");
  const fallback = document.getElementById("amsPqrWhatsappFallback");
  const submitButton = document.getElementById("amsPqrSubmit");
  let lastFocused = null;

  const focusableSelector = [
    "a[href]:not([aria-hidden='true'])",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])"
  ].join(",");

  const updateCounter = () => {
    if (counter && description) counter.textContent = String(description.value.length) + "/3000";
  };

  const openModal = (event) => {
    if (event) event.preventDefault();
    lastFocused = document.activeElement;
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    openers.forEach((trigger) => trigger.setAttribute("aria-expanded", "true"));
    if (status) { status.hidden = true; status.textContent = ""; }
    if (fallback) fallback.hidden = true;
    if (submitButton) {
      submitButton.innerHTML = '<i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Continuar a WhatsApp';
      submitButton.setAttribute("aria-label", "Continuar a WhatsApp con el resumen de la PQR");
    }
    document.body.classList.add("ams-pqr-open");
    window.setTimeout(() => {
      if (firstField) firstField.focus();
      else if (dialog) dialog.focus();
    }, 0);
  };

  const closeModal = () => {
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    openers.forEach((trigger) => trigger.setAttribute("aria-expanded", "false"));
    document.body.classList.remove("ams-pqr-open");
    if (lastFocused && typeof lastFocused.focus === "function") {
      window.setTimeout(() => lastFocused.focus(), 0);
    }
  };

  openers.forEach((trigger) => trigger.addEventListener("click", openModal));
  closers.forEach((trigger) => trigger.addEventListener("click", closeModal));

  modal.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeModal();
      return;
    }
    if (event.key !== "Tab") return;

    const focusable = Array.from(modal.querySelectorAll(focusableSelector))
      .filter((element) => !element.hidden && element.getClientRects().length > 0);
    if (!focusable.length) {
      event.preventDefault();
      if (dialog) dialog.focus();
      return;
    }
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

  if (description) {
    description.addEventListener("input", updateCounter);
    updateCounter();
  }

  const value = (data, key) => String(data.get(key) || "").trim();
  const preparedAt = () => {
    try {
      return new Intl.DateTimeFormat("es-CO", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "America/Bogota"
      }).format(new Date());
    } catch (_) {
      return new Date().toISOString();
    }
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const lines = [
      "SOLICITUD PQR — AVILA MORA SOLUCIONES (AMS)",
      "Fecha y hora de preparación: " + preparedAt() + " (hora de Colombia)",
      "",
      "TIPO DE SOLICITUD",
      "Clasificación: " + value(data, "requestType"),
      "Tema: " + value(data, "topic"),
      "Asunto: " + value(data, "subject"),
      "",
      "DATOS DEL SOLICITANTE",
      "Nombre: " + value(data, "fullName"),
      "Empresa: " + (value(data, "company") || "No indicado"),
      "Correo: " + value(data, "email"),
      "Teléfono de contacto: " + (value(data, "phone") || "No indicado"),
      "",
      "DATOS DEL SERVICIO",
      "Servicio / referencia: " + (value(data, "serviceReference") || "No indicado"),
      "Dominio o página web: " + (value(data, "domain") || "No aplica / no indicado"),
      "Fecha del hecho: " + (value(data, "eventDate") || "No indicada"),
      "¿Había una solicitud anterior?: " + (value(data, "previousRequest") || "No indicado"),
      "Radicado anterior: " + (value(data, "previousReference") || "No indicado"),
      "",
      "DESCRIPCIÓN DE LOS HECHOS",
      value(data, "description"),
      "",
      "SOLUCIÓN O RESPUESTA SOLICITADA",
      value(data, "requestedSolution"),
      "",
      "SOPORTES / EVIDENCIAS",
      value(data, "evidence") || "No indicados. Si existen archivos, los adjuntaré directamente en WhatsApp.",
      "",
      "Declaro que la información suministrada es correcta y autorizo su tratamiento para gestionar y responder esta solicitud, conforme a la Política de Privacidad de AMS.",
      "Solicito confirmación de recepción, número de radicado con fecha y hora y mecanismo para consultar el seguimiento.",
      "",
      "Este mensaje fue preparado desde el formulario PQR de avilamorasoluciones.com. La solicitud se envía únicamente cuando pulse Enviar en WhatsApp."
    ];

    const whatsappUrl = "https://wa.me/573052547072?text=" + encodeURIComponent(lines.join("\n"));
    if (fallback) {
      fallback.href = whatsappUrl;
      fallback.hidden = false;
    }
    if (status) {
      status.hidden = false;
      status.textContent = "Tu resumen está preparado. Se abrirá WhatsApp para que revises la información y pulses «Enviar». Cuando AMS reciba el mensaje, registrará la solicitud y te comunicará el número de radicado, la fecha y hora de recepción y el mecanismo de seguimiento.";
    }
    if (submitButton) {
      submitButton.innerHTML = '<i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Abrir WhatsApp nuevamente';
      submitButton.setAttribute("aria-label", "Abrir WhatsApp con el resumen de la PQR");
    }

    const whatsappWindow = window.open(whatsappUrl, "_blank");
    if (whatsappWindow) {
      try { whatsappWindow.opener = null; } catch (_) {}
    }
  });
})();