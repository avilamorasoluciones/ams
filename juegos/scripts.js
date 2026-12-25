const Utils = (() => {
  const $ = (id) => document.getElementById(id);

  function safeJSONParse(value, fallback = null) {
    try {
      return JSON.parse(value);
    } catch (e) {
      return fallback;
    }
  }

  function shuffleArray(arr) {
    const clone = [...arr];
    for (let i = clone.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [clone[i], clone[j]] = [clone[j], clone[i]];
    }
    return clone;
  }

  function pickRandom(arr) {
    if (!Array.isArray(arr) || arr.length === 0) return null;
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function scrollTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setPlayingMode(isPlaying) {
    document.body.classList.toggle("playing", Boolean(isPlaying));
  }

  function escapeHTML(str = "") {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  return {
    $,
    safeJSONParse,
    shuffleArray,
    pickRandom,
    scrollTop,
    setPlayingMode,
    escapeHTML
  };
})();
window.Utils = Utils;

const PlayerRosterTools = (() => {
  function cleanName(value) {
    return String(value ?? "").trim().replace(/\s+/g, " ").toLocaleUpperCase("es");
  }
  function normalizeName(value) {
    return cleanName(value).normalize("NFD").replace(/[\u0300-\u036f]/g, (mark, offset, value) => mark === "\u0303" && value[offset - 1]?.toLowerCase() === "n" ? mark : "").toLocaleLowerCase("es");
  }
  function findDuplicates(values) {
    const groups = new Map();
    values.forEach(value => {
      const name = cleanName(value);
      const key = normalizeName(name);
      if (!key) return;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(name);
    });
    return [...groups.values()].filter(group => group.length > 1);
  }
  function duplicateMessage(groups) {
    const summary = groups.map(group => group[0] + " (" + group.length + " personas)").join("; ");
    return "Hay nombres repetidos: " + summary + ". Para distinguir a todos, agrega segundo nombre o apellido a cada persona que coincida. Ejemplo: MARÍA JOSÉ y MARÍA GABRIELA. Puedes editar los nombres ya agregados con el botón de lápiz.";
  }
  function validateName(name, players, exceptIndex = -1) {
    const key = normalizeName(name);
    const conflicts = players.filter((value, index) => index !== exceptIndex && normalizeName(value) === key);
    const groups = conflicts.length ? [[...conflicts, cleanName(name)]] : [];
    return { valid: conflicts.length === 0, groups };
  }
  function ensureUnique(players) {
    const groups = findDuplicates(players);
    if (!groups.length) return true;
    alert(duplicateMessage(groups));
    return false;
  }
  function refresh(prefix, players) {
    const count = document.getElementById(prefix + "-uiPlayerCount");
    const warning = document.getElementById(prefix + "-rosterWarning");
    const groups = findDuplicates(players);
    if (count) count.textContent = players.length + " " + (players.length === 1 ? "participante" : "participantes");
    if (warning) {
      warning.hidden = groups.length === 0;
      warning.textContent = groups.length ? duplicateMessage(groups) : "";
    }
  }
  function setStatus(element, message, type = "") {
    if (!element) return;
    element.textContent = message;
    element.classList.toggle("is-error", type === "error");
    element.classList.toggle("is-success", type === "success");
  }
  const GAME_ROSTERS = {
    tabu: { label: "Tabú", key: "ams_players_tabu_v1", legacy: "avila_mora_players" },
    impostor: { label: "Impostor", key: "ams_players_impostor_v1", legacy: "impostor_players_v1" },
    nosconocemos: { label: "¿Nos conocemos?", key: "ams_players_nosconocemos_v1", legacy: "avila_mora_players" },
    verdadreto: { label: "Verdad o Reto", key: "ams_players_verdadreto_v1", legacy: "avila_mora_players" }
  };
  function loadForGame(game, legacyKey = "") {
    const config = GAME_ROSTERS[game];
    if (!config) return [];
    try {
      let raw = localStorage.getItem(config.key);
      if (raw === null) {
        const fallbackKey = legacyKey || config.legacy;
        const legacy = fallbackKey ? localStorage.getItem(fallbackKey) : null;
        const parsedLegacy = legacy ? JSON.parse(legacy) : [];
        const initial = Array.isArray(parsedLegacy) ? parsedLegacy.map(cleanName).filter(Boolean) : [];
        localStorage.setItem(config.key, JSON.stringify(initial));
        raw = JSON.stringify(initial);
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map(cleanName).filter(Boolean) : [];
    } catch { return []; }
  }
  function saveForGame(game, players) {
    const config = GAME_ROSTERS[game];
    if (!config) return false;
    try { localStorage.setItem(config.key, JSON.stringify(players)); return true; } catch { return false; }
  }
  function bindTransfer({ prefix, game, getPlayers, setPlayers }) {
    const toolbar = document.querySelector("#" + prefix + "-uiPlayerCount")?.closest(".player-roster-toolbar");
    if (!toolbar || !GAME_ROSTERS[game]) return;
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "btn ghost player-transfer-toggle";
    trigger.textContent = "Copiar / mover a otro juego";
    toolbar.appendChild(trigger);
    let overlay = null;
    let dialogKeydownHandler = null;
    function close() {
      if (!overlay) return;
      if (dialogKeydownHandler) overlay.removeEventListener("keydown", dialogKeydownHandler);
      overlay.remove();
      overlay = null;
      dialogKeydownHandler = null;
      document.body.style.overflow = "";
      if (trigger.isConnected) trigger.focus();
    }
    trigger.addEventListener("click", () => {
      if (overlay) return;
      overlay = document.createElement("div");
      overlay.className = "player-transfer-overlay";
      overlay.innerHTML = '<section class="player-transfer-modal" role="dialog" aria-modal="true" aria-labelledby="' + prefix + '-transfer-title">' +
        '<button type="button" class="player-transfer-close" aria-label="Cerrar">×</button>' +
        '<h2 id="' + prefix + '-transfer-title">Gestionar participantes</h2>' +
        '<p>Lista actual: <strong>' + GAME_ROSTERS[game].label + '</strong> · ' + getPlayers().length + ' participantes.</p>' +
        '<label>Acción<select class="player-transfer-action"><option value="copy">Copiar (conservar en este juego)</option><option value="move">Mover (retirar de este juego)</option></select></label>' +
        '<label>Juego de destino<select class="player-transfer-target">' +
        Object.entries(GAME_ROSTERS).filter(([id]) => id !== game).map(([id, cfg]) => '<option value="' + id + '">' + cfg.label + '</option>').join("") +
        '</select></label><p class="player-transfer-note">Los nombres repetidos en el destino se omiten. Si eliges mover, solo se retirarán de esta lista los participantes que se hayan transferido correctamente.</p>' +
        '<div class="player-transfer-actions"><button type="button" class="btn ghost player-transfer-cancel">Cancelar</button><button type="button" class="btn primary player-transfer-confirm">Continuar</button></div><p class="player-transfer-status" role="status" aria-live="polite"></p></section>';
      document.body.appendChild(overlay);
      document.body.style.overflow = "hidden";
      dialogKeydownHandler = event => {
        if (event.key === "Escape") {
          event.preventDefault();
          close();
          return;
        }
        if (event.key !== "Tab") return;
        const focusable = [...overlay.querySelectorAll('button:not([disabled]), select:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')];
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
      };
      overlay.addEventListener("keydown", dialogKeydownHandler);
      overlay.addEventListener("click", e => { if (e.target === overlay || e.target.closest(".player-transfer-close") || e.target.closest(".player-transfer-cancel")) close(); });
      overlay.querySelector(".player-transfer-confirm").addEventListener("click", () => {
        const source = [...getPlayers()];
        if (!source.length) { overlay.querySelector(".player-transfer-status").textContent = "No hay participantes para transferir."; return; }
        const targetId = overlay.querySelector(".player-transfer-target").value;
        const target = loadForGame(targetId);
        const targetKeys = new Set(target.map(normalizeName));
        const accepted = source.filter(name => {
          const key = normalizeName(name);
          if (!key || targetKeys.has(key)) return false;
          targetKeys.add(key);
          return true;
        });
        const skipped = source.length - accepted.length;
        if (!accepted.length) { overlay.querySelector(".player-transfer-status").textContent = "No se agregó nadie: todos los nombres ya existen en el destino."; return; }
        const action = overlay.querySelector(".player-transfer-action").value;
        const targetLabel = GAME_ROSTERS[targetId].label;
        const question = action === "move"
          ? "¿Mover " + accepted.length + " participante(s) a " + targetLabel + "? Se retirarán de " + GAME_ROSTERS[game].label + " únicamente los que se transfieran."
          : "¿Copiar " + accepted.length + " participante(s) a " + targetLabel + "? La lista actual no cambiará.";
        if (!confirm(question)) return;
        if (!saveForGame(targetId, [...target, ...accepted])) { alert("No se pudo guardar la lista de destino. La lista original no se modificó."); return; }
        if (action === "move") {
          const moved = new Set(accepted.map(normalizeName));
          setPlayers(source.filter(name => !moved.has(normalizeName(name))));
        }
        overlay.querySelector(".player-transfer-status").textContent =
          (action === "move" ? "Se movieron " : "Se copiaron ") + accepted.length + " participante(s) a " + targetLabel + "." +
          (skipped ? " Se omitieron " + skipped + " repetido(s)." : "");
        overlay.querySelector(".player-transfer-confirm").disabled = true;
      });
      (overlay.querySelector(".player-transfer-action") || overlay.querySelector(".player-transfer-close"))?.focus();
    });
  }
  function bindBulk({ prefix, getPlayers, addPlayers }) {
    const toggle = document.getElementById(prefix + "-btnBulkToggle");
    const panel = document.getElementById(prefix + "-bulkPanel");
    const input = document.getElementById(prefix + "-bulkInput");
    const status = document.getElementById(prefix + "-bulkStatus");
    const cancel = document.getElementById(prefix + "-btnBulkCancel");
    const add = document.getElementById(prefix + "-btnBulkAdd");
    if (!toggle || !panel || !input || !add) return;
    toggle.addEventListener("click", () => {
      panel.hidden = !panel.hidden;
      toggle.setAttribute("aria-expanded", String(!panel.hidden));
      if (!panel.hidden) input.focus();
    });
    input.addEventListener("input", () => {
      const count = input.value.split(/\r?\n/).map(value => value.trim()).filter(Boolean).length;
      setStatus(status, count ? count + " nombres detectados. Uno por línea." : "");
    });
    cancel?.addEventListener("click", () => {
      input.value = "";
      panel.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
      setStatus(status, "");
    });
    add.addEventListener("click", () => {
      const names = input.value.split(/\r?\n/).map(cleanName).filter(Boolean);
      if (!names.length) {
        setStatus(status, "Escribe o pega al menos un nombre.", "error");
        input.focus();
        return;
      }
      const tooLong = names.filter(name => name.length > 40);
      if (tooLong.length) {
        setStatus(status, "Cada nombre admite hasta 40 caracteres. Revisa: " + tooLong.slice(0, 4).join(", ") + ".", "error");
        return;
      }
      const groups = findDuplicates([...getPlayers(), ...names]);
      if (groups.length) {
        setStatus(status, duplicateMessage(groups), "error");
        return;
      }
      addPlayers(names);
      input.value = "";
      setStatus(status, "Se agregaron " + names.length + " " + (names.length === 1 ? "participante" : "participantes") + " correctamente.", "success");
    });
  }
  return { cleanName, normalizeName, findDuplicates, duplicateMessage, validateName, ensureUnique, refresh, bindBulk, loadForGame, saveForGame, bindTransfer };
})();
window.PlayerRosterTools = PlayerRosterTools;

function uiIcon(name, extraClass = "") {
  const cls = ["ui-icon", extraClass].filter(Boolean).join(" ");
  return '<svg class="' + cls + '" aria-hidden="true" focusable="false"><use href="ui-icons.svg#' + name + '"></use></svg>';
}
window.uiIcon = uiIcon;

let audioCtx;

function unlockAudioContext() {
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
}
if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("pointerdown", unlockAudioContext, { once: true, passive: true });
  window.addEventListener("keydown", unlockAudioContext, { once: true, passive: true });
}

function emitSound(frequency, duration, waveType = "sine", volume = 0.5) {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    const play = () => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = waveType;
      osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      gain.gain.setValueAtTime(volume, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);

      osc.start(audioCtx.currentTime);
      osc.stop(audioCtx.currentTime + duration);
    };

    if (audioCtx.state === "suspended") {
      Promise.resolve(audioCtx.resume()).then(play).catch(() => {});
      return;
    }

    play();
  } catch (e) {

  }
}
window.emitSound = emitSound;

