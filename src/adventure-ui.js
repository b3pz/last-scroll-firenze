import {rooms,initial,transition,allowed,inspectText,conversations,endingText,feedPosts} from './adventure.js?v=20';
import {createSpatial,cameraStart,referencePoint,projectPoint,walk,look,clamp} from './spatial.js?v=20';
import {createAudio} from './audio.js?v=20';
const key='ultimo-scroll-depth-v1';
const images={casa:'scenes/casa.jpg',cucina:'scenes/cucina.jpg',lungarno:'scenes/lungarno.jpg',portone:'scenes/portone.jpg',arance:'scenes/arance.jpg',futuro:'scenes/futuro.jpg',casaFutura:'depth/casa-futura.jpg',cena:'depth/brindisi.jpg'};
const asset=(id,pose)=>'/assets/sprites/v2/'+id+'/'+pose+'.png';
const saved=()=>{try{const s=JSON.parse(localStorage.getItem(key));return s&&rooms[s.node]&&Array.isArray(s.history)&&s.flags&&s.seen?s:null;}catch{return null;}};
const save=s=>{try{localStorage.setItem(key,JSON.stringify(s));}catch{}};
const isEnd=n=>n.startsWith('ending');
const labels=['Prologo','La presenza','Il ponte di papà','Firenze scorre','Il futuro','Prima di mezzanotte'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function mountAdventure(root,{resume=false,onHome}={}){
 let state=resume?(saved()||initial()):initial(),camera=cameraStart(),modal='',detail='',notice='',feedIndex=0,phoneTab='chat',selectedFruit='',bridgeStage='',focusTimer=0,drag=null,projection=null,pointsOpen=false,collapsed=false,swipeY=null;
 const sound=createAudio();
 let canvas=Object.assign(document.createElement('canvas'),{className:'spatial-canvas'}),world=null,worldScene='',frame=0,last=0,alive=true,dragLook=null;
 const keys=new Set(),held=new Set();
 let paintedKey='';
 const objectives={home:'Apri il telefono e scopri il video nel feed.',presence:'Parla con il Tempo e osserva due oggetti.',memory:'Ricostruisci il ponte di cartone sul tavolo.',street:'Incontra Teresa e Nico. Decidi se fermarti, poi raggiungi la piazza.',teresa:'Decidi come rispondere a Teresa.',teresaTalk:'Ascolta Teresa e scegli se aiutarla.',film:'Decidi cosa fare del video.',published:'Scegli se chiedere scusa.',fruit:'Raccogli le tre arance nella borsa.',nico:'Decidi come aiutare Nico.',nicoCall:'Chiama la sorella di Nico.',nicoWait:'Torna sul Lungarno.',future:'Osserva la madre, il disegno e l’orologio.',futureAnswer:'Rispondi al Tempo.',empty:'Torna al presente.',return:'Rispondi a Sara e scegli dove andare.'};

 const dispatch=e=>{state=transition(state,e);save(state);};
 const room=()=>rooms[state.node];
 const go=to=>{
  const before=state.node;dispatch({type:'go',to});
  if(before!==state.node){camera=cameraStart();modal='';detail='';notice='';selectedFruit='';pointsOpen=false;collapsed=false;render();}
 };
 const close=()=>{modal='';detail='';notice='';selectedFruit='';render();};
 const open=(type,id='')=>{modal=type;detail=id;notice='';pointsOpen=false;render();};
 const back=()=>{
  const before=state.node;dispatch({type:'back'});
  if(before!==state.node){camera=cameraStart();modal='';detail='';notice='';collapsed=false;pointsOpen=false;render();}
 };
 function actors(){
  let list=room().actors||[];
  if(state.node==='street'&&state.flags.helped)list=[];
  if(state.node==='endingStreet'&&(state.flags.helped||state.flags.published))list=[['teresa','parla',.67,.82,.39]];
  return list.map(([id,pose,x,y,h])=>`<img class="depth-actor" data-x="${x}" data-y="${y}" data-h="${h}" src="${asset(id,pose)}" style="left:${x*100}%;top:${y*100}%;height:${h*100}%" alt="" aria-hidden="true">`).join('');
 }
 function panel(){
  const r=room(),end=isEnd(state.node),result=end?endingText(state):null;
  if(end)return `<section class="story-panel"><small>FINALE</small><h1>${result.title}</h1><p>${esc(result.text)}</p><div class="depth-actions"><button data-ui="restart">Ricomincia</button><button data-ui="finalChoice">Rivedi la scelta</button><button data-ui="home">Menu</button></div></section>`;
  return `<section class="story-panel ${collapsed?'collapsed':''}">
   <div class="panel-top"><small>${labels[r.chapter]} · ${r.time}</small><button data-ui="collapse" aria-label="${collapsed?'Espandi testo':'Riduci testo'}">${collapsed?'▴':'▾'}</button></div>
   <h1>${r.title}</h1>${collapsed?'':`<p>${r.text}</p>
   <div class="depth-actions">${r.choices.map(c=>`<button data-go="${c.to}" ${allowed(state,c.requires)?'':'disabled'}>${c.label}</button>`).join('')}</div>
   ${r.choices.some(c=>c.requires&&!allowed(state,c.requires))?`<p class="depth-hint">${state.node==='home'?'Apri il telefono, vai su Feed e scorri fino al video.':state.node==='presence'?'Parla con il Tempo e osserva almeno due oggetti.':state.node==='memory'?'Completa il ponte sul tavolo.':state.node==='future'?'Osserva i tre dettagli della piazza.':state.node==='nicoCall'?'Avvia la chiamata dal telefono.':state.node==='fruit'?'Metti tutte le arance nella borsa.':state.node==='return'?'Rispondi alla chiamata di Sara per raggiungerla.':''}</p>`:''}`}</section>`;
 }
 function modalMarkup(){
  if(!modal)return '';
  let content='',title='';
  if(modal==='inspect'){
   title=({photo:'Foto di famiglia',coat:'Il cappotto',clock:'La finestra',cartone:'Il cartone',drawing:'Il disegno',chair:'La sedia'})[detail]||'Osserva';
   content=`${['photo','cartone','drawing'].includes(detail)?`<img class="detail-object" src="${asset('oggetti',detail==='photo'?'foto':detail==='cartone'?'base':'foto')}" alt="">`:''}<p>${inspectText[detail]||''}</p>`;
  } else if(modal==='talk'){
   const key=detail==='tempo'?'tempo':'father';title=key==='tempo'?'Il Tempo':'Papà';
   content=`<div class="dialogue-list">${conversations[key].map(([q,a],i)=>`<button data-question="${i}">${q}</button>`).join('')}</div><p aria-live="polite">${esc(notice||'Scegli una domanda.')}</p>`;
  } else if(modal==='bridge'){
   title='Costruisci il ponte';
   const order=[['base','base'],['archi','archi'],['corrimano','corrimano']];
   content=`<p>Passa a papà la base, gli archi e il corrimano, in quest’ordine.</p>
   <div class="item-grid">${[order[1],order[2],order[0]].map(([id,img])=>`<button data-bridge="${id}" ${state.bridge.includes(id)?'disabled':''}><img src="${asset('oggetti',img)}" alt="">${id}</button>`).join('')}</div>
   ${state.bridge.length===3?`<p>Il ponte oscilla. Sara tiene un lato.</p><div class="depth-actions"><button data-ui="balanceSara">Chiedi a Sara di reggere</button><button data-ui="balanceLapo">Tieni la base</button></div>`:''}
   ${bridgeStage?`<p>Il ponte è stabile. Scegli il cartello.</p><div class="depth-actions"><button data-sign="Ponte di casa">Ponte di casa</button><button data-sign="Ci siamo tutti">Ci siamo tutti</button></div>`:''}
   <p aria-live="polite">${esc(notice||state.bridge.join(' · '))}</p>`;
  } else if(modal==='fruit'){
   title='Raccogli le arance';
   const coords=[[42,57],[61,50],[55,69]];
   content=`<p>Seleziona un’arancia e poi la borsa.</p><div class="fruit-picture">${coords.map(([x,y],i)=>state.fruit.includes(String(i+1))?'':`<button class="fruit-hit ${selectedFruit===String(i+1)?'selected':''}" style="left:${x}%;top:${y}%" data-fruit="${i+1}"> ${i+1} </button>`).join('')}<button class="bag-hit" data-ui="bag">Borsa</button></div>
   ${selectedFruit?`<img class="hand-preview" src="${asset('mani_lapo','offre')}" alt="Mano di Lapo">`:''}
   <p>${state.fruit.length}/3 arance nella borsa.</p>${state.flags.helped?'<button data-ui="finishFruit">Saluta Teresa</button>':''}`;
  } else if(modal==='observe'){
   title=detail==='mother'?'La madre':detail==='child'?'Il disegno':'L’orologio';
   content=`<p>${({mother:'La madre guarda lo schermo. Il bambino le è accanto.',child:'Il bambino tiene un foglio con un ponte disegnato.',clock:'Le lancette segnano il tempo che passa.'})[detail]}</p>`;
  } else if(modal==='phone'||modal==='call'){
   title=modal==='call'?'Chiamata':'Vista · Telefono';
   if(modal==='call'){
    const nico=state.node==='nicoCall',connected=nico?state.flags.lent:state.callReply;
    content=nico?`<p>${connected?'«Nico? Sei giù? Ti apro subito.»':'Nico detta il numero della sorella.'}</p><button data-ui="${connected?'finishCall':'connectNico'}">${connected?'Restituisci il telefono':'Chiama'}</button>`:
    connected?`<p>Sara «${esc(state.callReply)}»</p><button data-ui="close">Chiudi la chiamata</button>`:
    `<p>Sara «Lapo?»</p>${[['Arrivo, scusa.','Ti tengo il posto.'],['Mi manca papà.','Anche a me manca. Vieni qui.'],['Come va la serata?','Stiamo preparando i bicchieri. Ti aspettiamo.']].map(([q,a])=>`<button data-sara="${a}">${q}</button>`).join('')}`;
   }else{
    const post=feedPosts[feedIndex%feedPosts.length];
    content=`<div class="phone-tabs"><button data-tab="chat">Chat</button><button data-tab="feed">Feed</button><button data-tab="system">00:00</button></div>
    ${phoneTab==='video'?`<article class="feed-preview" style="background-image:url('/assets/scenes/casa.jpg')"><div><small>00:00</small><h2>Un video di te</h2><p>La stanza ripresa da dietro il divano.</p></div></article><button data-ui="watch">Apri notifica</button>`:
    phoneTab==='chat'&&state.node==='empty'?`<p>Sara · «Buon Natale, Lapo.»</p><p>«Quando vuoi, ci sono.»</p><small>Vecchi messaggi · futuro possibile</small>`:
    phoneTab==='chat'?`<p>Sara · «Ti tengo il posto vicino a me ❤️»</p><p>«Ho trovato il ponte di papà. L’ho messo sul tavolo.»</p><p>«Lapo, ci sei?»</p>
    ${state.reply?`<p>Tu · ${esc(state.reply)}</p><p>Sara · «Ti aspettiamo.»</p>`:`<div class="depth-actions"><button data-reply="Arrivo tra poco">Arrivo tra poco</button><button data-reply="Mi manca papà">Mi manca papà</button><button data-reply="❤️">Invia un cuore</button></div>`}`:
    phoneTab==='feed'?`<article class="feed-preview" style="background-image:url('/assets/${post[3]}')"><div><small>${post[0]}</small><h2>${post[1]}</h2><p>${post[2]}</p></div></article>
    <div class="depth-actions"><button data-ui="scroll">Scorri ↑</button>${feedIndex===feedPosts.length-1?'<button data-ui="video">Apri il video</button>':''}</div>`:
    `<p>Profilo 00:00 · Nessun follower</p><p>«Sai quanto tempo hai passato qui dentro?»</p>${state.flags.video?'':state.flags.watched?'<button data-ui="readVideo">Leggi la notifica</button>':'<button data-ui="video">Guarda il video</button>'}`}`;
   }
  }
  return `<div class="depth-overlay"><section class="depth-dialog" role="dialog" aria-modal="true" aria-label="${esc(title)}">
  <header><h2>${title}</h2><button data-ui="close" aria-label="Chiudi">✕</button></header>${content}
  ${modal==='inspect'||modal==='observe' ? '<button data-ui="close">Torna alla scena</button>':''}
  ${modal==='bridge'&&state.flags.bridgeDone?'<button data-ui="close">Torna alla scena</button>':''}
  ${modal==='talk'?'<button data-ui="close">Torna alla scena</button>':''}</section></div>`;
 }
 function render(){
  const r=room();
  root.innerHTML=`<main class="depth-game" ${modal?'inert':''}>
  <div class="depth-viewport" aria-label="Scena esplorabile"><canvas class="spatial-canvas" aria-hidden="true"></canvas>
    ${actors()}
    <div class="spatial-markers">${r.spots.map(p=>`<button class="depth-marker" data-spot="${p.id}" aria-label="${p.label}"><span>+</span><b>${p.label}</b></button>`).join('')}</div>
  </div>
  <header class="depth-head"><div><small>UNA VIGILIA A FIRENZE</small><strong>${r.time} · ${labels[r.chapter]}</strong></div><button data-ui="phone">▣ Telefono</button></header>
  ${!isEnd(state.node)?`<aside class="spatial-goal"><small>OBIETTIVO</small> ${objectives[state.node]||''}<span>Trascina per guardare · Tieni premuto per camminare</span></aside>`:''}
  ${panel()}
  ${isEnd(state.node)?'':`<nav class="movement" aria-label="Movimento">
   <div><button data-move="left" aria-label="Guarda a sinistra">←</button><button data-move="right" aria-label="Guarda a destra">→</button></div>
   <div><button data-move="back">Indietro ↓</button><button data-move="forward">Avanti ↑</button></div>
   <button data-ui="points" aria-expanded="${pointsOpen}">Punti della scena</button>
  </nav>`}
  <footer class="depth-nav"><button data-ui="back" ${state.history.length?'':'disabled'}>← Scelta precedente</button><button data-ui="sound">♫ ${sound.enabled?'Suono attivo':'Suono'}</button><button data-ui="home">Menu</button></footer>
  ${pointsOpen?`<div class="point-list">${r.spots.map(p=>`<button data-spot="${p.id}">${p.label}</button>`).join('')}<button data-ui="points">Chiudi elenco</button></div>`:''}
  ${modal?'<div class="modal-inert"></div>':''}</main>${modalMarkup()}`;
  setupSpatial(r);
  if(modal)root.querySelector('.depth-dialog button')?.focus({preventScroll:true});
  sound.setScene(['lungarno','portone','arance','futuro'].includes(r.scene)?'firenze':r.scene==='cucina'?'ricordo':'casa');
 }

 function setupSpatial(r){
  paintedKey='';
  const viewport=root.querySelector('.depth-viewport');if(!viewport)return;
  const placeholder=viewport.querySelector('canvas');placeholder.replaceWith(canvas);
  if(!world){try{world=createSpatial(canvas,'/assets/'+images[r.scene]);}catch(e){console.warn('Vista spaziale non disponibile',e);}}
  if(world&&worldScene!==r.scene){world.setImage('/assets/'+images[r.scene]);worldScene=r.scene;}
  if(!world){canvas.hidden=true;viewport.style.backgroundImage='url(/assets/'+images[r.scene]+')';viewport.classList.add('spatial-fallback');}
  viewport.addEventListener('pointerdown',e=>{
   if(e.target.closest('button'))return;
   dragLook={x:e.clientX,y:e.clientY};viewport.setPointerCapture(e.pointerId);
  });
  viewport.addEventListener('pointermove',e=>{
   if(!dragLook)return;
   look(camera,(e.clientX-dragLook.x)*.004,-(e.clientY-dragLook.y)*.004);
   dragLook={x:e.clientX,y:e.clientY};
  });
  const stop=()=>{dragLook=null;};viewport.addEventListener('pointerup',stop);viewport.addEventListener('pointercancel',stop);
  paintSpatial();
 }
 function paintSpatial(){
  const viewport=root.querySelector('.depth-viewport');if(!viewport)return;
  const w=viewport.clientWidth,h=viewport.clientHeight;if(!w||!h)return;
  const key=[camera.x,camera.z,camera.yaw,camera.pitch,w,h,world?.ready,world?.refAspect,state.node,modal,pointsOpen,collapsed].join('|');
  if(key===paintedKey)return;paintedKey=key;
  world?.render(camera);
  const ref=world?.refAspect||1.5,aspect=w/h;
  
  const panel=root.querySelector('.story-panel')?.getBoundingClientRect();
  const controls=root.querySelector('.movement')?.getBoundingClientRect();
  for(const b of viewport.querySelectorAll('.depth-marker')){
   const spot=room().spots.find(s=>s.id===b.dataset.spot);
   if(!spot)continue;
   const q=projectPoint(referencePoint(spot.x,spot.y,ref),camera,aspect,ref);
   b.hidden=!q||q.x<.025||q.x>.975||q.y<.10||q.y>.93;
   if(b.hidden)continue;
   b.style.left=q.x* w+'px';b.style.top=q.y*h+'px';
   const rect=b.getBoundingClientRect();
   const overlap=o=>o&&rect.left<o.right&&rect.right>o.left&&rect.top<o.bottom&&rect.bottom>o.top;
   b.style.visibility=overlap(panel)||overlap(controls)?'hidden':'visible';
  }
  for(const img of viewport.querySelectorAll('.depth-actor')){
   const [u,v,height]=[Number(img.dataset.x),Number(img.dataset.y),Number(img.dataset.h)];
   const foot=referencePoint(u,v,ref);
   // Derive the height along the same vertical line as the feet.
   const up=(1-2*(v-height))*.72,c=Math.cos(-.1),sn=Math.sin(-.1);
   const topY=1.55+foot[2]*(up*c+sn)/(c-up*sn);
   const bottom=projectPoint(foot,camera,aspect,ref),top=projectPoint([foot[0],topY,foot[2]],camera,aspect,ref);
   img.hidden=!bottom||!top;
   if(img.hidden)continue;
   img.style.left=bottom.x*w+'px';img.style.top=bottom.y*h+'px';
   img.style.height=Math.max(0,(bottom.y-top.y)*h)+'px';
  }
 }
 function move(dir){
  if(dir==='forward')walk(camera,1,0,.4);
  if(dir==='back')walk(camera,-1,0,.4);
  if(dir==='left')look(camera,-.15,0);
  if(dir==='right')look(camera,.15,0);
  paintSpatial();
 }
 function tick(t){
  if(!alive)return;
  const dt=Math.min(.05,(t-last)/1000||0);last=t;
  if(!modal&&!document.hidden){
   const has=(...ks)=>ks.some(k=>keys.has(k)||held.has(k));
   const f=(has('w','ArrowUp','forward')?1:0)-(has('s','ArrowDown','back')?1:0);
   const side=(has('d')?1:0)-(has('a')?1:0);
   const turn=(has('ArrowRight','right')?1:0)-(has('ArrowLeft','left')?1:0);
   if(f||side||turn){walk(camera,f,side,dt*1.7);look(camera,turn*dt*.9,0);}
  }
  paintSpatial();frame=requestAnimationFrame(tick);
 }
 function spotAction(id){
  const s=room().spots.find(p=>p.id===id);if(!s)return;
  pointsOpen=false;root.querySelector('.point-list')?.remove();
  if(s.kind==='go'){go(s.to);return;}
  if(s.kind==='phone'){dispatch({type:'inspect',id:s.id});phoneTab='chat';open('phone');return;}
  if(s.kind==='call'){open('call');return;}
  if(s.kind==='inspect'){dispatch({type:'inspect',id:s.id});open('inspect',s.id);return;}
  if(s.kind==='observe'){dispatch({type:'observe',id:s.id});open('observe',s.id);return;}
  if(s.kind==='fruit'){open('fruit');return;}
  if(s.kind==='talk'){open('talk',s.id);return;}
  if(s.kind==='bridge'){bridgeStage='';open('bridge');}
 }
 function ui(a){
  clearTimeout(focusTimer);
  if(a==='close'){close();return;}
  if(a==='home'){clearTimeout(focusTimer);root.removeEventListener('click',click);window.removeEventListener('keydown',keyDown);onHome();return;}
  if(a==='restart'){state=initial();save(state);camera=cameraStart();modal='';collapsed=false;render();return;}
  if(a==='back'){back();return;}
  if(a==='finalChoice'){while(state.node!=='return'&&state.history.length)state=transition(state,{type:'back'});save(state);camera=cameraStart();modal='';render();return;}
  if(a==='collapse'){collapsed=!collapsed;render();return;}
  if(a==='points'){pointsOpen=!pointsOpen;render();return;}
  if(a==='phone'){phoneTab='chat';open('phone');return;}
  if(a==='scroll'){feedIndex=(feedIndex+1)%feedPosts.length;render();return;}
  if(a==='video'){phoneTab='video';render();return;}
  if(a==='watch'){dispatch({type:'watch'});phoneTab='system';render();return;}
  if(a==='readVideo'){dispatch({type:'video'});close();return;}
  if(a==='balanceSara'||a==='balanceLapo'){bridgeStage=a;render();return;}
  if(a==='bag'){if(selectedFruit){dispatch({type:'fruit',id:selectedFruit});selectedFruit='';render();}return;}
  if(a==='finishFruit'){go('street');return;}
  if(a==='connectNico'){dispatch({type:'call',id:'nico'});render();return;}
  if(a==='finishCall'){close();return;}
  if(a==='sound'){sound.toggle().then(()=>{const b=root.querySelector('[data-ui="sound"]');if(b)b.textContent='♫ '+(sound.enabled?'Suono attivo':'Suono');});return;}
 }
 function click(e){
  const b=e.target.closest('button');if(!b||b.disabled)return;sound.unlock();
  const d=b.dataset;
  if(d.spot){spotAction(d.spot);return;}
  if(d.move){if(e.detail===0)move(d.move);return;}
  if(d.go){clearTimeout(focusTimer);go(d.go);return;}
  if(d.ui){ui(d.ui);return;}
  if(d.tab){phoneTab=d.tab;render();return;}
  if(d.reply){dispatch({type:'reply',value:d.reply});render();return;}
  if(d.question!==undefined){const key=detail==='tempo'?'tempo':'father';notice=conversations[key][Number(d.question)][1];dispatch({type:'talk',id:detail});render();return;}
  if(d.bridge){const before=state.bridge.length;dispatch({type:'bridge',id:d.bridge});notice=before===state.bridge.length?'Prima serve il pezzo precedente.':'Papà tiene il pezzo sul tavolo.';render();return;}
  if(d.sign){dispatch({type:'sign',value:d.sign});bridgeStage='';close();return;}
  if(d.fruit){selectedFruit=d.fruit;render();return;}
  if(d.sara){dispatch({type:'call',id:'sara',value:d.sara});render();return;}
 }
 function keyDown(e){
  if(e.key==='Escape'){if(modal)close();else if(pointsOpen){pointsOpen=false;render();}return;}
  if(modal||isEnd(state.node)||/INPUT|TEXTAREA/.test(e.target.tagName))return;
  if(['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();keys.add(e.key);}
 }
 const keyUp=e=>keys.delete(e.key);
 const clearKeys=()=>{keys.clear();held.clear();dragLook=null;};
 let pressedAt=0,pressedMove='';
 const holdStart=e=>{const b=e.target.closest('[data-move]');if(b){pressedAt=performance.now();pressedMove=b.dataset.move;held.add(pressedMove);b.setPointerCapture(e.pointerId);}};
 const holdEnd=e=>{if(pressedMove&&e.type==='pointerup'&&performance.now()-pressedAt<160)move(pressedMove);held.clear();pressedMove='';};
 root.addEventListener('pointerdown',holdStart);
 root.addEventListener('pointerup',holdEnd);root.addEventListener('pointercancel',holdEnd);
 window.addEventListener('keyup',keyUp);window.addEventListener('blur',clearKeys);
 root.addEventListener('click',click);window.addEventListener('keydown',keyDown);
 const swipeStart=e=>{if(e.target.closest('.feed-preview'))swipeY=e.touches[0].clientY;};
 const swipeEnd=e=>{if(swipeY!==null&&swipeY-e.changedTouches[0].clientY>45)ui('scroll');swipeY=null;};
 root.addEventListener('touchstart',swipeStart,{passive:true});root.addEventListener('touchend',swipeEnd,{passive:true});
 render();frame=requestAnimationFrame(tick);
 return ()=>{alive=false;cancelAnimationFrame(frame);world?.destroy();root.removeEventListener('pointerdown',holdStart);root.removeEventListener('pointerup',holdEnd);root.removeEventListener('pointercancel',holdEnd);window.removeEventListener('keyup',keyUp);window.removeEventListener('blur',clearKeys);clearTimeout(focusTimer);root.removeEventListener('click',click);root.removeEventListener('touchstart',swipeStart);root.removeEventListener('touchend',swipeEnd);window.removeEventListener('keydown',keyDown);};
}
export const hasAdventureSave=()=>!!saved();
