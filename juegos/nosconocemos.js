const NosConocemosGame = (() => {
  let cancelReturnScreen = "nc-scr-lobby";
  let players = [];
  let pool = [];
  let currentMainIndex = 0;
  let currentQuestion = null;
  let mainAnswer = "";
  
  let guesserQueue = [];
  let currentGuesser = "";
  let guesses = {};
  let confirmationActionType = "";
  let confirmationTrigger = null;
  let confirmationReturnScreen = "nc-scr-lobby";

  function $(id) { return document.getElementById(id); }

  const USAGE_KEY = "ams_nosconocemos_used_questions_v1";
  let usedQuestions = [];
  function usageInventory() { return DB_NOS_CONOCEMOS.map(item => item.q); }
  function loadUsage() { try { const v=JSON.parse(localStorage.getItem(USAGE_KEY)||"[]"); usedQuestions=Array.isArray(v)?[...new Set(v.filter(x=>usageInventory().includes(x)))]:[]; } catch(e) { usedQuestions=[]; } renderUsage(); }
  function saveUsage() { try { localStorage.setItem(USAGE_KEY,JSON.stringify(usedQuestions)); } catch(e) {} renderUsage(); }
  function renderUsage() {
    const total=usageInventory(), root=$("nc-usage-list"), count=$("nc-usage-count");
    if(!root||!count)return;
    count.textContent=`${usedQuestions.length} de ${total.length} preguntas utilizadas · ${total.length-usedQuestions.length} disponibles`;
    root.innerHTML="";
    total.forEach((label)=>{const row=document.createElement("div");row.className="bomba-usage-row";const name=document.createElement("span");name.textContent=label;const state=document.createElement("strong");const used=usedQuestions.includes(label);state.className=used?"is-used":"is-available";state.textContent=used?"Utilizada":"Disponible";row.append(name,state);root.appendChild(row);});
    $("nc-btnStart").disabled=usedQuestions.length>=total.length;
  }
  function resetUsage() { if(!confirm("¿Restablecer el historial de preguntas? Todas volverán a estar disponibles."))return;usedQuestions=[];pool=[];saveUsage(); }
  function toggleUsage() { const panel=$("nc-usage-panel"),btn=$("nc-usage-toggle");const open=panel.hidden;panel.hidden=!open;btn.setAttribute("aria-expanded",String(open));btn.textContent=open?"Ocultar uso de preguntas":"Ver uso de preguntas"; }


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


  function openPlayerConfirmation(title, message, confirmLabel, action) {
    confirmationTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    confirmationReturnScreen = document.querySelector(".im-screen.active")?.id || "nc-scr-lobby";
    $("nc-actionModalTitle").textContent = title;
    $("nc-actionModalMessage").textContent = message;
    $("nc-actionModalConfirm").textContent = confirmLabel;
    confirmationActionType = action;
    changeScreen("nc-scr-confirm");
    saveSession("nc-scr-confirm");
    $("nc-actionModalConfirm").focus();
  }

  function closePlayerConfirmation(runAction = false) {
    const actionType = confirmationActionType;
    confirmationActionType = "";
    const trigger = confirmationTrigger;
    confirmationTrigger = null;
    changeScreen(confirmationReturnScreen || "nc-scr-lobby");
    if (trigger && trigger.isConnected) trigger.focus();
    if (runAction) {
      if (actionType === "main") showMainSecret();
      else if (actionType === "guess") showGuessOptions();
    }
  }

  function confirmPlayerHandoff(playerName, actionType) {
    openPlayerConfirmation(
      `¿Eres ${playerName}?`,
      `Confirma que eres ${playerName} y que tienes el dispositivo. Los demás deben apartar la mirada antes de continuar.`,
      "Sí, soy yo",
      actionType
    );
  }

  function loadPlayers() {
    try {
      players = window.PlayerRosterTools.loadForGame("nosconocemos", "avila_mora_players");
    } catch(e) { players = []; }
  }

  function savePlayers() {
    try { window.PlayerRosterTools.saveForGame("nosconocemos", players); } catch(e) {}
  }

  function saveSession(screen = document.querySelector(".im-screen.active")?.id || "nc-scr-lobby") {
    window.GameSession?.save("nosconocemos", { players, pool, currentMainIndex, currentQuestion, mainAnswer, guesserQueue, currentGuesser, guesses, confirmationActionType, confirmationReturnScreen, screen });
  }

  function changeScreen(id) {
    document.querySelectorAll(".im-screen").forEach(s => s.classList.remove("active"));
    $(id).classList.add("active");
    document.body.classList.toggle("playing", id !== "nc-scr-lobby");
    saveSession(id);
  }

  function renderPlayers() {
    const list = $("nc-uiPlayerList");
    if (players.length === 0) {
      list.innerHTML = '<div class="muted center full-width">Añade al menos tres jugadores.</div>';
      window.PlayerRosterTools.refresh("nc", players);
      return;
    }
    list.innerHTML = players.map((p, i) => `
      <div class="player-tag"><span class="player-tag-name">${window.uiIcon("user")} ${window.Utils.escapeHTML(p)}</span><button type="button" class="player-edit-btn" data-edit="${i}" aria-label="Editar ${window.Utils.escapeHTML(p)}" title="Editar nombre">✎</button><button type="button" class="delete-btn" data-remove="${i}" aria-label="Eliminar ${window.Utils.escapeHTML(p)}">×</button></div>
    `).join("");
    window.PlayerRosterTools.refresh("nc", players);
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
    const input = $("nc-inpName");
    const name = window.PlayerRosterTools.cleanName(input.value);
    if (!name) return;
    const validation = window.PlayerRosterTools.validateName(name, players);
    if (!validation.valid) {
      alert(window.PlayerRosterTools.duplicateMessage(validation.groups));
      input.select();
      return;
    }
    players.push(name);
    $("nc-inpName").value = "";
    savePlayers();
    renderPlayers();
    window.emitSound(560, 0.08, "triangle");
  }

  function clearPlayers() {
    if (!confirm("¿Limpiar los " + players.length + " participantes de este juego (¿Nos conocemos?)? Esto no afectará a los demás juegos.")) return;
    players = []; 
    savePlayers();
    renderPlayers();
    window.emitSound(250, 0.12, "sawtooth");
  }

  function startGame() {
    if (!window.PlayerRosterTools.ensureUnique(players)) return;
    if (players.length < 3) return alert("Se necesitan al menos 3 jugadores.");
    
    const available = DB_NOS_CONOCEMOS.filter(item => !usedQuestions.includes(item.q));
    if (!available.length) { alert("Se utilizaron todas las preguntas. Restablece el historial para comenzar un nuevo ciclo."); return; }
    pool = window.Utils.shuffleArray([...available]);
    
    if(pool.length === 0) return;
    currentMainIndex = 0;
    startTurn();
  }

  function startTurn() {
    if (pool.length === 0) {
      alert("¡Se acabaron las preguntas!");
      window.GameSession?.clear("nosconocemos");
      changeScreen("nc-scr-lobby");
      return;
    }
    
    currentQuestion = pool.pop();
    if (!usedQuestions.includes(currentQuestion.q)) { usedQuestions.push(currentQuestion.q); saveUsage(); }
    guesses = {};
    const mainPlayer = players[currentMainIndex];
    
    $("nc-txtMainPlayer").textContent = mainPlayer;
    $("nc-txtQuestionMain").textContent = currentQuestion.q;
    
    guesserQueue = players.filter((_, i) => i !== currentMainIndex);
    saveSession("nc-scr-pass-main");
    changeScreen("nc-scr-pass-main");
  }

  function showMainSecret() {
    const optsContainer = $("nc-uiOptionsMain");
    optsContainer.innerHTML = "";
    
    currentQuestion.opts.forEach(opt => {
      const btn = document.createElement("button");
      btn.className = "option-btn";
      btn.textContent = opt;
      btn.onclick = () => saveMainAnswer(opt);
      optsContainer.appendChild(btn);
    });
    
    window.emitSound(800, 0.08, "triangle");
    changeScreen("nc-scr-secret");
  }

  function saveMainAnswer(opt) {
    if (!$("nc-scr-secret")?.classList.contains("active") || typeof opt !== "string") return;
    mainAnswer = opt;
    window.emitSound(600, 0.1, "triangle");
    nextGuesser();
  }

  function nextGuesser() {
    if (guesserQueue.length === 0) {
      showResults();
      return;
    }
    
    currentGuesser = guesserQueue.shift();
    $("nc-txtGuesser").textContent = currentGuesser;
    saveSession("nc-scr-pass-guess");
    changeScreen("nc-scr-pass-guess");
  }

  function showGuessOptions() {
    $("nc-guessSubtitle").textContent = `¿Qué crees que eligió ${players[currentMainIndex]}?`;
    $("nc-txtQuestionGuess").textContent = currentQuestion.q;
    
    const optsContainer = $("nc-uiOptionsGuess");
    optsContainer.innerHTML = "";
    
    currentQuestion.opts.forEach(opt => {
      const btn = document.createElement("button");
      btn.className = "option-btn";
      btn.textContent = opt;
      btn.onclick = () => saveGuess(opt);
      optsContainer.appendChild(btn);
    });

    window.emitSound(800, 0.08, "triangle");
    changeScreen("nc-scr-guess");
  }

  function saveGuess(opt) {
    if (!$("nc-scr-guess")?.classList.contains("active") || !currentGuesser || typeof opt !== "string" || Object.prototype.hasOwnProperty.call(guesses, currentGuesser)) return;
    guesses[currentGuesser] = opt;
    window.emitSound(600, 0.1, "triangle");
    nextGuesser();
  }

  function showResults() {
    $("nc-resName").textContent = players[currentMainIndex];
    $("nc-txtAnswer").textContent = mainAnswer;
    saveSession("nc-scr-result");
    
    const resultsContainer = $("nc-uiGuessResults");
    resultsContainer.innerHTML = "";
    
    for (const [name, guess] of Object.entries(guesses)) {
      const isCorrect = guess === mainAnswer;
      const row = document.createElement("div");
      row.className = `res-item ${isCorrect ? "correct" : "incorrect"}`;

      const nameSpan = document.createElement("span");
      nameSpan.textContent = name;

      const resultSpan = document.createElement("span");
      resultSpan.className = "result-detail";
      resultSpan.innerHTML = `${isCorrect ? window.uiIcon("check") : window.uiIcon("close")} <strong>${window.Utils.escapeHTML(guess)}</strong> · ${isCorrect ? "Acertó" : "Falló"}`;

      row.appendChild(nameSpan);
      row.appendChild(resultSpan);
      resultsContainer.appendChild(row);
    }
    
    window.emitSound(1000, 0.3, "triangle");
    changeScreen("nc-scr-result");
  }

  function init() {
    loadPlayers(); // Cargar globales
    $("nc-btnAddPlayer").onclick = addPlayer;
    $("nc-btnClearPlayers").onclick = clearPlayers;
    $("nc-inpName").onkeydown = (e) => { if (e.key === "Enter") addPlayer(); };
    
    $("nc-uiPlayerList").onclick = (e) => {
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
      prefix: "nc",
      getPlayers: () => players,
      addPlayers: names => {
        players.push(...names);
        savePlayers();
        renderPlayers();
        window.emitSound(560, 0.08, "triangle");
      }
    });    window.PlayerRosterTools.bindTransfer({ prefix: "nc", game: "nosconocemos", getPlayers: () => players, setPlayers: next => { players = next; savePlayers(); renderPlayers(); } });



    $("nc-btnStart").onclick = startGame;
    $("nc-btnSeeOptions").onclick = () => confirmPlayerHandoff(players[currentMainIndex], "main");
    $("nc-btnSeeGuess").onclick = () => confirmPlayerHandoff(currentGuesser, "guess");
    $("nc-actionModalConfirm").onclick = () => closePlayerConfirmation(true);
    $("nc-actionModalCancel").onclick = () => closePlayerConfirmation(false);
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && document.querySelector(".im-screen.active")?.id === "nc-scr-confirm") {
        event.preventDefault();
        closePlayerConfirmation(false);
      }
    });
    
    $("nc-btnNextTurn").onclick = () => {
      currentMainIndex = (currentMainIndex + 1) % players.length;
      startTurn();
    };
    
    const endFn = () => { window.GameSession?.clear("nosconocemos"); changeScreen("nc-scr-lobby"); };

    const requestCancelMatch = () => {
      cancelReturnScreen = document.querySelector(".im-screen.active")?.id || "nc-scr-lobby";
      mountCancelScreen("nc-scr-cancel", "nc-btnCancelMatch");
      saveSession(cancelReturnScreen);
    };
    const keepMatch = () => {
      changeScreen(cancelReturnScreen || "nc-scr-lobby");
      restoreCancelScreen();
    };
    const confirmCancelMatch = () => {
      endFn();
      restoreCancelScreen();
    };
    $("nc-btnCancelMatch").onclick = requestCancelMatch;
    $("nc-btnKeepMatch").onclick = keepMatch;
    $("nc-btnConfirmCancel").onclick = confirmCancelMatch;
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && document.querySelector(".im-screen.active")?.id === "nc-scr-cancel") {
        event.preventDefault();
        keepMatch();
      }
    });


    $("nc-btnEnd").onclick = endFn;
    $("nc-btnEndSecret").onclick = endFn;
    
    $("nc-usage-toggle").onclick = toggleUsage;
    $("nc-usage-reset").onclick = resetUsage;
    loadUsage();
    renderPlayers();
    window.GameSession?.register(saveSession);
    const saved = window.GameSession?.load("nosconocemos");
    if (saved && saved.screen !== "nc-scr-lobby" && saved.currentQuestion) {
      players = Array.isArray(saved.players) ? saved.players : players;
      pool = Array.isArray(saved.pool) ? saved.pool : [];
      currentMainIndex = Number(saved.currentMainIndex || 0);
      currentQuestion = saved.currentQuestion;
      mainAnswer = saved.mainAnswer || "";
      guesserQueue = Array.isArray(saved.guesserQueue) ? saved.guesserQueue : [];
      currentGuesser = saved.currentGuesser || "";
      guesses = saved.guesses && typeof saved.guesses === "object" ? saved.guesses : {};
      renderPlayers();
      $("nc-txtMainPlayer").textContent = players[currentMainIndex] || "";
      $("nc-txtQuestionMain").textContent = currentQuestion.q || "";
      $("nc-txtGuesser").textContent = currentGuesser;
      $("nc-txtQuestionGuess").textContent = currentQuestion.q || "";
      if (saved.screen === "nc-scr-secret") showMainSecret();
      else if (saved.screen === "nc-scr-guess") showGuessOptions();
      else if (saved.screen === "nc-scr-result") showResults();
      else if (saved.screen === "nc-scr-confirm") {
        confirmationActionType = ["main", "guess"].includes(saved.confirmationActionType)
          ? saved.confirmationActionType
          : (currentGuesser ? "guess" : "main");
        confirmationReturnScreen = saved.confirmationReturnScreen
          || (confirmationActionType === "guess" ? "nc-scr-pass-guess" : "nc-scr-pass-main");
        const playerName = confirmationActionType === "guess" ? currentGuesser : players[currentMainIndex];
        $("nc-actionModalTitle").textContent = `¿Eres ${playerName}?`;
        $("nc-actionModalMessage").textContent = `Confirma que eres ${playerName} y que tienes el dispositivo. Los demás deben apartar la mirada antes de continuar.`;
        $("nc-actionModalConfirm").textContent = "Sí, soy yo";
        changeScreen("nc-scr-confirm");
      } else changeScreen(saved.screen);
    } else {
      changeScreen("nc-scr-lobby");
    }
  }

  return { init };
})();

document.addEventListener("DOMContentLoaded", NosConocemosGame.init);