const PWA = (() => {
  let deferredPrompt = null;

  function isStandalone() {
    return window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;
  }

  async function triggerInstall() {
    if (!deferredPrompt || isStandalone()) return false;
    const promptEvent = deferredPrompt;
    deferredPrompt = null;
    try {
      await promptEvent.prompt();
      await promptEvent.userChoice;
      return true;
    } catch {
      return false;
    }
  }

  function init() {
    window.addEventListener("beforeinstallprompt", event => {
      event.preventDefault();
      deferredPrompt = event;

      const banner = document.getElementById("amsGamesInstall");
      if (banner && !isStandalone()) banner.classList.add("show");
    });

    window.addEventListener("appinstalled", () => {
      deferredPrompt = null;
      document.getElementById("amsGamesInstall")?.classList.remove("show");
    });

    if ("serviceWorker" in navigator &&
        (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js?v=20261223-15-review", {
          scope: "./",
          updateViaCache: "none"
        }).catch(() => {});
      }, { once: true });
    }
  }

  return { init, triggerInstall };
})();

const GameSession = (() => {
  const PREFIX = "ams_game_session_v2_";
  const MAX_AGE = 24 * 60 * 60 * 1000;
  const MAX_FUTURE_SKEW = 60 * 1000;
  const VALID_SCREENS = {
    bomba: ["b-scr-lobby", "b-scr-game", "b-scr-boom", "b-scr-cancel"],
    impostor: ["i-scr-lobby", "i-scr-pass", "i-scr-reveal", "i-scr-game", "i-scr-vote-pass", "i-scr-vote", "i-scr-confirm", "i-scr-result", "i-scr-cancel"],
    nosconocemos: ["nc-scr-lobby", "nc-scr-pass-main", "nc-scr-secret", "nc-scr-pass-guess", "nc-scr-guess", "nc-scr-confirm", "nc-scr-result", "nc-scr-cancel"],
    rompehielo: ["r-scr-lobby", "r-scr-game", "r-scr-cancel"],
    tabu: ["t-scr-lobby", "t-scr-teams", "t-scr-preturn", "t-scr-game", "t-scr-cancel", "t-scr-turn-summary", "t-scr-result"],
    verdadreto: ["vr-scr-lobby", "vr-scr-choose", "vr-scr-action", "vr-scr-cancel"],
    yonunca: ["yn-scr-lobby", "yn-scr-game", "yn-scr-cancel"]
  };

  function isRecord(value) {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value);
  }

  function validPayload(game, data) {
    if (!isRecord(data)) return false;
    if (data.screen === "b-scr-lobby" || data.screen === "i-scr-lobby" ||
        data.screen === "nc-scr-lobby" || data.screen === "r-scr-lobby" ||
        data.screen === "t-scr-lobby" || data.screen === "vr-scr-lobby" ||
        data.screen === "yn-scr-lobby") return true;

    switch (game) {
      case "bomba":
        return typeof data.word === "string" && data.word.trim().length > 0 && Array.isArray(data.pool) &&
          Number.isFinite(Number(data.timeRemaining)) && Number(data.timeRemaining) >= 0 &&
          Number.isFinite(Number(data.roundEndsAt)) && Number(data.roundEndsAt) >= 0 &&
          Number.isFinite(Number(data.roundTotalTime)) && Number(data.roundTotalTime) > 0 &&
          Number.isFinite(Number(data.nextCategoryChangeAt)) && Number(data.nextCategoryChangeAt) >= 0;
      case "impostor": {
        if (!Array.isArray(data.players) || data.players.length < 3 ||
            !Array.isArray(data.roles) || data.roles.length !== data.players.length ||
            !data.roles.every(role => role === "civil" || role === "impostor") ||
            !data.roles.includes("impostor") ||
            !isRecord(data.selectedCard) || typeof data.selectedCard.word !== "string" ||
            !data.selectedCard.word.trim() || typeof data.selectedCard.category !== "string" ||
            !Number.isInteger(data.currentIndex) || data.currentIndex < 0 || data.currentIndex > data.players.length ||
            !Number.isInteger(data.starterIndex) || data.starterIndex < 0 || data.starterIndex >= data.players.length ||
            !Number.isFinite(Number(data.secondsLeft)) || Number(data.secondsLeft) < 0 ||
            (data.voteMethod !== undefined && !["secret", "voice"].includes(data.voteMethod))) return false;
        if (["i-scr-vote-pass", "i-scr-vote", "i-scr-result"].includes(data.screen)) {
          if (!Array.isArray(data.voteQueue) || data.voteQueue.length !== data.players.length ||
              new Set(data.voteQueue).size !== data.players.length ||
              !data.voteQueue.every(index => Number.isInteger(index) && index >= 0 && index < data.players.length) ||
              !isRecord(data.votes) || Object.entries(data.votes).some(([voter, target]) =>
                !Number.isInteger(Number(voter)) || Number(voter) < 0 || Number(voter) >= data.players.length ||
                !Number.isInteger(target) || target < 0 || target >= data.players.length)) return false;
          if (data.screen === "i-scr-result") {
            if (data.currentVoterIndex !== data.voteQueue.length ||
                !Number.isInteger(data.lastVoteIndex) || data.lastVoteIndex < 0 || data.lastVoteIndex >= data.players.length ||
                !Array.isArray(data.voteCounts) || data.voteCounts.length !== data.players.length ||
                !data.voteCounts.every(count => Number.isFinite(count) && count >= 0) ||
                typeof data.voteTied !== "boolean") return false;
          } else if (!Number.isInteger(data.currentVoterIndex) || data.currentVoterIndex < 0 || data.currentVoterIndex >= data.voteQueue.length) {
            return false;
          }
        }
        if (["i-scr-pass", "i-scr-reveal"].includes(data.screen) && data.currentIndex >= data.players.length) return false;
        return true;
      }
      case "nosconocemos":
        return Array.isArray(data.players) && data.players.length >= 3 &&
          Number.isInteger(data.currentMainIndex) && data.currentMainIndex >= 0 && data.currentMainIndex < data.players.length &&
          isRecord(data.currentQuestion) && typeof data.currentQuestion.q === "string" &&
          Array.isArray(data.currentQuestion.opts) && data.currentQuestion.opts.length > 0 &&
          Array.isArray(data.guesserQueue) && data.guesserQueue.every(name => data.players.includes(name)) &&
          (data.currentGuesser === "" || data.players.includes(data.currentGuesser)) &&
          typeof data.mainAnswer === "string" &&
          isRecord(data.guesses) && Object.entries(data.guesses).every(([name, answer]) =>
            data.players.includes(name) && typeof answer === "string");
      case "rompehielo":
        return Array.isArray(data.pool) && isRecord(data.currentQuestion) &&
          typeof data.currentQuestion.q === "string" && typeof data.currentQuestion.cat === "string";
      case "tabu": {
        const validCurrentWord = data.currentWord == null ||
          (isRecord(data.currentWord) && typeof data.currentWord.word === "string" &&
            typeof data.currentWord.cat === "string" && Array.isArray(data.currentWord.forbidden));
        return Array.isArray(data.teams) && data.teams.length >= 2 &&
          data.teams.every(team => isRecord(team)) && Array.isArray(data.pool) && validCurrentWord &&
          (data.screen !== "t-scr-game" || isRecord(data.currentWord));
      }
      case "verdadreto":
        return Array.isArray(data.players) && data.players.length >= 2 &&
          Number.isInteger(data.currentPlayerIndex) && data.currentPlayerIndex >= 0 && data.currentPlayerIndex < data.players.length &&
          Number.isInteger(data.turnsPlayed) && data.turnsPlayed >= 0 &&
          Number.isInteger(data.maxTurns) && data.maxTurns >= 0 &&
          Array.isArray(data.poolVerdad) && Array.isArray(data.poolReto) &&
          (data.screen !== "vr-scr-action" ||
            (typeof data.actionText === "string" && data.actionText.length > 0 && ["verdad", "reto"].includes(data.actionType)));
      case "yonunca":
        return Array.isArray(data.pool) && typeof data.prompt === "string" && data.prompt.length > 0;
      default:
        return false;
    }
  }

  function save(game, state) {
    try {
      localStorage.setItem(PREFIX + game, JSON.stringify({ ...state, savedAt: Date.now() }));
    } catch {}
  }

  function load(game) {
    const key = PREFIX + game;
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const data = JSON.parse(raw);
      const savedAt = Number(data?.savedAt);
      const allowedScreens = VALID_SCREENS[game];
      const validScreen = Array.isArray(allowedScreens) && allowedScreens.includes(data?.screen);
      const validState = validPayload(game, data);
      const age = Date.now() - savedAt;
      if (!data || !validScreen || !validState || !Number.isFinite(savedAt) || savedAt <= 0 || age > MAX_AGE || age < -MAX_FUTURE_SKEW) {
        localStorage.removeItem(key);
        return null;
      }
      return data;
    } catch {
      // Un registro corrupto no debe bloquear futuros intentos de recuperación.
      try { localStorage.removeItem(key); } catch {}
      return null;
    }
  }

  let activeSaver = null;

  function clear(game) {
    try { localStorage.removeItem(PREFIX + game); } catch {}
  }

  function register(saver) {
    activeSaver = typeof saver === "function" ? saver : null;
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") activeSaver?.();
  });
  window.addEventListener("pagehide", () => activeSaver?.());
  window.addEventListener("beforeunload", () => activeSaver?.());

  return { save, load, clear, register };
})();
window.GameSession = GameSession;

