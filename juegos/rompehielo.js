const RompehieloGame = (() => {
  let cancelReturnScreen = "r-scr-lobby";
  let pool = [];
  let currentQuestion = null;
  let lastNextQuestionAt = 0;

  function $(id) { return document.getElementById(id); }

  const USAGE_KEY = "ams_rompehielo_used_questions_v1";
  let usedQuestions = [];
  function usageInventory() { return DB_ROMPEHIELO.map(item => item.q); }
  function loadUsage() { try { const v=JSON.parse(localStorage.getItem(USAGE_KEY)||"[]");usedQuestions=Array.isArray(v)?[...new Set(v.filter(x=>usageInventory().includes(x)))]:[]; } catch(e) { usedQuestions=[]; } renderUsage(); }
  function saveUsage() { try { localStorage.setItem(USAGE_KEY,JSON.stringify(usedQuestions)); } catch(e) {} renderUsage(); }
  function renderUsage() {
    const total=usageInventory(), root=$("r-usage-list"), count=$("r-usage-count");
    if(!root||!count)return;
    count.textContent=`${usedQuestions.length} de ${total.length} preguntas utilizadas · ${total.length-usedQuestions.length} disponibles`;
    root.innerHTML="";
    total.forEach((label)=>{const row=document.createElement("div");row.className="bomba-usage-row";const name=document.createElement("span");name.textContent=label;const state=document.createElement("strong");const used=usedQuestions.includes(label);state.className=used?"is-used":"is-available";state.textContent=used?"Utilizada":"Disponible";row.append(name,state);root.appendChild(row);});
    $("r-btnStart").disabled=usedQuestions.length>=total.length;
  }
  function resetUsage() { if(!confirm("¿Restablecer el historial de preguntas? Todas volverán a estar disponibles."))return;usedQuestions=[];pool=[];saveUsage(); }
  function toggleUsage() { const panel=$("r-usage-panel"),btn=$("r-usage-toggle");const open=panel.hidden;panel.hidden=!open;btn.setAttribute("aria-expanded",String(open));btn.textContent=open?"Ocultar uso de preguntas":"Ver uso de preguntas"; }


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

  function saveSession(screen = document.querySelector(".im-screen.active")?.id || "r-scr-lobby") {
    window.GameSession?.save("rompehielo", { pool, currentQuestion, screen });
  }

  function changeScreen(id) {
    document.querySelectorAll(".im-screen").forEach(s => s.classList.remove("active"));
    $(id).classList.add("active");
    document.body.classList.toggle("playing", id !== "r-scr-lobby");
    saveSession(id);
  }

  function startGame() {
    const available = DB_ROMPEHIELO.filter(item => !usedQuestions.includes(item.q));
    if (!available.length) { alert("Se utilizaron todas las preguntas. Restablece el historial para comenzar un nuevo ciclo."); return; }
    pool = window.Utils.shuffleArray([...available]);
    if(pool.length === 0) return;
    
    window.emitSound(450, 0.1, "square");
    changeScreen("r-scr-game");
    lastNextQuestionAt = 0;
    nextQuestion();
  }

  function nextQuestion() {
    const now = Date.now();
    if (!$("r-scr-game")?.classList.contains("active") || now - lastNextQuestionAt < 350) return;
    lastNextQuestionAt = now;
    if (pool.length === 0) {
      alert("¡Se acabaron las preguntas!");
      window.GameSession?.clear("rompehielo");
      changeScreen("r-scr-lobby");
      return;
    }
    const q = pool.pop();
    if (!usedQuestions.includes(q.q)) { usedQuestions.push(q.q); saveUsage(); }
    $("r-catBadge").textContent = q.cat;
    $("r-txtQuestion").textContent = q.q;
    currentQuestion = q;
    saveSession("r-scr-game");
    window.emitSound(600, 0.1, "triangle");
  }

  function restoreSession(saved) {
    if (!saved || !saved.screen || saved.screen === "r-scr-lobby" || !saved.currentQuestion) return false;
    pool = Array.isArray(saved.pool) ? saved.pool : [];
    currentQuestion = saved.currentQuestion;
    $("r-catBadge").textContent = currentQuestion.cat;
    $("r-txtQuestion").textContent = currentQuestion.q;
    changeScreen(saved.screen);
    return true;
  }

  function init() {
    $("r-btnStart").onclick = startGame;
    $("r-usage-toggle").onclick = toggleUsage;
    $("r-usage-reset").onclick = resetUsage;
    loadUsage();
    $("r-btnNext").onclick = nextQuestion;
    const endGame = () => { window.GameSession?.clear("rompehielo"); changeScreen("r-scr-lobby"); };
    $("r-btnEnd").onclick = endGame;

    const requestCancelMatch = () => {
      cancelReturnScreen = document.querySelector(".im-screen.active")?.id || "r-scr-lobby";
      mountCancelScreen("r-scr-cancel", "r-btnCancelMatch");
      saveSession(cancelReturnScreen);
    };
    const keepMatch = () => {
      changeScreen(cancelReturnScreen || "r-scr-lobby");
      restoreCancelScreen();
    };
    const confirmCancelMatch = () => {
      endGame();
      restoreCancelScreen();
    };
    $("r-btnCancelMatch").onclick = requestCancelMatch;
    $("r-btnKeepMatch").onclick = keepMatch;
    $("r-btnConfirmCancel").onclick = confirmCancelMatch;
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && document.querySelector(".im-screen.active")?.id === "r-scr-cancel") {
        event.preventDefault();
        keepMatch();
      }
    });


    window.GameSession?.register(saveSession);
    if (!restoreSession(window.GameSession?.load("rompehielo"))) changeScreen("r-scr-lobby");
  }

  return { init };
})();

document.addEventListener("DOMContentLoaded", RompehieloGame.init);