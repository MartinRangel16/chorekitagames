const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let bank=[],pool=[],players=[],scores={},rounds=10,round=0,total=0,current=null,clue=0,done=false,earned=0,mode="solo",advancing=false;
const cats={cine:"CINE Y ACTORES",peliculas:"PELÍCULAS",caricaturas:"CARICATURAS",novelas:"TELENOVELAS",series:"SERIES",videojuegos:"VIDEOJUEGOS",superheroes:"SUPERHÉROES",villanos:"VILLANOS",mexicanos:"PERSONAJES MEXICANOS",musica:"MÚSICA Y ARTISTAS"},points=[100,90,80,70,60,50,40,30];
function show(id){$$(".screen").forEach(x=>x.classList.toggle("active",x.id===id));window.scrollTo(0,0)}
function norm(s){return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"")}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
async function init(){try{bank=await(await fetch("./characters.json")).json()}catch(e){$("#startGame").disabled=true;$("#setupError").textContent="No se pudo cargar el banco de personajes."}if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}
function val(n){return $(`input[name="${n}"]:checked`).value}
function start(){mode=val("mode");rounds=+$("#rounds").value;let category=$("#category").value,d=val("difficulty");players=mode==="pass"?$("#players").value.split(",").map(x=>x.trim()).filter(Boolean):["Tú"];if(mode==="pass"&&(players.length<2||new Set(players.map(norm)).size!==players.length)){$("#setupError").textContent="Escribe al menos dos nombres distintos, separados por comas.";return}let eligible=bank.filter(x=>(category==="todas"||x.category===category)&&(d==="aleatorio"||x.difficulty===d));if(eligible.length<rounds){$("#setupError").textContent=`Hay ${eligible.length} personajes disponibles. Reduce las rondas o cambia la selección.`;return}pool=shuffle(eligible).slice(0,rounds);scores={};players.forEach(p=>scores[p]=0);round=0;total=0;advancing=false;nextRound()}
function passTurn(){$("#passName").textContent=players[round%players.length];show("pass")}

function ready(){
    if(!current || advancing) return;

    advancing = true;
    renderGame();
    show("game");

    advancing = false;
}

function nextRound(){if(round>=rounds){finish();return}current=pool[round];clue=0;done=false;earned=0;advancing=false;if(mode==="pass"){passTurn();return}renderGame();show("game")}
function renderGame(){$("#roundLabel").textContent=`RONDA ${round+1} DE ${rounds}`;$("#score").textContent=total;$("#categoryLabel").textContent=cats[current.category];$("#difficultyLabel").textContent=current.difficulty==="facil"?"FÁCIL":"INTERMEDIO";$("#guessInput").value="";$("#feedback").textContent="";showClue()}
function showClue(){let n=clue+1;$("#clueNumber").textContent=`${String(n).padStart(2,"0")} / 08`,$("#clueText").textContent=current.clues[clue],$("#progressBar").style.width=`${n/8*100}%`,$("#pointsHint").textContent=`Hasta ${points[clue]} puntos`,$("#cluesLeft").textContent=clue===7?"Última pista":`${7-clue} pistas restantes`}
function guess(){if(done)return;let g=norm($("#guessInput").value.trim()),a=norm(current.name);if(!g){$("#feedback").textContent="Escribe una respuesta antes de comprobar.";return}if(g===a||(g.length>=5&&a.includes(g))){earned=points[clue];roundEnd(true);return}$("#feedback").textContent="No es esa respuesta. Puedes avanzar a la siguiente pista."}
function nextClue(){if(done)return;if(clue===7){roundEnd(false);return}clue++;showClue();$("#feedback").textContent="";$("#guessInput").focus()}
function roundEnd(won){done=true;let p=mode==="pass"?players[round%players.length]:"Tú";if(won){total+=earned;scores[p]=(scores[p]||0)+earned}$("#resultIcon").textContent=won?"🎉":"💡";$("#resultEyebrow").textContent=won?"¡RESPUESTA CORRECTA!":"RESPUESTA REVELADA";$("#resultTitle").textContent=won?"¡Lo descubriste!":"Esta vez no fue";$("#resultAnswer").textContent=current.name;$("#roundPoints").textContent=earned;$("#resultDetail").textContent=won?`Adivinaste con ${clue+1} de 8 pistas.`:"No sumaste puntos en esta ronda.";$("#continueGame").textContent=round===rounds-1?"VER RESULTADOS →":"SIGUIENTE RONDA →";show("roundResult")}
function finish(){let rows=Object.entries(scores).sort((a,b)=>b[1]-a[1]);$("#finalScore").textContent=total;$("#finalSummary").textContent=`${rounds} rondas · ${players.length} ${players.length===1?"jugador":"jugadores"}`;$("#leaderboard").innerHTML=mode==="pass"?rows.map((x,i)=>`<div class="leader-row"><span>${i+1}. ${esc(x[0])}</span><b>${x[1]} pts</b></div>`).join(""):"";show("final")}
function esc(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function cont(){if(advancing)return;advancing=true;round++;round>=rounds?finish():nextRound()}
$("#goSetup").onclick=()=>show("setup");$("#homeLink").onclick=e=>{e.preventDefault();show("home")};$("#startGame").onclick=start;$("#readyPlayer").onclick=ready;$("#guessBtn").onclick=guess;$("#guessInput").onkeydown=e=>{if(e.key==="Enter")guess()};$("#nextClue").onclick=nextClue;$("#giveUp").onclick=()=>roundEnd(false);$("#continueGame").onclick=cont;$("#playAgain").onclick=()=>show("setup");$("#backHome").onclick=()=>show("home");
$$('input[name="mode"]').forEach(x=>x.onchange=()=>{$$('.option').filter(c=>c.querySelector('input[name="mode"]')).forEach(c=>c.classList.toggle("selected",c.querySelector("input").checked));$("#playersWrap").classList.toggle("hidden",val("mode")!=="pass")});
$$('input[name="difficulty"]').forEach(x=>x.onchange=()=>{$$('.option').filter(c=>c.querySelector('input[name="difficulty"]')).forEach(c=>c.classList.toggle("selected",c.querySelector("input").checked))});
init();