const Theme = (() => {
  const KEY = "avila_mora_theme_v3";

  function updateMeta() {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", document.body.classList.contains("light-theme") ? "#f8fafc" : "#070A12");
  }

  function updateButtons() {
    const light = document.body.classList.contains("light-theme");
    document.querySelectorAll("[data-theme-toggle]").forEach(btn => {
      btn.setAttribute("aria-pressed", String(light));
      btn.setAttribute("aria-label", light ? "Cambiar a modo oscuro" : "Cambiar a modo claro");
      btn.setAttribute("title", light ? "Modo oscuro" : "Modo claro");
    });
  }

  function apply(mode, persist = true) {
    const light = mode === "light";
    document.body.classList.toggle("light-theme", light);
    document.documentElement.setAttribute("data-theme", light ? "light" : "dark");
    document.documentElement.style.colorScheme = light ? "light" : "dark";
    if (persist) {
      try {
        localStorage.setItem(KEY, light ? "light" : "dark");
        localStorage.setItem("ams-theme-preference", light ? "light" : "dark");
      } catch {}
    }
    updateMeta();
    updateButtons();
  }

  function toggle() {
    const light = !document.body.classList.contains("light-theme");
    apply(light ? "light" : "dark", true);
    if (typeof window.emitSound === "function") window.emitSound(light ? 800 : 400, 0.05, "triangle");
  }

  function init() {
    let saved = "dark";
    try { saved = localStorage.getItem("ams-theme-preference") || localStorage.getItem(KEY) || localStorage.getItem("avila_mora_theme_v2") || "dark"; } catch {}
    apply(saved === "light" ? "light" : "dark", false);
    document.querySelectorAll("[data-theme-toggle]").forEach(btn => {
      btn.addEventListener("click", toggle);
    });
  }

  return { init, toggle, apply };
})();
window.Theme = Theme;

