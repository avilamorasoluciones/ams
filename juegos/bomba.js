const BombaGame = (() => {
  const STORAGE_USED = "ams_bomba_used_categories_v1";
  let usedCategories = [];
  let pool = [];
  let bombTimer = null;
  let tickInterval = null;
  let roundEndsAt = 0;
  let timeRemaining = 0;
  let roundTotalTime = 0;
  let halfWarningPlayed = false;
  let nextCategoryChangeAt = 0;
  let roundExploded = false;
  let cancelReturnScreen = "b-scr-lobby";
  let cancelRemainingMs = 0;
  let cancelCategoryRemainingMs = 0;
  let categorySoundUntil = 0;
  let lastSavedElapsedSecond = -1;

  function saveSession(screen = document.querySelector(".im-screen.active")?.id || "b-scr-lobby") {
    window.GameSession?.save("bomba", { pool, word: $("b-txtWord")?.textContent || "", screen, timeRemaining, roundEndsAt, roundTotalTime, halfWarningPlayed, nextCategoryChangeAt });
  }

  function $(id) { return document.getElementById(id); }

  function renderBombIcon() {
    const bombEmoji = $("b-bombEmoji");
    if (!bombEmoji) return;
    bombEmoji.innerHTML = window.uiIcon("bomb");
    bombEmoji.style.transform = "scale(1)";
  }

  function normalizeCategory(word) { return String(word || "").trim().toLocaleLowerCase("es"); }

  function loadUsedCategories() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_USED) || "[]");
      usedCategories = Array.isArray(stored) ? [...new Set(stored.map(normalizeCategory).filter(Boolean))] : [];
    } catch { usedCategories = []; }
    renderUsage();
  }

  function saveUsedCategories() {
    usedCategories = [...new Set(usedCategories.map(normalizeCategory).filter(Boolean))];
    try { localStorage.setItem(STORAGE_USED, JSON.stringify(usedCategories)); } catch {}
    renderUsage();
  }

  function markCategoryUsed(word) {
    const normalized = normalizeCategory(word);
    if (!normalized || usedCategories.includes(normalized)) return;
    usedCategories.push(normalized);
    saveUsedCategories();
  }

  function getUsageStats() {
    const all = [];
    const seen = new Set();
    (Array.isArray(DB_BOMBA) ? DB_BOMBA : []).forEach(label => {
      const key = normalizeCategory(label);
      if (!key || seen.has(key)) return;
      seen.add(key);
      all.push({ key, label: String(label) });
    });
    const knownUsed = usedCategories.filter(word => seen.has(word));
    return { total: all.length, used: knownUsed.length, available: Math.max(0, all.length - knownUsed.length), all, knownUsed };
  }

  function renderUsage() {
    const stats = getUsageStats();
    const count = $("b-usageCount");
    const details = $("b-usageDetails");
    const toggle = $("b-btnUsageView");
    if (count) count.textContent = `${stats.used} de ${stats.total} categorías utilizadas · ${stats.available} disponibles`;
    if (details && !details.hidden) {
      details.innerHTML = stats.all.map(category => {
        const used = stats.knownUsed.includes(category.key);
        return `<div class="bomba-usage-row"><span>${window.Utils.escapeHTML(category.label)}</span><strong class="${used ? "is-used" : "is-available"}">${used ? "Utilizada" : "Disponible"}</strong></div>`;
      }).join("");
    }
    if (toggle) toggle.setAttribute("aria-expanded", String(Boolean(details && !details.hidden)));
  }

  function toggleUsage() {
    const details = $("b-usageDetails");
    const button = $("b-btnUsageView");
    if (!details) return;
    details.hidden = !details.hidden;
    if (button) {
      button.setAttribute("aria-expanded", String(!details.hidden));
      button.innerHTML = `${window.uiIcon("database")}<span>${details.hidden ? "Ver uso de categorías" : "Ocultar uso de categorías"}</span>`;
    }
    renderUsage();
  }

  function resetUsage() {
    const stats = getUsageStats();
    if (!stats.used) return;
    if (!confirm(`¿Restablecer el historial de categorías? Se liberarán las ${stats.used} categorías utilizadas en este dispositivo.`)) return;
    usedCategories = [];
    saveUsedCategories();
    window.emitSound(560, 0.1, "triangle");
  }

  function setCurrentWord(word) {
    const value = String(word || "");
    markCategoryUsed(value);
    const main = $("b-txtWord");
    if (main) main.textContent = value;
  }

  let cancelScreenId = "";
  let cancelButtonId = "";

  function mountCancelScreen(screenId, buttonId) {
    const screen = $(screenId);
    if (!screen) return;
    cancelScreenId = screenId;
    cancelButtonId = buttonId;
    const cancelButton = $(buttonId);
    if (cancelButton) cancelButton.hidden = true;
    changeScreen(screenId);
  }

  function restoreCancelScreen() {
    const cancelButton = $(cancelButtonId);
    if (cancelButton) cancelButton.hidden = false;
    cancelScreenId = "";
    cancelButtonId = "";
  }

  function changeScreen(id) {
    document.querySelectorAll(".im-screen").forEach(s => s.classList.remove("active"));
    $(id).classList.add("active");
    document.body.classList.toggle("playing", id !== "b-scr-lobby");
    saveSession(id);
  }

  function startGame() {

    const stats = getUsageStats();
    const remaining = stats.all.filter(category => !stats.knownUsed.includes(category.key)).map(category => category.label);
    if (!remaining.length) {
      alert("Se utilizaron todas las categorías. Abre «Ver uso de categorías» y restablece el historial para comenzar un nuevo ciclo.");
      return;
    }
    const shuffled = window.Utils.shuffleArray([...remaining]);

    pool = shuffled;
    if (pool.length === 0) return alert("Error al cargar las palabras");

    nextRound();
  }

  function playHalfwayWarning() {
    if (halfWarningPlayed) return;
    halfWarningPlayed = true;

    const sirenSteps = [
      [700, 0.16], [1050, 0.16], [700, 0.16], [1050, 0.16],
      [700, 0.16], [1050, 0.16], [700, 0.16], [1050, 0.16]
    ];

    sirenSteps.forEach(([frequency, duration], index) => {
      setTimeout(() => window.emitSound(frequency, duration, "sawtooth", 0.65), index * 180);
    });

    saveSession("b-scr-game");
  }

  function scheduleCategoryChange(remainingMs = roundTotalTime) {
    const remaining = Math.max(0, Number(remainingMs) || 0);
    if (remaining <= 18000 || pool.length === 0) {
      nextCategoryChangeAt = 0;
      return;
    }

    const minDelay = Math.min(10000, remaining * 0.28);
    const maxDelay = Math.min(30000, remaining * 0.52);
    const delay = minDelay + Math.random() * Math.max(0, maxDelay - minDelay);
    nextCategoryChangeAt = Date.now() + delay;
  }

  function playCategoryChangeSound() {
    // Three clearly separated rising notes, distinct from the regular bomb ticks.
    categorySoundUntil = Date.now() + 850;
    const notes = [
      [740, 0.12, 0],
      [988, 0.12, 190],
      [1318, 0.22, 390]
    ];
    notes.forEach(([frequency, duration, delay]) => {
      setTimeout(() => {
        if (document.hidden || !document.body.contains($("b-txtWord"))) return;
        window.emitSound(frequency, duration, "sine", 0.72);
      }, delay);
    });
  }

  function changeCategoryAutomatically() {
    if (pool.length === 0) {
      nextCategoryChangeAt = 0;
      return;
    }

    setCurrentWord(pool.pop());
    playCategoryChangeSound();
    nextCategoryChangeAt = 0;
    scheduleCategoryChange(Math.max(0, roundEndsAt - Date.now()));
    saveSession("b-scr-game");
  }

  function startTicks(totalTime) {
    lastSavedElapsedSecond = -1;
    const bombEmoji = $("b-bombEmoji");

    tickInterval = setInterval(() => {
      const remaining = Math.max(0, roundEndsAt - Date.now());
      timeRemaining = remaining;
      const elapsed = Math.max(0, totalTime - remaining);

      if (!halfWarningPlayed && roundTotalTime > 0 && remaining <= roundTotalTime / 2) {
        playHalfwayWarning();
      }

      if (remaining <= 0) {
        clearInterval(tickInterval);
        tickInterval = null;
        clearTimeout(bombTimer);
        timeRemaining = 0;
        explode();
        return;
      }

      if (nextCategoryChangeAt > 0 && Date.now() >= nextCategoryChangeAt) {
        changeCategoryAutomatically();
      }

      const elapsedSecond = Math.floor(elapsed / 1000);
      if (elapsedSecond !== lastSavedElapsedSecond) {
        lastSavedElapsedSecond = elapsedSecond;
        saveSession("b-scr-game");
      }
      const progress = Math.min(1, elapsed / totalTime);
      const freq = 400 + progress * 500;
      if (Date.now() >= categorySoundUntil) {
        window.emitSound(freq, 0.05, "square", 0.3);
      }

      bombEmoji.style.transform = Math.floor(elapsed / 1000) % 2 === 0 ? "scale(1.15)" : "scale(1)";
    }, 500);
  }

  function nextRound() {
    if (pool.length === 0) {
      alert("¡Se acabaron las categorías! Volviendo al menú.");
      stopGame();
      return;
    }

    roundExploded = false;
    setCurrentWord(pool.pop());
    renderBombIcon();
    const possibleTimes = [30, 60, 90, 120, 150, 180];
    const timeToBoom = possibleTimes[Math.floor(Math.random() * possibleTimes.length)] * 1000;
    timeRemaining = timeToBoom;
    roundTotalTime = timeToBoom;
    halfWarningPlayed = false;
    roundEndsAt = Date.now() + timeToBoom;
    nextCategoryChangeAt = 0;
    scheduleCategoryChange(timeToBoom);

    clearTimeout(bombTimer);
    clearInterval(tickInterval);

    startTicks(timeToBoom);
    bombTimer = setTimeout(explode, timeToBoom);
    saveSession("b-scr-game");

    changeScreen("b-scr-game");
  }

  function explode() {
    if (roundExploded) return;
    roundExploded = true;
    clearInterval(tickInterval);
    clearTimeout(bombTimer);
    tickInterval = null;
    bombTimer = null;
    timeRemaining = 0;
    nextCategoryChangeAt = 0;
    window.emitSound(150, 0.5, "sawtooth", 0.8);
    setTimeout(() => window.emitSound(100, 0.8, "sawtooth", 1), 100);
    changeScreen("b-scr-boom");
  }

  function requestCancelMatch() {
    cancelReturnScreen = document.querySelector(".im-screen.active")?.id || "b-scr-lobby";
    if (cancelReturnScreen === "b-scr-game") {
      cancelRemainingMs = Math.max(0, roundEndsAt - Date.now());
      cancelCategoryRemainingMs = nextCategoryChangeAt > 0 ? Math.max(0, nextCategoryChangeAt - Date.now()) : 0;
      clearTimeout(bombTimer);
      clearInterval(tickInterval);
      bombTimer = null;
      tickInterval = null;
      timeRemaining = cancelRemainingMs;
      roundEndsAt = 0;
      nextCategoryChangeAt = 0;
    }
    mountCancelScreen("b-scr-cancel", "b-btnCancelMatch");
    saveSession(cancelReturnScreen);
  }

  function keepMatch() {
    if (cancelReturnScreen === "b-scr-game") {
      if (cancelRemainingMs <= 0) {
        changeScreen("b-scr-game");
        restoreCancelScreen();
        explode();
        return;
      }
      roundEndsAt = Date.now() + cancelRemainingMs;
      nextCategoryChangeAt = cancelCategoryRemainingMs > 0 ? Date.now() + cancelCategoryRemainingMs : 0;
      timeRemaining = cancelRemainingMs;
      changeScreen("b-scr-game");
      startTicks(roundTotalTime);
      bombTimer = setTimeout(explode, cancelRemainingMs);
    } else {
      changeScreen(cancelReturnScreen || "b-scr-lobby");
    }
    restoreCancelScreen();
    saveSession();
  }

  function stopGame() {
    clearTimeout(bombTimer);
    clearInterval(tickInterval);
    bombTimer = null;
    tickInterval = null;
    roundExploded = false;
    timeRemaining = 0;
    roundEndsAt = 0;
    nextCategoryChangeAt = 0;
    window.GameSession?.clear("bomba");
    changeScreen("b-scr-lobby");
  }

  function restoreSession(saved) {
    if (!saved || !saved.screen || saved.screen === "b-scr-lobby" || !saved.word) return false;
    pool = Array.isArray(saved.pool) ? saved.pool : [];
    setCurrentWord(saved.word);
    renderBombIcon();
    if (saved.screen === "b-scr-boom") {
      roundExploded = true;
      changeScreen("b-scr-boom");
      return true;
    }
    roundExploded = false;
    roundTotalTime = Number(saved.roundTotalTime || 0);
    halfWarningPlayed = Boolean(saved.halfWarningPlayed);
    nextCategoryChangeAt = Number(saved.nextCategoryChangeAt || 0);
    const savedEndsAt = Number(saved.roundEndsAt || 0);
    const savedAt = Number(saved.savedAt || Date.now());
    const fallbackRemaining = Math.max(0, Number(saved.timeRemaining || 0) - Math.max(0, Date.now() - savedAt));
    const remaining = savedEndsAt > 0
      ? Math.max(0, savedEndsAt - Date.now())
      : fallbackRemaining;
    timeRemaining = remaining;
    roundEndsAt = Date.now() + remaining;
    if (remaining <= 0) {
      nextCategoryChangeAt = 0;
    } else if (!nextCategoryChangeAt || nextCategoryChangeAt <= Date.now()) {
      scheduleCategoryChange(remaining);
    }
    changeScreen("b-scr-game");
    if (remaining > 0) {
      clearTimeout(bombTimer);
      clearInterval(tickInterval);
      startTicks(roundTotalTime > 0 ? roundTotalTime : Math.max(remaining, 1000));
      bombTimer = setTimeout(explode, remaining);
    } else {
      explode();
    }
    return true;
  }

  function init() {
    loadUsedCategories();
    $("b-btnStart").onclick = startGame;
    $("b-btnUsageView")?.addEventListener("click", toggleUsage);
    $("b-btnResetUsage")?.addEventListener("click", resetUsage);
    $("b-btnStop").onclick = stopGame;
    $("b-btnNext").onclick = nextRound;
    $("b-btnBackLobby").onclick = stopGame;
    $("b-btnCancelMatch").onclick = requestCancelMatch;
    $("b-btnKeepMatch").onclick = keepMatch;
    $("b-btnConfirmCancel").onclick = () => { stopGame(); };
    document.addEventListener("keydown", event => { if (event.key === "Escape" && document.querySelector(".im-screen.active")?.id === "b-scr-cancel") { event.preventDefault(); keepMatch(); } });
    window.GameSession?.register(saveSession);
    if (!restoreSession(window.GameSession?.load("bomba"))) changeScreen("b-scr-lobby");
  }

  return { init };
})();

document.addEventListener("DOMContentLoaded", BombaGame.init);
