const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = relative => fs.readFileSync(path.join(root, relative), "utf8");

test("Participant normalization preserves Ñ while ignoring vowel accents and case", () => {
  const source = read("juegos/scripts.js");
  const moduleSource = source.match(/const PlayerRosterTools = \(\(\) => \{[\s\S]*?\n\}\)\(\);/);
  assert.ok(moduleSource, "PlayerRosterTools module must exist");
  const context = vm.createContext({ window: {}, document: {} });
  const tools = vm.runInContext(moduleSource[0] + "\nPlayerRosterTools", context);
  assert.notEqual(tools.normalizeName("PEÑA"), tools.normalizeName("PENA"));
  assert.equal(tools.normalizeName("MÁRIA"), tools.normalizeName("maria"));
  assert.equal(tools.normalizeName("  ANA   MARÍA "), tools.normalizeName("ana maria"));
});

test("Participant transfer dialog traps keyboard focus and restores it on close", () => {
  const source = read("juegos/scripts.js");
  assert.match(source, /dialogKeydownHandler = event =>/);
  assert.match(source, /event\.key === "Escape"[\s\S]*?close\(\)/);
  assert.match(source, /event\.shiftKey && document\.activeElement === first/);
  assert.match(source, /if \(trigger\.isConnected\) trigger\.focus\(\)/);
});

test("Impostor restores the voter handoff and the paused timer label", () => {
  const source = read("juegos/impostor.js");
  assert.match(source, /saved\.screen === "i-scr-vote-pass"[\s\S]*?showVotePassScreen\(\)/);
  assert.match(source, /updatePauseButton\(false\)/);
  assert.match(source, /updatePauseButton\(true\)/);
  assert.match(source, /secondsLeft !== lastTimerCueSecond/);
  assert.match(source, /timerRunning = true;[\s\S]*?saveSession\("i-scr-game"\);[\s\S]*?timerId = setInterval/);
});

test("Nos conocemos persists a serializable private-confirmation action and return screen", () => {
  const source = read("juegos/nosconocemos.js");
  assert.match(source, /confirmationActionType, confirmationReturnScreen/);
  assert.match(source, /saved\.screen === "nc-scr-confirm"/);
  assert.match(source, /if \(actionType === "main"\) showMainSecret\(\)/);
  assert.match(source, /else if \(actionType === "guess"\) showGuessOptions\(\)/);
  assert.doesNotMatch(source, /confirmationAction\s*=\s*action/);
});

