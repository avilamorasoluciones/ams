const YoNuncaGame = (() => {
  let cancelReturnScreen = "yn-scr-lobby";
  let pool = [];
  let lastNextTurnAt = 0;

  function $(id) { return document.getElementById(id); }

  const USAGE_KEY = "ams_yonunca_used_prompts_v1";
  let usedPrompts = [];
  function usageInventory() { return DB_YONUNCA; }
  function loadUsage() { try { const v=JSON.parse(localStorage.getItem(USAGE_KEY)||"[]");usedPrompts=Array.isArray(v)?[...new Set(v.filter(x=>usageInventory().includes(x)))]:[]; } catch(e) { usedPrompts=[]; } renderUsage(); }
  function saveUsage() { try { localStorage.setItem(USAGE_KEY,JSON.stringify(usedPrompts)); } catch(e) {} renderUsage(); }
  function renderUsage() {
    const total=usageInventory(),root=$("yn-usage-list"),count=$("yn-usage-count");if(!root||!count)return;
    count.textContent=`${usedPrompts.length} de ${total.length} frases utilizadas · ${total.length-usedPrompts.length} disponibles`;
    root.innerHTML="";
    total.forEach(label=>{const row=document.createElement("div");row.className="bomba-usage-row";const name=document.createElement("span");name.textContent="Yo nunca "+label;const state=document.createElement("strong");const used=usedPrompts.includes(label);state.className=used?"is-used":"is-available";state.textContent=used?"Utilizada":"Disponible";row.append(name,state);root.appendChild(row);});
    $("yn-btnStart").disabled=usedPrompts.length>=total.length;
  }
  function resetUsage() { if(!confirm("¿Restablecer el historial de frases? Todas volverán a estar disponibles."))return;usedPrompts=[];pool=[];saveUsage(); }
  function toggleUsage() { const panel=$("yn-usage-panel"),btn=$("yn-usage-toggle");const open=panel.hidden;panel.hidden=!open;btn.setAttribute("aria-expanded",String(open));btn.textContent=open?"Ocultar uso de frases":"Ver uso de frases"; }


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

  function saveSession(screen = document.querySelector(".im-screen.active")?.id || "yn-scr-lobby") {
    window.GameSession?.save("yonunca", { pool, screen, prompt: $("yn-txtPrompt")?.textContent || "" });
  }

  function changeScreen(id) {
    document.querySelectorAll(".im-screen").forEach(s => s.classList.remove("active"));
    $(id).classList.add("active");
    document.body.classList.toggle("playing", id !== "yn-scr-lobby");
    saveSession(id);
  }

  function startGame() {
    const available = DB_YONUNCA.filter(item => !usedPrompts.includes(item));
    if (!available.length) { alert("Se utilizaron todas las frases. Restablece el historial para comenzar un nuevo ciclo."); return; }
    pool = window.Utils.shuffleArray([...available]);
    if(pool.length === 0) return;
    
    window.emitSound(450, 0.1, "square");
    changeScreen("yn-scr-game");
    lastNextTurnAt = 0;
    nextTurn();
  }

  function nextTurn() {
    const now = Date.now();
    if (!$("yn-scr-game")?.classList.contains("active") || now - lastNextTurnAt < 350) return;
    lastNextTurnAt = now;
    if (pool.length === 0) {
      alert("¡Se acabaron las frases! Volviendo al menú.");
      window.GameSession?.clear("yonunca");
      changeScreen("yn-scr-lobby");
      return;
    }
    
    const nextPrompt = pool.pop();
    $("yn-txtPrompt").textContent = nextPrompt;
    if (!usedPrompts.includes(nextPrompt)) { usedPrompts.push(nextPrompt); saveUsage(); }
    saveSession("yn-scr-game");
    window.emitSound(600, 0.1, "triangle");
    changeScreen("yn-scr-game");
  }

  function init() {
    $("yn-btnStart").onclick = startGame;
    $("yn-usage-toggle").onclick = toggleUsage;
    $("yn-usage-reset").onclick = resetUsage;
    loadUsage();
    $("yn-btnNext").onclick = nextTurn;
    const endGame = () => { window.GameSession?.clear("yonunca"); changeScreen("yn-scr-lobby"); };
    $("yn-btnEnd").onclick = endGame;

    const requestCancelMatch = () => {
      cancelReturnScreen = document.querySelector(".im-screen.active")?.id || "yn-scr-lobby";
      mountCancelScreen("yn-scr-cancel", "yn-btnCancelMatch");
      saveSession(cancelReturnScreen);
    };
    const keepMatch = () => {
      changeScreen(cancelReturnScreen || "yn-scr-lobby");
      restoreCancelScreen();
    };
    const confirmCancelMatch = () => {
      endGame();
      restoreCancelScreen();
    };
    $("yn-btnCancelMatch").onclick = requestCancelMatch;
    $("yn-btnKeepMatch").onclick = keepMatch;
    $("yn-btnConfirmCancel").onclick = confirmCancelMatch;
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && document.querySelector(".im-screen.active")?.id === "yn-scr-cancel") {
        event.preventDefault();
        keepMatch();
      }
    });


    window.GameSession?.register(saveSession);
    const saved = window.GameSession?.load("yonunca");
    if (saved?.screen === "yn-scr-game" && saved?.prompt) {
      pool = Array.isArray(saved.pool) ? saved.pool : [];
      $("yn-txtPrompt").textContent = saved.prompt;
      changeScreen("yn-scr-game");
    } else {
      changeScreen("yn-scr-lobby");
    }
  }

  return { init };
})();

document.addEventListener("DOMContentLoaded", YoNuncaGame.init);