const Nav = (() => {
  let btn = null;
  let panel = null;

  function getFirstItem() {
    return panel?.querySelector(".nav-item");
  }

  function isDesktop() {
    return window.matchMedia("(min-width: 860px)").matches;
  }

  function isOpen() {
    return btn?.getAttribute("aria-expanded") === "true";
  }

  function open() {
    if (!btn || !panel) return;
    panel.hidden = false;
    panel.classList.add("open");
    btn.setAttribute("aria-expanded", "true");
    setTimeout(() => getFirstItem()?.focus(), 0);
  }

  function close(focusButton = false) {
    if (!btn || !panel) return;
    panel.classList.remove("open");
    btn.setAttribute("aria-expanded", "false");
    panel.hidden = true;
    if (focusButton) {
      setTimeout(() => btn.focus(), 0);
    }
  }

  function toggle() {
    if (!btn || !panel) return;
    isOpen() ? close(true) : open();
  }

  function bindEvents() {
    if (!btn || !panel) return;

    btn.addEventListener("click", toggle);

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen()) close(true);
    });

    document.addEventListener("click", (e) => {
      if (isDesktop() || panel.hidden) return;
      if (!panel.contains(e.target) && !btn.contains(e.target)) {
        close(false);
      }
    });

    panel.querySelectorAll("a, button").forEach((item) => {
      item.addEventListener("click", () => {
        if (!isDesktop()) close(false);
      });
    });

    window.addEventListener("resize", () => {
      if (isDesktop()) {
        panel.hidden = false;
        panel.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      } else if (!isOpen()) {
        panel.hidden = true;
      }
    });
  }

  function populateGameNavigation() {
    if (!panel) return;
    const inner = panel.querySelector(".site-nav-inner");
    if (!inner) return;

    const hasGameLinks = inner.querySelectorAll('a[href$=".html"]').length > 1;
    if (hasGameLinks) return;

    const games = [
      ["index.html", "Menú principal", "home"],
      ["impostor.html", "El Impostor", "user"],
      ["bomba.html", "La Bomba", "bomb"],
      ["nosconocemos.html", "¿Nos Conocemos?", "user"],
      ["rompehielo.html", "Rompehielo", "question"],
      ["tabu.html", "Tabú", "close"],
      ["verdadreto.html", "Verdad o Reto", "flame"],
      ["yonunca.html", "Yo Nunca", "question"],
    ];

    inner.innerHTML = games.map(([href, label, icon]) =>
      '<a class="nav-item" href="' + href + '"><svg class="ui-icon" aria-hidden="true"><use href="ui-icons.svg#' + icon + '"></use></svg><span>' + label + '</span></a>'
    ).join("");
  }

  function init() {
    btn = document.getElementById("navToggle");
    panel = document.getElementById("siteNav");

    if (!btn || !panel) return;

    populateGameNavigation();

    panel.hidden = true;
    panel.classList.remove("open");
    btn.setAttribute("aria-expanded", "false");

    bindEvents();
  }

  return { init, open, close, toggle };
})();
window.Nav = Nav;

