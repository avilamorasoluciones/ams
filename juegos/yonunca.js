const YoNuncaGame = (() => {
  let pool = [];

  function $(id) { return document.getElementById(id); }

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
    $("yn-btnCancelMatch").onclick = () => { if (window.confirm("¿Cancelar la partida? Se perderá el progreso actual. Los participantes y la configuración se conservarán.")) endGame(); };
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