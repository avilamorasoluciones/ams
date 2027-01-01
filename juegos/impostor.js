const ImpostorGame = (() => {
  const STORAGE_USED = "impostor_used_words_final_ok";

  let players = [];
  let usedWords = [];
  let usedWordsDate = "";
  let roles = [];
  let matchRolesByName = {};
  let matchImpostorCount = 0;
  let selectedCard = null;
  let impostorCounts = {};
  let impostorHintsEnabled = true;
  let matchMode = "classic";
  let roundDurationSeconds = 300;
  let expelledPlayers = [];
  let originalPlayers = [];
  let roundVoteHistory = [];

  let currentIndex = 0;
  let starterIndex = 0;
  let secondsLeft = 300;

  let timerId = null;
  let timerRunning = false;
  let timerEndsAt = 0;
  let voteTransitionTimeoutId = null;
  let initialized = false;
  let cancelReturnScreen = "i-scr-lobby";
  let cancelTimerWasRunning = false;
  let cancelMatchSnapshot = null;

  let lastVoteIndex = null;
  let voteQueue = [];
  let currentVoterIndex = 0;
  let votes = {};
  let voteMethod = "secret";
  let voteWinnerIndex = null;
  let revealConfirmationArmed = false;
  let hideConfirmationArmed = false;
  let selectedVoteIndex = null;
  let voteHandoffConfirmationArmed = false;
  let lastTimerCueSecond = null;

  function saveSession(screen = document.querySelector(".im-screen.active")?.id || "i-scr-lobby") {
    window.GameSession?.save("impostor", { players, usedWords, usedWordsDate: usedWordsDate || getLocalDateKey(), roles, matchRolesByName, matchImpostorCount, selectedCard, currentIndex, starterIndex, secondsLeft, timerRunning, timerEndsAt, lastVoteIndex, impostorCounts, impostorHintsEnabled, matchMode, roundDurationSeconds, originalPlayers, expelledPlayers, roundVoteHistory, voteQueue, currentVoterIndex, votes, voteMethod, voteWinnerIndex, voteCounts: Array.isArray(window.__impostorVoteCounts) ? window.__impostorVoteCounts : null, voteTied: Boolean(window.__impostorVoteTied), screen });
  }

  function $(id) {
    return document.getElementById(id);
  }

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


  function safeSound(freq, duration, type) {
    if (typeof window.emitSound === "function") {
      window.emitSound(freq, duration, type || "triangle");
    }
  }

  function escapeHTML(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function shuffle(array) {
    const copy = array.slice();

    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }

    return copy;
  }

  function getDB() {
    if (typeof DB_IMPOSTOR !== "undefined") {
      return DB_IMPOSTOR;
    }

    if (typeof window.DB_IMPOSTOR !== "undefined") {
      return window.DB_IMPOSTOR;
    }

    return null;
  }

  function getAllCards() {
    const db = getDB();

    if (!db) {
      return [];
    }

    const cards = [];

    Object.keys(db).forEach((category) => {
      const group = db[category];

      if (!Array.isArray(group)) {
        return;
      }

      group.forEach((item) => {
        if (!Array.isArray(item)) {
          return;
        }

        if (item.length < 2) {
          return;
        }

        cards.push({
          category: category,
          word: item[1],
          hint: getImpostorHint({ category, word: item[1] })
        });
      });
    });

    return cards;
  }

  const IMPOSTOR_SOFT_GROUPS = [
    {
      words: new Set("Manzana Banano Fresa Sandía Uva Piña Mango Naranja Limón Cereza Durazno Kiwi Aguacate Tomate Zanahoria Brócoli Maíz Papa Cebolla Ajo Pepino Lechuga Ají Champiñón Coco Melón Pera Berenjena Calabaza Maní".split(" ")),
      clues: [
        "Suele aparecer en meriendas, recetas o bebidas.",
        "Es bastante común en la cocina cotidiana.",
        "Tiene mucha presencia en comidas preparadas en casa.",
        "Probablemente lo hayas encontrado en una lonchera o en una mesa.",
        "Es de esas cosas que aparecen con frecuencia al hablar de comida."
      ]
    },
    {
      words: new Set("León Tigre Oso Panda Koala Zorro Lobo Mono Gorila Elefante Rinoceronte Hipopótamo Jirafa Cebra Ciervo Jabalí Camello Llama Canguro Leopardo Caballo Cerdo Vaca Oveja Cabra Perro Gato Conejo Ratón Tejón Ardilla Erizo".split(" ")),
      clues: [
        "Es algo que podrías encontrar en un entorno natural.",
        "Tiene relación con animales y suele reconocerse por su comportamiento.",
        "Es común hablar de esto cuando se mencionan hábitats o naturaleza.",
        "Puede aparecer tanto en documentales como en historias.",
        "Su entorno y forma de vida dicen bastante sobre él."
      ]
    },
    {
      words: new Set("Águila Búho Pato Pingüino Pájaro Gallo Paloma Flamenco".split(" ")),
      clues: [
        "Tiene relación con animales que pasan buena parte del tiempo en el aire o cerca de él.",
        "Es algo que suele asociarse con parques, campo o naturaleza.",
        "Su comportamiento suele llamar la atención cuando aparece.",
        "Es común verlo mencionado al hablar de fauna.",
        "Puede encontrarse en distintos ambientes, dependiendo de la especie."
      ]
    },
    {
      words: new Set("Tiburón Delfín Ballena Pulpo Calamar Langosta Cangrejo Tortuga Cocodrilo".split(" ")),
      clues: [
        "Tiene relación con ambientes donde hay bastante agua.",
        "Suele aparecer cuando se habla de fauna acuática.",
        "Es algo que mucha gente relaciona con el mar o zonas húmedas.",
        "Su entorno es una parte importante para reconocerlo.",
        "Puede aparecer en documentales de naturaleza."
      ]
    },
    {
      words: new Set("Rana Serpiente Murciélago Mariposa Abeja Mariquita Hormiga Mosquito Escorpión Caracol".split(" ")),
      clues: [
        "Es pequeño o suele encontrarse en ambientes donde hay otros animales de este tipo.",
        "Es común encontrarlo mencionado cuando se habla de naturaleza.",
        "Su comportamiento suele ser más interesante que su apariencia.",
        "Puede aparecer cerca de plantas, tierra o agua.",
        "Es algo que muchas personas reconocen aunque no lo vean todos los días."
      ]
    },
    {
      words: new Set("Sol Nube Lluvia Tormenta Rayo Nieve Viento Tornado Arcoíris Ola Fuego".split(" ")),
      clues: [
        "Es algo que forma parte de situaciones que vemos a nuestro alrededor.",
        "Puede cambiar bastante según el lugar y el momento.",
        "Es común hablar de esto al describir lo que está pasando afuera.",
        "Tiene relación con fenómenos que pueden observarse directamente.",
        "Probablemente lo hayas usado alguna vez para describir un día o un paisaje."
      ]
    },
    {
      words: new Set("Tronco Cactus Pino Hoja Trébol Rosa Girasol Planta".split(" ")),
      clues: [
        "Tiene relación con el mundo vegetal.",
        "Suele encontrarse en jardines, parques o espacios naturales.",
        "Es algo que cambia según la estación, el lugar o las condiciones.",
        "Su aspecto suele ser una de las primeras cosas que llama la atención.",
        "Tiene bastante relación con jardines y naturaleza."
      ]
    },
    {
      words: new Set(["Fútbol", "Baloncesto", "Béisbol", "Sóftbol", "Tenis", "Voleibol", "Rugby", "Disco volador", "Hockey", "Boxeo", "Karate", "Pesca", "Buceo", "Golf", "Esquí", "Ciclismo", "Escalada", "Gimnasia", "Bolos", "Dardos", "Ajedrez", "Baile", "Natación"]),
      clues: [
        "Es una actividad que suele tener reglas y una forma específica de practicarla.",
        "Puede aparecer tanto en clases como en competencias.",
        "Normalmente requiere cierta técnica o práctica.",
        "Es común verlo asociado con entrenamientos o torneos.",
        "Tiene relación con una actividad que muchas personas practican por diversión o competencia."
      ]
    },
    {
      words: new Set("Silla Sofá Cama Puerta Ventana Mesa Reloj Bombillo Vela Llave Espejo Jabón Escoba Balde Caja Cuadro Libro Plato Tenedor Cuchara Cuchillo Vaso Taza Sartén Alarma Peineta Timbre".split(" ")),
      clues: [
        "Es algo que probablemente haya en una casa.",
        "Es un objeto bastante cotidiano.",
        "Puede aparecer en una habitación, cocina o espacio de uso diario.",
        "Es algo que normalmente usamos sin pensar demasiado en ello.",
        "Forma parte de cosas que suelen estar a nuestro alrededor todos los días."
      ]
    },
    {
      words: new Set("Automóvil Taxi Camioneta Autobús Patrulla Ambulancia Tractor Bicicleta Scooter Motocicleta Tren Metro Avión Helicóptero Velero Yate Crucero Canoa OVNI Patineta".split(" ")),
      clues: [
        "Tiene relación con desplazarse de un lugar a otro.",
        "Suele aparecer cuando se habla de viajes o transporte.",
        "Puede llevar personas, objetos o cumplir alguna función específica.",
        "Es algo que probablemente hayas visto en una calle, carretera, estación o viaje.",
        "Su uso suele estar relacionado con moverse o llegar a otro lugar."
      ]
    },
    {
      words: new Set("Hamburguesa Pizza Taco Sándwich Ensalada Espagueti Sushi Empanada Panqueque Waffle Queso Costilla Filete Tocino Dona Galleta Pastel Helado Chocolate Dulce Miel Leche Café Té Gaseosa Jugo".split(" ")),
      clues: [
        "Puede aparecer en una comida, merienda o reunión.",
        "Es algo que suele relacionarse con momentos de comer o compartir.",
        "Tiene bastante presencia en restaurantes o cocinas.",
        "Es fácil encontrarlo en menús o preparaciones caseras.",
        "Suele formar parte de alguna comida o antojo."
      ]
    },
    {
      words: new Set("Guitarra Violín Piano Tambor Saxofón Trompeta Acordeón Banjo Flauta Maracas Arpa Campana Megáfono".split(" ")),
      clues: [
        "Tiene relación con producir o acompañar sonidos.",
        "Puede aparecer en presentaciones, ensayos o celebraciones.",
        "Suele necesitar cierta técnica para usarse bien.",
        "Es común relacionarlo con música, ritmo o comunicación.",
        "Su sonido suele ser una parte importante de cómo se reconoce."
      ]
    },
    {
      words: new Set(["Hospital", "Escuela", "Banco", "Hotel", "Supermercado", "Fábrica", "Castillo", "Iglesia", "Estadio", "Playa", "Campamento", "Montaña", "Volcán", "Desierto", "Isla", "Parque", "Monumento", "Circo", "Montaña rusa", "Cine", "Fuente", "Edificio", "Barrio", "Puerto", "Aeropuerto", "Barbería"]),
      clues: [
        "Es un lugar que puedes visitar por una razón específica.",
        "Su función suele depender mucho de las personas que van allí.",
        "Es común mencionarlo cuando se habla de lugares o destinos.",
        "Tiene relación con un espacio físico reconocible.",
        "Probablemente lo hayas visto o escuchado mencionar en situaciones cotidianas."
      ]
    },
    {
      words: new Set("Médico Estudiante Profesor Juez Agricultor Chef Mecánico Obrero Oficinista Científico Cantante Pintor Astronauta Bombero Policía Detective Guardia Constructor Mesero Peluquero Piloto Diseñador Abogado Fotógrafo Dentista Carpintero Albañil Conserje Salvavidas Escritor Locutor".split(" ")),
      clues: [
        "Es una persona asociada a una actividad o trabajo específico.",
        "Normalmente requiere ciertas habilidades para hacerlo bien.",
        "Suele aparecer en situaciones relacionadas con su profesión.",
        "Es un rol que muchas personas reconocen por lo que hace.",
        "Su trabajo suele ser la mejor pista para entenderlo."
      ]
    },
    {
      words: new Set("Camiseta Camisa Blusa Pantalón Pantaloneta Abrigo Vestido Medias Zapatillas Tacones Botas Corona Sombrero Gorra Maleta Gafas Anillo Maletín Abanico Bufanda Guantes Corbata Sombrilla Moño".split(" ")),
      clues: [
        "Tiene relación con la forma en que una persona se viste o lleva sus cosas.",
        "Puede formar parte de un conjunto de uso personal.",
        "Su apariencia suele cambiar según el estilo o la ocasión.",
        "Es algo que puede aparecer en un armario o durante un viaje.",
        "Normalmente se usa, se lleva o se coloca sobre alguna parte del cuerpo."
      ]
    },
    {
      words: new Set(["Martillo", "Hacha", "Pico", "Tornillo", "Cadena", "Imán", "Pistola", "Bomba", "Dinamita", "Serrucho", "Llave inglesa", "Destornillador", "Escalera", "Caja de herramientas", "Escuadra", "Regla", "Gancho", "Tubo"]),
      clues: [
        "Es algo que suele aparecer en trabajos manuales o de reparación.",
        "Normalmente tiene un uso práctico bastante concreto.",
        "Puede formar parte del equipo de alguien que arregla o construye cosas.",
        "Suele encontrarse entre objetos de trabajo.",
        "Su utilidad depende bastante de cómo se utilice."
      ]
    },
    {
      words: new Set("Billete Moneda Tarjeta Diamante Bolsa Alcancía Pérdida Ganancia Recibo Buzón Candado Bola Varita Escudo Espada Vasija Rosario Peluche Confeti Globo".split(" ")),
      clues: [
        "Es algo que puede aparecer en situaciones bastante diferentes.",
        "Suele asociarse con objetos, acciones o momentos de la vida cotidiana.",
        "Puede tener un uso concreto dependiendo del contexto.",
        "Es fácil encontrarlo en historias, conversaciones o situaciones comunes.",
        "Su significado puede cambiar bastante según cómo se use."
      ]
    },
    {
      words: new Set("Cerebro Corazón Pulmón Diente Hueso Ojo Oreja Nariz Lengua Boca Curita Estetoscopio Pastilla Jeringa Termómetro".split(" ")),
      clues: [
        "Tiene relación con el cuerpo o con su cuidado.",
        "Puede aparecer en conversaciones sobre salud.",
        "Es algo que suele mencionarse cuando se habla de bienestar o medicina.",
        "Su contexto normalmente tiene que ver con el cuerpo.",
        "Es bastante común escucharlo en situaciones relacionadas con la salud."
      ]
    },
    {
      words: new Set("Planeta Luna Saturno Estrella Cometa".split(" ")),
      clues: [
        "Tiene relación con cosas que están mucho más allá de nuestro entorno inmediato.",
        "Es común encontrarlo en temas de astronomía.",
        "Forma parte de conversaciones sobre el espacio.",
        "Su contexto normalmente está relacionado con el cielo.",
        "Es algo que puede aparecer al hablar de lo que vemos desde la Tierra."
      ]
    },
    {
      words: new Set("Lápiz Pluma Bolígrafo Crayón Pincel Nota Carpeta Calendario Clip Chincheta Tijeras Cuaderno".split(" ")),
      clues: [
        "Suele aparecer en un escritorio, salón o espacio de estudio.",
        "Tiene relación con escribir, organizar o crear.",
        "Es un objeto bastante común en actividades escolares o de oficina.",
        "Puede formar parte de un conjunto de útiles cotidianos.",
        "Normalmente aparece cuando alguien está trabajando, estudiando o haciendo algo manual."
      ]
    }
  ];

  function hashImpostorWord(word) {
    return Array.from(String(word || "")).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  }

  function getImpostorHint(card) {
    if (!card) return "Piensa en el contexto y en las asociaciones que tenga la palabra.";
    const group = IMPOSTOR_SOFT_GROUPS.find((entry) => entry.words.has(card.word));
    if (group) {
      return group.clues[hashImpostorWord(card.word) % group.clues.length];
    }
    const fallback = {
      Naturaleza: [
        "Tiene relación con el mundo natural.",
        "Es algo que suele aparecer al hablar de naturaleza.",
        "Su entorno ayuda a reconocerlo."
      ],
      Cosas: [
        "Es un objeto que puede aparecer en situaciones cotidianas.",
        "Su uso depende bastante del contexto.",
        "Probablemente lo hayas visto muchas veces."
      ],
      Humanidad: [
        "Tiene relación con personas, actividades o situaciones de la vida diaria.",
        "Su contexto ayuda bastante a reconocerlo.",
        "Es algo que suele aparecer en situaciones comunes."
      ]
    };
    const clues = fallback[card.category] || fallback.Cosas;
    return clues[hashImpostorWord(card.word) % clues.length];
  }

  function savePlayers() {
    try {
      window.PlayerRosterTools.saveForGame("impostor", players);
    } catch (error) {}
  }

  function loadPlayers() {
    try {
      players = window.PlayerRosterTools.loadForGame("impostor", "impostor_players_v1");
    } catch (error) {
      players = [];
    }
  }

  function normalizeWord(word) {
    return String(word || "").trim().toLocaleLowerCase("es");
  }

  function getLocalDateKey() {
    const now = new Date();
    return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
  }

  function saveUsedWords() {
    // El historial es global para ambos modos y persiste hasta que el usuario lo restablezca.
    usedWords = [...new Set(usedWords.map(normalizeWord).filter(Boolean))];
    try { localStorage.setItem(STORAGE_USED, JSON.stringify(usedWords)); } catch (error) {}
    try { sessionStorage.setItem(STORAGE_USED, JSON.stringify(usedWords)); } catch (error) {}
    updateUsedWordsUI();
  }

  function loadUsedWords() {
    const stored = [];
    try {
      const local = JSON.parse(localStorage.getItem(STORAGE_USED) || "[]");
      if (Array.isArray(local)) stored.push(...local);
    } catch (error) {}
    try {
      const session = JSON.parse(sessionStorage.getItem(STORAGE_USED) || "[]");
      if (Array.isArray(session)) stored.push(...session);
    } catch (error) {}
    usedWords = [...new Set(stored.map(normalizeWord).filter(Boolean))];
    updateUsedWordsUI();
  }

  function getWordPoolStats() {
    const total = new Set(getAllCards().map(card => normalizeWord(card.word)).filter(Boolean)).size;
    const knownWords = new Set(getAllCards().map(card => normalizeWord(card.word)).filter(Boolean));
    const used = usedWords.filter(word => knownWords.has(word)).length;
    return { total, used: Math.min(used, total), remaining: Math.max(0, total - used) };
  }

  function updateUsedWordsUI() {
    const stats = getWordPoolStats();
    const label = $("i-uiUsedWordsCount");
    const note = $("i-uiUsedWordsNote");
    const start = $("i-btnStartGame");
    if (label) label.textContent = stats.total ? `${stats.used} de ${stats.total} palabras usadas` : "Base de palabras no disponible";
    if (note) note.textContent = stats.remaining === 0 && stats.total
      ? "Se agotaron las palabras. Restablece el historial para volver a jugar."
      : "Las palabras se comparten entre Clásico y Supervivencia y no se repiten.";
    if (start) {
      start.disabled = stats.total === 0 || stats.remaining === 0;
      start.setAttribute("aria-disabled", String(start.disabled));
      start.title = stats.remaining === 0 ? "Restablece las palabras usadas para volver a jugar" : "";
    }
  }

  function resetUsedWords() {
    const stats = getWordPoolStats();
    if (!confirm(`¿Restablecer las palabras usadas? Se liberarán las ${stats.used} palabras y comenzará un nuevo ciclo.`)) return;
    usedWords = [];
    usedWordsDate = "";
    selectedCard = null;
    saveUsedWords();
    saveSession("i-scr-lobby");
    safeSound(560, 0.1, "triangle");
  }

  function renderPlayers() {
    const list = $("i-uiPlayerList");

    if (!list) {
      return;
    }

    if (players.length === 0) {
      list.innerHTML = '<div class="muted center full-width">Añade participantes para configurar la partida.</div>';
    } else {
      list.innerHTML = players.map((player, index) => `
        <div class="player-tag">
          <span class="player-tag-name">${window.uiIcon("user")} ${escapeHTML(player)}</span>
          <button type="button" class="player-edit-btn" data-edit="${index}" aria-label="Editar ${escapeHTML(player)}" title="Editar nombre">✎</button>
          <button type="button" class="delete-btn" data-remove="${index}" aria-label="Eliminar ${escapeHTML(player)}">×</button>
        </div>
      `).join("");
    }
    window.PlayerRosterTools.refresh("i", players);
    updateConfigurationGuidance();
  }

  function editPlayer(index) {
    const realIndex = Number(index);
    if (!Number.isInteger(realIndex) || !players[realIndex]) return;
    const oldName = players[realIndex];
    const entered = prompt("Edita el nombre para distinguir a esta persona:", oldName);
    if (entered === null) return;
    const name = window.PlayerRosterTools.cleanName(entered);
    if (!name) return alert("El nombre no puede quedar vacío.");
    const validation = window.PlayerRosterTools.validateName(name, players, realIndex);
    if (!validation.valid) return alert(window.PlayerRosterTools.duplicateMessage(validation.groups));
    const oldKey = window.PlayerRosterTools.normalizeName(oldName);
    const sameNameRemains = players.some((player, index) => index !== realIndex && window.PlayerRosterTools.normalizeName(player) === oldKey);
    const oldCount = Number(impostorCounts[oldName] || 0);
    if (!sameNameRemains) {
      delete impostorCounts[oldName];
      if (!Number.isFinite(Number(impostorCounts[name]))) impostorCounts[name] = oldCount;
    } else if (!Number.isFinite(Number(impostorCounts[name]))) {
      impostorCounts[name] = 0;
    }
    players[realIndex] = name;
    savePlayers();
    saveSession();
    renderPlayers();
  }

  function addPlayer() {
    const input = $("i-inpName");

    if (!input) {
      alert("No encontré el input de jugadores: i-inpName");
      return;
    }

    const name = window.PlayerRosterTools.cleanName(input.value);
    if (!name) return;
    const validation = window.PlayerRosterTools.validateName(name, players);
    if (!validation.valid) {
      alert(window.PlayerRosterTools.duplicateMessage(validation.groups));
      input.select();
      return;
    }
    players.push(name);
    input.value = "";

    savePlayers();
    renderPlayers();
    safeSound(560, 0.08, "triangle");
  }

  function removePlayer(index) {
    const realIndex = Number(index);

    if (Number.isNaN(realIndex)) {
      return;
    }

    players.splice(realIndex, 1);
    savePlayers();
    renderPlayers();
    safeSound(320, 0.08, "triangle");
  }

  function clearPlayers() {
    if (!confirm("¿Limpiar los " + players.length + " participantes de Impostor? Esto no afectará a los demás juegos.")) {
      return;
    }

    players = [];

    savePlayers();

    renderPlayers();
    safeSound(250, 0.12, "sawtooth");
  }

  function changeScreen(screenId) {
    document.querySelectorAll(".im-screen").forEach((screen) => {
      screen.classList.remove("active");
    });

    const target = $(screenId);

    if (target) {
      target.classList.add("active");
    }

    const playing = !["i-scr-lobby", "i-scr-result"].includes(screenId);
    document.body.classList.toggle("playing", playing);

    saveSession(screenId);
    window.scrollTo(0, 0);
  }

  function pickCard() {
    const allCards = getAllCards();

    if (allCards.length === 0) {
      alert("No encontré la base DB_IMPOSTOR en datos.js o está vacía.");
      return null;
    }

    const used = new Set(usedWords.map(normalizeWord));
    const available = allCards.filter(card => {
      const key = normalizeWord(card.word);
      return key && !used.has(key);
    });

    if (available.length === 0) {
      alert("Se agotaron todas las palabras. Ve a la configuración y restablece las palabras usadas para volver a jugar.");
      return null;
    }

    const card = available[Math.floor(Math.random() * available.length)];
    usedWords.push(normalizeWord(card.word));
    saveUsedWords();
    saveSession();

    return card;
  }

  function getMinimumPlayers(impostors, mode = matchMode) {
    // Clásico necesita al menos dos inocentes para que exista una votación
    // con desenlace. Supervivencia debe iniciar con más inocentes que impostores.
    return mode === "continuity" ? (impostors * 2) + 1 : impostors + 2;
  }

  function startGame() {
    const impostorsSelect = $("i-selImposters");
    const timeSelect = $("i-selTime");
    const hintModeSelect = $("i-selHintMode");
    const modeSelect = $("i-selMode");

    if (!impostorsSelect) {
      alert("No encontré el selector i-selImposters.");
      return;
    }

    if (!timeSelect) {
      alert("No encontré el selector i-selTime.");
      return;
    }

    if (!hintModeSelect) {
      alert("No encontré el selector i-selHintMode.");
      return;
    }

    const impostors = Number.parseInt(impostorsSelect.value, 10);
    const debateTime = Number.parseInt(timeSelect.value, 10);
    matchMode = modeSelect?.value === "continuity" ? "continuity" : "classic";
    if (!Number.isInteger(impostors) || impostors < 1 || impostors > 5) {
      alert("Selecciona una cantidad válida de impostores (entre 1 y 5).");
      return;
    }
    if (!Number.isInteger(debateTime) || debateTime <= 0) {
      alert("Selecciona una duración válida para el debate.");
      return;
    }
    const minimum = getMinimumPlayers(impostors, matchMode);
    if (players.length < minimum) {
      const message = matchMode === "continuity"
        ? `En Supervivencia, con ${impostors} ${impostors === 1 ? "impostor" : "impostores"}, necesitas al menos ${minimum} jugadores: debe haber como mínimo ${impostors + 1} ${impostors + 1 === 1 ? "inocente" : "inocentes"}, es decir, más inocentes que impostores.`
        : `En Clásico, con ${impostors} ${impostors === 1 ? "impostor" : "impostores"}, necesitas al menos ${minimum} jugadores para que haya al menos dos inocentes.`;
      alert(message);
      return;
    }
    roundDurationSeconds = debateTime;
    voteMethod = "secret";
    expelledPlayers = [];
    roundVoteHistory = [];
    impostorHintsEnabled = hintModeSelect.value !== "no-hints";
    if (!window.PlayerRosterTools.ensureUnique(players)) return;
    const wordStats = getWordPoolStats();
    if (!wordStats.remaining) {
      updateUsedWordsUI();
      alert("Se agotaron todas las palabras. Restablece las palabras usadas en la configuración para comenzar un nuevo ciclo.");
      return;
    }
    // Guardar el estado previo para que cancelar una prueba no consuma
    // una palabra ni altere la rotación justa de impostores.
    const usedWordsBeforeMatch = [...usedWords];
    const usedWordsDateBeforeMatch = usedWordsDate;
    const impostorCountsBeforeMatch = { ...impostorCounts };
    selectedCard = pickCard();

    if (!selectedCard) {
      cancelMatchSnapshot = null;
      return;
    }
    cancelMatchSnapshot = {
      usedWords: usedWordsBeforeMatch,
      usedWordsDate: usedWordsDateBeforeMatch,
      impostorCounts: impostorCountsBeforeMatch
    };
    originalPlayers = players.slice();

    Object.keys(impostorCounts).forEach((name) => {
      if (!players.includes(name)) delete impostorCounts[name];
    });
    players.forEach((name) => {
      if (!Number.isFinite(Number(impostorCounts[name]))) {
        impostorCounts[name] = 0;
      }
    });

    roles = Array(players.length).fill("civil");
    // Primero se barajan los empates y luego se prioriza a quien menos veces
    // ha sido impostor. Así se evita usar un comparador aleatorio no consistente.
    const candidates = shuffle(players
      .map((name, index) => ({ name, index, count: Number(impostorCounts[name] || 0) })))
      .sort((a, b) => a.count - b.count);

    for (let i = 0; i < impostors; i++) {
      const candidate = candidates[i];
      roles[candidate.index] = "impostor";
      impostorCounts[candidate.name] = Number(impostorCounts[candidate.name] || 0) + 1;
    }
    matchImpostorCount = impostors;
    matchRolesByName = Object.fromEntries(players.map((name, index) => [name, roles[index]]));
    if (roles.filter(role => role === "impostor").length !== impostors) {
      roles = [];
      matchRolesByName = {};
      matchImpostorCount = 0;
      alert("No se pudieron asignar correctamente los impostores. Inténtalo de nuevo.");
      return;
    }

    currentIndex = 0;
    const civilIndexes = roles
      .map((role, index) => role === "civil" ? index : -1)
      .filter(index => index >= 0);
    starterIndex = civilIndexes[Math.floor(Math.random() * civilIndexes.length)];
    secondsLeft = debateTime;
    timerRunning = false;

    clearInterval(timerId);

    safeSound(450, 0.12, "square");
    setTimeout(() => safeSound(700, 0.18, "square"), 120);

    showPassScreen();
  }

  function showPassScreen() {
    const passName = $("i-txtPassName");

    if (passName) {
      passName.textContent = players[currentIndex];
    }

    const revealBtn = $("i-btnReveal");
    if (revealBtn) revealBtn.innerHTML = `${window.uiIcon("eye")}<span>Ver mi rol</span>`;
    changeScreen("i-scr-pass");
  }

  function revealRole() {
    const playerName = players[currentIndex];
    const role = roles[currentIndex];
    const starts = currentIndex === starterIndex;

    const revealName = $("i-txtRevealPlayer");
    const area = $("i-uiSecretArea");

    if (revealName) {
      revealName.textContent = playerName;
    }

    if (!area) {
      alert("No encontré el contenedor i-uiSecretArea.");
      return;
    }

    if (role === "impostor") {
      if (!impostorHintsEnabled) {
        // En modo sin pistas, el impostor solo debe ver su rol: sin categoría,
        // palabra, indicaciones, pistas ni aviso de quién empieza.
        area.innerHTML = `
          <h2 class="game-title" style="margin:6px 0;color:var(--danger);">ERES EL IMPOSTOR</h2>
        `;
      } else {
        area.innerHTML = `
          <div class="pass-art">${window.uiIcon("impostor")}</div>
          <div class="badge badge-pink">Rol secreto</div>
          <h2 class="game-title" style="margin-top:6px;color:var(--danger);">ERES EL IMPOSTOR</h2>
          <p class="muted strong-copy">No conoces la palabra exacta.</p>
          <p class="muted strong-copy">Categoría: <strong>${escapeHTML(selectedCard.category)}</strong></p>
          <div class="box panel-soft full-width">
            <div class="label-muted color-warning">Pista para ti</div>
            <p class="muted strong-copy">${escapeHTML(getImpostorHint(selectedCard))}</p>
          </div>
          <div class="box panel-soft full-width">
            <div class="label-muted">Tu misión</div>
            <p class="muted strong-copy">Escucha las pistas, improvisa y trata de parecer inocente.</p>
          </div>
          ${
            starts
              ? `
                <div class="box panel-soft full-width">
                  <div class="label-muted color-warning">${window.uiIcon("warning")} Empiezas tú</div>
                  <p class="muted strong-copy">Habla con seguridad y da una pista creíble.</p>
                </div>
              `
              : ""
          }
        `;
      }
    } else {
      area.innerHTML = `
        <div class="pass-art">${window.uiIcon("impostor")}</div>
        <div class="badge badge-cyan">Palabra secreta</div>
        <h2 class="game-title" style="margin-top:6px;">${escapeHTML(selectedCard.word)}</h2>
        <p class="muted strong-copy">Todos los inocentes comparten esta palabra.</p>
        <p class="muted strong-copy">Categoría: <strong>${escapeHTML(selectedCard.category)}</strong></p>
        <div class="box panel-soft full-width">
          <div class="label-muted">Tu misión</div>
          <p class="muted strong-copy">Da una pista corta y descubre quién está fingiendo.</p>
        </div>
        ${
          starts
            ? `
              <div class="box panel-soft full-width">
                <div class="label-muted color-warning">${window.uiIcon("warning")} Empiezas tú</div>
                <p class="muted strong-copy">No reveles demasiado la palabra.</p>
              </div>
            `
            : ""
        }
      `;
    }

    hideConfirmationArmed = false;
    const hideBtn = $("i-btnHide");
    if (hideBtn) hideBtn.innerHTML = `${window.uiIcon("eye-off")}<span>Ya terminé de ver mi rol</span>`;
    safeSound(800, 0.08, "triangle");
    changeScreen("i-scr-reveal");
  }

  function hideRole() {
    currentIndex++;
    safeSound(280, 0.05, "triangle");

    if (currentIndex < players.length) {
      showPassScreen();
      return;
    }

    startDebate();
  }

  function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
    const seconds = (totalSeconds % 60).toString().padStart(2, "0");

    return `${minutes}:${seconds}`;
  }

  function updateTimer() {
    const timer = $("i-uiTimer");

    if (!timer) {
      return;
    }

    timer.textContent = formatTime(secondsLeft);

    if (secondsLeft <= 15) {
      timer.classList.add("blinking");
    } else {
      timer.classList.remove("blinking");
    }
  }

  function startDebate() {
    const speaker = $("i-txtSpeaker");
    const pauseBtn = $("i-btnPause");

    if (speaker) {
      speaker.textContent = players[starterIndex];
    }

    updatePauseButton(true);

    updateTimer();
    changeScreen("i-scr-game");
    timerEndsAt = Date.now() + (Math.max(0, secondsLeft) * 1000);
    startTimer();
  }

  function updatePauseButton(isRunning) {
    const button = $("i-btnPause");
    if (!button) return;
    button.disabled = !isRunning && secondsLeft <= 0;
    button.innerHTML = isRunning
      ? `${window.uiIcon("pause")}<span>Pausar</span>`
      : secondsLeft <= 0
        ? `<span>Tiempo agotado</span>`
        : `${window.uiIcon("play")}<span>Reanudar</span>`;
  }

  function startTimer() {
    clearInterval(timerId);
    lastTimerCueSecond = null;
    updatePauseButton(true);

    if (!timerEndsAt) {
      timerEndsAt = Date.now() + (Math.max(0, secondsLeft) * 1000);
    }

    timerRunning = true;
    // Persistir el inicio/reanudación inmediatamente: no depender del primer tick.
    saveSession("i-scr-game");

    timerId = setInterval(() => {
      const previousSecondsLeft = secondsLeft;
      const remaining = Math.max(0, timerEndsAt - Date.now());
      secondsLeft = Math.ceil(remaining / 1000);
      updateTimer();

      if (secondsLeft > 0 && secondsLeft <= 10 && secondsLeft !== lastTimerCueSecond) {
        lastTimerCueSecond = secondsLeft;
        safeSound(1000, 0.03, "sine");
      }

      if (remaining <= 0) {
        clearInterval(timerId);
        timerId = null;
        timerRunning = false;
        timerEndsAt = 0;
        secondsLeft = 0;

        const timer = $("i-uiTimer");

        if (timer) {
          timer.textContent = "¡TIEMPO!";
          timer.classList.remove("blinking");
        }

        safeSound(220, 0.25, "sawtooth");
        updatePauseButton(false);
        saveSession("i-scr-game");
      } else if (secondsLeft !== previousSecondsLeft) {
        saveSession("i-scr-game");
      }
    }, 250);
  }

  function toggleTimer() {
    const btn = $("i-btnPause");

    if (timerRunning) {
      secondsLeft = Math.max(0, Math.ceil((timerEndsAt - Date.now()) / 1000));
      clearInterval(timerId);
      timerId = null;
      timerRunning = false;
      timerEndsAt = 0;

      // Si la pausa coincide con el vencimiento, no dejar el juego detenido en 00:00.
      if (secondsLeft <= 0) {
        updateTimer();
        updatePauseButton(false);
        saveSession("i-scr-game");
        return;
      }

      updateTimer();

      updatePauseButton(false);

      saveSession("i-scr-game");
      safeSound(380, 0.08, "triangle");
      return;
    }

    if (secondsLeft <= 0) {
      return;
    }

    updatePauseButton(true);

    safeSound(620, 0.08, "triangle");
    timerEndsAt = Date.now() + (Math.max(0, secondsLeft) * 1000);
    startTimer();
  }

  function showVoteScreen(method = "secret") {
    if ($("i-scr-vote")?.classList.contains("active")) return;
    voteMethod = method === "voice" ? "voice" : "secret";
    clearTimeout(voteTransitionTimeoutId);
    voteTransitionTimeoutId = null;
    clearInterval(timerId);
    timerId = null;
    timerRunning = false;
    timerEndsAt = 0;
    secondsLeft = 0;

    voteQueue = voteMethod === "voice" ? [0] : players.map((_, index) => index);
    currentVoterIndex = 0;
    votes = {};
    voteWinnerIndex = null;
    lastVoteIndex = null;

    safeSound(340, 0.14, "triangle");
    if (voteMethod === "voice") renderCurrentVote();
    else showVotePassScreen();
  }

  function showVotePassScreen() {
    if (voteMethod === "voice") {
      renderCurrentVote();
      return;
    }
    if (currentVoterIndex >= voteQueue.length) {
      resolveVotes();
      return;
    }
    const voterName = voteMethod === "voice" ? "Decisión del grupo" : players[voteQueue[currentVoterIndex]];
    const passName = $("i-txtVotePassName");
    const progress = $("i-txtVotePassProgress");
    const button = $("i-btnVoteHandoff");
    if (passName) passName.textContent = voterName || "-";
    if (progress) progress.textContent = `Votante ${currentVoterIndex + 1} de ${voteQueue.length}`;
    if (button) button.innerHTML = `${window.uiIcon("user")}<span>Ya tengo el dispositivo</span>`;
    voteHandoffConfirmationArmed = false;
    changeScreen("i-scr-vote-pass");
  }

  function confirmVoteHandoff() {
    if (voteHandoffConfirmationArmed) return;
    if (!players[voteQueue[currentVoterIndex]]) return;
    // La pantalla anterior ya identifica al votante: un solo toque abre su votación.
    voteHandoffConfirmationArmed = true;
    safeSound(420, 0.06, "triangle");
    renderCurrentVote();
  }

  function renderCurrentVote() {
    const voterName = players[voteQueue[currentVoterIndex]];
    const voterLabel = $("i-txtVoter");
    const methodLabel = $("i-txtVoteMethodLabel");
    const guidance = $("i-txtVoteGuidance");
    const list = $("i-uiVoteList");

    if (!list || !voterLabel) {
      alert("No encontré los elementos de votación.");
      return;
    }

    if (currentVoterIndex >= voteQueue.length) {
      resolveVotes();
      return;
    }

    voterLabel.textContent = voterName || "-";
    if (methodLabel) methodLabel.textContent = voteMethod === "voice" ? "Voto por Viva voz" : "Voto secreto";
    const progressLabel = $("i-txtVoteProgress");
    if (progressLabel) progressLabel.textContent = voteMethod === "voice"
      ? "Un único voto por mayoría"
      : `Voto ${currentVoterIndex + 1} de ${voteQueue.length}`;
    const voteQuestion = $("i-txtVoteQuestion");
    if (voteQuestion) voteQuestion.textContent = matchMode === "continuity" ? "¿A quién expulsamos?" : "¿Quién es el impostor?";
    const voteInstruction = $("i-txtVoteInstruction");
    if (voteInstruction) voteInstruction.textContent = voteMethod === "voice"
      ? "Conversen fuera del juego y acuerden un solo nombre por mayoría."
      : matchMode === "continuity"
        ? "Todos votan en secreto. Empate: nadie sale."
        : "Elige al impostor en secreto.";
    if (guidance) guidance.textContent = voteMethod === "voice"
      ? "Selecciona al jugador que el grupo decidió expulsar y confirma una sola vez."
      : "Elige y confirma. Tu voto será secreto.";
    selectedVoteIndex = null;
    const confirmBtn = $("i-btnConfirmVote");
    if (confirmBtn) {
      confirmBtn.hidden = false;
      confirmBtn.disabled = true;
      confirmBtn.innerHTML = voteMethod === "voice" ? `${window.uiIcon("check")}<span>Confirmar decisión del grupo</span>` : `${window.uiIcon("check")}<span>Confirmar voto</span>`;
    }
    list.innerHTML = players
      .map((player, index) => {
        return `
          <button class="vote-btn" type="button" data-vote="${index}" aria-pressed="false">
            ${window.uiIcon("user")} ${escapeHTML(player)}
          </button>
        `;
      })
      .join("");

    changeScreen("i-scr-vote");
    saveSession("i-scr-vote");
  }

  function selectVote(index) {
    if (!Number.isInteger(index) || !players[index]) return;
    selectedVoteIndex = index;
    const list = $("i-uiVoteList");
    if (list) {
      list.querySelectorAll("[data-vote]").forEach((button) => {
        const selected = Number(button.getAttribute("data-vote")) === index;
        button.classList.toggle("is-selected", selected);
        button.setAttribute("aria-pressed", selected ? "true" : "false");
      });
    }
    const confirmBtn = $("i-btnConfirmVote");
    if (confirmBtn) {
      confirmBtn.disabled = false;
      confirmBtn.innerHTML = voteMethod === "voice" ? `${window.uiIcon("check")}<span>Confirmar decisión: ${escapeHTML(players[index])}</span>` : `${window.uiIcon("check")}<span>Confirmar voto por ${escapeHTML(players[index])}</span>`;
    }
  }

  function confirmVote() {
    if (!Number.isInteger(selectedVoteIndex)) return;
    const index = selectedVoteIndex;
    selectedVoteIndex = null;
    recordVote(index);
  }

  function recordVote(index) {
    if (!$("i-scr-vote")?.classList.contains("active")) return;
    const voterIndex = voteQueue[currentVoterIndex];

    if (!Number.isInteger(voterIndex) || !Number.isInteger(index) || !players[index] || Object.prototype.hasOwnProperty.call(votes, String(voterIndex))) {
      return;
    }

    votes[String(voterIndex)] = index;
    safeSound(520, 0.07, "triangle");

    currentVoterIndex += 1;

    if (currentVoterIndex >= voteQueue.length) {
      resolveVotes();
      return;
    }

    if (voteMethod === "voice") renderCurrentVote();
    else showVotePassScreen();
  }

  function resolveVotes() {
    const counts = Array(players.length).fill(0);

    Object.keys(votes).forEach((voterIndex) => {
      const targetIndex = Number(votes[voterIndex]);
      if (Number.isInteger(targetIndex) && counts[targetIndex] !== undefined) {
        counts[targetIndex] += 1;
      }
    });

    const highest = Math.max(...counts);
    const leaders = counts
      .map((count, index) => count === highest ? index : -1)
      .filter(index => index >= 0);

    const tied = leaders.length > 1;
    const winnerIndex = leaders[0];
    voteWinnerIndex = winnerIndex;
    lastVoteIndex = winnerIndex;

    if (matchMode === "continuity") {
      finishContinuityRound(winnerIndex, counts, tied);
      return;
    }
    finishGame(winnerIndex, counts, tied);
  }

  let resultSteps = [];
  let resultStepIndex = 0;

  function renderResultStep() {
    const area = $("i-uiResultArea");
    const previous = $("i-btnResultPrev");
    const next = $("i-btnResultNext");
    const progress = $("i-txtResultProgress");
    if (!area || !resultSteps.length) return;
    resultStepIndex = Math.max(0, Math.min(resultStepIndex, resultSteps.length - 1));
    area.innerHTML = resultSteps[resultStepIndex];
    if (previous) previous.disabled = resultStepIndex === 0;
    if (next) {
      next.disabled = resultStepIndex >= resultSteps.length - 1;
      next.textContent = resultStepIndex >= resultSteps.length - 1 ? "Fin ✓" : "Siguiente →";
    }
    if (progress) progress.textContent = `${resultStepIndex + 1} / ${resultSteps.length}`;
  }

  function moveResultStep(direction) {
    if (!resultSteps.length) return;
    const nextIndex = resultStepIndex + direction;
    if (nextIndex < 0 || nextIndex >= resultSteps.length) return;
    resultStepIndex = nextIndex;
    renderResultStep();
    $("i-scr-result")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function recordRoundHistory(eliminatedName, eliminatedRole, tied, counts) {
    const record = {
      word: selectedCard?.word || "", category: selectedCard?.category || "",
      players: players.slice(), roles: roles.slice(),
      votes: {...votes}, voteQueue: voteQueue.slice(), voteMethod, counts: counts.slice(),
      expelled: tied ? null : {name: eliminatedName, role: eliminatedRole}, tied: Boolean(tied)
    };
    const previous = roundVoteHistory[roundVoteHistory.length - 1];
    if (previous && previous.word === record.word && JSON.stringify(previous.players) === JSON.stringify(record.players) && JSON.stringify(previous.votes) === JSON.stringify(record.votes)) return;
    roundVoteHistory.push(record);
  }

  function buildVoteHistoryPage() {
    const rounds = roundVoteHistory.map((round, index) => {
      const details = round.voteQueue.map(voterIndex => {
        const targetIndex = Number(round.votes[String(voterIndex)]);
        if (!Number.isInteger(targetIndex) || !round.players[voterIndex] || !round.players[targetIndex]) return "";
        return '<div class="box compact-surface im-result-list-item"><strong class="im-result-voter">'+(round.voteMethod === 'voice' ? 'Decisión del grupo' : escapeHTML(round.players[voterIndex]))+'</strong><span class="muted" aria-hidden="true">→</span><strong>'+escapeHTML(round.players[targetIndex])+'</strong></div>';
      }).filter(Boolean).join("");
      const counts = round.players.map((player,i)=>({player,count:round.counts[i]||0})).sort((a,b)=>b.count-a.count).map(item=>'<div class="box compact-surface im-result-count-item"><span><strong>'+escapeHTML(item.player)+'</strong></span><strong>'+item.count+' '+(item.count===1?'voto':'votos')+'</strong></div>').join("");
      const outcome = round.tied ? 'Empate · sin expulsión' : 'Salió: '+escapeHTML(round.expelled?.name || '—')+' ('+(round.expelled?.role==='impostor'?'Impostor':'Inocente')+')';
      return '<section class="im-result-step-card panel-soft"><div class="label-muted">Ronda '+(index+1)+' · '+escapeHTML(round.word||'Sin palabra')+'</div><p class="muted">'+outcome+'</p><div class="label-muted">Recuento</div><div class="im-result-list">'+counts+'</div><div class="label-muted">Votos</div><div class="im-result-list">'+(details||'<p class="muted">Sin detalle de votos.</p>')+'</div></section>';
    }).join("");
    return '<section class="im-result-step-card panel-soft"><div class="label-muted">Historial de votos</div><p class="muted">Votos de todas las rondas.</p>'+rounds+'</section>';
  }
  function finishContinuityRound(index, voteCounts, tied = false) {
    const counts = Array.isArray(voteCounts) ? voteCounts.slice() : Array(players.length).fill(0);
    const pages = [];
    const eliminatedName = tied ? "" : players[index];
    const eliminatedRole = tied ? "" : roles[index];
    const remainingImpostors = roles.filter(role => role === "impostor").length - (eliminatedRole === "impostor" ? 1 : 0);
    const remainingCrew = roles.filter(role => role !== "impostor").length - (eliminatedRole === "civil" ? 1 : 0);
    const impostorsWin = !tied && remainingImpostors > 0 && remainingImpostors >= remainingCrew;
    const crewWin = !tied && remainingImpostors === 0;
    const finalRound = impostorsWin || crewWin;
    const title = $("i-txtResultTitle");
    const area = $("i-uiResultArea");
    if (!title || !area) return;
    if (tied) {
      title.textContent = "¡VOTACIÓN EMPATADA!";
      title.style.color = "var(--warning)";
      pages.push(`<section class="im-result-step-card im-result-hero"><div class="pass-art">${window.uiIcon("vote")}</div><div class="label-muted">Votación empatada</div><h2 class="big-player-name">Nadie sale de la partida</h2><p class="muted strong-copy">Sigue la partida. Nueva palabra.</p></section>`);
    } else {
      title.textContent = crewWin ? "¡LOS INOCENTES GANARON!" : (impostorsWin ? "¡GANARON LOS IMPOSTORES!" : "¡JUGADOR EXPULSADO!");
      title.style.color = crewWin ? "var(--success)" : (impostorsWin ? "var(--danger)" : "var(--primary)");
      pages.push(`<section class="im-result-step-card im-result-hero"><div class="pass-art">${window.uiIcon("impostor")}</div><div class="label-muted">Expulsión de la ronda</div><h2 class="big-player-name">${escapeHTML(eliminatedName)}</h2><p class="muted strong-copy">${eliminatedRole === "impostor" ? "Era un impostor.": "Era inocente."}</p></section>`);
      if (finalRound) {
        pages.push(`<section class="im-result-step-card panel-soft"><div class="label-muted">Fin de la partida</div><h2 class="big-player-name">${crewWin ? "No quedan impostores" : "Los impostores igualan o superan a los inocentes"}</h2><p class="muted strong-copy">${crewWin ? "Todos los impostores fuera. Ganan los inocentes." : "Los impostores igualan o superan a los inocentes. Ganan."}</p></section>`);
        const eliminatedSummary = [...expelledPlayers, {name:eliminatedName,role:eliminatedRole}].filter((item, itemIndex, all) => all.findIndex(candidate => candidate.name === item.name && candidate.role === item.role) === itemIndex).map(item => `<div class="box compact-surface im-result-count-item"><span><strong>${escapeHTML(item.name)}</strong></span><strong>${item.role === "impostor" ? "Impostor" : "Inocente"}</strong></div>`).join("");
        const survivorsSummary = players.map((player, playerIndex) => ({player, role:roles[playerIndex], playerIndex})).filter(item => item.playerIndex !== index).map(item => `<div class="box compact-surface im-result-count-item"><span><strong>${escapeHTML(item.player)}</strong></span><strong>${item.role === "impostor" ? "Impostor" : "Inocente"}</strong></div>`).join("");
        pages.push(`<section class="im-result-step-card panel-soft"><div class="label-muted">Roles revelados</div><p class="muted">Jugadores expulsados</p><div class="im-result-list">${eliminatedSummary || '<p class="muted">Ninguno</p>'}</div><p class="muted">Jugadores que llegaron al final</p><div class="im-result-list">${survivorsSummary}</div><p class="muted">Última palabra secreta: <strong>${escapeHTML(selectedCard?.word || "—")}</strong></p></section>`);
      } else {
        pages.push(`<section class="im-result-step-card panel-soft"><div class="label-muted">La partida continúa</div><h2 class="big-player-name">Quedan ${players.length - 1} jugadores</h2><p class="muted strong-copy">Los roles se mantienen. Nueva palabra y tiempo.</p></section>`);
      }
    }
    recordRoundHistory(eliminatedName, eliminatedRole, tied, counts);
    const ranking = players.map((player, playerIndex) => ({player, count:counts[playerIndex] || 0})).sort((a,b)=>b.count-a.count);
    pages.push(`<section class="im-result-step-card panel-soft im-result-word"><div class="label-muted">Palabra de esta ronda</div><h2 class="big-player-name">${escapeHTML(selectedCard?.word || "—")}</h2><p class="muted">Categoría: ${escapeHTML(selectedCard?.category || "—")}</p></section>`);
    pages.push(`<section class="im-result-step-card panel-soft"><div class="label-muted">Recuento de votos</div><div class="im-result-list">${ranking.map(item=>`<div class="box compact-surface im-result-count-item"><span><strong>${escapeHTML(item.player)}</strong></span><strong>${item.count} ${item.count===1?"voto":"votos"}</strong></div>`).join("")}</div></section>`);
    if (finalRound) pages.push(buildVoteHistoryPage());
    resultSteps = pages;
    resultStepIndex = 0;
    renderResultStep();
    const restart = $("i-btnRestart");
    const back = $("i-btnBackLobby");
    if (restart) { restart.innerHTML = finalRound ? `${window.uiIcon("refresh")}<span>Nueva partida</span>` : `${window.uiIcon("play")}<span>Continuar partida</span>`; restart.dataset.continuityFinal = finalRound ? "true" : "false"; }
    if (back) { back.innerHTML = `${window.uiIcon("home")}<span>Finalizar partida</span>`; }
    if (!tied) {
      const alreadyRecorded = expelledPlayers.some(item => item.name === eliminatedName && item.role === eliminatedRole && !item._removed);
      if (!alreadyRecorded) expelledPlayers.push({name:eliminatedName,role:eliminatedRole});
    }
    safeSound(finalRound && crewWin ? 760 : (finalRound ? 300 : 520), 0.16, finalRound && crewWin ? "square" : "triangle");
    changeScreen("i-scr-result");
    saveSession("i-scr-result");
  }

  function continueMatchRound() {
    if ($("i-btnRestart")?.dataset.continuityFinal === "true") { restartGame(); return; }

    // Compatibilidad con partidas guardadas antes de incorporar el mapa de roles.
    // La asignación original se captura una sola vez y nunca se vuelve a sortear.
    if (!matchRolesByName || !Object.keys(matchRolesByName).length) {
      if (players.length !== roles.length) {
        alert("No se puede continuar: la lista de jugadores y sus roles no coincide. Finaliza esta partida e inicia otra.");
        return;
      }
      matchRolesByName = Object.fromEntries(players.map((name, index) => [name, roles[index]]));
      matchImpostorCount = roles.filter(role => role === "impostor").length;
    }

    const lastEliminated = expelledPlayers[expelledPlayers.length - 1];
    if (lastEliminated && !lastEliminated._removed) {
      const eliminatedIndex = players.indexOf(lastEliminated.name);
      if (eliminatedIndex >= 0) {
        players.splice(eliminatedIndex, 1);
        delete matchRolesByName[lastEliminated.name];
      }
      lastEliminated._removed = true;
    }

    // Reconstruir los roles por identidad, no por sorteo ni por posición anterior.
    roles = players.map(name => matchRolesByName[name]);
    if (roles.length !== players.length || roles.some(role => role !== "impostor" && role !== "civil")) {
      alert("Se detectó una inconsistencia en los roles de esta partida. No se reasignarán automáticamente para evitar cambiar la identidad de los jugadores.");
      return;
    }

    const impostorCount = roles.filter(role => role === "impostor").length;
    const innocentCount = roles.length - impostorCount;
    const terminal = matchMode === "classic"
      ? (impostorCount === 0 || innocentCount === 0)
      : (impostorCount === 0 || impostorCount >= innocentCount);
    if (terminal) {
      if (matchMode === "continuity") finishContinuityEnd(); else restartGame();
      return;
    }

    selectedCard = pickCard();
    if (!selectedCard) return;
    currentIndex = 0;
    const civilIndexes = roles.map((role,index)=>role==="civil"?index:-1).filter(index=>index>=0);
    if (!civilIndexes.length) {
      if (matchMode === "continuity") finishContinuityEnd();
      else restartGame();
      return;
    }
    starterIndex = civilIndexes[Math.floor(Math.random()*civilIndexes.length)];
    secondsLeft = roundDurationSeconds;
    timerRunning = false;
    timerEndsAt = 0;
    voteQueue = [];
    currentVoterIndex = 0;
    votes = {};
    voteMethod = "secret";
    voteWinnerIndex = null;
    lastVoteIndex = null;
    $("i-btnRestart").dataset.continuityFinal = "false";
    $("i-btnRestart").innerHTML = `${window.uiIcon("play")}<span>Continuar partida</span>`;
    saveSession();
    showPassScreen();
  }

  function finishContinuityEnd() {
    const impostors = roles.filter(role=>role==="impostor").length;
    const crew = roles.length - impostors;
    const crewWin = impostors === 0;
    const title = $("i-txtResultTitle");
    if (!title) return;
    title.textContent = crewWin ? "¡LOS INOCENTES GANARON!" : "¡GANARON LOS IMPOSTORES!";
    title.style.color = crewWin ? "var(--success)" : "var(--danger)";
    const roster = expelledPlayers.concat(players.map((name,index)=>({name,role:roles[index]})))
      .map(item=>`<div class="box compact-surface im-result-count-item"><span><strong>${escapeHTML(item.name)}</strong></span><strong>${item.role==="impostor"?"Impostor":"Inocente"}</strong></div>`).join("");
    resultSteps = [
      `<section class="im-result-step-card im-result-hero"><div class="pass-art">${window.uiIcon("impostor")}</div><div class="label-muted">Fin de la partida · Supervivencia</div><h2 class="big-player-name">${crewWin ? "No quedan impostores" : "Los impostores igualaron o superaron a los inocentes"}</h2><p class="muted strong-copy">${crewWin ? "Todos los impostores fueron expulsados. Victoria de los inocentes." : "Los impostores igualan o superan en número a los inocentes restantes. Según la regla de Supervivencia, ganan la partida."}</p><p class="muted">Impostores: ${impostors} · Inocentes: ${crew}</p></section>`,
      `<section class="im-result-step-card panel-soft"><div class="label-muted">Roles revelados</div><p class="muted">Expulsados y jugadores que llegaron al final</p><div class="im-result-list">${roster || '<p class="muted">Sin jugadores registrados.</p>'}</div><p class="muted">Última palabra secreta: <strong>${escapeHTML(selectedCard?.word || "—")}</strong></p><p class="muted">Categoría: <strong>${escapeHTML(selectedCard?.category || "—")}</strong></p></section>`
    ];
    if (roundVoteHistory.length) resultSteps.push(buildVoteHistoryPage());
    resultStepIndex = 0;
    renderResultStep();
    const restart = $("i-btnRestart");
    if (restart) { restart.dataset.continuityFinal = "true"; restart.innerHTML = `${window.uiIcon("refresh")}<span>Nueva partida</span>`; }
    const back = $("i-btnBackLobby");
    if (back) back.innerHTML = `${window.uiIcon("home")}<span>Finalizar partida</span>`;
    changeScreen("i-scr-result");
    saveSession("i-scr-result");
  }
  function finishClassicRound(index, voteCounts, tied = false) {
    const counts = Array.isArray(voteCounts) ? voteCounts.slice() : Array(players.length).fill(0);
    lastVoteIndex = index; voteWinnerIndex = index;
    window.__impostorVoteCounts = counts.slice(); window.__impostorVoteTied = Boolean(tied);
    const name = tied ? "" : players[index];
    const role = tied ? "" : roles[index];
    const impostorsLeft = roles.filter(r => r === "impostor").length - (role === "impostor" ? 1 : 0);
    const innocentsLeft = roles.filter(r => r !== "impostor").length - (role === "civil" ? 1 : 0);
    const crewWin = !tied && role === "impostor" && impostorsLeft === 0;
    const impostorsWin = !tied && role !== "impostor";
    const finalRound = crewWin || impostorsWin;
    if (!tied && !expelledPlayers.some(item => item.name === name && item.role === role && !item._removed)) expelledPlayers.push({name:name,role:role});
    recordRoundHistory(name, role, tied, counts);
    const title = $("i-txtResultTitle");
    if (!title) return;
    title.textContent = crewWin ? "¡LOS INOCENTES GANARON!" : impostorsWin ? "¡GANARON LOS IMPOSTORES!" : tied ? "¡VOTACIÓN EMPATADA!" : "¡IMPOSTOR EXPULSADO!";
    title.style.color = crewWin ? "var(--success)" : impostorsWin ? "var(--danger)" : "var(--primary)";
    const pages = [];
    pages.push('<section class="im-result-step-card im-result-hero"><div class="pass-art">' + window.uiIcon("impostor") + '</div><div class="label-muted">' + (tied ? "Sin expulsión" : "Resultado de la ronda") + '</div><h2 class="big-player-name">' + escapeHTML(tied ? "Empate" : name) + '</h2><p class="muted strong-copy">' + (tied ? "Empate. Todos conservan su rol; sigue una nueva ronda." : role === "impostor" ? "Era impostor. Los demás siguen ocultos." : "Era inocente. Ganan los impostores.") + '</p></section>');
    if (!tied && role === "impostor") pages.push('<section class="im-result-step-card panel-soft im-result-reveal"><div class="label-muted">Impostor expulsado</div><h2 class="big-player-name">' + escapeHTML(name) + '</h2><p class="muted">Solo se revela quién salió.</p></section>');
    if (finalRound) {
      const expelled = expelledPlayers.slice();
      const survivors = players.map((player,i)=>({name:player,role:roles[i]})).filter((item,i)=>i!==index);
      const roster = expelled.concat(survivors).map(item=>'<div class="box compact-surface im-result-count-item"><span><strong>'+escapeHTML(item.name)+'</strong></span><strong>'+(item.role==="impostor"?"Impostor":"Inocente")+'</strong></div>').join("");
      pages.push('<section class="im-result-step-card panel-soft"><div class="label-muted">Fin de la partida</div><h2 class="big-player-name">'+(crewWin?"No quedan impostores":"Fue expulsado un inocente")+'</h2><p class="muted strong-copy">'+(crewWin?"Todos los impostores fuera. Ganan los inocentes.":"Salió un inocente. Ganan los impostores.")+'</p><p class="muted">Impostores restantes: '+impostorsLeft+' · Inocentes restantes: '+innocentsLeft+'</p><div class="im-result-list">'+roster+'</div></section>');
    } else pages.push('<section class="im-result-step-card panel-soft"><div class="label-muted">La partida continúa</div><h2 class="big-player-name">'+(tied?"Nueva ronda":"Quedan "+(players.length-1)+" jugadores")+'</h2><p class="muted strong-copy">Los roles se mantienen. Nueva palabra y tiempo.</p></section>');
    const ranking = players.map((player,i)=>({player:player,count:counts[i]||0})).sort((a,b)=>b.count-a.count);
    pages.push('<section class="im-result-step-card panel-soft"><div class="label-muted">Recuento de votos</div><div class="im-result-list">'+ranking.map(item=>'<div class="box compact-surface im-result-count-item"><span><strong>'+escapeHTML(item.player)+'</strong></span><strong>'+item.count+' '+(item.count===1?"voto":"votos")+'</strong></div>').join("")+'</div></section>');
    pages.push('<section class="im-result-step-card panel-soft im-result-word"><div class="label-muted">Palabra de esta ronda</div><h2 class="big-player-name">'+escapeHTML(selectedCard && selectedCard.word || "—")+'</h2><p class="muted">Categoría: '+escapeHTML(selectedCard && selectedCard.category || "—")+'</p></section>');
    if (finalRound) pages.push(buildVoteHistoryPage());
    resultSteps=pages; resultStepIndex=0; renderResultStep();
    const restart=$("i-btnRestart"); if(restart){restart.dataset.continuityFinal=finalRound?"true":"false";restart.innerHTML=finalRound?window.uiIcon("refresh")+'<span>Nueva partida</span>':window.uiIcon("play")+'<span>Continuar partida</span>';}
    const back=$("i-btnBackLobby"); if(back) back.innerHTML=window.uiIcon("home")+'<span>Finalizar partida</span>';
    safeSound(finalRound&&crewWin?760:finalRound?300:520,0.16,"triangle"); changeScreen("i-scr-result"); saveSession("i-scr-result");
  }
  function finishGame(index, voteCounts, tied = false) {
    if (matchMode === "continuity") { finishContinuityRound(index, voteCounts, tied); return; }
    finishClassicRound(index, voteCounts, tied);
  }
  function restartGame() {
    if (Array.isArray(originalPlayers) && originalPlayers.length) {
      players = originalPlayers.slice();
      savePlayers();
    }
    originalPlayers = [];
    resultSteps = [];
    resultStepIndex = 0;
    if ($("i-btnRestart")) { $("i-btnRestart").dataset.continuityFinal = "false"; $("i-btnRestart").innerHTML = `${window.uiIcon("refresh")}<span>Nueva ronda</span>`; }
    if ($("i-btnBackLobby")) $("i-btnBackLobby").innerHTML = `${window.uiIcon("home")}<span>Volver al menú</span>`;
    clearInterval(timerId);
    clearTimeout(voteTransitionTimeoutId);
    voteTransitionTimeoutId = null;

    roles = [];
    matchRolesByName = {};
    matchImpostorCount = 0;
    expelledPlayers = [];
    roundVoteHistory = [];
    selectedCard = null;
    currentIndex = 0;
    timerRunning = false;
    timerEndsAt = 0;
    secondsLeft = 0;
    lastVoteIndex = null;
    voteQueue = [];
    currentVoterIndex = 0;
    votes = {};
    voteMethod = "secret";
    voteWinnerIndex = null;
    revealConfirmationArmed = false;
    hideConfirmationArmed = false;
    selectedVoteIndex = null;
    window.__impostorVoteCounts = null;
    window.__impostorVoteTied = false;
    window.GameSession?.clear("impostor");

    document.body.classList.remove("playing");
    changeScreen("i-scr-lobby");
  }

  function returnToLobby() {
    restartGame();
    // El historial global de palabras se conserva hasta el restablecimiento manual.
    impostorCounts = {};
    saveUsedWords();
    window.GameSession?.clear("impostor");
  }

  function requestCancelMatch() {
    cancelReturnScreen = document.querySelector(".im-screen.active")?.id || "i-scr-lobby";
    clearTimeout(voteTransitionTimeoutId);
    voteTransitionTimeoutId = null;
    cancelTimerWasRunning = timerRunning;
    if (timerRunning) {
      secondsLeft = Math.max(0, Math.ceil((timerEndsAt - Date.now()) / 1000));
      clearInterval(timerId);
      timerId = null;
      timerRunning = false;
      timerEndsAt = 0;
      updateTimer();
      const pauseBtn = $("i-btnPause");
      if (pauseBtn) pauseBtn.innerHTML = `${window.uiIcon("play")}<span>Reanudar</span>`;
    }
    mountCancelScreen("i-scr-cancel", "i-btnCancelMatch");
    saveSession(cancelReturnScreen);
  }

  function keepMatch() {
    if (cancelTimerWasRunning && cancelReturnScreen === "i-scr-game" && secondsLeft <= 0) {
      cancelTimerWasRunning = false;
      updateTimer();
      updatePauseButton(false);
      changeScreen("i-scr-game");
      saveSession("i-scr-game");
      restoreCancelScreen();
      return;
    }
    changeScreen(cancelReturnScreen || "i-scr-lobby");
    restoreCancelScreen();
    if (cancelTimerWasRunning && cancelReturnScreen === "i-scr-game" && secondsLeft > 0) {
      const pauseBtn = $("i-btnPause");
      if (pauseBtn) pauseBtn.innerHTML = `${window.uiIcon("pause")}<span>Pausar</span>`;
      timerEndsAt = Date.now() + secondsLeft * 1000;
      startTimer();
    }
    cancelTimerWasRunning = false;
  }

  function confirmCancelMatch() {
    if (cancelMatchSnapshot) {
      usedWords = [...cancelMatchSnapshot.usedWords];
      usedWordsDate = cancelMatchSnapshot.usedWordsDate;
      impostorCounts = { ...cancelMatchSnapshot.impostorCounts };
      saveUsedWords();
      cancelMatchSnapshot = null;
    }
    restartGame();
    restoreCancelScreen();
  }

  function setGuidance(elementId, message, state) {
    const element = $(elementId);
    if (!element) return;
    element.textContent = message;
    element.classList.remove("is-valid", "is-invalid", "is-neutral");
    element.classList.add(state === "valid" ? "is-valid" : state === "invalid" ? "is-invalid" : "is-neutral");
  }

  function updateConfigurationGuidance() {
    const mode = $("i-selMode")?.value === "continuity" ? "continuity" : "classic";
    const impostors = Number.parseInt($("i-selImposters")?.value || "1", 10);
    const count = players.length;
    if (!Number.isInteger(impostors) || impostors < 1 || impostors > 5) return;
    const classicMinimum = impostors + 2;
    const survivalMinimum = impostors * 2 + 1;
    const minimum = getMinimumPlayers(impostors, mode);
    const valid = count >= minimum;
    const missing = Math.max(0, minimum - count);
    const modeName = mode === "continuity" ? "Supervivencia" : "Clásico";
    const plural = impostors === 1 ? "impostor" : "impostores";
    const playerMessage = count === 0
      ? `Agrega ${minimum} jugadores para ${modeName}.`
      : valid
        ? `✓ ${count} jugadores · configuración válida.`
        : `✕ Faltan ${missing}. Mínimo: ${minimum} jugadores.`;
    setGuidance("i-uiPlayerGuidance", playerMessage, valid ? "valid" : "invalid");
    const modeMessage = mode === "continuity"
      ? `Mínimo: ${impostors} ${plural} y ${impostors + 1} inocentes (${survivalMinimum} jugadores).`
      : `Mínimo: ${impostors} ${plural} y 2 inocentes (${classicMinimum} jugadores).`;
    setGuidance("i-uiModeGuidance", modeMessage, valid ? "valid" : "invalid");
    const otherMinimum = mode === "continuity" ? classicMinimum : survivalMinimum;
    const otherName = mode === "continuity" ? "Clásico" : "Supervivencia";
    const status = valid ? `✓ Puedes jugar ${modeName}.` : `✕ Faltan ${missing} jugadores.`;
    const alternative = count >= otherMinimum ? `${otherName}: también puedes jugar.` : `${otherName}: requiere ${otherMinimum} jugadores.`;
    setGuidance("i-uiImpostorGuidance", status + " " + alternative, valid ? "valid" : "invalid");
  }

  function updateModeDescription() {
    const modeSelect = $("i-selMode");
    const description = $("i-uiModeDescription");
    if (!modeSelect || !description) return;
    description.textContent = modeSelect.value === "continuity"
      ? "Supervivencia: después de cada votación se revela el rol expulsado y comienza otra ronda con los roles restantes. Los inocentes ganan si expulsan a todos los impostores; estos ganan cuando igualan o superan en número a los inocentes. En empate, nadie sale."
      : "Clásico: si expulsan a un inocente, ganan los impostores. Si expulsan al último impostor, ganan los inocentes. Si hay empate, nadie sale y se juega otra ronda.";
    updateConfigurationGuidance();
  }

  function bindEvents() {
    const addBtn = $("i-btnAddPlayer");
    const clearBtn = $("i-btnClearPlayers");
    const startBtn = $("i-btnStartGame");
    const cancelMatchBtn = $("i-btnCancelMatch");
    const revealBtn = $("i-btnReveal");
    const hideBtn = $("i-btnHide");
    const pauseBtn = $("i-btnPause");
    const voiceVoteBtn = $("i-btnVoteVoice");
    const secretVoteBtn = $("i-btnVoteSecret");
    const restartBtn = $("i-btnRestart");
    const input = $("i-inpName");
    const playerList = $("i-uiPlayerList");
    const voteList = $("i-uiVoteList");
    const confirmVoteBtn = $("i-btnConfirmVote");
    const voteHandoffBtn = $("i-btnVoteHandoff");
    const modeSelect = $("i-selMode");
    const impostorsSelect = $("i-selImposters");
    if (modeSelect) modeSelect.addEventListener("change", updateModeDescription);
    if (impostorsSelect) impostorsSelect.addEventListener("change", updateConfigurationGuidance);
    updateModeDescription();
    updateConfigurationGuidance();
    if (addBtn) {
      addBtn.onclick = addPlayer;
    }

    if (clearBtn) {
      clearBtn.onclick = clearPlayers;
    }

    if (startBtn) {
      startBtn.onclick = startGame;
    }
    const resetUsedWordsBtn = $("i-btnResetUsedWords");
    if (resetUsedWordsBtn) resetUsedWordsBtn.onclick = resetUsedWords;
    if (cancelMatchBtn) cancelMatchBtn.onclick = requestCancelMatch;
    $("i-btnKeepMatch").onclick = keepMatch;
    $("i-btnConfirmCancel").onclick = confirmCancelMatch;
    document.addEventListener("keydown", event => { if (event.key === "Escape" && document.querySelector(".im-screen.active")?.id === "i-scr-cancel") { event.preventDefault(); keepMatch(); } });


    if (revealBtn) {
      revealBtn.onclick = revealRole;
    }

    if (hideBtn) {
      hideBtn.onclick = hideRole;
    }

    if (confirmVoteBtn) {
      confirmVoteBtn.onclick = confirmVote;
    }
    if (voteHandoffBtn) {
      voteHandoffBtn.onclick = confirmVoteHandoff;
    }

    if (pauseBtn) {
      pauseBtn.onclick = toggleTimer;
    }

    if (voiceVoteBtn) voiceVoteBtn.onclick = () => showVoteScreen("voice");
    if (secretVoteBtn) secretVoteBtn.onclick = () => showVoteScreen("secret");

    const resultPrevBtn = $("i-btnResultPrev");
    const resultNextBtn = $("i-btnResultNext");
    if (resultPrevBtn) resultPrevBtn.onclick = () => moveResultStep(-1);
    if (resultNextBtn) resultNextBtn.onclick = () => moveResultStep(1);

    if (restartBtn) {
      restartBtn.onclick = () => continueMatchRound();
    }

    const backLobbyBtn = $("i-btnBackLobby");
    if (backLobbyBtn) {
      backLobbyBtn.onclick = returnToLobby;
    }

    if (input) {
      input.onkeydown = (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          addPlayer();
        }
      };
    }

    if (playerList) {
      playerList.onclick = (event) => {
        const editButton = event.target.closest("[data-edit]");
        if (editButton) {
          editPlayer(parseInt(editButton.getAttribute("data-edit"), 10));
          return;
        }
        const btn = event.target.closest("[data-remove]");
        if (!btn) return;
        const index = parseInt(btn.getAttribute("data-remove"), 10);
        removePlayer(index);
      };
    }
    window.PlayerRosterTools.bindBulk({
      prefix: "i",
      getPlayers: () => players,
      addPlayers: names => {
        players.push(...names);
        savePlayers();
        renderPlayers();
        safeSound(560, 0.08, "triangle");
      }
    });

    if (voteList) {
      voteList.onclick = (event) => {
        const btn = event.target.closest("[data-vote]");

        if (!btn) {
          return;
        }

        const index = parseInt(btn.getAttribute("data-vote"), 10);
        selectVote(index);
      };
    }
  }

  function init() {
    if (initialized) {
      return;
    }

    initialized = true;

    loadPlayers();
    loadUsedWords();
    renderPlayers();
    updateUsedWordsUI();
    bindEvents();
    window.PlayerRosterTools.bindTransfer({ prefix: "i", game: "impostor", getPlayers: () => players, setPlayers: next => { players = next; savePlayers(); renderPlayers(); } });

    window.GameSession?.register(saveSession);
    const saved = window.GameSession?.load("impostor");
    if (saved?.impostorCounts && typeof saved.impostorCounts === "object" && !Array.isArray(saved.impostorCounts)) {
      // Mantener la rotación justa de impostores entre rondas si se recarga en el lobby.
      impostorCounts = saved.impostorCounts;
    }
    if (saved && Array.isArray(saved.usedWords)) {
      // También se conserva el historial cuando "Nueva ronda" dejó el juego
      // en la pantalla de participantes antes de que se recargara la página.
      const restoredWords = [
        ...saved.usedWords,
        ...(saved.selectedCard?.word ? [saved.selectedCard.word] : [])
      ];
      usedWords = [...new Set([...usedWords, ...restoredWords].map(normalizeWord).filter(Boolean))];
      usedWordsDate = getLocalDateKey();
      saveUsedWords();
    }
    if (saved && saved.screen !== "i-scr-lobby" && Array.isArray(saved.players) && saved.selectedCard) {
      players = saved.players;
      const sessionWords = [
        ...(Array.isArray(saved.usedWords) ? saved.usedWords : []),
        saved.selectedCard.word
      ];
      usedWords = [...new Set([...usedWords, ...sessionWords].map(normalizeWord).filter(Boolean))];
      usedWordsDate = getLocalDateKey();
      saveUsedWords();
      roles = Array.isArray(saved.roles) ? saved.roles : [];
      matchRolesByName = saved.matchRolesByName && typeof saved.matchRolesByName === "object" && !Array.isArray(saved.matchRolesByName)
        ? saved.matchRolesByName
        : Object.fromEntries((saved.players || []).map((name, index) => [name, roles[index]]));
      matchImpostorCount = Number(saved.matchImpostorCount || roles.filter(role => role === "impostor").length);
      impostorCounts = saved.impostorCounts && typeof saved.impostorCounts === "object" ? saved.impostorCounts : {};
      impostorHintsEnabled = saved.impostorHintsEnabled !== false;
      matchMode = saved.matchMode === "continuity" ? "continuity" : "classic";
      roundDurationSeconds = Number(saved.roundDurationSeconds || 300);
      expelledPlayers = Array.isArray(saved.expelledPlayers) ? saved.expelledPlayers : [];
      originalPlayers = Array.isArray(saved.originalPlayers) && saved.originalPlayers.length
        ? saved.originalPlayers.slice()
        : [...new Set([...expelledPlayers.map(item => item.name), ...saved.players].filter(Boolean))];
      roundVoteHistory = Array.isArray(saved.roundVoteHistory) ? saved.roundVoteHistory : [];
      selectedCard = saved.selectedCard;
      currentIndex = Number(saved.currentIndex || 0);
      starterIndex = Number(saved.starterIndex || 0);
      secondsLeft = Number(saved.secondsLeft || 0);
      timerRunning = Boolean(saved.timerRunning);
      timerEndsAt = Number(saved.timerEndsAt || 0);
      lastVoteIndex = Number.isInteger(saved.lastVoteIndex) ? saved.lastVoteIndex : null;
      voteQueue = Array.isArray(saved.voteQueue) ? saved.voteQueue : [];
      currentVoterIndex = Number(saved.currentVoterIndex || 0);
      votes = saved.votes && typeof saved.votes === "object" ? saved.votes : {};
      voteWinnerIndex = Number.isInteger(saved.voteWinnerIndex) ? saved.voteWinnerIndex : null;
      voteMethod = saved.voteMethod === "voice" ? "voice" : "secret";
      renderPlayers();

      const elapsed = Math.max(0, Math.floor((Date.now() - Number(saved.savedAt || Date.now())) / 1000));
      if (saved.screen === "i-scr-pass") {
        showPassScreen();
      } else if (saved.screen === "i-scr-reveal") {
        revealRole();
      } else if (saved.screen === "i-scr-vote-pass") {
        if (!voteQueue.length) voteQueue = players.map((_, index) => index);
        currentVoterIndex = Math.max(0, Math.min(currentVoterIndex, voteQueue.length - 1));
        showVotePassScreen();
      } else if (saved.screen === "i-scr-vote") {
        selectedVoteIndex = null;
        if (!voteQueue.length) voteQueue = players.map((_, index) => index);
        currentVoterIndex = Math.max(0, Math.min(currentVoterIndex, voteQueue.length - 1));
        renderCurrentVote();
      } else if (saved.screen === "i-scr-result" && lastVoteIndex !== null) {
        finishGame(lastVoteIndex, Array.isArray(saved.voteCounts) ? saved.voteCounts : undefined, Boolean(saved.voteTied));
      } else if (saved.screen === "i-scr-game") {
        if (saved.timerRunning) {
          if (timerEndsAt > 0) {
            secondsLeft = Math.max(0, Math.ceil((timerEndsAt - Date.now()) / 1000));
          } else {
            secondsLeft = Math.max(0, secondsLeft - elapsed);
            timerEndsAt = Date.now() + (secondsLeft * 1000);
          }
        }
        $("i-txtSpeaker").textContent = players[starterIndex] || "";
        changeScreen("i-scr-game");
        updateTimer();
        if (saved.timerRunning && secondsLeft > 0) {
          startTimer();
        } else if (saved.timerRunning && secondsLeft <= 0) {
          timerRunning = false;
          timerEndsAt = 0;
          updateTimer();
          updatePauseButton(false);
          saveSession("i-scr-game");
        } else {
          clearInterval(timerId);
          timerId = null;
          timerRunning = false;
          timerEndsAt = 0;
          updateTimer();
          updatePauseButton(false);
        }
      } else {
        changeScreen(saved.screen);
      }
    } else {
      changeScreen("i-scr-lobby");
    }

  }

  return {
    init: init,
    addPlayer: addPlayer,
    removePlayer: removePlayer,
    clearPlayers: clearPlayers,
    startGame: startGame,
    revealRole: revealRole,
    hideRole: hideRole,
    toggleTimer: toggleTimer,
    showVoteScreen: showVoteScreen,
    finishGame: finishGame,
    recordVote: recordVote,
    restartGame: restartGame
  };
})();

window.ImpostorGame = ImpostorGame;

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    ImpostorGame.init();
  });
} else {
  ImpostorGame.init();
}