const Tools = (() => {
  const $ = (id) => document.getElementById(id);

  const CARD_SUITS = ["S", "H", "D", "C"];
  const CARD_VALUES = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

  function getModal(type) {
    return $(`${type}-modal`);
  }

  function ensureModals() {
    if (document.getElementById("dice-modal") && document.getElementById("cards-modal")) return;

    const host = document.createElement("div");
    host.innerHTML = `
      <div id="dice-modal" class="tool-overlay" role="dialog" aria-modal="true" aria-labelledby="dice-modal-title">
        <div class="box narrow stack center tool-modal-card">
          <button type="button" class="btn ghost modal-close-btn" data-tool-close="dice" aria-label="Cerrar modal de dado">×</button>
          <h2 id="dice-modal-title" class="modal-title color-accent">Lanzar dado</h2>
          <p class="muted modal-copy">Un comodín para decidir quién empieza, ordenar turnos o desempatar sin salir del juego.</p>
          <div id="dice-result" class="dice-stage" aria-live="polite" aria-label="Resultado del dado">
            <div class="dice-cube" aria-hidden="true">
              <span class="dice-face dice-front">1</span>
              <span class="dice-face dice-back">6</span>
              <span class="dice-face dice-right">3</span>
              <span class="dice-face dice-left">4</span>
              <span class="dice-face dice-top">5</span>
              <span class="dice-face dice-bottom">2</span>
            </div>
          </div>
          <button type="button" class="btn primary btn-xl" data-tool-roll>¡Lanzar!</button>
        </div>
      </div>
      <div id="cards-modal" class="tool-overlay" role="dialog" aria-modal="true" aria-labelledby="cards-modal-title">
        <div class="box narrow stack center tool-modal-card">
          <button type="button" class="btn ghost modal-close-btn" data-tool-close="cards" aria-label="Cerrar modal de cartas">×</button>
          <h2 id="cards-modal-title" class="modal-title color-danger">Sacar carta</h2>
          <p class="muted modal-copy">Un comodín para resolver decisiones al azar, formar equipos o desempatar dentro de la partida.</p>
          <div id="card-result" class="card-result-box" aria-live="polite">
            <div class="playing-card playing-card-back" aria-label="Carta lista para sacar">
              <span class="playing-card-mark">AMS</span>
            </div>
          </div>
          <button type="button" class="btn danger btn-xl" data-tool-card>¡Sacar carta!</button>
        </div>
      </div>`;
    while (host.firstElementChild) document.body.appendChild(host.firstElementChild);
  }

  function openModal(type) {
    const modal = getModal(type);
    if (!modal) return;
    modal.classList.add("active");
    document.body.style.overflow = "hidden";
    window.emitSound(400, 0.05, "triangle");
  }

  function closeModal(type) {
    const modal = getModal(type);
    if (!modal) return;
    modal.classList.remove("active");
    document.body.style.overflow = "";
    window.emitSound(300, 0.05, "triangle");
  }

  function closeAllModals() {
    ["dice", "cards"].forEach((type) => {
      const modal = getModal(type);
      if (modal) modal.classList.remove("active");
    });
    document.body.style.overflow = "";
  }

  function rollDice() {
    const resultEl = $("dice-result");
    if (!resultEl) return;

    let cube = resultEl.querySelector(".dice-cube");
    if (!cube) {
      resultEl.className = "dice-stage";
      resultEl.innerHTML = `
        <div class="dice-cube" aria-hidden="true">
          <span class="dice-face dice-front">1</span>
          <span class="dice-face dice-back">6</span>
          <span class="dice-face dice-right">3</span>
          <span class="dice-face dice-left">4</span>
          <span class="dice-face dice-top">5</span>
          <span class="dice-face dice-bottom">2</span>
        </div>`;
      cube = resultEl.querySelector(".dice-cube");
    }
    if (!cube || cube.classList.contains("dice-rolling")) return;

    const randomInt = (max) => {
      try {
        const values = new Uint32Array(1);
        crypto.getRandomValues(values);
        return values[0] % max;
      } catch {
        return Math.floor(Math.random() * max);
      }
    };

    const finalFace = randomInt(6) + 1;

    const duration = 650 + randomInt(2151); // 650–2800 ms
    const rotations = [720, 900, 1080, 1260, 1440, 1620, 1800, 1980];
    const spinX = rotations[randomInt(rotations.length)] + randomInt(360);
    const spinY = rotations[randomInt(rotations.length)] + randomInt(360);

    const front = cube.querySelector(".dice-front");
    if (front) front.textContent = String(finalFace);

    cube.classList.remove("dice-settled", "dice-rolling");
    cube.style.animationDuration = duration + "ms";
    cube.style.setProperty("--spin-x", spinX + "deg");
    cube.style.setProperty("--spin-y", spinY + "deg");

    void cube.offsetWidth;
    cube.classList.add("dice-rolling");
    resultEl.setAttribute("aria-label", "El dado está rodando");

    let elapsed = 0;
    const tickEvery = Math.max(95, Math.min(145, duration / 14));
    const tickInt = setInterval(() => {
      window.emitSound(220 + randomInt(161), 0.035, "square", 0.18);
      elapsed += tickEvery;
      if (elapsed >= duration) {
        clearInterval(tickInt);
        cube.classList.remove("dice-rolling");
        cube.style.animationDuration = "";
        cube.style.transform = "rotateX(0deg) rotateY(0deg)";
        cube.classList.add("dice-settled");
        resultEl.setAttribute("aria-label", "Resultado del dado: " + finalFace);
        window.emitSound(760, 0.08, "triangle", 0.28);
        setTimeout(() => window.emitSound(980, 0.14, "triangle", 0.22), 90);
      }
    }, tickEvery);
  }
  function drawCard() {
    const resultEl = $("card-result");
    if (!resultEl || resultEl.classList.contains("card-flipping")) return;

    resultEl.className = "card-result-box card-flipping";
    resultEl.innerHTML = '<div class="playing-card playing-card-back" aria-label="Sacando carta"><span class="playing-card-mark">AMS</span></div>';
    window.emitSound(360, 0.08, "sawtooth", 0.18);

    setTimeout(() => {
      const suit = CARD_SUITS[Math.floor(Math.random() * CARD_SUITS.length)];
      const value = CARD_VALUES[Math.floor(Math.random() * CARD_VALUES.length)];
      const symbols = { S: "♠", H: "♥", D: "♦", C: "♣" };
      const red = suit === "H" || suit === "D";
      resultEl.className = "card-result-box";
      resultEl.innerHTML =
        '<div class="playing-card ' + (red ? "red" : "black") + '" aria-label="Carta ' + value + ' ' + symbols[suit] + '">' +
          '<span class="card-corner top">' + value + '<b>' + symbols[suit] + '</b></span>' +
          '<span class="card-center-suit">' + symbols[suit] + '</span>' +
          '<span class="card-corner bottom">' + value + '<b>' + symbols[suit] + '</b></span>' +
        '</div>';
      window.emitSound(760, 0.12, "triangle", 0.22);
    }, 420);

    setTimeout(() => resultEl.classList.remove("card-flipping"), 700);
  }
  function bindModalEvents() {
    document.querySelectorAll("[data-tool-close]").forEach((button) => {
      button.addEventListener("click", () => closeModal(button.dataset.toolClose));
    });
    document.querySelectorAll("[data-tool-roll]").forEach((button) => {
      button.addEventListener("click", rollDice);
    });
    document.querySelectorAll("[data-tool-card]").forEach((button) => {
      button.addEventListener("click", drawCard);
    });

    ["dice", "cards"].forEach((type) => {
      const modal = getModal(type);
      if (!modal) return;

      modal.addEventListener("click", (e) => {
        if (e.target === modal) {
          closeModal(type);
        }
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAllModals();
      }
    });
  }

  function init() {
    ensureModals();
    bindModalEvents();
  }

  return {
    init,
    openModal,
    closeModal,
    closeAllModals,
    rollDice,
    drawCard
  };
})();
window.Tools = Tools;

const GamesMenu = (() => {
  let slides = [];
  let activeIndex = 0;
  let renderedListKey = "";
  let rafId = 0;

  function isAvailableOnCurrentDevice(slide) {
    return true;
  }

  function visibleSlides() {
    return slides.filter(slide => !slide.hidden && isAvailableOnCurrentDevice(slide));
  }

  function listKey(list) {
    return list.map(slide => slide.dataset.game || slide.querySelector("h3")?.textContent || "").join("|");
  }

  function renderDots(list) {
    const dots = document.getElementById("gameDots");
    if (!dots) return;
    const key = listKey(list);
    if (key === renderedListKey) return;

    renderedListKey = key;
    dots.innerHTML = list.map((slide, index) =>
      '<button type="button" class="game-dot" data-dot-index="' + index +
      '" aria-label="Ir a ' + (slide.querySelector("h3")?.textContent || "juego") +
      '" aria-current="' + (index === activeIndex ? "true" : "false") + '"></button>'
    ).join("");

    dots.querySelectorAll("[data-dot-index]").forEach(dot => {
      dot.addEventListener("click", () => goTo(Number(dot.dataset.dotIndex), true));
    });
  }

  function paintActiveDot(list) {
    const dots = document.querySelectorAll("#gameDots [data-dot-index]");
    dots.forEach(dot => {
      dot.setAttribute("aria-current", String(Number(dot.dataset.dotIndex) === activeIndex));
    });
  }

  function updateDots(list) {
    renderDots(list);
    paintActiveDot(list);
  }

  function goTo(index, smooth = true) {
    const list = visibleSlides();
    if (!list.length) return;
    activeIndex = Math.max(0, Math.min(index, list.length - 1));
    const carousel = document.getElementById("gameCarousel");
    const slide = list[activeIndex];

    if (carousel && slide) {
      const targetLeft = slide.offsetLeft - Math.max(0, (carousel.clientWidth - slide.offsetWidth) / 2);
      carousel.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: smooth ? "smooth" : "auto"
      });
    }

    updateControls(list);
  }

  function updateSlideIndices(list) {
    const total = list.length;
    slides.forEach(slide => {
      const index = list.indexOf(slide);
      const label = slide.querySelector(".game-slide-index");
      if (!label) return;
      if (index < 0 || !total) {
        label.textContent = "";
        return;
      }
      label.textContent = String(index + 1).padStart(2, "0") + " / " + String(total).padStart(2, "0");
    });
  }

  function updateControls(list = visibleSlides()) {
    const count = document.getElementById("gameSelectorCount");
    if (count) count.textContent = list.length + " juego" + (list.length === 1 ? "" : "s");
    updateSlideIndices(list);

    const prev = document.getElementById("gamePrev");
    const next = document.getElementById("gameNext");
    if (prev) prev.disabled = list.length <= 1 || activeIndex <= 0;
    if (next) next.disabled = list.length <= 1 || activeIndex >= list.length - 1;

    updateDots(list);
  }

  function syncActive() {
    rafId = 0;
    const list = visibleSlides();
    const carousel = document.getElementById("gameCarousel");
    if (!carousel || !list.length) return;

    const center = carousel.scrollLeft + carousel.clientWidth / 2;
    let best = 0;
    let distance = Infinity;

    list.forEach((slide, index) => {
      const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
      const d = Math.abs(slideCenter - center);
      if (d < distance) {
        distance = d;
        best = index;
      }
    });

    if (best !== activeIndex) {
      activeIndex = best;

      paintActiveDot(list);
    }
  }

  function scheduleSync() {
    if (rafId) return;
    rafId = window.requestAnimationFrame(syncActive);
  }

  function bind() {
    const carousel = document.getElementById("gameCarousel");
    if (!carousel) return;

    slides = [...carousel.querySelectorAll(".game-slide")];

    document.getElementById("gamePrev")?.addEventListener("click", () => goTo(activeIndex - 1));
    document.getElementById("gameNext")?.addEventListener("click", () => goTo(activeIndex + 1));

    carousel.addEventListener("scroll", scheduleSync, { passive: true });

    carousel.addEventListener("keydown", event => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goTo(activeIndex + 1);
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goTo(activeIndex - 1);
      }
    });

    updateControls();
  }

  function init() {
    bind();

    window.addEventListener("resize", () => {
      activeIndex = 0;
      renderedListKey = "";
      updateControls();
    }, { passive: true });
  }

  return { init, goTo };
})();
window.GamesMenu = GamesMenu;

