import {directionHint} from './guidance.js?v=34';
import {gameStore} from './game-store.js?v=34';
import {mountCharacter} from './character-motion.js?v=34';
import {createLapoBody} from './lapo-body.js?v=34';
import {stepPlayer,canStand} from './chap1-world.js?v=34';
import {apartmentRenderer} from './chap1-render.js?v=34';
import {createAudio} from './audio.js?v=34';
import {isActionKey,isGameKey,keyboardMotion,turnPlayer,selectionIndex} from './chap1-controls.js?v=34';
const saveKey='vigilia-capitolo1-v1';
const targets=[
 {id:'phone',label:'Telefono',p:[-1.22,.73,-.32],range:3.1},
 {id:'photo',label:'Fotografia',p:[-.45,1.34,3.29],range:2.6},
 {id:'keys',label:'Chiavi',p:[.53,1.13,3.27],range:2.5},
 {id:'coat',label:'Cappotto',p:[-1.42,1.4,3.68],range:2.5},
 {id:'door',label:'Porta',p:[-2.65,1.12,3.72],range:2.35},
 {id:'window',label:'Finestra',p:[1.65,1.95,3.72],range:3}
];
const start=()=>({phone:'',photo:'',keys:false,coat:false,door:false});
export function chapterSave(){try{return JSON.parse(gameStore.get(saveKey)||'null');}catch{return null;}}
function persist(s,p){try{gameStore.set(saveKey,JSON.stringify({s,p}));}catch{}}
export function mountChapter(root,{resume=false,onHome,onContinue}={}){
 const previous=resume?chapterSave():null;
 let s=previous?.s||start(),p=previous?.p||{x:0,z:-2.85,yaw:-.32,pitch:-.13};
 let doorStarted=0,doorProgress=previous?.s.door?1:0;
 let modal=previous?(previous.s.door?'end':''):'intro',phoneTab='chat',feedIndex=0,memoryStep=0,ended=!!s.door,alive=true,frame=0,last=0,dirty=true,drag=null,joy={x:0,y:0},locked=false,selected='',notice='';
 const keys=new Set(),held=new Set();
 const audio=createAudio();
 root.innerHTML=`<main class="chapter-world">
  <canvas class="chapter-canvas" aria-label="Appartamento esplorabile in prima persona"></canvas>
  <div class="chapter-vignette" aria-hidden="true"></div>
  <div class="chapter-markers"></div>
  <button class="recall-exit" data-ch="endRecall" hidden>Esci dal ricordo</button>
  <div class="chapter-hud"><div><small>CAPITOLO I · 23:00</small><strong>La casa di Lapo</strong></div><button data-ch="menu" aria-label="Menu">☰</button></div>
  <div class="chapter-objective" aria-live="polite"></div>
  <div class="chapter-guide" aria-hidden="true"></div>
  <div class="chapter-cross" aria-hidden="true">·</div>
  <div class="chapter-action"><button data-ch="interact" aria-keyshortcuts="Space E" disabled>Interagisci</button></div>
  <div class="chapter-keyhint" aria-hidden="true">W A S D · movimento &nbsp; ↑ ↓ ← → · visuale &nbsp; Spazio · azione</div>
  <div class="chapter-controls"><button data-ch="lock">Mouse</button><button data-ch="sound">Suono</button><button data-ch="help">Comandi</button></div>
  <div class="chapter-joystick" aria-label="Joystick movimento"><span></span></div>
  <div class="chapter-touchlook" aria-hidden="true"></div>
  <div class="chapter-dialog-host"></div>
 </main>`;
 const main=root.querySelector('.chapter-world'),canvas=root.querySelector('canvas'),markerBox=root.querySelector('.chapter-markers');
 const guide=root.querySelector('.chapter-guide');
 const action=root.querySelector('[data-ch="interact"]'),objective=root.querySelector('.chapter-objective'),host=root.querySelector('.chapter-dialog-host');
 const viewmodel=createLapoBody(main);
 let renderer;
 try{renderer=apartmentRenderer(canvas,'/assets/');}catch(e){console.warn(e);}
 if(!renderer){modal='unsupported';}
 const markerEls=targets.map(t=>{
  const b=document.createElement('button');b.className='chapter-marker';b.textContent=t.label;b.dataset.target=t.id;markerBox.append(b);return b;
 });
 function available(t){return !(t.id==='keys'&&s.keys)&&!(t.id==='coat'&&s.coat);}
 function goal(){
  if(ended)return 'Hai lasciato la casa.';
  if(!s.phone&&!s.keys)return 'Sara ti aspetta a mezzanotte. Il telefono vibra sul tavolino.';
  if(!s.keys)return 'Prima di uscire, prendi le chiavi sulla credenza.';
  if(!s.coat)return 'Il cappotto è accanto alla porta. Puoi prenderlo prima di uscire.';
  return 'Apri la porta quando sei pronto a raggiungere Sara.';
 }
 function updateHud(){objective.innerHTML='<small>OBIETTIVO</small>'+goal();}
 let interactionTimer=0,memoryStage=null,recall=null,recallStart=0;
 function show(type){clearTimeout(interactionTimer);interactionTimer=0;modal=type;keys.clear();held.clear();joy={x:0,y:0};drag=null;notice='';if(document.pointerLockElement)document.exitPointerLock();drawModal();}
 function close(){memoryStage?.destroy();memoryStage=null;modal='';host.innerHTML='';dirty=true;updateHud();}
 const btn=(id,label)=>`<button data-ch="${id}">${label}</button>`;
 function drawModal(){
  memoryStage?.destroy();memoryStage=null;
  if(!modal){host.innerHTML='';return;}
  let title='',body='',buttons='';
  if(modal==='intro'){
   title='Un posto per Lapo';body='<p>È la prima Vigilia senza papà. Sara ha apparecchiato per due. Lapo è rimasto sul divano a scorrere lo schermo, finché il telefono ha vibrato.</p><p>Si alza. Il cappotto è vicino alla porta. Fuori, Firenze è già illuminata.</p>';
   buttons=btn('close','Alzati ed esplora');
  }else if(modal==='help'){
   title='Come muoversi';body='<p><b>Computer</b> · WASD per muoverti. Le quattro frecce ruotano la visuale. Spazio o E per interagire con ciò che guardi. Puoi anche trascinare o attivare Mouse.</p><p><b>Telefono</b> · Usa il joystick a sinistra e trascina sulla scena per guardarti intorno. Tocca un oggetto vicino per usarlo.</p>';
   buttons=btn('close','Continua');
  }else if(modal==='menu'){
   title='Pausa';body='<p>I progressi vengono salvati su questo dispositivo.</p>';buttons=btn('close','Riprendi')+btn('home','Torna al menu');
  }else if(modal==='phone'){
   drawPhone();return;
  }else if(modal==='photo'){
   title=memoryStep?'Il ponte di cartone':'Una fotografia';body=memoryStep===0?'<img class="chapter-memory" src="/assets/scenes/cucina.jpg" alt="La cucina del ricordo"><p>Papà aveva portato un pezzo di cartone in cucina. Sara voleva costruire un ponte con due archi. Il primo era caduto.</p>':
    memoryStep===1?'<div class="memory-pose"><canvas aria-label="Papà, anteprima animata"></canvas><button data-ch="poseLeft">← Vista</button><button data-ch="poseRight">Vista →</button><button data-ch="poseWalk">Cammina</button></div><p>«Tienilo fermo, Lapo», dice Sara. Papà sorride. «Possiamo anche ricominciare insieme.»</p><p>Che cosa ricordi di quel momento?</p>':'<p>La foto torna immobile. Il ponte è ancora sul tavolo di Sara.</p>';
   buttons=memoryStep===0?btn('memoryNext','Lascia riaffiorare il ricordo')+btn('enterRecall','Osserva papà nella stanza'):memoryStep===1?btn('memoryHelp','Lo tenevo fermo io')+btn('memorySara','Sara aveva riso')+btn('memoryQuiet','Ricordo il silenzio'):btn('close','Riponi la fotografia');
  }else if(modal==='keys'){
   title='Le chiavi';body='<p>Le chiavi di casa sono sulla credenza, accanto alla fotografia.</p>';buttons=btn('takeKeys','Prendi le chiavi')+btn('close','Lascia lì');
  }else if(modal==='coat'){
   title='Il cappotto';body='<p>Il cappotto è ancora appeso accanto alla porta. Fuori deve fare freddo.</p>';buttons=btn('takeCoat','Indossa il cappotto')+btn('close','Lascia lì');
  }else if(modal==='window'){
   title='Firenze, di notte';body='<p>Le luci del Ponte Vecchio si riflettono sull’Arno. In strada qualcuno ride. La città sta aspettando la mezzanotte.</p>';buttons=btn('close','Torna alla stanza');
  }else if(modal==='door'){
   title='La porta di casa';body=s.keys?'<p>Hai le chiavi. Sara abita a pochi minuti dal Lungarno.</p>':'<p>Prima di uscire, prendi le chiavi sulla credenza accanto alla fotografia.</p>';
   buttons=s.keys?btn('exit','Esci sul pianerottolo')+btn('close','Resta ancora'):btn('close','Torna nella stanza');
  }else if(modal==='end'){
   title='Fine del capitolo I';body=`<p>La porta si chiude alle mie spalle. ${s.coat?'Stringo il cappotto al collo. ':' '}${s.phone==='miss'?'Sara sa che mi manca papà.':s.phone==='coming'?'Le ho detto che sto arrivando.':'Sara mi aspetta ancora.'}</p><p>${s.photo==='memoryHelp'?'Ripenso a quanto tremavano le mie mani mentre tenevo il ponte. ':s.photo==='memorySara'?'Mi torna in mente la risata di Sara. ':s.photo?'Ricordo il silenzio di quella cucina. ':''}Dal pianerottolo arriva il rumore della strada. Il Lungarno è a pochi passi.</p>`;
   buttons=btn('continue','Prosegui sul Lungarno')+btn('home','Menu')+btn('restart','Rigioca il capitolo');
  }else if(modal==='unsupported'){
   title='Visuale 3D non disponibile';body='<p>Questo capitolo richiede WebGL. Prova un browser con accelerazione grafica attiva.</p>';buttons=btn('home','Menu');
  }
  host.innerHTML=`<div class="chapter-shade"><section class="chapter-dialog" role="dialog" aria-modal="true" aria-label="${title}"><small>UNA VIGILIA A FIRENZE</small><h2>${title}</h2>${body}<div class="chapter-buttons">${buttons}</div><div class="chapter-selecthint">Frecce per selezionare · Spazio per confermare</div></section></div>`;
  if(modal==='photo'&&memoryStep===1)memoryStage=mountCharacter(host.querySelector('canvas'));
  host.querySelector('button')?.focus({preventScroll:true});
 }
 function drawPhone(){
  const focusAction=host.contains(document.activeElement)?document.activeElement?.dataset.ch:'';
  const posts=[
   ['@firenze.luci','Il Ponte Vecchio è ancora illuminato.','feed/ponte.jpg'],
   ['@insieme.ora','Una cena di quartiere cerca volontari.','feed/tavola.jpg'],
   ['@lungarno.live','Una persona ha perso la spesa sul Lungarno.','scenes/lungarno.jpg']
  ];
  const post=posts[feedIndex%posts.length];
  const reply=s.phone==='coming'?'Arrivo, tienimi il posto.':s.phone==='miss'?'Mi manca papà.':'Tra poco ti scrivo.';
  const chat=`<div class="phone-chat-head"><span class="phone-avatar">S</span><div><b>Sara</b><small>Chat</small></div></div>
   <div class="phone-chat-body"><span class="phone-day">Vigilia · 23:00</span>
   <p class="phone-bubble">Ho apparecchiato anche per te.</p>
   <p class="phone-bubble">Vieni prima di mezzanotte? Ho trovato il ponte di papà.</p>
   ${s.phone?`<p class="phone-bubble sent">${reply}</p><p class="phone-bubble">Ti aspetto, Lapo.</p>`:''}</div>
   <div class="phone-replies">${s.phone?btn('close','Riponi il telefono'):btn('replyComing','Arrivo')+btn('replyMiss','Mi manca papà')+btn('replyLater','Più tardi')}</div>`;
  const feed=`<div class="phone-feed" tabindex="0" aria-label="Feed, scorri per il prossimo post">
   <img src="/assets/${post[2]}" alt=""><div><b>${post[0]}</b><p>${post[1]}</p></div></div>
   <div class="phone-replies">${btn('nextPost','Scorri ↑')}${btn('close','Riponi il telefono')}</div>`;
  host.innerHTML=`<div class="chapter-shade phone-shade"><section class="phone-device" role="dialog" aria-modal="true" aria-label="Telefono di Lapo">
   <div class="phone-screen">
    <div class="phone-status"><span>23:00</span><span class="phone-camera"></span><span>▮▮▮ ▰</span></div>
    <div class="phone-tabs2"><button data-ch="chatTab" aria-pressed="${phoneTab==='chat'}">Chat</button><button data-ch="feedTab" aria-pressed="${phoneTab==='feed'}">Feed</button><button data-ch="close" aria-label="Chiudi telefono">✕</button></div>
    <div class="phone-content">${phoneTab==='chat'?chat:feed}</div>
    <button class="phone-homebar" data-ch="close" aria-label="Riponi il telefono"><span></span></button>
   </div></section></div>`;
  const focus=focusAction?host.querySelector(`button[data-ch="${focusAction}"]`):null;
  (focus||host.querySelector('button'))?.focus({preventScroll:true});
 }
 let swipeStart=null,lastWheel=0;
 function phoneTouchStart(e){if(e.target.closest('.phone-feed'))swipeStart=e.touches[0].clientY;}
 function phoneTouchEnd(e){
  if(swipeStart!==null&&modal==='phone'&&phoneTab==='feed'&&swipeStart-e.changedTouches[0].clientY>40){feedIndex++;drawPhone();}
  swipeStart=null;
 }
 function phoneWheel(e){
  if(modal!=='phone'||phoneTab!=='feed'||!e.target.closest('.phone-feed'))return;
  e.preventDefault();const now=performance.now();
  if(Math.abs(e.deltaY)>15&&now-lastWheel>400){feedIndex=(feedIndex+(e.deltaY>0?1:2))%3;lastWheel=now;drawPhone();}
 }
 function projection(t,w,h){
  const [x,y,z]=t.p,rx=x-p.x,rz=z-p.z;
  const side=rx*Math.cos(p.yaw)-rz*Math.sin(p.yaw),depth=rx*Math.sin(p.yaw)+rz*Math.cos(p.yaw);
  const up=(y-1.55)*Math.cos(p.pitch)-depth*Math.sin(p.pitch),d=depth*Math.cos(p.pitch)+(y-1.55)*Math.sin(p.pitch);
  if(d<.12)return null;
  return {x:w*(.5+side/(1.36*(w/h)*d)),y:h*(.5-up/(1.36*d)),dist:Math.hypot(rx,rz)};
 }
 function paint(time=0){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let actor=null;
  if(recall){
   const a=reduce?0:(time-recallStart)*.00075;
   const dx=-.55*Math.sin(a),dz=1.35*Math.cos(a);
   actor={id:'padre',x:.85+.55*Math.cos(a),z:-1+1.35*Math.sin(a),heading:Math.atan2(dx,dz),walking:!reduce,height:1.75};
  }
  renderer?.render(p,doorProgress,reduce?0:time/1000,actor);
  let best='',score=Infinity;
  targets.forEach((t,i)=>{
   const q=projection(t,w,h),el=markerEls[i];
   const visible=!recall&&q&&available(t)&&q.dist<t.range+1&&q.x>30&&q.x<w-30&&q.y>80&&q.y<h-85;
   el.hidden=!visible;if(!visible)return;
   el.style.left=q.x+'px';el.style.top=q.y+'px';
   const angular=Math.hypot((q.x-w/2)/h,(q.y-h/2)/h);
   const near=q.dist<=t.range;
   el.classList.toggle('far',!near);el.disabled=!near;
   if(near&&angular<.25&&angular<score){score=angular;best=t.id;}
  });
  const next=targets.find(t=>t.id===(s.keys?'door':!s.phone?'phone':'keys'));
  if(next&&!recall&&!ended){const g=directionHint(p,next);guide.textContent=g.near?'Vicino · '+next.label:g.direction+' '+next.label+' · '+Math.ceil(g.distance)+' m';}else guide.textContent='';
  selected=best;const target=targets.find(t=>t.id===best);
  action.disabled=!target;action.textContent=target?((matchMedia('(pointer:coarse)').matches||innerWidth<=700)?'Interagisci · ':'Spazio · ')+target.label:'Avvicinati a un oggetto';
  markerEls.forEach(el=>el.classList.toggle('active',el.dataset.target===best));
 }
 function interact(id){
  const t=targets.find(t=>t.id===id);if(!t||!available(t)||Math.hypot(t.p[0]-p.x,t.p[2]-p.z)>t.range+.08)return;
  if(interactionTimer)return;
  if(id==='photo')memoryStep=0;
  if(id==='phone'){phoneTab='chat';feedIndex=0;}
  const q=projection(t,canvas.clientWidth,canvas.clientHeight);
  if(q&&id!=='window'){
   viewmodel.reach(q.x/canvas.clientWidth,q.y/canvas.clientHeight);
   keys.clear();joy={x:0,y:0};
   interactionTimer=setTimeout(()=>{interactionTimer=0;if(alive)show(id);},matchMedia('(prefers-reduced-motion: reduce)').matches?120:300);
  }else show(id);
 }
 function change(){persist(s,p);updateHud();dirty=true;}
 function handle(e){
  const target=e.target.closest('button');if(!target)return;
  audio.unlock();audio.cue();
  if(target.dataset.target){interact(target.dataset.target);return;}
  const a=target.dataset.ch;if(!a)return;
  if(a==='feedTab'||a==='chatTab'||a==='nextPost'){if(a==='nextPost')feedIndex++;else phoneTab=a==='feedTab'?'feed':'chat';drawPhone();return;}
  if(a==='sound'){audio.toggle().then(()=>{target.textContent=audio.enabled?'Suono attivo':'Suono';});return;}
  if(a==='interact'){interact(selected);return;}
  if(a==='close'){close();return;}
  if(a==='help'||a==='menu'){show(a);return;}
  if(a==='home'){onHome();return;}
  if(a==='continue'){onContinue();return;}
  if(a==='lock'){
   if(!canvas.requestPointerLock){show('help');return;}
   try{const req=canvas.requestPointerLock();req?.catch(()=>show('help'));}catch{show('help');}return;
  }
  if(a.startsWith('reply')){s.phone=a==='replyComing'?'coming':a==='replyMiss'?'miss':'later';change();drawPhone();return;}
  if(a==='enterRecall'){
   recall={...p};recallStart=performance.now();close();p.x=0;p.z=-2.85;p.yaw=.35;p.pitch=-.08;
   main.classList.add('in-recall');root.querySelector('.recall-exit').hidden=false;
   objective.innerHTML='<small>RICORDO</small>Osserva papà da diverse angolazioni.';dirty=true;return;
  }
  if(a==='endRecall'){endRecall();return;}
  if(a==='poseLeft'||a==='poseRight'){memoryStage?.rotate(a==='poseLeft'?-1:1);return;}
  if(a==='poseWalk'){memoryStage?.setWalking(!memoryStage.walking);target.textContent=memoryStage.walking?'Ferma':'Cammina';return;}
  if(a==='memoryNext'){memoryStep=1;drawModal();return;}
  if(a.startsWith('memory')){s.photo=a;memoryStep=2;change();drawModal();return;}
  if(a==='takeKeys'){s.keys=true;change();close();return;}
  if(a==='takeCoat'){s.coat=true;change();close();return;}
  if(a==='exit'){s.door=true;ended=true;doorStarted=performance.now();doorProgress=0;change();close();return;}
  if(a==='restart'){s=start();p={x:0,z:-2.85,yaw:-.32,pitch:-.13};ended=false;doorProgress=0;doorStarted=0;change();show('intro');}
 }
 function endRecall(){
  if(!recall)return;Object.assign(p,recall);recall=null;main.classList.remove('in-recall');root.querySelector('.recall-exit').hidden=true;updateHud();dirty=true;
  memoryStep=0;show('photo');
 }
 function keyDown(e){
  if(e.key==='Escape'){if(recall){endRecall();return;}if(modal&&!['intro','end','unsupported'].includes(modal))close();return;}
  const k=e.key.toLowerCase();
  if(modal){
   const controls=[...host.querySelectorAll('button:not(:disabled)')].filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
   if(['arrowup','arrowdown','arrowleft','arrowright'].includes(k)){
    e.preventDefault();
    const current=controls.indexOf(document.activeElement);
    const next=selectionIndex(controls.map(el=>el.getBoundingClientRect()),current,k);
    controls[next]?.focus({preventScroll:false});return;
   }
   if(k==='tab'&&controls.length){
    const i=controls.indexOf(document.activeElement);
    if((e.shiftKey&&i<=0)||(!e.shiftKey&&i===controls.length-1)){
     e.preventDefault();controls[e.shiftKey?controls.length-1:0].focus();
    }
   }
   return;
  }
  if(isActionKey(k)&&k===' '&&e.target.closest?.('button'))return;
  if(isActionKey(k)){e.preventDefault();if(!e.repeat&&!ended&&!recall)interact(selected);return;}
  if(isGameKey(k)&&!ended){
   e.preventDefault();keys.add(k);
   if(!e.repeat){
    const m=keyboardMotion(new Set([k]));
    if(m.forward||m.side)stepPlayer(p,m.forward,m.side,.18);
    turnPlayer(p,m.yaw*.10,m.pitch*.08);dirty=true;
   }
  }
 }
 const keyUp=e=>keys.delete(e.key.toLowerCase());
 function rotateView(dx,dy){turnPlayer(p,dx,-dy);dirty=true;}
 function pointerDown(e){
  if(modal||e.target.closest('button,.chapter-joystick,.chapter-dialog'))return;
  if(document.pointerLockElement===canvas)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);
 }
 function pointerMove(e){
  if(locked){rotateView(e.movementX*.0025,e.movementY*.0025);return;}
  if(!drag||drag.id!==e.pointerId)return;
  rotateView((e.clientX-drag.x)*.004,(e.clientY-drag.y)*.004);drag.x=e.clientX;drag.y=e.clientY;
 }
 const pointerUp=()=>{drag=null;};
 const stick=root.querySelector('.chapter-joystick');
 let stickId=null;
 function stickMove(e){
  if(e.pointerId!==stickId)return;
  const r=stick.getBoundingClientRect(),dx=(e.clientX-r.left-r.width/2)/(r.width*.36),dy=(e.clientY-r.top-r.height/2)/(r.height*.36);
  const mag=Math.max(1,Math.hypot(dx,dy));joy={x:dx/mag,y:-dy/mag};
  stick.style.setProperty('--jx',joy.x*22+'px');stick.style.setProperty('--jy',-joy.y*22+'px');
 }
 stick.addEventListener('pointerdown',e=>{stickId=e.pointerId;stick.setPointerCapture(e.pointerId);stickMove(e);});
 stick.addEventListener('pointermove',stickMove);
 const stickEnd=()=>{stickId=null;joy={x:0,y:0};stick.style.setProperty('--jx','0px');stick.style.setProperty('--jy','0px');};
 stick.addEventListener('pointerup',stickEnd);stick.addEventListener('pointercancel',stickEnd);
 const lockChange=()=>{locked=document.pointerLockElement===canvas;};
 const blur=()=>{keys.clear();drag=null;stickEnd();};
 let lastAtmosphere=0,lastSave=0;
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 function loop(t){
  if(!alive)return;
  const dt=Math.min(.05,(t-last)/1000||0);last=t;
  viewmodel.update(p.pitch,!modal&&(keys.has('w')||keys.has('a')||keys.has('s')||keys.has('d')||Math.hypot(joy.x,joy.y)>.1),t/1000,!!modal);
  if(doorStarted){
   const f=Math.min(1,(t-doorStarted)/1000);
   doorProgress=f*f*(3-2*f);dirty=true;
   if(f>=1){doorStarted=0;show('end');}
  }
  if(!modal&&!ended){
   const m=keyboardMotion(keys),f=m.forward+joy.y,side=m.side+joy.x;
   if(f||side){const mag=Math.max(1,Math.hypot(f,side));stepPlayer(p,f/mag,side/mag,dt*1.7);dirty=true;}
   if(m.yaw||m.pitch){turnPlayer(p,m.yaw*dt*1.5,m.pitch*dt*1.2);dirty=true;}
  }
  if(!modal&&!recall&&!ended&&dirty&&t-lastSave>800){persist(s,p);lastSave=t;}
  if(recall&&!reducedMotion.matches&&!document.hidden)dirty=true;
  if(!document.hidden&&!modal&&!reducedMotion.matches&&t-lastAtmosphere>180){
   const windowAngle=Math.atan2(1.65-p.x,3.8-p.z);
   const difference=Math.atan2(Math.sin(windowAngle-p.yaw),Math.cos(windowAngle-p.yaw));
   if(Math.abs(difference)<1.15){dirty=true;lastAtmosphere=t;}
  }
  if(dirty||canvas.clientWidth!==canvas._lastW||canvas.clientHeight!==canvas._lastH){
   canvas._lastW=canvas.clientWidth;canvas._lastH=canvas.clientHeight;paint(t);dirty=false;
  }
  frame=requestAnimationFrame(loop);
 }
 host.addEventListener('touchstart',phoneTouchStart,{passive:true});host.addEventListener('touchend',phoneTouchEnd,{passive:true});host.addEventListener('wheel',phoneWheel,{passive:false});
 root.addEventListener('click',handle);main.addEventListener('pointerdown',pointerDown);window.addEventListener('pointermove',pointerMove);window.addEventListener('pointerup',pointerUp);window.addEventListener('pointercancel',pointerUp);
 window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp);window.addEventListener('blur',blur);document.addEventListener('pointerlockchange',lockChange);
 // Texture loads trigger a repaint even when the player is still.
 if(renderer)renderer.onReady=()=>{dirty=true;};
 updateHud();drawModal();frame=requestAnimationFrame(loop);
 return ()=>{
  alive=false;memoryStage?.destroy();clearTimeout(interactionTimer);viewmodel.destroy();cancelAnimationFrame(frame);audio.dispose?.();renderer?.destroy();if(document.pointerLockElement===canvas)document.exitPointerLock();
  host.removeEventListener('touchstart',phoneTouchStart);host.removeEventListener('touchend',phoneTouchEnd);host.removeEventListener('wheel',phoneWheel);
  root.removeEventListener('click',handle);main.removeEventListener('pointerdown',pointerDown);window.removeEventListener('pointermove',pointerMove);window.removeEventListener('pointerup',pointerUp);window.removeEventListener('pointercancel',pointerUp);
  window.removeEventListener('keydown',keyDown);window.removeEventListener('keyup',keyUp);window.removeEventListener('blur',blur);document.removeEventListener('pointerlockchange',lockChange);
 };
}
