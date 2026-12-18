const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const words = {

    cine: [
        "Salma Hayek",
        "Pedro Pascal",
        "Zendaya",
        "Tom Hanks",
        "Cantinflas",
        "Keanu Reeves",
        "Dwayne Johnson",
        "Meryl Streep",
        "Jackie Chan",
        "Emma Stone",
    ],

    peliculas: [
        "Titanic",
        "Shrek",
        "Coco",
        "Toy Story",
        "Harry Potter",
        "Jurassic Park",
        "Batman",
        "Mi pobre angelito",
    ],

    animales: [
        "Jirafa",
        "Ajolote",
        "Tiburón",
        "Pingüino",
        "Elefante",
        "Colibrí",
        "Pulpo",
        "Canguro",
        "Cocodrilo",
        "Erizo",
    ],

    comida: [
        "Tacos",
        "Sushi",
        "Pozole",
        "Hamburguesa",
        "Guacamole",
        "Enchiladas",
        "Pizza",
        "Churros",
        "Mole",
        "Tamales",
    ],

    utensilios: [
        "Sartén",
        "Cuchara",
        "Martillo",
        "Tijeras",
        "Licuadora",
        "Escoba",
        "Destornillador",
        "Taza",
        "Abrelatas",
        "Colador",
    ],

    lugares: [
        "París",
        "La playa",
        "Hospital",
        "Aeropuerto",
        "Biblioteca",
        "Desierto",
        "Cine",
        "Estadio",
        "Escuela",
        "Museo",
    ],

    profesiones: [
        "Bombero",
        "Astronauta",
        "Chef",
        "Dentista",
        "Arquitecta",
        "Carpintero",
        "Fotógrafa",
        "Piloto",
        "Veterinario",
        "Detective",
    ],

    deportes: [
        "Fútbol",
        "Tenis",
        "Boxeo",
        "Natación",
        "Béisbol",
        "Ciclismo",
        "Básquetbol",
        "Golf",
        "Voleibol",
        "Atletismo",
    ],

    musica: [
        "Shakira",
        "Queen",
        "Juan Gabriel",
        "The Beatles",
        "Bad Bunny",
        "Soda Stereo",
        "Taylor Swift",
        "Metallica",
        "Luis Miguel",
        "Maná",
    ],


    caricaturas: [
        "Bob Esponja",
        "Los Simpson",
        "Tom y Jerry",
        "Scooby-Doo",
        "Coraje el perro cobarde",
        "Las Chicas Superpoderosas",
        "Dora la Exploradora",
        "Phineas y Ferb",
        "Popeye",
        "He-Man",
    ],

    novelas: [
        "Rubí",
        "Teresa",
        "Rebelde",
        "La Usurpadora",
        "María la del Barrio",
        "Rosa Salvaje",
        "Cuna de Lobos",
        "Destilando Amor",
        "Marimar",
        "Soy tu Dueña",
    ],

    series: [
        "Friends",
        "Breaking Bad",
        "La Casa de Papel",
        "El Chavo del 8",
        "Stranger Things",
        "The Walking Dead",
        "Merlina",
        "Dr. House",
        "El Juego del Calamar",
        "Malcolm",
    ],

    videojuegos: [
        "Minecraft",
        "Mario Bros.",
        "Fortnite",
        "GTA",
        "Minecraft",
        "Pac-Man",
        "Free Fire",
        "The Legend of Zelda",
        "Sonic",
        "God of War",
    ],

    superheroes: [
        "Spider-Man",
        "Superman",
        "Batman",
        "Iron Man",
        "Hulk",
        "Thor",
        "Wonder Woman",
        "Flash",
        "Capitán América",
        "Deadpool",
    ],

    villanos: [
        "Joker",
        "Thanos",
        "Darth Vader",
        "Freddy Krueger",
        "Voldemort",
        "Cruella de Vil",
        "Drácula",
        "Úrsula",
        "Scar",
        "Duende Verde",
    ],

    marcas: [
        "Coca-Cola",
        "Nike",
        "Adidas",
        "Samsung",
        "Apple",
        "McDonald’s",
        "Nintendo",
        "Toyota",
        "LEGO",
        "Netflix",
    ],

    personajes_mexicanos: [
        "El Chavo",
        "Cantinflas",
        "Chespirito",
        "La India María",
        "El Chapulín Colorado",
        "Don Ramón",
        "Quico",
        "Doña Florinda",
        "Pedro Infante",
        "Tin Tan",
    ],

    instrumentos: [
        "Guitarra",
        "Piano",
        "Batería",
        "Violín",
        "Trompeta",
        "Saxofón",
        "Flauta",
        "Arpa",
        "Acordeón",
        "Bajo",
    ],

    objetos_cotidianos: [
        "Celular",
        "Paraguas",
        "Reloj",
        "Mochila",
        "Espejo",
        "Almohada",
        "Linterna",
        "Control remoto",
        "Candado",
        "Ventilador",
    ],

    bebidas: [
        "Café",
        "Horchata",
        "Agua de Jamaica",
        "Limonada",
        "Chocolate",
        "Licuado",
        "Té",
        "Atole",
        "Malteada",
        "Agua de coco",
    ],
};
let players=[],roles=[],word='',impostor=-1,current=0,selectedVote=-1,seconds=120,timerId=null,running=false;
function show(id){$$('.screen').forEach(x=>x.classList.toggle('active',x.id===id));window.scrollTo(0,0)}
function addPlayer(){const input=$('#playerName'),name=input.value.trim();if(!name)return;if(players.length>=12){$('#setupError').textContent='El máximo es de 12 jugadores.';return}if(players.some(p=>p.toLowerCase()===name.toLowerCase())){$('#setupError').textContent='Ese nombre ya está en la lista.';return}players.push(name);input.value='';$('#setupError').textContent='';renderPlayers();input.focus()}
function renderPlayers(){$('#playerCount').textContent=`${players.length} jugador${players.length===1?'':'es'}`;$('#players').innerHTML='';players.forEach((p,i)=>{const li=document.createElement('li');const span=document.createElement('span');span.textContent=`${i+1}. ${p}`;const b=document.createElement('button');b.className='remove-player';b.textContent='×';b.setAttribute('aria-label','Quitar '+p);b.onclick=()=>{players.splice(i,1);renderPlayers()};li.append(span,b);$('#players').append(li)})}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function deal(){if(players.length<3){$('#setupError').textContent='Agrega al menos 3 jugadores para comenzar.';return}const cat=$('#category').value;const pool=cat==='random'?Object.values(words).flat():words[cat];word=pool[Math.floor(Math.random()*pool.length)];impostor=Math.floor(Math.random()*players.length);roles=players.map((_,i)=>i===impostor?'impostor':'word');current=0;renderReveal();show('reveal')}
function renderReveal(){const name=players[current];$('#progress').textContent=`JUGADOR ${current+1} DE ${players.length}`;$('#revealTitle').textContent=name;$('#revealIcon').textContent='🔒';$('#revealPrompt').textContent='Asegúrate de que nadie más vea la pantalla.';$('#roleResult').className='role-result hidden';$('#showRole').classList.remove('hidden');$('#nextPlayer').classList.add('hidden');$('#showRole').textContent='VER MI ROL';$('#showRole').disabled=false}
function revealRole(){const imp=roles[current]==='impostor';$('#revealIcon').textContent=imp?'🕵️':'🗝️';$('#revealPrompt').textContent=imp?'No conoces la palabra. ¡Disimula!':'Memoriza tu palabra y no la digas en voz alta.';$('#roleResult').className='role-result'+(imp?' impostor':'');$('#roleTag').textContent=imp?'TU ROL':'TU PALABRA';$('#roleWord').textContent=imp?'IMPOSTOR':word.toUpperCase();$('#roleHint').textContent=imp?'Escucha las pistas e intenta pasar desapercibido.':'No reveles la palabra exacta.';$('#showRole').classList.add('hidden');$('#nextPlayer').classList.remove('hidden');$('#nextPlayer').textContent=current===players.length-1?'TODOS LISTOS →':'OCULTAR Y PASAR →'}
function afterReveal(){current++;if(current<players.length){renderReveal()}else{const timed=$('input[name="timerMode"]:checked').value==='timed';$('#timerPanel').classList.toggle('hidden',!timed);if(timed)resetTimer();show('discussion')}}
function resetTimer(){clearInterval(timerId);seconds=120;running=false;updateTimer();$('#timerToggle').textContent='INICIAR'}function updateTimer(){$('#timer').textContent=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`}
function tick(){if(seconds>0){seconds--;updateTimer()}else{clearInterval(timerId);running=false;$('#timerToggle').textContent='INICIAR'}}
function toggleTimer(){if(running){clearInterval(timerId);running=false;$('#timerToggle').textContent='CONTINUAR'}else{if(seconds===0)seconds=120;running=true;$('#timerToggle').textContent='PAUSAR';timerId=setInterval(tick,1000)}}
function renderVotes(){selectedVote=-1;$('#votePlayers').innerHTML='';players.forEach((p,i)=>{const b=document.createElement('button');b.className='vote-option';b.innerHTML='<span class="vote-dot"></span>';const s=document.createElement('span');s.textContent=p;b.append(s);b.onclick=()=>{selectedVote=i;$$('.vote-option').forEach((x,j)=>x.classList.toggle('selected',j===i));$('#resultBtn').disabled=false};$('#votePlayers').append(b)});$('#resultBtn').disabled=true}
function results(){clearInterval(timerId);const name=players[impostor];$('#impostorName').textContent=name;$('#answerWord').textContent=word;$('#resultTitle').textContent=selectedVote===impostor?'¡Lo descubrieron!':'¡El impostor escapó!';$('#resultMessage').textContent=selectedVote===impostor?'Buena observación. El grupo encontró al impostor.':'Esta vez el impostor logró engañar al grupo.';show('result')}
$('#startBtn').onclick=()=>show('setup');$$('[data-go]').forEach(b=>b.onclick=()=>show(b.dataset.go));$('#addPlayer').onclick=addPlayer;$('#playerName').addEventListener('keydown',e=>{if(e.key==='Enter')addPlayer()});$('#clearPlayers').onclick=()=>{players=[];renderPlayers()};$('#dealBtn').onclick=deal;$('#showRole').onclick=revealRole;$('#nextPlayer').onclick=afterReveal;$('#timerToggle').onclick=toggleTimer;$('#timerReset').onclick=resetTimer;$('#voteBtn').onclick=()=>{renderVotes();show('vote')};$('#resultBtn').onclick=results;$('#newGame').onclick=()=>{clearInterval(timerId);show('setup')};$$('.mode-card input').forEach(r=>r.onchange=()=>{$$('.mode-card').forEach(c=>c.classList.toggle('selected',c.contains(r)&&r.checked))});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
