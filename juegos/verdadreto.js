const VerdadRetoGame = (() => {
  let cancelReturnScreen = "vr-scr-lobby";
  let players = [];
  let poolVerdad = [];
  let poolReto = [];
  let currentPlayerIndex = 0;
  let turnsPlayed = 0;
  let maxTurns = 0;
  let currentActionType = "";

  function $(id) { return document.getElementById(id); }

  const USAGE_TRUTH_KEY = "ams_verdadreto_used_truth_v1";
  const USAGE_DARE_KEY = "ams_verdadreto_used_dares_v1";
  let usedTruth = [], usedDares = [];
  function loadUsage() {
    try { const a=JSON.parse(localStorage.getItem(USAGE_TRUTH_KEY)||"[]"),b=JSON.parse(localStorage.getItem(USAGE_DARE_KEY)||"[]");usedTruth=Array.isArray(a)?[...new Set(a.filter(x=>DB_VERDADRETO.Verdad.includes(x)))]:[];usedDares=Array.isArray(b)?[...new Set(b.filter(x=>DB_VERDADRETO.Reto.includes(x)))]:[]; } catch(e) { usedTruth=[];usedDares=[]; }
    renderUsage();
  }
  function saveUsage() { try { localStorage.setItem(USAGE_TRUTH_KEY,JSON.stringify(usedTruth));localStorage.setItem(USAGE_DARE_KEY,JSON.stringify(usedDares)); } catch(e) {} renderUsage(); }
  function renderUsage() {
    const root=$("vr-usage-list"),count=$("vr-usage-count");if(!root||!count)return;
    const total=DB_VERDADRETO.Verdad.length+DB_VERDADRETO.Reto.length,used=usedTruth.length+usedDares.length;
    count.textContent=`${used} de ${total} consignas utilizadas · ${total-used} disponibles`;
    root.innerHTML="";
    [["Verdades",DB_VERDADRETO.Verdad,usedTruth],["Retos",DB_VERDADRETO.Reto,usedDares]].forEach(([heading,items,usedItems])=>{
      const h=document.createElement("h4");h.className="usage-list-heading";h.textContent=heading;root.appendChild(h);
      items.forEach(label=>{const row=document.createElement("div");row.className="bomba-usage-row";const name=document.createElement("span");name.textContent=label;const state=document.createElement("strong");const isUsed=usedItems.includes(label);state.className=isUsed?"is-used":"is-available";state.textContent=isUsed?"Utilizada":"Disponible";row.append(name,state);root.appendChild(row);});
    });
    $("vr-btnStart").disabled=usedTruth.length>=DB_VERDADRETO.Verdad.length&&usedDares.length>=DB_VERDADRETO.Reto.length;
  }
  function resetUsage() { if(!confirm("¿Restablecer el historial de Verdad o Reto? Todas las verdades y retos volverán a estar disponibles."))return;usedTruth=[];usedDares=[];poolVerdad=[];poolReto=[];saveUsage(); }
  function toggleUsage() { const panel=$("vr-usage-panel"),btn=$("vr-usage-toggle");const open=panel.hidden;panel.hidden=!open;btn.setAttribute("aria-expanded",String(open));btn.textContent=open?"Ocultar uso de consignas":"Ver uso de consignas"; }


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

  function loadPlayers() {
    try {
      players = window.PlayerRosterTools.loadForGame("verdadreto", "avila_mora_players");
    } catch(e) { players = []; }
  }

  function savePlayers() {
    try { window.PlayerRosterTools.saveForGame("verdadreto", players); } catch(e) {}
  }

  function saveSession(screen = document.querySelector(".im-screen.active")?.id || "vr-scr-lobby") {
    window.GameSession?.save("verdadreto", { players, poolVerdad, poolReto, currentPlayerIndex, turnsPlayed, maxTurns, screen, actionText: $("vr-txtAction")?.textContent || "", actionType: currentActionType });
  }

  function changeScreen(id) {
    document.querySelectorAll(".im-screen").forEach(s => s.classList.remove("active"));
    $(id).classList.add("active");
    document.body.classList.toggle("playing", id !== "vr-scr-lobby");
    saveSession(id);
  }

  function renderPlayers() {
    const list = $("vr-uiPlayerList");
    if (players.length === 0) {
      list.innerHTML = '<div class="muted center full-width">Añade al menos dos jugadores.</div>';
      window.PlayerRosterTools.refresh("vr", players);
      return;
    }
    list.innerHTML = players.map((p, i) => `
      <div class="player-tag"><span class="player-tag-name">${window.uiIcon("user")} ${window.Utils.escapeHTML(p)}</span><button type="button" class="player-edit-btn" data-edit="${i}" aria-label="Editar ${window.Utils.escapeHTML(p)}" title="Editar nombre">✎</button><button type="button" class="delete-btn" data-remove="${i}" aria-label="Eliminar ${window.Utils.escapeHTML(p)}">×</button></div>
    `).join("");
    window.PlayerRosterTools.refresh("vr", players);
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
    const input = $("vr-inpName");
    const name = window.PlayerRosterTools.cleanName(input.value);
    if (!name) return;
    const validation = window.PlayerRosterTools.validateName(name, players);
    if (!validation.valid) {
      alert(window.PlayerRosterTools.duplicateMessage(validation.groups));
      input.select();
      return;
    }
    players.push(name);
    $("vr-inpName").value = "";
    savePlayers();
    renderPlayers();
    window.emitSound(560, 0.08, "triangle");
  }

  function clearPlayers() {
    if (!confirm("¿Limpiar los " + players.length + " participantes de Verdad o Reto? Esto no afectará a los demás juegos.")) return;
    players = []; 
    savePlayers();
    renderPlayers();
    window.emitSound(250, 0.12, "sawtooth");
  }

  function startGame() {
    if (!window.PlayerRosterTools.ensureUnique(players)) return;
    if (players.length < 2) return alert("Se necesitan al menos 2 jugadores.");
    
    maxTurns = 9999;
    turnsPlayed = 0;
    currentPlayerIndex = 0;

    poolVerdad = window.Utils.shuffleArray(DB_VERDADRETO.Verdad.filter(item => !usedTruth.includes(item)));
    poolReto = window.Utils.shuffleArray(DB_VERDADRETO.Reto.filter(item => !usedDares.includes(item)));
    if (!poolVerdad.length && !poolReto.length) { alert("Se utilizaron todas las verdades y retos. Restablece el historial para comenzar un nuevo ciclo."); return; }
    
    startTurn();
  }

  function startTurn() {
    if (turnsPlayed >= maxTurns || (poolVerdad.length === 0 && poolReto.length === 0)) {
      alert("¡El juego ha terminado!");
      window.GameSession?.clear("verdadreto");
      changeScreen("vr-scr-lobby");
      return;
    }
    
    $("vr-txtCurrentPlayer").textContent = players[currentPlayerIndex];
    window.emitSound(450, 0.1, "square");
    changeScreen("vr-scr-choose");
  }

  function pickAction(type) {
    if (!$("vr-scr-choose")?.classList.contains("active") || (type !== "verdad" && type !== "reto")) return;
    currentActionType = type;
    let text = "";
    let colorClass = "";
    let badge = "";

    if (type === "verdad") {
      if (poolVerdad.length === 0) return alert("¡Ya no quedan verdades!");
      text = poolVerdad.pop();
      if (!usedTruth.includes(text)) { usedTruth.push(text); saveUsage(); }
      badge = window.uiIcon("question") + " Verdad";
      colorClass = "color-primary";
    } else {
      if (poolReto.length === 0) return alert("¡Ya no quedan retos!");
      text = poolReto.pop();
      if (!usedDares.includes(text)) { usedDares.push(text); saveUsage(); }
      badge = window.uiIcon("flame") + " Reto";
      colorClass = "color-danger";
    }

    $("vr-catBadge").innerHTML = badge;
    $("vr-txtAction").textContent = text;
    saveSession("vr-scr-action");
    $("vr-txtAction").className = `prompt-main ${colorClass}`;
    
    window.emitSound(800, 0.1, "triangle");
    changeScreen("vr-scr-action");
  }

  function init() {
    loadPlayers(); // Cargar globales
    $("vr-btnAddPlayer").onclick = addPlayer;
    $("vr-btnClearPlayers").onclick = clearPlayers;
    $("vr-inpName").onkeydown = (e) => { if (e.key === "Enter") addPlayer(); };
    
    $("vr-uiPlayerList").onclick = (e) => {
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
      prefix: "vr",
      getPlayers: () => players,
      addPlayers: names => {
        players.push(...names);
        savePlayers();
        renderPlayers();
        window.emitSound(560, 0.08, "triangle");
      }
    });    window.PlayerRosterTools.bindTransfer({ prefix: "vr", game: "verdadreto", getPlayers: () => players, setPlayers: next => { players = next; savePlayers(); renderPlayers(); } });



    $("vr-btnStart").onclick = startGame;
    const endGame = () => { window.GameSession?.clear("verdadreto"); changeScreen("vr-scr-lobby"); };
    $("vr-btnEndChoose").onclick = endGame;

    const requestCancelMatch = () => {
      cancelReturnScreen = document.querySelector(".im-screen.active")?.id || "vr-scr-lobby";
      mountCancelScreen("vr-scr-cancel", "vr-btnCancelMatch");
      saveSession(cancelReturnScreen);
    };
    const keepMatch = () => {
      changeScreen(cancelReturnScreen || "vr-scr-lobby");
      restoreCancelScreen();
    };
    const confirmCancelMatch = () => {
      endGame();
      restoreCancelScreen();
    };
    $("vr-btnCancelMatch").onclick = requestCancelMatch;
    $("vr-btnKeepMatch").onclick = keepMatch;
    $("vr-btnConfirmCancel").onclick = confirmCancelMatch;
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && document.querySelector(".im-screen.active")?.id === "vr-scr-cancel") {
        event.preventDefault();
        keepMatch();
      }
    });


    
    $("vr-btnVerdad").onclick = () => pickAction("verdad");
    $("vr-btnReto").onclick = () => pickAction("reto");

    $("vr-btnNextTurn").onclick = () => {
      turnsPlayed++;
      currentPlayerIndex = (currentPlayerIndex + 1) % players.length;
      startTurn();
    };

    $("vr-usage-toggle").onclick = toggleUsage;
    $("vr-usage-reset").onclick = resetUsage;
    loadUsage();
    renderPlayers();
    window.GameSession?.register(saveSession);
    const saved = window.GameSession?.load("verdadreto");
    if (saved && saved.screen !== "vr-scr-lobby") {
      players = Array.isArray(saved.players) ? saved.players : players;
      poolVerdad = Array.isArray(saved.poolVerdad) ? saved.poolVerdad : [];
      poolReto = Array.isArray(saved.poolReto) ? saved.poolReto : [];
      currentPlayerIndex = Number(saved.currentPlayerIndex || 0);
      turnsPlayed = Number(saved.turnsPlayed || 0);
      maxTurns = Number(saved.maxTurns || 0);
      renderPlayers();
      if (saved.screen === "vr-scr-action") {
        $("vr-txtCurrentPlayer").textContent = players[currentPlayerIndex] || "";
        currentActionType = saved.actionType === "verdad" || saved.actionType === "reto" ? saved.actionType : "";
        $("vr-catBadge").innerHTML = currentActionType === "verdad"
          ? window.uiIcon("question") + " Verdad"
          : currentActionType === "reto"
            ? window.uiIcon("flame") + " Reto"
            : "";
        $("vr-catBadge").className = "badge badge-pink";
        $("vr-txtAction").textContent = saved.actionText || "";
      } else {
        $("vr-txtCurrentPlayer").textContent = players[currentPlayerIndex] || "";
      }
      changeScreen(saved.screen);
    } else {
      changeScreen("vr-scr-lobby");
    }
  }

  return { init };
})();

document.addEventListener("DOMContentLoaded", VerdadRetoGame.init);