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
  const referenceBox = document.getElementById("amsPqrGeneratedReference");
  const referenceValue = document.getElementById("amsPqrGeneratedReferenceValue");
  let lastFocused = null;
  let preparedSignature = "";
  let preparedReference = "";
  let preparedTime = "";
  let preparedWhatsappUrl = "";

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
    if (referenceBox) referenceBox.hidden = Boolean(!preparedReference);
    if (referenceValue) referenceValue.textContent = preparedReference;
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

  const createReference = () => {
    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Bogota",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(now);
    const dateParts = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    const dateCode = dateParts.year + dateParts.month + dateParts.day;

    let randomHex = "";
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      randomHex = window.crypto.randomUUID().replace(/-/g, "");
    } else if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      const bytes = new Uint8Array(16);
      window.crypto.getRandomValues(bytes);
      randomHex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    } else {
      randomHex = Array.from({ length: 32 }, () =>
        Math.floor(Math.random() * 16).toString(16)
      ).join("");
    }

    return "AMS-PQR-" + dateCode + "-" + randomHex.toUpperCase();
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const signature = JSON.stringify(Array.from(data.entries()));
    if (!preparedReference || signature !== preparedSignature) {
      preparedSignature = signature;
      preparedReference = createReference();
      preparedTime = preparedAt();
      if (referenceValue) referenceValue.textContent = preparedReference;
    }
    if (referenceBox) referenceBox.hidden = false;

    const lines = [
      "SOLICITUD PQR — AVILA MORA SOLUCIONES (AMS)",
      "Código de referencia PQR: " + preparedReference,
      "Fecha y hora de preparación: " + preparedTime + " (hora de Colombia; no equivale a la recepción efectiva)",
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
      "Solicito confirmación de recepción, fecha y hora efectiva de radicación y el mecanismo para consultar el seguimiento.",
      "",
      "Este código permite identificar la solicitud. La radicación y su fecha y hora efectivas se confirman cuando AMS recibe este mensaje en WhatsApp. La fecha de preparación del formulario no sustituye la hora de recepción."
    ];

    preparedWhatsappUrl = "https://wa.me/573052547072?text=" + encodeURIComponent(lines.join("\n"));
    if (fallback) {
      fallback.href = preparedWhatsappUrl;
      fallback.hidden = false;
    }
    if (status) {
      status.hidden = false;
      status.textContent = "Código generado: " + preparedReference + ". Se abrirá WhatsApp con este código y el resumen. Pulsa «Enviar» para presentar la PQR. Cuando AMS reciba el mensaje, confirmará la fecha y hora efectiva de recepción y el seguimiento.";
    }
    if (submitButton) {
      submitButton.innerHTML = '<i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Abrir WhatsApp';
      submitButton.setAttribute("aria-label", "Abrir WhatsApp con el código y resumen de la PQR");
    }

    const whatsappWindow = window.open(preparedWhatsappUrl, "_blank");
    if (whatsappWindow) {
      try { whatsappWindow.opener = null; } catch (_) {}
    }
  });
})();