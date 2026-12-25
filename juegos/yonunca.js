const YoNuncaGame = (() => {
  let cancelReturnScreen = "yn-scr-lobby";
  let pool = [];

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
    const shuffled = window.Utils.shuffleArray([...DB_YONUNCA]);
    
    pool = shuffled;
    if(pool.length === 0) return;
    
    window.emitSound(450, 0.1, "square");
    nextTurn();
  }

  function nextTurn() {
    if (pool.length === 0) {
      alert("¡Se acabaron las frases! Volviendo al menú.");
      window.GameSession?.clear("yonunca");
      changeScreen("yn-scr-lobby");
      return;
    }
    
    $("yn-txtPrompt").textContent = pool.pop();
    saveSession("yn-scr-game");
    window.emitSound(600, 0.1, "triangle");
    changeScreen("yn-scr-game");
  }

  function init() {
    $("yn-btnStart").onclick = startGame;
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