test("Tabú keeps undo snapshots out of the 250ms timer session writes", () => {
  const source = read("juegos/tabu.js");
  const saveSessionStart = source.indexOf("function saveSession(");
  const saveSessionEnd = source.indexOf("\n  }", saveSessionStart);
  const saveSession = source.slice(saveSessionStart, saveSessionEnd);
  assert.ok(saveSessionStart >= 0 && saveSessionEnd > saveSessionStart, "Tabú saveSession must exist");
  assert.doesNotMatch(saveSession, /actionHistory/);
  assert.match(source, /MAX_UNDO_HISTORY = 12/);
  assert.match(source, /function persistActionHistory\(\)/);
  assert.match(source, /function restoreActionHistory\(/);
  assert.match(source, /secondsLeft !== lastTimerCueSecond/);
  assert.match(source, /const isLastTurn = getNextTurnPosition\(\)\.round > maxRounds/);
});

test("Bomba keeps a single category label and has no 360-degree mode", () => {
  const html = read("juegos/bomba.html");
  const script = read("juegos/bomba.js");
  const styles = read("juegos/styles.css");
  assert.doesNotMatch(html, /b-toggle360|bomba-360-toggle|data-bomba-word-copy/);
  assert.doesNotMatch(script, /MODE_360_KEY|mode360Enabled|apply360Mode|data-bomba-word-copy/);
  assert.doesNotMatch(styles, /bomba-360|bomba-word-copy/);
  assert.match(html, /id="b-txtWord"/);
});
test("Impostor voting keeps the player list scrollable and interactive on phones", () => {
  const styles = read("juegos/styles.css");
  const html = read("juegos/impostor.html");
  assert.match(html, /id="i-uiVoteList"/);
  assert.match(styles, /#i-uiVoteList\s*\{[\s\S]*?overflow-y:\s*auto\s*!important;[\s\S]*?pointer-events:\s*auto\s*!important;/);
  assert.match(styles, /#i-btnConfirmVote\s*\{[\s\S]*?pointer-events:\s*auto\s*!important;/);
  assert.equal((styles.match(/body\.game-impostor\.playing #i-scr-vote\.active\s*>\s*\.box\s*\{/g) || []).length, 1);
  assert.equal((styles.match(/body\.game-impostor\.playing #i-scr-vote \.panel-soft\s*\{/g) || []).length, 1);
  assert.equal((styles.match(/body\.game-impostor\.playing #i-uiVoteList\s*\{/g) || []).length, 1);
});

test("Impostor offers voice and secret voting with the same tally flow", () => {
  const html = read("juegos/impostor.html");
  const script = read("juegos/impostor.js");
  const styles = read("juegos/styles.css");
  const recordVote = script.slice(script.indexOf("function recordVote"), script.indexOf("function resolveVotes"));
  assert.match(html, /id="i-btnVoteVoice"[\s\S]*?Voto por Viva voz[\s\S]*?Todos dicen su voto; alguien lo registra/);
  assert.match(html, /id="i-btnVoteSecret"[\s\S]*?Voto Secreto[\s\S]*?en privado, pasando el dispositivo/);
  assert.match(script, /showVoteScreen\("voice"\)/);
  assert.match(script, /showVoteScreen\("secret"\)/);
  assert.match(recordVote, /if \(voteMethod === "voice"\) renderCurrentVote\(\);\s*else showVotePassScreen\(\);/);
  assert.match(styles, /\.im-vote-mode-grid/);
  assert.match(script, /else if \(saved\.timerRunning && secondsLeft <= 0\) \{\s*timerRunning = false;[\s\S]*?updatePauseButton\(false\);\s*saveSession\("i-scr-game"\);/);
});
test("Game pages use one social metadata set and share the offline stylesheet version", () => {
  const pages = ["index.html", "bomba.html", "impostor.html", "nosconocemos.html", "rompehielo.html", "tabu.html", "verdadreto.html", "yonunca.html"];
  for (const page of pages) {
    const html = read("juegos/" + page);
    for (const [tag, pattern] of [
      ["Open Graph title", /<meta property="og:title"/g],
      ["Open Graph URL", /<meta property="og:url"/g],
      ["Open Graph locale", /<meta property="og:locale"/g],
      ["Open Graph image type", /<meta property="og:image:type"/g],
      ["Twitter card", /<meta name="twitter:card"/g],
      ["Description", /<meta name="description"/g]
    ]) assert.equal((html.match(pattern) || []).length, 1, page + " must have one " + tag);
    assert.match(html, /styles\.css\?v=20261225-26-games-cleanup/);
    assert.match(html, /manifest\.webmanifest\?v=27/);
    assert.equal(html.charCodeAt(0) === 0xfeff, false, page + " must not contain a UTF-8 BOM");
  }
  const worker = read("juegos/sw.js");
  assert.match(worker, /styles\.css\?v=20261225-26-games-cleanup/);
  assert.match(worker, /manifest\.webmanifest\?v=27/);
  assert.match(worker, /ams-scrollbar\.css\?v=20261213-1/);
  const manifest = JSON.parse(read("juegos/manifest.webmanifest"));
  assert.ok(manifest.icons.every(icon => icon.src === "../img/AMS-circle.svg?v=3"));
});

test("Game scripts and styles do not retain unreachable Impostor confirmation code or unused placeholders", () => {
  const impostor = read("juegos/impostor.js");
  const impostorHtml = read("juegos/impostor.html");
  const styles = read("juegos/styles.css");
  for (const dead of ["STORAGE_PLAYERS", "STORAGE_USED_DATE", "IMPOSTOR_HINTS", "openActionConfirmation", "closeActionConfirmation", "createRoles", "chunkResultItems", "cancelScreenPlaceholder"]) {
    assert.equal(impostor.includes(dead), false, "Unexpected unused Impostor symbol: " + dead);
  }
  assert.doesNotMatch(impostorHtml, /i-scr-confirm|i-actionModal/);
  assert.doesNotMatch(styles, /im-action-modal|im-confirm-screen|im-confirm-panel|im-confirm-actions/);
  assert.doesNotMatch(styles, /\.badge-(?:blue|cyan|red|amber|indigo|pink|green)\b|\.feature-strip\b|\.mini-feature\b|\.cards-grid\b|\.card-item\b|\.card-copy\b|\.card-tags\b|\.res-item\b|\.score-list\b|\.score-row\b|\.giant-score\b|\.winner-title\b|\.winner-name\b|\.im-result-(?:innocent-item|innocents|subprogress|navigation|progress)\b|body\.cancel-confirm-open/);
  for (const page of ["bomba.js", "nosconocemos.js", "rompehielo.js", "tabu.js", "verdadreto.js", "yonunca.js"]) {
    const source = read("juegos/" + page);
    assert.doesNotMatch(source, /cancelScreenPlaceholder/);
    if (["nosconocemos.js", "tabu.js", "verdadreto.js"].includes(page)) assert.doesNotMatch(source, /STORAGE_KEY/);
  }
});

test("Every game script parses, page IDs are unique, and game datasets contain no duplicate entries", () => {
  const pages = ["index.html", "bomba.html", "impostor.html", "nosconocemos.html", "rompehielo.html", "tabu.html", "verdadreto.html", "yonunca.html"];
  for (const page of pages) {
    const html = read("juegos/" + page);
    const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]);
    assert.equal(new Set(ids).size, ids.length, "Duplicate HTML id in " + page);
    const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
    for (const [tag, open, close] of [
      ["div", /<div\b/gi, /<\/div\s*>/gi],
      ["section", /<section\b/gi, /<\/section\s*>/gi],
      ["main", /<main\b/gi, /<\/main\s*>/gi],
      ["header", /<header\b/gi, /<\/header\s*>/gi],
      ["footer", /<footer\b/gi, /<\/footer\s*>/gi]
    ]) assert.equal((markup.match(open) || []).length, (markup.match(close) || []).length, page + " has unbalanced " + tag + " tags");
  }
  for (const file of ["datos.js", "scripts.js", "bomba.js", "impostor.js", "nosconocemos.js", "rompehielo.js", "tabu.js", "verdadreto.js", "yonunca.js"]) {
    assert.doesNotThrow(() => new vm.Script(read("juegos/" + file), { filename: file }), "Syntax error in " + file);
  }
  const data = vm.runInNewContext(read("juegos/datos.js") + "\n;({ DB_NOS_CONOCEMOS, DB_ROMPEHIELO, DB_IMPOSTOR, DB_YONUNCA, DB_VERDADRETO, DB_BOMBA, DB_TABU })");
  const datasets = [
    ["Nos conocemos", data.DB_NOS_CONOCEMOS.map(item => item.q)],
    ["Rompehielo", data.DB_ROMPEHIELO.map(item => item.q)],
    ["Impostor", Object.values(data.DB_IMPOSTOR).flat().map(item => item[1])],
    ["Yo nunca", data.DB_YONUNCA],
    ["Verdad o reto", Object.values(data.DB_VERDADRETO).flat()],
    ["Bomba", data.DB_BOMBA],
    ["Tabú", data.DB_TABU.map(item => item.word)]
  ];
  for (const [name, items] of datasets) {
    assert.ok(items.length > 0, name + " must contain game content");
    assert.equal(new Set(items).size, items.length, name + " contains duplicate entries");
  }
  assert.ok(data.DB_TABU.every(item => item.word && Array.isArray(item.forbidden) && item.forbidden.length > 0), "Every Tabú card needs a word and forbidden terms");
  assert.ok(Object.values(data.DB_IMPOSTOR).flat().every(item => Array.isArray(item) && item.length === 2), "Every Impostor card needs an icon and a word");
});

test("Game setup controls have accessible names", () => {
  const controls = [
    ["juegos/impostor.html", ["i-inpName", "i-selImposters", "i-selTime", "i-selHintMode"]],
    ["juegos/nosconocemos.html", ["nc-inpName"]],
    ["juegos/tabu.html", ["t-inpName", "t-selTeams", "t-selTime", "t-selRounds", "t-selRoleMode", "t-selTeamOrder"]],
    ["juegos/verdadreto.html", ["vr-inpName"]]
  ];
  for (const [page, ids] of controls) {
    const html = read(page);
    for (const id of ids) {
      const tag = html.match(new RegExp("<(?:(?:input)|(?:select))\\b[^>]*id=\"" + id + "\"[^>]*>"))?.[0] || "";
      assert.ok(tag, page + " must contain " + id);
      assert.match(tag, /aria-label=/, id + " must have an accessible name");
    }
  }
});

test("Games PWA supports both orientations and precaches exact versioned assets", () => {
  const manifest = JSON.parse(read("juegos/manifest.webmanifest"));
  assert.equal(manifest.orientation, "any");
  const worker = read("juegos/sw.js");
  assert.match(worker, /styles\.css\?v=20261225-26-games-cleanup/);
  assert.match(worker, /scripts\.js\?v=20261225-21-games-cleanup/);
  assert.match(worker, /verdadreto\.js\?v=20261225-02-action-guard/);
  assert.match(worker, /game-impostor\.svg\?v=20260926-2/);
  assert.match(worker, /bomba\.js\?v=20261225-14-session-save-throttle/);
  assert.match(worker, /impostor\.js\?v=20261225-40-vote-methods-final/);
  assert.match(worker, /tabu\.js\?v=20261225-13-session-save-throttle/);
  for (const page of ["index.html", "bomba.html", "impostor.html", "nosconocemos.html", "rompehielo.html", "tabu.html", "verdadreto.html", "yonunca.html"]) {
    const html = read("juegos/" + page);
    assert.match(html, /styles\.css\?v=20261225-26-games-cleanup/);
  }
  assert.match(read("juegos/bomba.html"), /bomba\.js\?v=20261225-14-session-save-throttle/);
  assert.match(read("juegos/impostor.html"), /impostor\.js\?v=20261225-40-vote-methods-final/);
  assert.match(read("juegos/tabu.html"), /tabu\.js\?v=20261225-13-session-save-throttle/);
});


test("Only Impostor receives the locked viewport CSS; Tabú keeps natural flow", () => {
  const css = read("juegos/styles.css");
  assert.match(css, /body\.game-impostor\.playing #mainContent > \.wrap > \.section/);
  assert.doesNotMatch(css, /body:is\(\.game-tabu,\.game-impostor\)\.playing #mainContent/);
});


test("Every game page has unique DOM IDs, resolvable script references and named controls", () => {
  for (const game of ["bomba", "impostor", "nosconocemos", "rompehielo", "tabu", "verdadreto", "yonunca"]) {
    const html = read("juegos/" + game + ".html");
    const script = read("juegos/" + game + ".js");
    const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]);
    assert.equal(ids.length, new Set(ids).size, game + " contains duplicate DOM IDs");
    const idSet = new Set(ids);
    for (const match of script.matchAll(/\$\(["']([^"']+)["']\)/g)) {
      assert.ok(idSet.has(match[1]), game + " references missing DOM ID " + match[1]);
    }
    for (const match of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)) {
      const attrs = match[1];
      const text = match[2].replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
      assert.ok(/\baria-label=|\btitle=/.test(attrs) || text, game + " contains an unnamed button");
    }
    const labels = new Set([...html.matchAll(/<label\b[^>]*\bfor=["']([^"']+)["']/gi)].map(match => match[1]));
    for (const match of html.matchAll(/<(input|select|textarea)\b([^>]*)>/gi)) {
      const attrs = match[2];
      const id = attrs.match(/\bid=["']([^"']+)["']/i)?.[1];
      assert.ok(/\baria-label=/.test(attrs) || (id && labels.has(id)), game + " contains an unlabeled " + match[1]);
    }
  }
});

test("All seven gameplay scripts parse as valid JavaScript", () => {
  for (const game of ["bomba", "impostor", "nosconocemos", "rompehielo", "tabu", "verdadreto", "yonunca"]) {
    const source = read("juegos/" + game + ".js");
    assert.doesNotThrow(() => new vm.Script(source, { filename: "juegos/" + game + ".js" }));
  }
});

test("Gameplay timers avoid redundant localStorage writes between displayed seconds", () => {
  const bomba = read("juegos/bomba.js");
  const impostor = read("juegos/impostor.js");
  const tabu = read("juegos/tabu.js");
  assert.match(bomba, /const elapsedSecond = Math\.floor\(elapsed \/ 1000\);[\s\S]*?if \(elapsedSecond !== lastSavedElapsedSecond\)[\s\S]*?saveSession\("b-scr-game"\)/);
  for (const source of [impostor, tabu]) {
    assert.match(source, /const previousSecondsLeft = secondsLeft;[\s\S]*?else if \(secondsLeft !== previousSecondsLeft\)[\s\S]*?saveSession\(/);
  }
});

test("Tabú active play retains native vertical scrolling and never clips the cancel action", () => {
  const css = read("juegos/styles.css");
  assert.match(css, /body\.game-tabu\.playing \{[\s\S]*?overflow-y:\s*auto !important/);
  assert.match(css, /body\.game-tabu\.playing #t-scr-game\.im-screen\.active[\s\S]*?overflow:\s*visible !important/);
  assert.match(css, /body\.game-tabu\.playing #t-scr-game \.tabu-game-cancel-btn[\s\S]*?margin:/);
});


test("GameSession removes corrupted, invalid-timestamp and expired recovery records", () => {
  class Storage {
    constructor() { this.values = new Map(); }
    getItem(key) { return this.values.has(key) ? this.values.get(key) : null; }
    setItem(key, value) { this.values.set(key, String(value)); }
    removeItem(key) { this.values.delete(key); }
  }

  const storage = new Storage();
  const listeners = {};
  const context = vm.createContext({
    localStorage: storage,
    document: { addEventListener: (name, callback) => { listeners["document:" + name] = callback; } },
    window: { addEventListener: (name, callback) => { listeners["window:" + name] = callback; } }
  });
  const source = read("juegos/scripts.js");
  const start = source.indexOf("const GameSession = (() => {");
  const end = source.indexOf("\nwindow.GameSession = GameSession;", start);
  assert.ok(start >= 0 && end > start, "GameSession module must exist");
  vm.runInContext(source.slice(start, end) + "\nwindow.GameSession = GameSession;", context);

  const session = context.window.GameSession;
  session.save("bomba", { screen: "b-scr-game", word: "prueba", pool: [], timeRemaining: 30000, roundEndsAt: Date.now() + 30000, roundTotalTime: 60000, nextCategoryChangeAt: 0 });
  assert.equal(session.load("bomba").word, "prueba");

  storage.setItem("ams_game_session_v2_impostor", "{not-json");
  assert.equal(session.load("impostor"), null);
  assert.equal(storage.getItem("ams_game_session_v2_impostor"), null);

  storage.setItem("ams_game_session_v2_impostor", JSON.stringify({
    screen: "i-scr-vote", players: ["A", "B", "C"], roles: ["civil", "civil", "impostor"],
    selectedCard: { word: "Luna", category: "Espacio" }, currentIndex: 3, starterIndex: 0, secondsLeft: 0,
    voteQueue: [0, 1, 1], currentVoterIndex: 1, votes: {}, savedAt: Date.now()
  }));
  assert.equal(session.load("impostor"), null, "Impostor must reject duplicated voter queue indexes");
  assert.equal(storage.getItem("ams_game_session_v2_impostor"), null);

  session.save("impostor", {
    screen: "i-scr-game", players: ["A", "B", "C"], roles: ["civil", "civil", "impostor"],
    selectedCard: { word: "Luna", category: "Espacio" }, currentIndex: 3, starterIndex: 0, secondsLeft: 90,
    timerRunning: true, voteQueue: [], votes: {}, voteMethod: "voice"
  });
  assert.equal(session.load("impostor").currentIndex, 3, "Impostor must allow the post-handoff debate index");
  assert.equal(session.load("impostor").voteMethod, "voice", "Impostor must restore the selected voting method");
  const validVoiceSession = session.load("impostor");
  storage.setItem("ams_game_session_v2_impostor", JSON.stringify({ ...validVoiceSession, voteMethod: "public-shout" }));
  assert.equal(session.load("impostor"), null, "Impostor must reject unknown voting methods");

  session.save("impostor", {
    screen: "i-scr-result", players: ["A", "B", "C"], roles: ["civil", "civil", "impostor"],
    selectedCard: { word: "Luna", category: "Espacio" }, currentIndex: 3, starterIndex: 0, secondsLeft: 0,
    voteQueue: [0, 1, 2], currentVoterIndex: 3, votes: { 0: 2, 1: 2, 2: 0 },
    lastVoteIndex: 2, voteCounts: [1, 0, 2], voteTied: false
  });
  assert.equal(session.load("impostor").lastVoteIndex, 2, "Impostor must restore a complete result");

  storage.setItem("ams_game_session_v2_impostor", JSON.stringify({
    screen: "i-scr-result", players: ["A", "B", "C"], roles: ["civil", "civil", "impostor"],
    selectedCard: { word: "Luna", category: "Espacio" }, currentIndex: 3, starterIndex: 0, secondsLeft: 0,
    voteQueue: [0, 1, 2], currentVoterIndex: 3, votes: { 0: 2, 1: 2, 2: 0 },
    lastVoteIndex: 2, voteCounts: null, voteTied: false, savedAt: Date.now()
  }));
  assert.equal(session.load("impostor"), null, "Impostor must reject incomplete result summaries");
  assert.equal(storage.getItem("ams_game_session_v2_impostor"), null);

  storage.setItem("ams_game_session_v2_nosconocemos", JSON.stringify({
    screen: "nc-scr-guess", players: ["A", "B", "C"], currentMainIndex: 8,
    currentQuestion: { q: "Pregunta", opts: ["A", "B"] }, guesserQueue: ["B"], currentGuesser: "B",
    mainAnswer: "A", guesses: {}, savedAt: Date.now()
  }));
  assert.equal(session.load("nosconocemos"), null, "Nos conocemos must reject an out-of-range main player index");
  assert.equal(storage.getItem("ams_game_session_v2_nosconocemos"), null);

  storage.setItem("ams_game_session_v2_tabu", JSON.stringify({ screen: "t-scr-game", savedAt: "invalid" }));
  assert.equal(session.load("tabu"), null);
  assert.equal(storage.getItem("ams_game_session_v2_tabu"), null);

  storage.setItem("ams_game_session_v2_rompehielo", JSON.stringify({ screen: "r-scr-game", savedAt: Date.now() - 25 * 60 * 60 * 1000 }));
  assert.equal(session.load("rompehielo"), null);
  assert.equal(storage.getItem("ams_game_session_v2_rompehielo"), null);

  storage.setItem("ams_game_session_v2_bomba", JSON.stringify({ screen: "b-scr-not-real", savedAt: Date.now() }));
  assert.equal(session.load("bomba"), null);
  assert.equal(storage.getItem("ams_game_session_v2_bomba"), null);

  storage.setItem("ams_game_session_v2_bomba", JSON.stringify({
    screen: "b-scr-game", word: "Categoría", pool: [], timeRemaining: "no-es-un-tiempo",
    roundEndsAt: Date.now() + 30000, roundTotalTime: 60000, nextCategoryChangeAt: 0, savedAt: Date.now()
  }));
  assert.equal(session.load("bomba"), null, "Bomba must reject invalid timer state");
  assert.equal(storage.getItem("ams_game_session_v2_bomba"), null);

  storage.setItem("ams_game_session_v2_verdadreto", JSON.stringify({ screen: "vr-scr-action", savedAt: Date.now() + 5 * 60 * 1000 }));
  assert.equal(session.load("verdadreto"), null);
  assert.equal(storage.getItem("ams_game_session_v2_verdadreto"), null);

  session.save("yonunca", { screen: "yn-scr-game", prompt: "Prueba", pool: [] });
  assert.equal(session.load("yonunca").prompt, "Prueba");

  const validSessions = [
    ["bomba", { screen: "b-scr-game", word: "Categoría", pool: [], timeRemaining: 30000, roundEndsAt: Date.now() + 30000, roundTotalTime: 60000, nextCategoryChangeAt: 0 }],
    ["impostor", { screen: "i-scr-pass", players: ["A", "B", "C"], roles: ["civil", "civil", "impostor"], selectedCard: { word: "Luna", category: "Espacio" }, currentIndex: 0, starterIndex: 0, secondsLeft: 120 }],
    ["nosconocemos", { screen: "nc-scr-secret", players: ["A", "B", "C"], currentMainIndex: 0, currentQuestion: { q: "Pregunta", opts: ["A", "B"] }, guesserQueue: ["B", "C"], currentGuesser: "", mainAnswer: "", guesses: {} }],
    ["rompehielo", { screen: "r-scr-game", pool: [], currentQuestion: { q: "Pregunta", cat: "Inicio" } }],
    ["tabu", { screen: "t-scr-teams", teams: [{ members: [] }, { members: [] }], pool: [] }],
    ["verdadreto", { screen: "vr-scr-choose", players: ["A", "B"], currentPlayerIndex: 0, turnsPlayed: 0, maxTurns: 9999, poolVerdad: [], poolReto: [] }]
  ];
  for (const [game, state] of validSessions) {
    session.save(game, state);
    assert.deepEqual(JSON.parse(JSON.stringify(session.load(game))), JSON.parse(JSON.stringify({ ...state, savedAt: session.load(game).savedAt })), game + " valid session should load");
  }

  storage.setItem("ams_game_session_v2_tabu", JSON.stringify({ screen: "t-scr-teams", teams: [null, {}], pool: [], savedAt: Date.now() }));
  assert.equal(session.load("tabu"), null, "Tabú must reject null team entries");
  assert.equal(storage.getItem("ams_game_session_v2_tabu"), null);

  storage.setItem("ams_game_session_v2_impostor", JSON.stringify({ screen: "i-scr-pass", players: ["A", "B", "C"], roles: ["civil"], selectedCard: { word: "Luna", category: "Espacio" }, savedAt: Date.now() }));
  assert.equal(session.load("impostor"), null, "Impostor must reject mismatched role/player arrays");
  assert.equal(storage.getItem("ams_game_session_v2_impostor"), null);

  storage.setItem("ams_game_session_v2_tabu", JSON.stringify({
    screen: "t-scr-game", teams: [{ members: [] }, { members: [] }], pool: [],
    currentWord: { word: "Prueba", cat: "General", forbidden: "no-es-una-lista" }, savedAt: Date.now()
  }));
  assert.equal(session.load("tabu"), null, "Tabú must reject malformed forbidden-word lists");
  assert.equal(storage.getItem("ams_game_session_v2_tabu"), null);

  storage.setItem("ams_game_session_v2_tabu", JSON.stringify({
    screen: "t-scr-game", teams: [{ members: [] }, { members: [] }], pool: [], savedAt: Date.now()
  }));
  assert.equal(session.load("tabu"), null, "Tabú active play must require a current card");
  assert.equal(storage.getItem("ams_game_session_v2_tabu"), null);

  session.save("tabu", {
    screen: "t-scr-game", teams: [{ members: [] }, { members: [] }], pool: [],
    currentWord: { word: "Palabra", cat: "General", forbidden: ["pista"] }
  });
  assert.equal(session.load("tabu").currentWord.word, "Palabra");

  storage.setItem("ams_game_session_v2_verdadreto", JSON.stringify({
    screen: "vr-scr-action", players: ["A", "B"], poolVerdad: [], poolReto: [],
    actionText: "Prueba", actionType: "desconocido", savedAt: Date.now()
  }));
  assert.equal(session.load("verdadreto"), null, "Verdad o Reto must reject unknown action types");
  assert.equal(storage.getItem("ams_game_session_v2_verdadreto"), null);

  storage.setItem("ams_game_session_v2_nosconocemos", JSON.stringify({
    screen: "nc-scr-guess", players: ["A", "B", "C"], currentQuestion: { q: "Pregunta", opts: [] }, savedAt: Date.now()
  }));
  assert.equal(session.load("nosconocemos"), null, "Nos conocemos must reject empty option lists");
  assert.equal(storage.getItem("ams_game_session_v2_nosconocemos"), null);
});


test("Verdad o Reto restores only a validated action type, never persisted HTML", () => {
  const source = read("juegos/verdadreto.js");
  assert.match(source, /actionType: currentActionType/);
  assert.match(source, /saved\.actionType === "verdad" \|\| saved\.actionType === "reto"/);
  assert.doesNotMatch(source, /saved\.actionBadge|actionBadge:/);
  assert.match(source, /window\.uiIcon\("question"\) \+ " Verdad"/);
  assert.match(source, /window\.uiIcon\("flame"\) \+ " Reto"/);
});


test("GameSession screen allowlists stay aligned with every game page", () => {
  const source = read("juegos/scripts.js");
  const block = source.match(/const VALID_SCREENS = \{([\s\S]*?)\n  \};/);
  assert.ok(block, "GameSession must declare its screen allowlists");
  const allowlists = new Map();
  for (const match of block[1].matchAll(/([a-z]+): \[([^\]]*)\]/g)) {
    allowlists.set(match[1], [...match[2].matchAll(/"([^"]+)"/g)].map(item => item[1]));
  }
  const pages = {
    bomba: "juegos/bomba.html",
    impostor: "juegos/impostor.html",
    nosconocemos: "juegos/nosconocemos.html",
    rompehielo: "juegos/rompehielo.html",
    tabu: "juegos/tabu.html",
    verdadreto: "juegos/verdadreto.html",
    yonunca: "juegos/yonunca.html"
  };
  assert.deepEqual([...allowlists.keys()].sort(), Object.keys(pages).sort());
  for (const [game, page] of Object.entries(pages)) {
    const html = read(page);
    const actual = [...html.matchAll(/id="([^"]+)"[^>]*class="[^"]*\bim-screen\b|class="[^"]*\bim-screen\b[^"]*"[^>]*id="([^"]+)"/g)]
      .map(match => match[1] || match[2]).sort();
    assert.deepEqual([...allowlists.get(game)].sort(), actual, game + " screen allowlist must match its HTML");
  }
});


test("Gameplay actions reject duplicate or out-of-screen submissions", () => {
  const nos = read("juegos/nosconocemos.js");
  assert.match(nos, /function saveMainAnswer\(opt\) \{\s*if \(!\$\("nc-scr-secret"\)\?\.classList\.contains\("active"\)/);
  assert.match(nos, /Object\.prototype\.hasOwnProperty\.call\(guesses, currentGuesser\)/);

  const impostor = read("juegos/impostor.js");
  assert.match(impostor, /function recordVote\(index\) \{\s*if \(!\$\("i-scr-vote"\)\?\.classList\.contains\("active"\)\)/);
  assert.match(impostor, /Object\.prototype\.hasOwnProperty\.call\(votes, String\(voterIndex\)\)/);

  const verdadReto = read("juegos/verdadreto.js");
  assert.match(verdadReto, /function pickAction\(type\) \{\s*if \(!\$\("vr-scr-choose"\)\?\.classList\.contains\("active"\)/);

  const rompehielo = read("juegos/rompehielo.js");
  assert.match(rompehielo, /now - lastNextQuestionAt < 350/);
  assert.match(rompehielo, /!\$\("r-scr-game"\)\?\.classList\.contains\("active"\)/);

  const yoNunca = read("juegos/yonunca.js");
  assert.match(yoNunca, /now - lastNextTurnAt < 350/);
  assert.match(yoNunca, /!\$\("yn-scr-game"\)\?\.classList\.contains\("active"\)/);
});


test("All seven game decks contain usable, well-formed content", () => {
  const names = [
    "DB_NOS_CONOCEMOS",
    "DB_ROMPEHIELO",
    "DB_IMPOSTOR",
    "DB_YONUNCA",
    "DB_VERDADRETO",
    "DB_BOMBA",
    "DB_TABU"
  ];
  const source = read("juegos/datos.js") + "\n;globalThis.__GAME_DECKS = {" +
    names.map(name => name + ":" + name).join(",") + "};";
  const context = vm.createContext({});
  vm.runInContext(source, context);
  const decks = context.__GAME_DECKS;

  assert.ok(Array.isArray(decks.DB_NOS_CONOCEMOS) && decks.DB_NOS_CONOCEMOS.length > 0);
  for (const [index, item] of decks.DB_NOS_CONOCEMOS.entries()) {
    assert.ok(item && typeof item.q === "string" && item.q.trim(), "Nos conocemos question " + index);
    assert.ok(Array.isArray(item.opts) && item.opts.length >= 2, "Nos conocemos options " + index);
    assert.ok(item.opts.every(option => typeof option === "string" && option.trim()), "Nos conocemos option text " + index);
  }

  assert.ok(Array.isArray(decks.DB_ROMPEHIELO) && decks.DB_ROMPEHIELO.length > 0);
  for (const [index, item] of decks.DB_ROMPEHIELO.entries()) {
    assert.ok(item && typeof item.cat === "string" && item.cat.trim(), "Rompehielo category " + index);
    assert.ok(typeof item.q === "string" && item.q.trim(), "Rompehielo question " + index);
  }

  assert.ok(decks.DB_IMPOSTOR && typeof decks.DB_IMPOSTOR === "object");
  const impostorCards = Object.entries(decks.DB_IMPOSTOR).flatMap(([category, cards]) => {
    assert.ok(category.trim() && Array.isArray(cards) && cards.length > 0, "Impostor category " + category);
    cards.forEach((card, index) => {
      assert.ok(Array.isArray(card) && card.length >= 2, "Impostor card " + category + ":" + index);
      assert.ok(typeof card[1] === "string" && card[1].trim(), "Impostor word " + category + ":" + index);
    });
    return cards;
  });
  assert.ok(impostorCards.length > 0);

  assert.ok(Array.isArray(decks.DB_YONUNCA) && decks.DB_YONUNCA.length > 0);
  assert.ok(decks.DB_YONUNCA.every(prompt => typeof prompt === "string" && prompt.trim()));

  assert.ok(decks.DB_VERDADRETO && Array.isArray(decks.DB_VERDADRETO.Verdad) && Array.isArray(decks.DB_VERDADRETO.Reto));
  assert.ok(decks.DB_VERDADRETO.Verdad.length > 0 && decks.DB_VERDADRETO.Reto.length > 0);
  assert.ok([...decks.DB_VERDADRETO.Verdad, ...decks.DB_VERDADRETO.Reto].every(prompt => typeof prompt === "string" && prompt.trim()));

  assert.ok(Array.isArray(decks.DB_BOMBA) && decks.DB_BOMBA.length > 0);
  assert.ok(decks.DB_BOMBA.every(category => typeof category === "string" && category.trim()));

  assert.ok(Array.isArray(decks.DB_TABU) && decks.DB_TABU.length > 0);
  for (const [index, card] of decks.DB_TABU.entries()) {
    assert.ok(card && typeof card.cat === "string" && card.cat.trim(), "Tabú category " + index);
    assert.ok(typeof card.word === "string" && card.word.trim(), "Tabú word " + index);
    assert.ok(Array.isArray(card.forbidden) && card.forbidden.length === 5, "Tabú forbidden list " + index);
    assert.ok(card.forbidden.every(word => typeof word === "string" && word.trim()), "Tabú forbidden text " + index);
  }
});


test("Impostor secret role card remains vertically scrollable on small screens", () => {
  const css = read("juegos/styles.css");
  const marker = "body.game-impostor.playing #i-scr-reveal.active > .impostor-secret-card {";
  const start = css.lastIndexOf(marker);
  assert.ok(start >= 0, "secret card mobile rule exists");
  const end = css.indexOf("}", start);
  assert.ok(end > start, "secret card rule closes");
  const rule = css.slice(start, end);
  assert.ok(rule.includes("overflow-y: auto !important;"));
  assert.ok(rule.includes("overflow-x: hidden !important;"));
  assert.ok(rule.includes("touch-action: pan-y;"));
  assert.ok(!rule.includes("overflow: hidden !important;"));
});


test("Impostor results use two visible cards and keep names readable in both themes", () => {
  const styles = read("juegos/styles.css");
  assert.match(styles, /body\.game-impostor #i-scr-result #i-uiResultArea/);
  assert.match(styles, /body\.game-impostor #i-scr-result \.im-result-step-card/);
  assert.match(styles, /body\.game-impostor #i-uiPlayerList \.player-tag-name/);
  assert.match(styles, /-webkit-text-fill-color:currentColor!important/);
});


test("Impostor vote screen scrolls as a complete page on tablets in both voting modes", () => {
  const styles = read("juegos/styles.css");
  const html = read("juegos/impostor.html");
  const tabletRule = styles.slice(styles.lastIndexOf("@media (min-width: 701px) and (max-width: 1200px)"));
  assert.match(tabletRule, /#i-scr-vote\.active[\s\S]*?overflow-y:\s*auto\s*!important/);
  assert.match(tabletRule, /#i-uiVoteList[\s\S]*?overflow:\s*visible\s*!important/);
  assert.match(tabletRule, /#i-btnConfirmVote[\s\S]*?min-height:\s*56px\s*!important/);
  assert.match(html, /Voto por Viva voz[\s\S]*?Voto Secreto/);
  const script = read("juegos/impostor.js");
  assert.match(script, /voteMethod === "voice" \? "Voto por Viva voz" : "Voto secreto"/);
  assert.match(script, /if \(voteMethod === "voice"\) renderCurrentVote\(\);\s*else showVotePassScreen\(\);/);
});
