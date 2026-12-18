const $ = s => document.querySelector(s);
const screens = [...document.querySelectorAll('.screen')];
const LEVELS=[{id:1,name:'Tranquilo',color:'#176c9c'},{id:2,name:'Divertido',color:'#23834e'},{id:3,name:'Atrevido',color:'#d58a20'},{id:4,name:'Sin filtro',color:'#d92725'}];
const STORE_KEY='verdadReto_content_v2';
let bank={truth:[],dare:[]}, enabledLevels=[1,2,3,4], players=[],scores={},round=1,totalRounds=10,currentPlayer='',currentType='',currentPrompt=null,soundOn=true,orderIndex=0,used={truth:new Set(),dare:new Set()},history=[],wheelBusy=false;
const clone=x=>JSON.parse(JSON.stringify(x));
function show(id){screens.forEach(s=>s.classList.toggle('active',s.id===id));$('#backBtn').hidden=['home','playerStage','typeStage','prompt','score','finish'].includes(id);window.scrollTo(0,0)}
function beep(freq=520,duration=.09){if(!soundOn)return;try{const c=new(window.AudioContext||window.webkitAudioContext)(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=freq;g.gain.value=.035;o.start();o.stop(c.currentTime+duration)}catch(e){}}
function loadBank(){bank=clone(prompts);try{const saved=JSON.parse(localStorage.getItem(STORE_KEY));if(saved&&Array.isArray(saved.truth)&&Array.isArray(saved.dare)){bank={truth:saved.truth.filter(x=>x&&x.id&&x.text),dare:saved.dare.filter(x=>x&&x.id&&x.text)}}}catch(e){console.warn('No se pudo cargar el banco guardado',e)}}
function persistBank(){try{localStorage.setItem(STORE_KEY,JSON.stringify({truth:bank.truth,dare:bank.dare}))}catch(e){alert('No se pudo guardar. Revisa el almacenamiento disponible del navegador.')}}
function renderLevelToggles(){const box=$('#levelToggles');box.innerHTML='';LEVELS.forEach(l=>{const label=document.createElement('label');label.className='level-chip';const input=document.createElement('input');input.type='checkbox';input.value=l.id;input.checked=enabledLevels.includes(l.id);input.addEventListener('change',()=>{enabledLevels=[...box.querySelectorAll('input:checked')].map(x=>Number(x.value));if(!enabledLevels.length){input.checked=true;enabledLevels=[l.id];alert('Debe permanecer activo al menos un nivel.')}});const span=document.createElement('span');span.textContent=`${l.id} · ${l.name}`;label.append(input,span);box.append(label)})}
function renderPlayers(){const list=$('#playerList');list.innerHTML='';players.forEach((p,i)=>{const li=document.createElement('li'),span=document.createElement('span'),b=document.createElement('button');span.textContent=p;b.textContent='×';b.className='remove';b.setAttribute('aria-label',`Eliminar ${p}`);b.onclick=()=>{players.splice(i,1);renderPlayers()};li.append(span,b);list.append(li)})}

function makeWheel(el, labels, colors) {
  const n = labels.length;
  if (!n) return;

  const stops = labels.map((_, i) =>
    `${colors[i % colors.length]} ${i * 100 / n}% ${(i + 1) * 100 / n}%`
  ).join(",");

  el.style.background = `conic-gradient(${stops})`;
  el.style.transition = "none";
  el.style.transform = "rotate(0deg)";

  el.innerHTML = `
    <div class="wheel-labels"></div>
    <div class="wheel-center">★</div>
  `;

  const layer = el.querySelector(".wheel-labels");

  labels.forEach((name, i) => {
    const angle = (i + 0.5) * (360 / n);
    const radians = (angle - 90) * Math.PI / 180;

    // Posición proporcional al tamaño de la ruleta
    const radius = 30;
    const x = 50 + radius * Math.cos(radians);
    const y = 50 + radius * Math.sin(radians);

    const item = document.createElement("span");
    item.className = "wheel-label";

    item.textContent = String(name);
    item.title = String(name);

    item.style.left = `${x}%`;
    item.style.top = `${y}%`;

    // Orientación de los nombres según el segmento
    let rotation = angle;

    if (angle > 90 && angle < 270) {
      rotation += 180;
    }

    item.style.transform =
      `translate(-50%, -50%) rotate(${rotation}deg)`;

    item.style.fontSize =
      n > 9 ? "9px" :
      n > 6 ? "10px" :
      n > 4 ? "11px" : "13px";

    layer.appendChild(item);
  });
}

function spinToIndex(el,count,index,duration=3900){
  return new Promise(resolve=>{
    const slice=360/count;
    // La flecha fija está a las 12:00; centrar el segmento elegido bajo ella.
    const target=360*6-(index*slice+slice/2);
    el.style.transition='none';
    el.style.transform='rotate(0deg)';
    void el.offsetWidth;
    el.style.transition=`transform ${duration}ms cubic-bezier(.10,.72,.12,1)`;
    el.style.transform=`rotate(${target}deg)`;
    let ticks=0;
    const tick=setInterval(()=>{beep(390+(ticks%3)*65,.035);ticks++},115);
    setTimeout(()=>{clearInterval(tick);beep(850,.22);resolve()},duration+60);
  });
}
function eligible(type){return bank[type].filter(p=>enabledLevels.includes(Number(p.level)))}
function choosePrompt(type){const pool=eligible(type);if(!pool.length){alert('No hay contenido disponible para este tipo y niveles. Revisa Administración.');return null}let available=pool.filter(p=>!used[type].has(p.id));if(!available.length){used[type].clear();available=pool.slice()}const selected=available[Math.floor(Math.random()*available.length)];used[type].add(selected.id);return selected}
function beginTurn(){
  if(round>totalRounds||players.length<2){finish();return}
  $('#roundLabel').textContent=`RONDA ${round} DE ${totalRounds}`;
  $('#spinPlayerBtn').hidden=$('#turnMode').value==='order';
  $('#spinPlayerBtn').disabled=false;
  $('#continueTypeBtn').hidden=true;
  $('#selectedPlayerCard').hidden=true;
  $('#playerWheelResult').textContent='La flecha indicará al jugador seleccionado.';
  $('#turnTitle').textContent=$('#turnMode').value==='order'?'TURNO POR ORDEN':'¿QUIÉN JUEGA?';
  makeWheel($('#playerWheel'),players,players.map((_,i)=>['#176c9c','#d92725','#23834e','#b56a24','#70458d'][i%5]));
  if($('#turnMode').value==='order'){
    currentPlayer=players[orderIndex%players.length];
    showSelectedPlayer();
  }
  show('playerStage');
}
function showSelectedPlayer(){
  $('#playerWheelResult').textContent=`¡${currentPlayer} ha sido seleccionado!`;
  $('#selectedPlayerName').textContent=currentPlayer;
  $('#selectedPlayerCard').hidden=false;
  $('#continueTypeBtn').hidden=false;
  $('#turnTitle').textContent='JUGADOR SELECCIONADO';
  $('#spinPlayerBtn').hidden=true;
}
async function spinPlayer(){
  if(wheelBusy)return;
  wheelBusy=true;
  $('#spinPlayerBtn').disabled=true;
  $('#continueTypeBtn').hidden=true;
  const idx=Math.floor(Math.random()*players.length);
  await spinToIndex($('#playerWheel'),players.length,idx);
  currentPlayer=players[idx];
  showSelectedPlayer();
  wheelBusy=false;
}
function openTypeStage(){
  $('#typeRoundLabel').textContent=`RONDA ${round} DE ${totalRounds}`;
  $('#typePlayerName').textContent=currentPlayer;
  $('#typeWheelResult').textContent='La flecha indicará Verdad o Reto.';
  $('#spinTypeBtn').disabled=false;
  const mode=$('#mode').value;
  const options=mode==='truth'?['VERDAD']:mode==='dare'?['RETO']:['VERDAD','RETO'];
  makeWheel($('#typeWheel'),options,options.map(x=>x==='VERDAD'?'#176c9c':'#d92725'));
  show('typeStage');
}
async function spinType(){if(wheelBusy)return;wheelBusy=true;$('#spinTypeBtn').disabled=true;const mode=$('#mode').value;const options=mode==='truth'?['truth']:mode==='dare'?['dare']:['truth','dare'];makeWheel($('#typeWheel'),options.map(x=>x==='truth'?'VERDAD':'RETO'),options.map(x=>x==='truth'?'#176c9c':'#d92725'));const chosen=options[Math.floor(Math.random()*options.length)];await spinToIndex($('#typeWheel'),options.length,options.indexOf(chosen),3000);currentType=chosen;$('#typeWheelResult').textContent=chosen==='truth'?'¡VERDAD!':'¡RETO!';currentPrompt=choosePrompt(currentType);if(currentPrompt)showPrompt();wheelBusy=false;$('#spinTypeBtn').disabled=false}
function showPrompt(){const p=currentPrompt;$('#promptType').textContent=currentType==='truth'?'VERDAD':'RETO';$('#promptType').style.color=currentType==='truth'?'#65c9f4':'#ff6860';$('#promptIcon').textContent=currentType==='truth'?'💬':'🔥';$('#promptText').textContent=p.text;$('#promptMeta').textContent=`NIVEL ${p.level} · ${p.category||'General'}`;$('#promptPlayer').textContent=`Turno de ${currentPlayer}`;$('#promptRound').textContent=`RONDA ${round} DE ${totalRounds}`;show('prompt')}
function logTurn(status){history.unshift({round,player:currentPlayer,type:currentType,text:currentPrompt?.text||'',status});}
function completeTurn(status){logTurn(status);if(status==='completed')scores[currentPlayer]=(scores[currentPlayer]||0)+1;showScore()}
function showScore(){$('#scoreRound').textContent=`RONDA ${round} DE ${totalRounds}`;const list=$('#scoreList');list.innerHTML='';[...players].sort((a,b)=>(scores[b]||0)-(scores[a]||0)).forEach(p=>{const li=document.createElement('li');li.textContent=`${p} — ${scores[p]||0} puntos`;list.append(li)});const h=$('#historyList');h.innerHTML='';history.slice(0,12).forEach(x=>{const li=document.createElement('li');li.textContent=`R${x.round} · ${x.player}: ${x.type==='truth'?'Verdad':'Reto'} · ${x.status==='completed'?'Hecho':x.status==='passed'?'Pasó':'Cambió'}`;h.append(li)});show('score')}
function finish(){const box=$('#finalScores');box.innerHTML='';[...players].sort((a,b)=>(scores[b]||0)-(scores[a]||0)).forEach((p,i)=>{const d=document.createElement('div');d.className='final-score';d.textContent=`${i===0?'🏆 ':''}${p}: ${scores[p]||0} puntos`;box.append(d)});show('finish')}
function renderAdmin(){ $('#truthCount').textContent=bank.truth.length;$('#dareCount').textContent=bank.dare.length;const list=$('#adminList');list.innerHTML='';const filter=$('#adminFilter').value,search=$('#adminSearch').value.trim().toLowerCase();['truth','dare'].forEach(type=>{if(filter!=='all'&&filter!==type)return;bank[type].filter(p=>p.text.toLowerCase().includes(search)||String(p.category).toLowerCase().includes(search)).forEach(p=>{const card=document.createElement('article');card.className='admin-item';const info=document.createElement('div'),meta=document.createElement('small'),text=document.createElement('p'),actions=document.createElement('div'),edit=document.createElement('button'),del=document.createElement('button');meta.textContent=`${type==='truth'?'VERDAD':'RETO'} · NIVEL ${p.level} · ${p.category||'General'}`;text.textContent=p.text;info.append(meta,text);edit.textContent='Editar';edit.className='mini-action';edit.onclick=()=>editPrompt(type,p.id);del.textContent='Eliminar';del.className='mini-action danger';del.onclick=()=>deletePrompt(type,p.id);actions.className='item-actions';actions.append(edit,del);card.append(info,actions);list.append(card)})})}
function clearEditor(){$('#editingId').value='';$('#adminText').value='';$('#adminCategory').value='';$('#adminLevel').value='1';$('#savePrompt').textContent='＋ GUARDAR CONTENIDO';$('#cancelEdit').hidden=true}
function savePrompt(){const type=$('#adminType').value,text=$('#adminText').value.trim(),category=$('#adminCategory').value.trim()||'General',level=Number($('#adminLevel').value),id=$('#editingId').value;if(!text){alert('Escribe una pregunta o reto.');return}if(id){const item=bank[type].find(x=>x.id===id);if(item)Object.assign(item,{text,category,level})}else{bank[type].push({id:`custom-${crypto.randomUUID()}`,text,category,level,custom:true})}persistBank();clearEditor();renderAdmin()}
function editPrompt(type,id){const p=bank[type].find(x=>x.id===id);if(!p)return;$('#adminType').value=type;$('#adminLevel').value=p.level;$('#adminCategory').value=p.category||'';$('#adminText').value=p.text;$('#editingId').value=id;$('#savePrompt').textContent='GUARDAR CAMBIOS';$('#cancelEdit').hidden=false;window.scrollTo({top:0,behavior:'smooth'})}
function deletePrompt(type,id){if(!confirm('¿Eliminar este contenido?'))return;bank[type]=bank[type].filter(x=>x.id!==id);used[type].delete(id);persistBank();renderAdmin()}
$('#playBtn').onclick=()=>show('setup');document.querySelectorAll('[data-screen]').forEach(b=>b.onclick=()=>{if(b.dataset.screen==='admin')renderAdmin();show(b.dataset.screen)});
$('#roundMinus').onclick=()=>{totalRounds=Math.max(1,totalRounds-1);$('#roundCount').textContent=totalRounds};$('#roundPlus').onclick=()=>{totalRounds=Math.min(50,totalRounds+1);$('#roundCount').textContent=totalRounds};
$('#toPlayers').onclick=()=>{soundOn=$('#soundToggle').checked;const active=eligible($('#mode').value==='dare'?'dare':'truth');if($('#mode').value==='mix'?!eligible('truth').length||!eligible('dare').length:!active.length){alert('Activa niveles que tengan contenido disponible para el modo elegido.');return}show('playersScreen')};
$('#addPlayer').onclick=()=>{const n=$('#playerInput').value.trim();if(!n)return;if(players.length>=12){alert('Máximo 12 jugadores.');return}if(players.some(p=>p.toLowerCase()===n.toLowerCase())){alert('Ese jugador ya está registrado.');return}players.push(n);$('#playerInput').value='';renderPlayers()};$('#playerInput').addEventListener('keydown',e=>{if(e.key==='Enter')$('#addPlayer').click()});
$('#startGame').onclick=()=>{if(players.length<2){alert('Agrega al menos 2 jugadores.');return}scores={};players.forEach(p=>scores[p]=0);round=1;orderIndex=0;history=[];used={truth:new Set(),dare:new Set()};beginTurn()};$('#spinPlayerBtn').onclick=spinPlayer;$('#continueTypeBtn').onclick=openTypeStage;$('#spinTypeBtn').onclick=spinType;
$('#completeBtn').onclick=()=>completeTurn('completed');$('#passBtn').onclick=()=>completeTurn('passed');$('#skipBtn').onclick=()=>{logTurn('changed');currentPrompt=choosePrompt(currentType);if(currentPrompt)showPrompt()};$('#nextRound').onclick=()=>{round++;orderIndex++;beginTurn()};$('#finishBtn').onclick=finish;$('#againBtn').onclick=()=>{round=1;orderIndex=0;history=[];used={truth:new Set(),dare:new Set()};scores={};players.forEach(p=>scores[p]=0);beginTurn()};
$('#savePrompt').onclick=savePrompt;$('#cancelEdit').onclick=clearEditor;$('#adminFilter').onchange=renderAdmin;$('#adminSearch').oninput=renderAdmin;$('#resetCustom').onclick=()=>{if(!confirm('Se eliminarán las modificaciones guardadas y se restaurará el banco incluido en la aplicación. ¿Continuar?'))return;localStorage.removeItem(STORE_KEY);loadBank();clearEditor();renderAdmin()};
$('#soundBtn').onclick=()=>{soundOn=!soundOn;$('#soundBtn').textContent=soundOn?'🔊':'🔇';$('#soundToggle').checked=soundOn};$('#soundToggle').onchange=()=>{soundOn=$('#soundToggle').checked;$('#soundBtn').textContent=soundOn?'🔊':'🔇'};$('#backBtn').onclick=()=>show('home');
loadBank();renderLevelToggles();
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
