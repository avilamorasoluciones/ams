const BombaGame = (() => {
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
  const MODE_360_KEY = "ams-bomba-mode-360";
  let mode360 = false;

  function setWord(word) {
    const text = String(word ?? "-");
    $("b-txtWord").textContent = text;
    const copies = $("b-word360")?.querySelectorAll("span");
    copies?.forEach(copy => { copy.textContent = text; });
  }

  function apply360Mode(enabled) {
    mode360 = Boolean(enabled);
    const original = $("b-txtWord");
    const display = $("b-word360");
    if (!original || !display) return;
    display.hidden = !mode360;
    original.hidden = mode360;
    display.querySelectorAll("span").forEach(copy => { copy.textContent = original.textContent; });
    try { localStorage.setItem(MODE_360_KEY, mode360 ? "1" : "0"); } catch (_) {}
  }

  function saveSession(screen = document.querySelector(".im-screen.active")?.id || "b-scr-lobby") {
    window.GameSession?.save("bomba", { pool, word: $("b-txtWord")?.textContent || "", screen, timeRemaining, roundEndsAt, roundTotalTime, halfWarningPlayed, nextCategoryChangeAt });
  }

  function $(id) { return document.getElementById(id); }

  let cancelScreenPlaceholder = null;
  let cancelScreenId = "";
  let cancelButtonId = "";

  function mountCancelScreen(screenId, buttonId) {
    const screen = $(screenId);
    if (!screen) return;
    if (!cancelScreenPlaceholder && screen.parentNode) {
      cancelScreenPlaceholder = document.createComment("AMS cancel screen position");
      screen.parentNode.insertBefore(cancelScreenPlaceholder, screen);
    }
    cancelScreenId = screenId;
    cancelButtonId = buttonId;
    document.body.appendChild(screen);
    const cancelButton = $(buttonId);
    if (cancelButton) cancelButton.hidden = true;
    document.body.classList.add("cancel-confirm-open");
    changeScreen(screenId);
  }

  function restoreCancelScreen() {
    const screen = $(cancelScreenId);
    if (screen && cancelScreenPlaceholder?.parentNode) {
      cancelScreenPlaceholder.parentNode.insertBefore(screen, cancelScreenPlaceholder);
      cancelScreenPlaceholder.remove();
    }
    cancelScreenPlaceholder = null;
    const cancelButton = $(cancelButtonId);
    if (cancelButton) cancelButton.hidden = false;
    document.body.classList.remove("cancel-confirm-open");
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

    const shuffled = window.Utils.shuffleArray([...DB_BOMBA]);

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

    setWord(pool.pop());
    playCategoryChangeSound();
    nextCategoryChangeAt = 0;
    scheduleCategoryChange(Math.max(0, roundEndsAt - Date.now()));
    saveSession("b-scr-game");
  }

  function startTicks(totalTime) {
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

      saveSession("b-scr-game");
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
    $("b-txtWord").textContent = pool.pop();
    $("b-bombEmoji").innerHTML = window.uiIcon("bomb");
    $("b-bombEmoji").style.transform = "scale(1)";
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
    document.body.classList.remove("cancel-confirm-open");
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
    setWord(saved.word);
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
    $("b-btnStart").onclick = startGame;
    const modeToggle = $("b-toggle360");
    try { mode360 = localStorage.getItem(MODE_360_KEY) === "1"; } catch (_) { mode360 = false; }
    if (modeToggle) {
      modeToggle.checked = mode360;
      modeToggle.addEventListener("change", () => apply360Mode(modeToggle.checked));
    }
    apply360Mode(mode360);
    $("b-btnStop").onclick = stopGame;
    $("b-btnNext").onclick = nextRound;
    $("b-btnBackLobby").onclick = stopGame;
    $("b-btnCancelMatch").onclick = requestCancelMatch;
    $("b-btnKeepMatch").onclick = keepMatch;
    $("b-btnConfirmCancel").onclick = () => { document.body.classList.remove("cancel-confirm-open"); stopGame(); };
    document.addEventListener("keydown", event => { if (event.key === "Escape" && document.querySelector(".im-screen.active")?.id === "b-scr-cancel") { event.preventDefault(); keepMatch(); } });
    window.GameSession?.register(saveSession);
    if (!restoreSession(window.GameSession?.load("bomba"))) changeScreen("b-scr-lobby");
  }

  return { init };
})();

document.addEventListener("DOMContentLoaded", BombaGame.init);