const GamesScrollState = (() => {
  const KEY = "ams-games-home-scroll-v1";
  let saveFrame = 0;

  function isHome() {
    return Boolean(document.getElementById("gameCarousel"));
  }

  function save() {
    if (!isHome()) return;
    try {
      sessionStorage.setItem(KEY, String(Math.max(0, Math.round(window.scrollY || 0))));
    } catch {}
  }

  function scheduleSave() {
    if (saveFrame) return;
    saveFrame = window.requestAnimationFrame(() => {
      saveFrame = 0;
      save();
    });
  }

  function restore() {
    if (!isHome()) return;
    let y = 0;
    try {
      y = Math.max(0, Number(sessionStorage.getItem(KEY) || 0));
    } catch {}
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => window.scrollTo(0, y));
    });
  }

  function init() {
    if (!isHome()) return;
    try { history.scrollRestoration = "manual"; } catch {}
    window.addEventListener("scroll", scheduleSave, { passive: true });
    window.addEventListener("pagehide", save, { passive: true });
    window.addEventListener("beforeunload", save, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") save();
    });
    restore();
  }

  return { init, save, restore };
})();
window.GamesScrollState = GamesScrollState;

const App = (() => {
  function initExternalLinks() {
    document.querySelectorAll('a[target="_blank"]').forEach((link) => {
      if (!link.hasAttribute("rel")) {
        link.setAttribute("rel", "noopener noreferrer");
      }
    });
  }

  function init() {
    GamesScrollState.init();
    PWA.init();
    Theme.init();
Nav.init();
    Tools.init();
    GamesMenu.init();
    initExternalLinks();
  }

  return { init };
})();
window.App = App;

document.addEventListener("DOMContentLoaded", () => {
  App.init();
});
