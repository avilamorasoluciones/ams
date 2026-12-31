const TabuGame = (() => {
  const STORAGE_USAGE_PREFIX = "ams_tabu_used_v1:";
  const STORAGE_UNDO_KEY = "ams_tabu_undo_v1";
  const MAX_UNDO_HISTORY = 12;
  let categoryUsage = {};
  let depletedCategories = [];
  let deckDecisionPending = false;
  let decisionResumeMode = "";
  let players = [];
  let teams = [];
  let teamNameDrafts = [];
  let pool = [];
  let usedWords = [];
  const allCategories = [...new Set((Array.isArray(DB_TABU) ? DB_TABU : []).map(card => String(card?.cat || "").trim().toLocaleLowerCase("es")).filter(Boolean))];
  let selectedCategories = [...allCategories];

  let currentRound = 1;
  let maxRounds = 3;
  let activeTeamIndex = 0;
  let timePerTurn = 60;
  let roleMode = "classic";
  let teamOrder = "alternate";

  let timerId = null;
  let secondsLeft = 0;
  let timerEndsAt = 0;
  let currentWord = null;
  let turnStats = { correct: 0, taboo: 0, skip: 0 };
  let actionHistory = [];
  let countdownTimerId = null;
  let countdownTimeoutId = null;
  let countdownStartTimeoutId = null;
  let turnTransitionBusy = false;
  let lastTimerCueSecond = null;

  function $(id) { return document.getElementById(id); }

  function loadPlayers() {
    try {
      players = window.PlayerRosterTools.loadForGame("tabu", "avila_mora_players");
    } catch(e) { players = []; }
  }

  function savePlayers() {
    try { window.PlayerRosterTools.saveForGame("tabu", players); } catch(e) {}
  }

  function persistActionHistory() {
    actionHistory = actionHistory.slice(-MAX_UNDO_HISTORY);
    try {
      localStorage.setItem(STORAGE_UNDO_KEY, JSON.stringify(actionHistory));
    } catch {
      actionHistory = actionHistory.slice(-6);
      try { localStorage.setItem(STORAGE_UNDO_KEY, JSON.stringify(actionHistory)); } catch {}
    }
  }

  function restoreActionHistory(legacyHistory = []) {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_UNDO_KEY) || "null");
      if (Array.isArray(stored)) return stored.slice(-MAX_UNDO_HISTORY);
    } catch {}
    return Array.isArray(legacyHistory) ? legacyHistory.slice(-MAX_UNDO_HISTORY) : [];
  }

  function clearActionHistory() {
    actionHistory = [];
    try { localStorage.removeItem(STORAGE_UNDO_KEY); } catch {}
  }

  function normalizeWord(word) {
    return String(word || "").trim().toLocaleLowerCase("es");
  }

  function getCategoryCards(category) {
    return DB_TABU.filter(card => String(card?.cat || "").trim().toLocaleLowerCase("es") === category);
  }

  function getUsageKey(category) {
    return STORAGE_USAGE_PREFIX + encodeURIComponent(category);
  }

  function loadCategoryUsage() {
    const loaded = {};
    allCategories.forEach(category => {
      try {
        const value = JSON.parse(localStorage.getItem(getUsageKey(category)) || "[]");
        loaded[category] = Array.isArray(value) ? [...new Set(value.map(normalizeWord).filter(Boolean))] : [];
      } catch (e) {
        loaded[category] = [];
      }
    });
    categoryUsage = loaded;
  }

  function savePersistentDeck() {
    allCategories.forEach(category => {
      try {
        localStorage.setItem(getUsageKey(category), JSON.stringify(categoryUsage[category] || []));
      } catch (e) {}
    });
    renderDeckStats();
  }

  function getCategoryUsageCount(category) {
    const knownWords = new Set(getCategoryCards(category).map(card => normalizeWord(card.word)));
    return (categoryUsage[category] || []).filter(word => knownWords.has(word)).length;
  }

  function getExhaustedCategories() {
    return selectedCategories.filter(category => {
      const total = new Set(getCategoryCards(category).map(card => normalizeWord(card.word))).size;
      return total > 0 && getCategoryUsageCount(category) >= total;
    });
  }

  function loadPersistentDeck(cards) {
    loadCategoryUsage();
    const remaining = cards.filter(card => !(categoryUsage[String(card.cat || "").trim().toLocaleLowerCase("es")] || []).includes(normalizeWord(card.word)));
    pool = window.Utils.shuffleArray([...remaining]);
    depletedCategories = getExhaustedCategories();
    savePersistentDeck();
  }

  function renderDeckStats() {
    const container = $("t-deckStats");
    if (!container) return;
    container.innerHTML = allCategories.map(category => {
      const total = new Set(getCategoryCards(category).map(card => normalizeWord(card.word))).size;
      const used = getCategoryUsageCount(category);
      const available = Math.max(0, total - used);
      const exhausted = total > 0 && available === 0;
      return `<div class="tabu-deck-row">
        <div class="tabu-deck-info">
          <strong>${window.Utils.escapeHTML(displayCategory(category))}</strong>
          <span>${used} usadas · ${available} disponibles · ${total} total</span>
          ${exhausted ? '<small class="tabu-deck-exhausted">Ciclo agotado</small>' : ''}
        </div>
        <button type="button" class="btn ghost tabu-deck-reset" data-reset-deck="${window.Utils.escapeHTML(category)}">Reiniciar</button>
      </div>`;
    }).join("");
  }

  function resetCategoryDeck(category) {
    if (!allCategories.includes(category)) return;
    const total = getCategoryCards(category).length;
    if (!confirm(`¿Reiniciar el historial de ${displayCategory(category)}? Sus ${total} palabras volverán a estar disponibles.`)) return;
    categoryUsage[category] = [];
    savePersistentDeck();
    window.emitSound(560, 0.08, "sine");
  }

  function resetAllDecks() {
    if (!confirm("¿Reiniciar todos los mazos? Se borrará el historial de palabras utilizadas en este dispositivo para todas las categorías.")) return;
    allCategories.forEach(category => { categoryUsage[category] = []; });
    savePersistentDeck();
    window.emitSound(560, 0.1, "triangle");
  }

  function showDeckDecision(resumeMode = "start-turn") {
    const exhausted = deckDecisionPending && depletedCategories.length
      ? [...depletedCategories]
      : getExhaustedCategories();
    if (!exhausted.length) return false;

    if (!deckDecisionPending) {
      depletedCategories = exhausted;
      decisionResumeMode = resumeMode;
      deckDecisionPending = true;
    }

    if (timerId) {
      secondsLeft = Math.max(0, Math.ceil((timerEndsAt - Date.now()) / 1000));
      clearInterval(timerId);
      timerId = null;
      timerEndsAt = 0;
      updateTimerUI();
    }

    const names = exhausted.map(displayCategory);
    $("t-deckDecisionCategories").innerHTML = names.map(name => `<span class="tabu-deck-chip">${window.Utils.escapeHTML(name)}</span>`).join("");
    const message = exhausted.length === 1
      ? `Se utilizaron todas las palabras disponibles de ${names[0]} en este dispositivo.`
      : `Se utilizaron todas las palabras disponibles de estas categorías: ${names.join(", ")}.`;
    $("t-deckDecisionMessage").textContent = message;
    $("t-deckDecision").hidden = false;
    window.emitSound(330, 0.12, "triangle");
    setTimeout(() => window.emitSound(260, 0.16, "sine"), 120);
    saveSession();
    return true;
  }

  function continueWithRepeatedWords() {
    if (!deckDecisionPending || $("t-deckDecision")?.hidden === true) return;
    if (turnTransitionBusy) return;
    turnTransitionBusy = true;
    const resetCategories = [...depletedCategories];
    const resetWords = new Set();

    resetCategories.forEach(category => {
      const cards = getCategoryCards(category);
      cards.forEach(card => resetWords.add(normalizeWord(card.word)));
      categoryUsage[category] = [];
      pool = pool.filter(card => String(card?.cat || "").trim().toLocaleLowerCase("es") !== category);
      pool.push(...cards);
    });

    // Al aceptar explícitamente las repeticiones, estas categorías pueden volver a aportar
    // palabras ya vistas durante esta partida; las demás conservan su historial.
    usedWords = usedWords.filter(word => !resetWords.has(word));
    pool = window.Utils.shuffleArray(pool);
    clearActionHistory();
    updateUndoButton();
    savePersistentDeck();

    deckDecisionPending = false;
    depletedCategories = [];
    $("t-deckDecision").hidden = true;
    window.emitSound(650, 0.08, "triangle");

    const resumeMode = decisionResumeMode;
    decisionResumeMode = "";
    if (resumeMode === "next-word") {
      if (loadWord()) startTimer(true);
    } else {
      startTimer(false);
    }
    turnTransitionBusy = false;
    saveSession();
  }

  function finishAfterDeckDecision() {
    if (!deckDecisionPending || $("t-deckDecision")?.hidden === true || turnTransitionBusy) return;
    turnTransitionBusy = true;
    const wasActiveTurn = decisionResumeMode === "next-word";
    deckDecisionPending = false;
    decisionResumeMode = "";
    $("t-deckDecision").hidden = true;
    clearInterval(timerId);
    timerId = null;
    timerEndsAt = 0;
    if (wasActiveTurn && teams[activeTeamIndex]) {
      const activeTeam = teams[activeTeamIndex];
      const pointsEarned = turnStats.correct - turnStats.taboo;
      activeTeam.stats.correct += turnStats.correct;
      activeTeam.stats.taboo += turnStats.taboo;
      activeTeam.stats.skip += turnStats.skip;
      activeTeam.stats.score += pointsEarned;
    }
    window.emitSound(220, 0.2, "sawtooth");
    turnTransitionBusy = false;
    endGame();
  }

  function saveSession(screen = document.querySelector(".im-screen.active")?.id || "t-scr-lobby") {
    window.GameSession?.save("tabu", { players, teams, teamNameDrafts, pool, usedWords, selectedCategories, categoryUsage, depletedCategories, deckDecisionPending, decisionResumeMode, currentRound, maxRounds, activeTeamIndex, timePerTurn, roleMode, teamOrder, secondsLeft, timerEndsAt, currentWord, turnStats, screen, savedAt: Date.now() });
  }

  function changeScreen(id) {
    document.querySelectorAll(".im-screen").forEach(s => s.classList.remove("active"));
    $(id).classList.add("active");
    document.body.classList.toggle("playing", id !== "t-scr-lobby" && id !== "t-scr-teams");
    document.body.classList.toggle("tabu-live-round", id === "t-scr-game");
    saveSession(id);
  }

  function renderPlayers() {
    const list = $("t-uiPlayerList");
    if (players.length === 0) {
      list.innerHTML = '<div class="muted center full-width">Añade los jugadores.</div>';
      window.PlayerRosterTools.refresh("t", players);
      return;
    }
    list.innerHTML = players.map((p, i) => `
      <div class="player-tag"><span class="player-tag-name">${window.uiIcon("user")} ${window.Utils.escapeHTML(p)}</span><button type="button" class="player-edit-btn" data-edit="${i}" aria-label="Editar ${window.Utils.escapeHTML(p)}" title="Editar nombre">✎</button><button type="button" class="delete-btn" data-remove="${i}" aria-label="Eliminar ${window.Utils.escapeHTML(p)}">×</button></div>
    `).join("");
    window.PlayerRosterTools.refresh("t", players);
  }

  function editPlayer(index) {
    const realIndex = Number(index);
    if (!Number.isInteger(realIndex) || !players[realIndex]) return;
    const entered = prompt("Edita el nombre para distinguir a esta persona:", players[realIndex]);
    if (entered === null) return;
    const name = window.PlayerRosterTools.cleanName(entered);
    if (!name) return alert("El nombre no puede quedar vacío.");
    const validation = window.PlayerRosterTools.validateName(name, players, realIndex);
    if (!validation.valid) return alert(window.PlayerRosterTools.duplicateMessage(validation.groups));
    players[realIndex] = name;
    savePlayers();
    renderPlayers();
  }

  function addPlayer() {
    const input = $("t-inpName");
    const name = window.PlayerRosterTools.cleanName(input.value);
    if (!name) return;
    const validation = window.PlayerRosterTools.validateName(name, players);
    if (!validation.valid) {
      alert(window.PlayerRosterTools.duplicateMessage(validation.groups));
      input.select();
      return;
    }
    players.push(name);
    $("t-inpName").value = "";
    savePlayers();
    renderPlayers();
    window.emitSound(560, 0.08, "triangle");
  }

  function clearPlayers() {
    if (!confirm("¿Limpiar los " + players.length + " participantes de Tabú? Esto no afectará a los demás juegos.")) return;
    players = [];
    savePlayers();
    renderPlayers();
    window.emitSound(250, 0.12, "sawtooth");
  }

  function displayCategory(category) {
    const value = String(category || "").trim();
    return value ? value.charAt(0).toLocaleUpperCase("es") + value.slice(1) : "";
  }

  function renderCategories() {
    const container = $("t-categories");
    if (!container) return;
    container.innerHTML = allCategories.map(category => {
      const checked = selectedCategories.includes(category) ? " checked" : "";
      const safeCategory = window.Utils.escapeHTML(category);
      const label = window.Utils.escapeHTML(displayCategory(category));
      return `<label class="game-category-option"><input type="checkbox" data-category value="${safeCategory}"${checked}><span>${label}</span></label>`;
    }).join("");
  }

  function readSelectedCategories() {
    const container = $("t-categories");
    return container ? Array.from(container.querySelectorAll('input[type="checkbox"][data-category]:checked')).map(input => input.value) : [...selectedCategories];
  }

  function startGame() {
    clearActionHistory();
    selectedCategories = readSelectedCategories();
    if (!window.PlayerRosterTools.ensureUnique(players)) return;
    if (!selectedCategories.length) return alert("Selecciona al menos una categoría para jugar.");
    const numTeams = parseInt($("t-selTeams").value);
    if (players.length < numTeams * 2) {
      return alert(`Para ${numTeams} equipos, necesitas al menos ${numTeams * 2} jugadores.`);
    }

    maxRounds = parseInt($("t-selRounds").value);
    timePerTurn = parseInt($("t-selTime").value);
    roleMode = ["classic", "duel", "half"].includes($("t-selRoleMode")?.value) ? $("t-selRoleMode").value : "classic";

    const seenWords = new Set();
    const uniqueCards = DB_TABU.filter(card => {
      if (!selectedCategories.includes(String(card?.cat || "").trim().toLocaleLowerCase("es"))) return false;
      const key = normalizeWord(card?.word);
      if (!key || seenWords.has(key)) return false;
      seenWords.add(key);
      return true;
    });

    if (!uniqueCards.length) return alert("No hay tarjetas disponibles en las categorías seleccionadas.");
    loadPersistentDeck(uniqueCards);
    usedWords = [];
    deckDecisionPending = false;
    decisionResumeMode = "";

    const shuffledPlayers = window.Utils.shuffleArray([...players]);
    teams = Array.from({length: numTeams}, (_, i) => ({
      name: `Equipo ${i + 1}`,
      defaultName: `Equipo ${i + 1}`,
      members: [],
      speakerIdx: 0,
      stats: { score: 0, correct: 0, taboo: 0, skip: 0 },
      turnInRound: 0,
      roundDone: false
    }));

    shuffledPlayers.forEach((p, i) => teams[i % numTeams].members.push(p));

    teamNameDrafts = teams.map((t, i) => teamNameDrafts[i] || t.defaultName || ("Equipo " + (i + 1)));
    renderTeamSetup();

    currentRound = 1;
    activeTeamIndex = 0;

    changeScreen("t-scr-teams");
  }

  function renderTeamSetup() {
    $("t-uiTeamsList").innerHTML = teams.map((t, i) => `
      <div class="team-card">
        <div class="team-name">Equipo ${i + 1}</div>
        <input class="team-name-input" id="t-teamName-${i}" type="text" maxlength="24" autocomplete="off" placeholder="Nombre del equipo..." aria-label="Nombre del equipo ${i + 1}" />
        <div class="team-members">${t.members.map(window.Utils.escapeHTML).join(" · ")}</div>
      </div>
    `).join("");

    teams.forEach((team, i) => {
      const input = $(`t-teamName-${i}`);
      if (input) input.value = teamNameDrafts[i] || "";
    });

    teams.forEach((team, i) => {
      const input = $(`t-teamName-${i}`);
      if (!input) return;
      input.addEventListener("input", () => {
        teamNameDrafts[i] = input.value;
        saveSession("t-scr-teams");
      });
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          input.blur();
        }
      });
    });
  }

  function confirmTeamNames() {
    teams.forEach((team, i) => {
      const input = $(`t-teamName-${i}`);
      const name = input?.value.trim();
      team.name = name || team.defaultName || ("Equipo " + (i + 1));
      teamNameDrafts[i] = name || "";
    });
    setupTurn();
  }

  function updateLiveStats() {
    $("t-liveCorrect").textContent = turnStats.correct;
    $("t-liveTaboo").textContent = turnStats.taboo;
    $("t-liveSkip").textContent = turnStats.skip;
  }

  function setActionFeedback(button) {
    if (!button) return;
    button.classList.remove("tabu-action-feedback");
    void button.offsetWidth;
    button.classList.add("tabu-action-feedback");
    setTimeout(() => button.classList.remove("tabu-action-feedback"), 140);
  }

  function getTeamTurnLimit(team) {
    if (roleMode === "half") return 2;
    // Todos los equipos juegan la cantidad de turnos del equipo más grande.
    // Así se igualan las oportunidades de puntuar cuando los equipos tienen
    // tamaños distintos; los equipos pequeños repetirán su rotación al final.
    const largestTeam = teams.reduce((largest, item) => Math.max(largest, item?.members?.length || 0), 1);
    return Math.max(1, largestTeam);
  }

  function isExtraTeamTurn(team = teams[activeTeamIndex]) {
    if (roleMode === "half" || !team) return false;
    return (Number(team.turnInRound) || 0) >= (team.members?.length || 0);
  }

  function updateExtraTurnNotice() {
    const preturnNotice = $("t-extraTurnNotice");
    const liveNotice = $("t-liveExtraTurnNotice");
    const extra = isExtraTeamTurn();
    const teamName = teams[activeTeamIndex]?.name || "Este equipo";
    const message = extra
      ? `Turno extra de equilibrio: ${teamName} tiene menos integrantes que el equipo más grande. Por eso repite la rotación para que todos los equipos tengan la misma cantidad de turnos y oportunidades de sumar puntos.`
      : "";
    [preturnNotice, liveNotice].forEach(element => {
      if (!element) return;
      element.hidden = !extra;
      element.textContent = message;
    });
  }

  function findNextUndoneTeam(startIndex, doneIndexes = []) {
    for (let offset = 1; offset <= teams.length; offset++) {
      const index = (startIndex + offset) % teams.length;
      if (!teams[index]?.roundDone && !doneIndexes.includes(index)) return index;
    }
    return -1;
  }

  function getNextTurnPosition() {
    const team = teams[activeTeamIndex];
    const nextIndex = (Number(team?.turnInRound) || 0) + 1;
    const finishesTeam = nextIndex >= getTeamTurnLimit(team);
    if (teamOrder === "blocks" && !finishesTeam) {
      return { teamIndex: activeTeamIndex, turnIndex: nextIndex, round: currentRound };
    }
    const doneIndexes = finishesTeam ? [activeTeamIndex] : [];
    const nextTeamIndex = findNextUndoneTeam(activeTeamIndex, doneIndexes);
    if (nextTeamIndex >= 0) {
      return { teamIndex: nextTeamIndex, turnIndex: teams[nextTeamIndex].turnInRound || 0, round: currentRound };
    }
    return { teamIndex: 0, turnIndex: 0, round: currentRound + 1 };
  }

  function getNextTurnLabel() {
    const next = getNextTurnPosition();
    if (next.round > maxRounds) return "¡La partida termina después de este turno!";
    const nextTeam = teams[next.teamIndex];
    const nextRoles = getTurnRoles(nextTeam, next.turnIndex);
    const nextSpeakers = nextRoles.speakers.join(" · ");
    const roleLabel = nextRoles.speakers.length > 1 ? " · dan pistas " : " · da pistas ";
    return "Siguiente: " + (nextTeam?.name || "Equipo") + (nextSpeakers ? roleLabel + nextSpeakers : "");
  }

  function getTurnProgress() {
    const turnsPerRound = teams.reduce((total, team) => total + getTeamTurnLimit(team), 0);
    const completedThisRound = teams.reduce((total, team) => {
      const limit = getTeamTurnLimit(team);
      return total + (team.roundDone ? limit : Math.min(limit, Math.max(0, Number(team.turnInRound) || 0)));
    }, 0);
    const totalTurns = turnsPerRound * maxRounds;
    const currentTurn = Math.min(totalTurns, ((currentRound - 1) * turnsPerRound) + completedThisRound + 1);
    return { current: currentTurn, total: totalTurns };
  }

  function updateTurnProgressUI() {
    const element = $("t-liveTurnProgress");
    if (!element) return;
    const progress = getTurnProgress();
    element.textContent = "Turno " + progress.current + " de " + progress.total;
    element.setAttribute("aria-label", "Turno " + progress.current + " de " + progress.total);
  }

  function updateRoleModeHint() {
    const hint = $("t-roleModeHint");
    if (!hint) return;
    const numTeams = Math.max(1, parseInt($("t-selTeams")?.value || "2", 10));
    const teamSize = Math.ceil(players.length / numTeams);
    const turns = roleMode === "half" ? 2 : teamSize;
    const modeText = roleMode === "classic"
      ? "👥 Normal: cada integrante dará pistas en un turno y adivinará en los turnos de sus compañeros."
      : roleMode === "duel"
        ? "🤝 Parejas: cada turno será 1 contra 1; las parejas rotarán para que todos den pistas y todos adivinen."
        : "🔀 50/50: los dos grupos intercambiarán sus funciones en el segundo turno.";
    hint.textContent = modeText + " Cada equipo completa " + turns + " turnos por ronda.";
  }

  function getTurnRoles(team, turnIndex = Number(team?.turnInRound) || 0) {
    const members = team?.members || [];
    const count = members.length;
    if (!count) return { speakers: [], guessers: [] };
    const start = ((Number(team.speakerIdx) || 0) % count + count) % count;
    const at = offset => members[(start + offset + count) % count];
    if (roleMode === "classic") {
      const speaker = at(turnIndex % count);
      return { speakers: [speaker], guessers: members.filter(name => name !== speaker) };
    }
    if (roleMode === "duel") {
      const speaker = at(turnIndex % count);
      const guesser = at((turnIndex + 1) % count);
      return { speakers: [speaker], guessers: [guesser] };
    }
    const speakerCount = Math.ceil(count / 2);
    const firstGroup = Array.from({ length: speakerCount }, (_, i) => at(i));
    const secondGroup = members.filter(name => !firstGroup.includes(name));
    return turnIndex % 2 === 0
      ? { speakers: firstGroup, guessers: secondGroup }
      : { speakers: secondGroup, guessers: firstGroup };
  }

  function setupTurn() {
    if (currentRound > maxRounds) {
      endGame();
      return;
    }

    turnStats = { correct: 0, taboo: 0, skip: 0 };
    clearActionHistory();
    updateUndoButton();
    updateLiveStats();

    const activeTeam = teams[activeTeamIndex];
    const watcherTeamIndex = (activeTeamIndex + 1) % teams.length;
    const watcherTeam = teams[watcherTeamIndex];
    const roles = getTurnRoles(activeTeam, activeTeam.turnInRound || 0);
    updateExtraTurnNotice();

    $("t-txtTurnRound").textContent = `Ronda ${currentRound} de ${maxRounds}`;
    updateTurnProgressUI();
    $("t-txtActiveTeam").textContent = activeTeam.name;
    $("t-txtSpeaker").textContent = roles.speakers.join(" · ") || "Sin asignar";
    $("t-txtActiveMembers").textContent = roles.guessers.join(" · ") || "Sin compañeros asignados";
    const preturnSpeakerLabel = $("t-txtSpeaker").parentElement;
    if (preturnSpeakerLabel) preturnSpeakerLabel.firstChild.textContent = roles.speakers.length === 1 ? "Da las pistas: " : "Dan las pistas: ";
    const preturnGuessLabel = $("t-txtActiveMembers").parentElement;
    if (preturnGuessLabel) preturnGuessLabel.firstChild.textContent = roles.guessers.length === 1 ? "Adivina: " : "Adivinan: ";
    $("t-txtWatcher").textContent = watcherTeam.name;
    $("t-txtWatcherMembers").textContent = watcherTeam.members.join(" · ");

    changeScreen("t-scr-preturn");
    showDeckDecision("start-turn");
  }

  function clearCountdownTimers(hideOverlay = true) {
    clearInterval(countdownTimerId);
    clearTimeout(countdownTimeoutId);
    clearTimeout(countdownStartTimeoutId);
    countdownTimerId = null;
    countdownTimeoutId = null;
    countdownStartTimeoutId = null;
    if (hideOverlay) {
      const overlay = $("t-countdown");
      if (overlay) overlay.hidden = true;
    }
  }

  function cancelCountdown() {
    // Cancela únicamente el preconteo: no consume tarjetas, no modifica puntos
    // ni avanza el turno. El equipo vuelve a la pantalla previa para prepararse.
    if (!countdownTimerId && !countdownTimeoutId && !countdownStartTimeoutId) return;
    clearCountdownTimers(true);
    const overlay = $("t-countdown");
    if (overlay) overlay.hidden = true;
    if ($("t-scr-preturn")?.classList.contains("active")) {
      saveSession("t-scr-preturn");
    }
  }

  function startCountdown() {
    if (!$("t-scr-preturn")?.classList.contains("active") || countdownTimerId || countdownTimeoutId || countdownStartTimeoutId || deckDecisionPending) return;
    clearCountdownTimers(true);
    const overlay = $("t-countdown");
    const number = $("t-countdownNumber");
    if (!overlay || !number) return;
    let count = 5;

    overlay.hidden = false;
    number.textContent = count;
    number.style.animation = "none";
    void number.offsetWidth;
    number.style.animation = "tabu-count-pop .7s ease both";
    window.emitSound(520, 0.08, "sine");

    countdownTimerId = setInterval(() => {
      count--;
      if (count < 1) return;

      number.textContent = count;
      number.style.animation = "none";
      void number.offsetWidth;
      number.style.animation = "tabu-count-pop .7s ease both";
      window.emitSound(count === 1 ? 700 : 520, 0.08, "sine");
      if (count > 1) return;

      clearInterval(countdownTimerId);
      countdownTimerId = null;
      countdownTimeoutId = setTimeout(() => {
        countdownTimeoutId = null;
        if (!document.getElementById("t-scr-preturn")?.classList.contains("active")) return;
        number.textContent = "¡YA!";
        number.style.animation = "none";
        void number.offsetWidth;
        number.style.animation = "tabu-count-pop .7s ease both";
        window.emitSound(900, 0.16, "triangle");

        countdownStartTimeoutId = setTimeout(() => {
          countdownStartTimeoutId = null;
          if (!document.getElementById("t-scr-preturn")?.classList.contains("active")) return;
          overlay.hidden = true;
          startTimer();
        }, 450);
      }, 1000);
    }, 1000);
  }

  function updateLiveTurnContext() {
    const activeTeam = teams[activeTeamIndex];
    const watcherTeam = teams[(activeTeamIndex + 1) % teams.length];
    const roles = getTurnRoles(activeTeam, activeTeam.turnInRound || 0);
    $("t-liveSpeaker").textContent = roles.speakers.join(" · ") || "-";
    const speakerLabel = $("t-liveSpeaker").previousElementSibling;
    if (speakerLabel) speakerLabel.textContent = roles.speakers.length === 1 ? "Da las pistas:" : "Dan las pistas:";
    const guessers = roles.guessers;
    $("t-liveGuessers").textContent = guessers.join(" · ") || "Sin compañeros";
    const guessersLabel = $("t-liveGuessersLabel");
    if (guessersLabel) guessersLabel.textContent = guessers.length === 1 ? "Adivina:" : "Adivinan:";
    $("t-livePlayingTeam").textContent = activeTeam?.name || "Equipo";
    $("t-liveWatchingTeam").textContent = watcherTeam?.name || "Equipo";
  }

  function startTimer(resume = false) {
    if (!resume) {
      if (!loadWord()) return;
      secondsLeft = timePerTurn;
      timerEndsAt = Date.now() + (timePerTurn * 1000);
    } else if (!timerEndsAt) {
      timerEndsAt = Date.now() + (Math.max(0, secondsLeft) * 1000);
    }

    clearInterval(timerId);
    lastTimerCueSecond = null;
    updateTimerUI();
    $("t-liveTeam").textContent = teams[activeTeamIndex]?.name || "Equipo";
    $("t-liveRound").textContent = "Ronda " + currentRound + " de " + maxRounds;
    updateTurnProgressUI();
    updateLiveTurnContext();
    updateExtraTurnNotice();
    changeScreen("t-scr-game");

    timerId = setInterval(() => {
      const previousSecondsLeft = secondsLeft;
      const remaining = Math.max(0, timerEndsAt - Date.now());
      secondsLeft = Math.ceil(remaining / 1000);
      updateTimerUI();

      if (secondsLeft > 0 && secondsLeft <= 10 && secondsLeft !== lastTimerCueSecond) {
        lastTimerCueSecond = secondsLeft;
        window.emitSound(1000, 0.03, "sine");
      }

      if (remaining <= 0) {
        clearInterval(timerId);
        timerId = null;
        secondsLeft = 0;
        updateTimerUI();
        saveSession("t-scr-game");
        finishTurn();
      } else if (secondsLeft !== previousSecondsLeft) {
        saveSession("t-scr-game");
      }
    }, 250);
  }

  function updateTimerUI() {
    const mins = Math.floor(secondsLeft / 60).toString().padStart(2, "0");
    const secs = (secondsLeft % 60).toString().padStart(2, "0");
    const timerEl = $("t-uiTimer");
    timerEl.textContent = `${mins}:${secs}`;

    if (secondsLeft <= 10) timerEl.classList.add("blinking");
    else timerEl.classList.remove("blinking");
  }

  function loadWord() {
    // No detener la partida por agotar una categoría: el mazo combinado sigue
    // mientras exista al menos una tarjeta disponible en cualquier categoría elegida.
    if (pool.length === 0 && showDeckDecision(timerEndsAt ? "next-word" : "start-turn")) return false;
    let nextWord = null;

    while (pool.length > 0 && !nextWord) {
      const candidate = pool.pop();
      const key = normalizeWord(candidate?.word);
      if (!key) continue;
      nextWord = candidate;
      usedWords.push(key);
      const category = String(candidate.cat || "").trim().toLocaleLowerCase("es");
      if (!Array.isArray(categoryUsage[category])) categoryUsage[category] = [];
      if (!categoryUsage[category].includes(key)) categoryUsage[category].push(key);
      savePersistentDeck();
    }

    if (!nextWord) {
      // Si no quedan tarjetas por el historial, la decisión de reinicio se presenta
      // antes de cerrar el turno; nunca se usa una alerta nativa del navegador.
      if (showDeckDecision(timerEndsAt ? "next-word" : "start-turn")) return false;
      clearInterval(timerId);
      finishTurn();
      return false;
    }

    currentWord = nextWord;
    $("t-catBadge").textContent = displayCategory(currentWord.cat);
    $("t-txtMainWord").textContent = currentWord.word;
    $("t-uiForbiddenList").innerHTML = currentWord.forbidden.map(w => `<li>${window.Utils.escapeHTML(w)}</li>`).join("");
    return true;
  }

  function updateUndoButton() {
    const button = $("t-btnUndo");
    if (button) button.disabled = actionHistory.length === 0;
  }

  function renderCurrentWord() {
    if (!currentWord) return;
    $("t-catBadge").textContent = displayCategory(currentWord.cat);
    $("t-txtMainWord").textContent = currentWord.word;
    $("t-uiForbiddenList").innerHTML = currentWord.forbidden.map(w => `<li>${window.Utils.escapeHTML(w)}</li>`).join("");
  }

  function undoLastAction() {
    if (!actionHistory.length || !$("t-scr-game").classList.contains("active")) return;
    const previous = actionHistory.pop();
    persistActionHistory();
    pool = [...previous.pool];
    usedWords = [...previous.usedWords];
    currentWord = previous.currentWord;
    turnStats = { ...previous.turnStats };
    if (previous.categoryUsage && typeof previous.categoryUsage === "object") categoryUsage = previous.categoryUsage;
    savePersistentDeck();
    renderCurrentWord();
    updateLiveStats();
    updateUndoButton();
    saveSession("t-scr-game");
    window.emitSound(520, 0.08, "sine");
  }

  function recordAction(type) {
    // Ignorar pulsaciones repetidas/tardías y cualquier acción mientras se decide el mazo.
    if (!$("t-scr-game")?.classList.contains("active") || !timerEndsAt || deckDecisionPending || turnTransitionBusy) return;

    if (Date.now() >= timerEndsAt) {
      clearInterval(timerId);
      timerId = null;
      secondsLeft = 0;
      updateTimerUI();
      finishTurn();
      return;
    }

    actionHistory.push({
      type,
      currentWord,
      pool: [...pool],
      usedWords: [...usedWords],
      turnStats: { ...turnStats },
      categoryUsage: JSON.parse(JSON.stringify(categoryUsage))
    });
    if (actionHistory.length > MAX_UNDO_HISTORY) actionHistory.shift();
    persistActionHistory();

    if (type === 'correct') {
      turnStats.correct++;
      window.emitSound(600, 0.1, "triangle");
    } else if (type === 'taboo') {
      turnStats.taboo++;
      window.emitSound(200, 0.2, "sawtooth");
    } else {
      turnStats.skip++;
      window.emitSound(400, 0.1, "sine");
    }
    updateLiveStats();
    const hasNextWord = loadWord();
    updateUndoButton();
    saveSession(hasNextWord ? "t-scr-game" : (deckDecisionPending ? "t-scr-game" : "t-scr-turn-summary"));
  }

  function finishTurn() {
    // Solo se puede cerrar una vez y únicamente desde un turno realmente activo.
    if (!$("t-scr-game")?.classList.contains("active") || turnTransitionBusy) return;
    turnTransitionBusy = true;
    clearInterval(timerId);
    timerId = null;
    timerEndsAt = 0;
    secondsLeft = 0;
    window.emitSound(220, 0.4, "sawtooth");
    const activeTeam = teams[activeTeamIndex];
    const pointsEarned = turnStats.correct - turnStats.taboo;

    activeTeam.stats.correct += turnStats.correct;
    activeTeam.stats.taboo += turnStats.taboo;
    activeTeam.stats.skip += turnStats.skip;
    activeTeam.stats.score += pointsEarned;
    // La rotación de roles avanza al cerrar la ronda completa del equipo.

    $("t-txtSummaryTeam").textContent = "Puntaje de " + activeTeam.name;
    $("t-txtNextTurn").textContent = getNextTurnLabel();
    $("t-statCorrect").textContent = turnStats.correct;
    $("t-statTaboo").textContent = turnStats.taboo;
    $("t-statPoints").textContent = pointsEarned > 0 ? `+${pointsEarned}` : pointsEarned;

    const isLastTurn = getNextTurnPosition().round > maxRounds;
    $("t-btnNextTurn").innerHTML = isLastTurn ? window.uiIcon("crown") + " Ver resultados" : "Siguiente turno " + window.uiIcon("next");

    changeScreen("t-scr-turn-summary");
    turnTransitionBusy = false;
  }

  function advanceNextTurn() {
    // Un doble toque no puede saltarse turnos ni rondas.
    if (!$("t-scr-turn-summary")?.classList.contains("active") || turnTransitionBusy || deckDecisionPending) return;
    turnTransitionBusy = true;
    const activeTeam = teams[activeTeamIndex];
    activeTeam.turnInRound = (Number(activeTeam.turnInRound) || 0) + 1;
    const teamFinished = activeTeam.turnInRound >= getTeamTurnLimit(activeTeam);

    if (teamFinished) {
      activeTeam.turnInRound = 0;
      activeTeam.roundDone = true;
      activeTeam.speakerIdx = ((Number(activeTeam.speakerIdx) || 0) + 1) % activeTeam.members.length;
    }

    if (teamOrder === "blocks" && !teamFinished) {
      // El equipo actual completa sus turnos antes de pasar al siguiente.
    } else {
      const nextTeamIndex = findNextUndoneTeam(activeTeamIndex);
      if (nextTeamIndex >= 0) {
        activeTeamIndex = nextTeamIndex;
      } else {
        currentRound++;
        teams.forEach(team => { team.roundDone = false; team.turnInRound = 0; });
        activeTeamIndex = 0;
      }
    }

    if (currentRound > maxRounds) endGame();
    else setupTurn();
    turnTransitionBusy = false;
  }

  let cancelIncludesCurrentTurn = false;

  function requestCancelGame() {
    cancelIncludesCurrentTurn = $("t-scr-game")?.classList.contains("active") === true;
    clearInterval(timerId);
    timerId = null;
    clearCountdownTimers(true);
    $("t-countdown").hidden = true;
    changeScreen("t-scr-cancel");
  }

  function showCancelledResults() {
    endGame({ cancelled: true, includeCurrentTurn: cancelIncludesCurrentTurn });
  }

  function keepGame() {
    if (currentWord && timerEndsAt) {
      const remaining = timerEndsAt - Date.now();
      if (remaining > 0) {
        secondsLeft = Math.max(0, Math.ceil(remaining / 1000));
        startTimer(true);
      } else {
        // El tiempo pudo agotarse mientras se mostraba la confirmación.
        // Se cierra y contabiliza el turno actual en vez de reiniciarlo.
        secondsLeft = 0;
        finishTurn();
      }
      return;
    }

    setupTurn();
  }

  function confirmCancelGame() {
    clearInterval(timerId);
    timerId = null;
    clearCountdownTimers(true);
    timerEndsAt = 0;
    secondsLeft = 0;
    currentWord = null;
    turnStats = { correct: 0, taboo: 0, skip: 0 };
    clearActionHistory();
    window.GameSession?.clear("tabu");
    teamNameDrafts = [];
    pool = [];
    usedWords = [];
    depletedCategories = [];
    deckDecisionPending = false;
    decisionResumeMode = "";
    teams = [];
    currentRound = 1;
    activeTeamIndex = 0;
    changeScreen("t-scr-lobby");
  }

  function endGame(options = {}) {
    const { cancelled = false, includeCurrentTurn = false } = options;
    clearActionHistory();

    // Los resultados parciales se calculan sobre copias para no sumar dos veces
    // el turno actual ni alterar las estadísticas originales de la partida.
    const resultTeams = teams.map(team => ({
      ...team,
      stats: { ...team.stats }
    }));

    if (cancelled && includeCurrentTurn) {
      const activeTeam = resultTeams[activeTeamIndex];
      if (activeTeam) {
        activeTeam.stats.correct += Number(turnStats.correct) || 0;
        activeTeam.stats.taboo += Number(turnStats.taboo) || 0;
        activeTeam.stats.skip += Number(turnStats.skip) || 0;
        activeTeam.stats.score += (Number(turnStats.correct) || 0) - (Number(turnStats.taboo) || 0);
      }
    }

    resultTeams.sort((a, b) => b.stats.score - a.stats.score);
    const topScore = resultTeams[0]?.stats.score ?? 0;
    const winners = resultTeams.filter(t => t.stats.score === topScore);
    $("t-scr-result").querySelector(".winner-title").textContent = cancelled
      ? "Resultados hasta la cancelación"
      : (winners.length > 1 ? "¡Empate!" : "¡Tenemos ganador!");
    $("t-uiFinalResults").innerHTML = resultTeams.map(t => `
      <div class="team-card" style="${t.stats.score === topScore ? 'border-color:var(--warning); background: rgba(245,158,11,0.1);' : ''}">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <h2 class="team-name" style="${t.stats.score === topScore ? 'color:var(--warning); font-size:1.5rem;' : ''}">
            ${t.stats.score === topScore ? window.uiIcon("crown") + " " : ""}${window.Utils.escapeHTML(t.name)}
          </h2>
          <div class="giant-score" style="font-size:2rem; margin-top:0;">${t.stats.score} pts</div>
        </div>
        <p class="muted" style="font-size:0.9rem; margin-top:4px;">
          ${window.uiIcon("check")} Aciertos: ${t.stats.correct} | ${window.uiIcon("close")} Tabús: ${t.stats.taboo} |  Saltos: ${t.stats.skip}
        </p>
      </div>
    `).join("");

    if (!cancelled) {
      window.emitSound(800, 0.1, "triangle");
      setTimeout(() => window.emitSound(1000, 0.2, "triangle"), 150);
      setTimeout(() => window.emitSound(1200, 0.4, "triangle"), 350);
    }

    changeScreen("t-scr-result");
    window.GameSession?.clear("tabu");
  }

  function returnToLobby() {
    window.GameSession?.clear("tabu");
    clearInterval(timerId);
    timerId = null;
    clearCountdownTimers(true);
    timerEndsAt = 0;
    secondsLeft = 0;
    currentWord = null;
    turnStats = { correct: 0, taboo: 0, skip: 0 };
    clearActionHistory();
    changeScreen("t-scr-lobby");
  }

  function init() {
    loadPlayers(); // Cargar globales
    $("t-btnAddPlayer").onclick = addPlayer;
    $("t-btnClearPlayers").onclick = clearPlayers;
    $("t-inpName").onkeydown = (e) => { if (e.key === "Enter") addPlayer(); };

    $("t-uiPlayerList").onclick = (e) => {
      const editButton = e.target.closest("[data-edit]");
      if (editButton) {
        editPlayer(editButton.dataset.edit);
        return;
      }
      const removeButton = e.target.closest("[data-remove]");
      if (removeButton) {
        players.splice(removeButton.dataset.remove, 1);
        savePlayers();
        renderPlayers();
      }
    };
    window.PlayerRosterTools.bindBulk({
      prefix: "t",
      getPlayers: () => players,
      addPlayers: names => {
        players.push(...names);
        savePlayers();
        renderPlayers();
        window.emitSound(560, 0.08, "triangle");
      }
    });    window.PlayerRosterTools.bindTransfer({ prefix: "t", game: "tabu", getPlayers: () => players, setPlayers: next => { players = next; savePlayers(); renderPlayers(); } });



    loadCategoryUsage();
    renderDeckStats();
    renderCategories();
    $("t-categories")?.addEventListener("change", () => {
      selectedCategories = readSelectedCategories();
      saveSession();
    });
    $("t-deckStats")?.addEventListener("click", event => {
      const button = event.target.closest("[data-reset-deck]");
      if (button) resetCategoryDeck(button.dataset.resetDeck);
    });
    $("t-btnResetAllDecks")?.addEventListener("click", resetAllDecks);
    $("t-btnDeckContinue")?.addEventListener("click", continueWithRepeatedWords);
    $("t-btnDeckFinish")?.addEventListener("click", finishAfterDeckDecision);
    $("t-selRoleMode")?.addEventListener("change", () => { roleMode = ["classic", "duel", "half"].includes($("t-selRoleMode").value) ? $("t-selRoleMode").value : "classic"; updateRoleModeHint(); saveSession(); });
    $("t-selTeams")?.addEventListener("change", updateRoleModeHint);
    $("t-selTeamOrder")?.addEventListener("change", () => { teamOrder = $("t-selTeamOrder").value === "alternate" ? "alternate" : "blocks"; saveSession(); });
    $("t-btnStart").onclick = startGame;
    $("t-btnConfirmTeams").onclick = confirmTeamNames;
    $("t-btnStartTurn").onclick = startCountdown;
    $("t-btnCancelCountdown").onclick = cancelCountdown;
    $("t-btnCancelGame").onclick = requestCancelGame;
    $("t-btnCancelPreturn").onclick = requestCancelGame;
    $("t-btnKeepGame").onclick = keepGame;
    $("t-btnConfirmCancel").onclick = confirmCancelGame;
    $("t-btnViewResults").onclick = showCancelledResults;

    $("t-btnCorrect").onclick = () => { setActionFeedback($("t-btnCorrect")); recordAction("correct"); };
    $("t-btnTaboo").onclick = () => { setActionFeedback($("t-btnTaboo")); recordAction("taboo"); };
    $("t-btnSkip").onclick = () => { setActionFeedback($("t-btnSkip")); recordAction("skip"); };
    $("t-btnUndo").onclick = undoLastAction;

    $("t-btnNextTurn").onclick = advanceNextTurn;
    $("t-btnRestart").onclick = () => { clearInterval(timerId); timerId = null; clearCountdownTimers(true); timerEndsAt = 0; secondsLeft = 0; clearActionHistory(); window.GameSession?.clear("tabu"); changeScreen("t-scr-lobby"); };
    $("t-btnBackLobby").onclick = returnToLobby;

    renderPlayers();
    updateRoleModeHint();
    window.GameSession?.register(saveSession);
    const saved = window.GameSession?.load("tabu");
    if (Array.isArray(saved?.selectedCategories)) {
      selectedCategories = saved.selectedCategories.map(value => String(value || "").trim().toLocaleLowerCase("es")).filter(value => allCategories.includes(value));
    }
    renderCategories();
    if (saved && saved.screen !== "t-scr-lobby" && Array.isArray(saved.teams) && saved.teams.length) {
      players = Array.isArray(saved.players) ? saved.players : players;
      teams = saved.teams;
      const hasRoundProgress = teams.some(team => Object.prototype.hasOwnProperty.call(team, "roundDone"));
      const restoredTeamIndex = Math.max(0, Math.min(teams.length - 1, Number(saved.activeTeamIndex) || 0));
      teams.forEach((team, index) => {
        if (!Number.isInteger(team.turnInRound) || team.turnInRound < 0) team.turnInRound = 0;
        // Las sesiones anteriores a la opción de orden guardaban los equipos ya completados solo por su posición.
        team.roundDone = hasRoundProgress ? team.roundDone === true : index < restoredTeamIndex;
        if (!Number.isInteger(team.speakerIdx) || team.speakerIdx < 0) team.speakerIdx = 0;
        if (!Array.isArray(team.members)) team.members = [];
        if (!team.stats || typeof team.stats !== "object") team.stats = { score: 0, correct: 0, taboo: 0, skip: 0 };
        ["score", "correct", "taboo", "skip"].forEach(key => {
          team.stats[key] = Number.isFinite(Number(team.stats[key])) ? Number(team.stats[key]) : 0;
        });
        if (team.members.length) team.speakerIdx %= team.members.length;
      });
      teamNameDrafts = Array.isArray(saved.teamNameDrafts)
        ? saved.teamNameDrafts.map(value => String(value || "").slice(0, 24))
        : teams.map(t => t.name || "");
      pool = Array.isArray(saved.pool) ? saved.pool : [];
      usedWords = Array.isArray(saved.usedWords) ? saved.usedWords.map(normalizeWord).filter(Boolean) : [];
      currentRound = Number(saved.currentRound || 1);
      maxRounds = Number(saved.maxRounds || 3);
      activeTeamIndex = Number(saved.activeTeamIndex || 0);
      timePerTurn = Number(saved.timePerTurn || 60);
      roleMode = ["classic", "duel", "half"].includes(saved.roleMode) ? saved.roleMode : (saved.roleModeEnabled === true ? (saved.roleMode === "half" ? "half" : "duel") : "classic");
      teamOrder = saved.teamOrder === "alternate" ? "alternate" : "blocks";
      if ($("t-selTeamOrder")) $("t-selTeamOrder").value = teamOrder;
      if ($("t-selRoleMode")) $("t-selRoleMode").value = roleMode;
      updateRoleModeHint();
      secondsLeft = Number(saved.secondsLeft || 0);
      timerEndsAt = Number(saved.timerEndsAt || 0);
      currentWord = saved.currentWord || null;

      if (currentWord?.word) {
        const currentKey = normalizeWord(currentWord.word);
        if (currentKey && !usedWords.includes(currentKey)) usedWords.push(currentKey);
      }

      categoryUsage = saved.categoryUsage && typeof saved.categoryUsage === "object" ? saved.categoryUsage : categoryUsage;
      depletedCategories = Array.isArray(saved.depletedCategories) ? saved.depletedCategories : [];
      deckDecisionPending = saved.deckDecisionPending === true;
      decisionResumeMode = saved.decisionResumeMode || "";
      savePersistentDeck();
      turnStats = saved.turnStats || { correct: 0, taboo: 0, skip: 0 };
      actionHistory = restoreActionHistory(saved.actionHistory);
      persistActionHistory();
      updateUndoButton();
      renderPlayers();
      if (saved.screen === "t-scr-teams") {
        renderTeamSetup();
      } else {
        $("t-uiTeamsList").innerHTML = teams.map((t, i) => `
          <div class="team-card">
            <div class="team-name">${window.Utils.escapeHTML(t.name || t.defaultName || ("Equipo " + (i + 1)))}</div>
            <div class="team-members">${t.members.map(window.Utils.escapeHTML).join(" · ")}</div>
          </div>
        `).join("");
      }
      if (currentWord) {
        $("t-catBadge").textContent = displayCategory(currentWord.cat);
        $("t-txtMainWord").textContent = currentWord.word || "";
        $("t-uiForbiddenList").innerHTML = (currentWord.forbidden || []).map(w => `<li>${window.Utils.escapeHTML(w)}</li>`).join("");
      }
      updateLiveStats();
      if (saved.screen === "t-scr-preturn") {
        setupTurn();
      } else if (saved.screen === "t-scr-game") {
        if (saved.deckDecisionPending) {
          // La votación/acuerdo pausa el reloj incluso si se recarga la página.
          timerEndsAt = 0;
          updateTimerUI();
          changeScreen("t-scr-game");
        } else {
          if (!timerEndsAt) {
            const elapsed = Math.max(0, Math.floor((Date.now() - Number(saved.savedAt || Date.now())) / 1000));
            secondsLeft = Math.max(0, secondsLeft - elapsed);
            timerEndsAt = Date.now() + (secondsLeft * 1000);
          } else {
            secondsLeft = Math.max(0, Math.ceil((timerEndsAt - Date.now()) / 1000));
          }
          updateTimerUI();
          if (secondsLeft > 0) startTimer(true); else finishTurn();
        }
      } else if (saved.screen === "t-scr-turn-summary") {
        const activeTeam = teams[activeTeamIndex];
        $("t-txtSummaryTeam").textContent = "Puntaje de " + (activeTeam?.name || "");
        $("t-txtNextTurn").textContent = getNextTurnLabel();
        $("t-statCorrect").textContent = turnStats.correct;
        $("t-statTaboo").textContent = turnStats.taboo;
        $("t-statPoints").textContent = turnStats.correct - turnStats.taboo > 0 ? `+${turnStats.correct - turnStats.taboo}` : turnStats.correct - turnStats.taboo;
        const isLastTurn = getNextTurnPosition().round > maxRounds;
        $("t-btnNextTurn").innerHTML = isLastTurn ? window.uiIcon("crown") + " Ver resultados" : "Siguiente turno " + window.uiIcon("next");
        changeScreen(saved.screen);
      } else if (saved.screen === "t-scr-result") {
        endGame();
      } else {
        changeScreen(saved.screen);
      }
      if (saved.deckDecisionPending && saved.screen !== "t-scr-preturn") showDeckDecision(saved.decisionResumeMode || (saved.screen === "t-scr-game" ? "next-word" : "start-turn"));
    } else {
      clearActionHistory();
      changeScreen("t-scr-lobby");
    }
  }

  return { init };
})();

document.addEventListener("DOMContentLoaded", TabuGame.init);
