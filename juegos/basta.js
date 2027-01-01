// Mazo propio inspirado en la dinámica de Basta 2.0: consignas amplias,
// concretas y con múltiples respuestas posibles. No reproduce el texto de las
// tarjetas originales de Fotorama, cuyo contenido completo no está publicado.
const CATEGORIES = [
  "Nombra a una persona (nombre o apellido)",
  "Nombra un animal",
  "Nombra un alimento o ingrediente",
  "Nombra una ciudad o población",
  "Nombra un país o región",
  "Nombra una marca conocida",
  "Nombra un objeto que haya en una casa",
  "Nombra una prenda de vestir o accesorio",
  "Nombra una profesión u oficio",
  "Nombra un personaje de ficción",
  "Nombra una cantante, cantante o grupo musical",
  "Nombra una película o serie",
  "Nombra un deporte o actividad física",
  "Nombra un vehículo o medio de transporte",
  "Nombra una bebida",
  "Nombra una planta, flor o árbol",
  "Nombra algo que encuentres en la naturaleza",
  "Nombra una aplicación, plataforma o producto tecnológico",
  "Nombra una acción que puedas realizar (verbo)",
  "Nombra una cualidad, emoción o estado de ánimo"
];

const LETTERS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZÑ"];
const $ = id => document.getElementById(id);
const KEYS = {players:"ams_basta_player_count",mode:"ams_basta_mode",used:"ams_basta_used_cards"};
let playerCount=4,mode="shared",usedCards=[],pool=[],currentCard="",currentLetter="",currentPlayer=1,round=0,active=false,screenBeforeCancel="ba-scr-card",timerId=null,endsAt=0,totalMs=0,pausedRemainingMs=0,halfWarning=false,lastBeep=0,soundTimeouts=[];

