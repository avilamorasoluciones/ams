const RompehieloGame = (() => {
  let cancelReturnScreen = "r-scr-lobby";
  let pool = [];
  let currentQuestion = null;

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
    const shuffled = window.Utils.shuffleArray([...DB_ROMPEHIELO]);
    
    pool = shuffled;
    if(pool.length === 0) return;
    
    window.emitSound(450, 0.1, "square");
    nextQuestion();
    changeScreen("r-scr-game");
  }

  function nextQuestion() {
    if (pool.length === 0) {
      alert("¡Se acabaron las preguntas!");
      window.GameSession?.clear("rompehielo");
      changeScreen("r-scr-lobby");
      return;
    }
    const q = pool.pop();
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