function shuffle(list){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function setScreen(id){document.querySelectorAll(".im-screen,.basta-screen").forEach(s=>s.classList.toggle("active",s.id===id));document.body.classList.toggle("playing",id!=="ba-scr-lobby");}
function sound(freq,duration,type="square",gain=.3){try{window.emitSound?.(freq,duration,type,gain);}catch(e){}}
function readSettings(){const raw=parseInt($("ba-player-count").value,10);playerCount=Number.isFinite(raw)?Math.max(1,Math.min(99,raw)):4;$("ba-player-count").value=String(playerCount);mode=$("ba-mode").value==="rotating"?"rotating":"shared";try{localStorage.setItem(KEYS.players,String(playerCount));localStorage.setItem(KEYS.mode,mode);}catch(e){}}
function loadUsage(){try{const v=JSON.parse(localStorage.getItem(KEYS.used)||"[]");usedCards=Array.isArray(v)?[...new Set(v.filter(x=>CATEGORIES.includes(x)))]:[];}catch(e){usedCards=[];}renderUsage();}
function saveUsage(){try{localStorage.setItem(KEYS.used,JSON.stringify(usedCards));}catch(e){}renderUsage();}
function renderUsage(){$("ba-usage-count").textContent=usedCards.length+" de "+CATEGORIES.length+" tarjetas utilizadas";$("ba-usage-note").textContent=usedCards.length>=CATEGORIES.length?"Se utilizaron todas las tarjetas. Reinicia el contador para comenzar un nuevo ciclo.":"Las tarjetas no se repiten hasta completar el mazo.";$("ba-btnStart").disabled=usedCards.length>=CATEGORIES.length;}
function resetUsage(){if(!confirm("¿Reiniciar el contador? Todas las tarjetas volverán a estar disponibles."))return;usedCards=[];pool=[];saveUsage();sound(560,.1,"triangle",.45);}
function nextCard(){const available=CATEGORIES.filter(card=>!usedCards.includes(card));if(!available.length){renderUsage();return false;}currentCard=available[Math.floor(Math.random()*available.length)];usedCards.push(currentCard);saveUsage();$("ba-card-text").textContent=currentCard;$("ba-game-category").textContent=currentCard;return true;}
function chooseLetter(){let next;do{next=LETTERS[Math.floor(Math.random()*LETTERS.length)];}while(next===currentLetter);currentLetter=next;$("bastaLetter").textContent=next;}
function updateTurn(){$("ba-turn-label").textContent="TURNO DEL JUGADOR "+currentPlayer+" DE "+playerCount;}
function clearBomb(){clearInterval(timerId);timerId=null;endsAt=0;soundTimeouts.forEach(id=>clearTimeout(id));soundTimeouts=[];}
function startBomb(){clearBomb();const seconds=30+Math.floor(Math.random()*31);totalMs=seconds*1000;endsAt=Date.now()+totalMs;halfWarning=false;lastBeep=-1;timerId=setInterval(tickBomb,250);tickBomb();}
function halfwayWarning(){if(halfWarning)return;halfWarning=true;[[720,0],[1080,120],[760,240],[1160,360],[820,480],[1240,600],[900,720],[1320,840]].forEach(([f,d])=>{const id=setTimeout(()=>{soundTimeouts=soundTimeouts.filter(x=>x!==id);if(active&&$("ba-scr-game").classList.contains("active"))sound(f,.13,"sawtooth",.68);},d);soundTimeouts.push(id);});}
function tickBomb(){const remaining=Math.max(0,endsAt-Date.now());const elapsed=totalMs-remaining;if(!halfWarning&&remaining<=totalMs/2)halfwayWarning();if(remaining<=0){finishRound();return;}const beat=Math.floor(elapsed/250);if(beat!==lastBeep){lastBeep=beat;const progress=elapsed/totalMs;const urgency=remaining<=10000?1.45:1;sound((520+progress*720)*urgency,.045,"square",remaining<=10000?.42:.32);}}
function startRound(){if(!active)return;round++;$("ba-game-category").textContent=currentCard;currentPlayer=1;chooseLetter();updateTurn();setScreen("ba-scr-game");startBomb();}
function showNextCard(){clearBomb();sound(520,.09,"triangle",.3);if(!nextCard()){setScreen("ba-scr-lobby");active=false;alert("Se utilizaron todas las tarjetas. Reinicia el contador para jugar otro ciclo.");return;}setScreen("ba-scr-card");}
function finishRound(){clearBomb();sound(150,.5,"sawtooth",.8);const id=setTimeout(()=>sound(100,.8,"sawtooth",1),100);soundTimeouts.push(id);showNextCard();}
function startGame(){readSettings();if(usedCards.length>=CATEGORIES.length){alert("Reinicia el contador de tarjetas para comenzar un nuevo ciclo.");return;}active=true;round=0;currentLetter="";if(!nextCard()){active=false;return;}setScreen("ba-scr-card");}
function advanceTurn(button){if(!active||!$("ba-scr-game").classList.contains("active"))return;if(mode==="rotating"){chooseLetter();currentPlayer=currentPlayer>=playerCount?1:currentPlayer+1;}else if(currentPlayer>=playerCount){currentPlayer=1;chooseLetter();}else{currentPlayer++;}updateTurn();if(button){button.classList.add("is-pressed");setTimeout(()=>button.classList.remove("is-pressed"),150);}sound(620,.07,"triangle",.38);}
function askExit(){screenBeforeCancel=document.querySelector(".im-screen.active,.basta-screen.active")?.id||"ba-scr-card";pausedRemainingMs=screenBeforeCancel==="ba-scr-game"?Math.max(0,endsAt-Date.now()):0;clearBomb();setScreen("ba-scr-cancel");}
function keepPlaying(){setScreen(screenBeforeCancel);if(screenBeforeCancel==="ba-scr-game"&&active){if(pausedRemainingMs<=0){finishRound();return;}startBombWithRemaining(Math.ceil(pausedRemainingMs/1000));pausedRemainingMs=0;}}
function startBombWithRemaining(seconds){clearBomb();totalMs=Math.max(1,seconds*1000);endsAt=Date.now()+totalMs;lastBeep=-1;timerId=setInterval(tickBomb,250);}
function exitGame(){clearBomb();active=false;currentCard="";currentLetter="";currentPlayer=1;round=0;setScreen("ba-scr-lobby");}
function init(){try{const p=parseInt(localStorage.getItem(KEYS.players),10);if(Number.isFinite(p)&&p>=1&&p<=99)$("ba-player-count").value=String(p);const m=localStorage.getItem(KEYS.mode);if(m==="shared"||m==="rotating")$("ba-mode").value=m;}catch(e){}loadUsage();$("ba-player-count").addEventListener("change",readSettings);$("ba-mode").addEventListener("change",readSettings);$("ba-btnResetCards").addEventListener("click",resetUsage);$("ba-btnStart").addEventListener("click",startGame);$("ba-btnNext").addEventListener("click",startRound);$("ba-btnAdvance").addEventListener("click",()=>advanceTurn($("ba-btnAdvance")));$("ba-btnExitCard").addEventListener("click",askExit);$("ba-btnExitGame").addEventListener("click",askExit);$("ba-btnKeepMatch").addEventListener("click",keepPlaying);$("ba-btnConfirmCancel").addEventListener("click",exitGame);document.addEventListener("keydown",event=>{if(event.key==="Escape"&&$("ba-scr-cancel").classList.contains("active")){event.preventDefault();keepPlaying();}});window.addEventListener("pagehide",clearBomb);readSettings();setScreen("ba-scr-lobby");}
document.addEventListener("DOMContentLoaded",init);
