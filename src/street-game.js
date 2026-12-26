import {directionHint,streetNext} from './guidance.js?v=33';
import {gameStore} from './game-store.js?v=33';
import {apartmentRenderer} from './chap1-render.js?v=33';
import {stepStreet,streetCanStand} from './street-world.js?v=33';
import {isActionKey,isGameKey,keyboardMotion,turnPlayer,selectionIndex} from './chap1-controls.js?v=33';
import {createLapoBody} from './lapo-body.js?v=33';
import {createAudio} from './audio.js?v=33';
import {freshJourney,completedStreet,journeyTime,applyChoice,endingFor,streetTargets} from './journey-state.js?v=33';
const storage='vigilia-journey-v1';
export function streetSave(){
 try{
  const s=JSON.parse(gameStore.get(storage)||'null');
  if(!s||s.version!==1)return null;
  const p=s.position;
  if(!p||![p.x,p.z,p.yaw,p.pitch].every(Number.isFinite)||!streetCanStand(p.x,p.z))s.position=freshJourney().position;
  return s;
 }catch{return null;}
}
export function clearStreetSave(){try{gameStore.remove(storage);}catch{}}
function save(s){try{gameStore.set(storage,JSON.stringify(s));}catch{}}
export function mountStreet(root,{resume=false,onHome,onRestart}={}){
 const s=(resume&&streetSave())||freshJourney(),p={...s.position};
 let modal=s.ending?'ending':resume?'':'intro',alive=true,dirty=true,raf=0,last=0,saveAt=0,selected='',drag=null,stickId=null,joy={x:0,y:0},lock=false;
 const keys=new Set(),audio=createAudio();audio.setScene('street');
 root.innerHTML=`<main class="chapter-world street-world">
 <canvas class="chapter-canvas" aria-label="Lungarno esplorabile in prima persona"></canvas>
 <div class="street-snow" aria-hidden="true"></div><div class="chapter-vignette" aria-hidden="true"></div>
 <div class="chapter-markers"></div>
 <div class="chapter-hud"><div><small class="street-time"></small><strong>Lungarno</strong></div><button data-st="menu" aria-label="Menu">☰</button></div>
 <div class="chapter-objective" aria-live="polite"></div><div class="chapter-guide" aria-hidden="true"></div><div class="chapter-cross" aria-hidden="true">·</div>
 <div class="chapter-action"><button data-st="interact">Interagisci</button></div>
 <div class="chapter-keyhint">W A S D · movimento &nbsp; ↑ ↓ ← → · visuale &nbsp; Spazio · azione</div>
 <div class="chapter-controls"><button data-st="lock">Mouse</button><button data-st="sound">Suono</button><button data-st="help">Comandi</button></div>
 <div class="chapter-joystick" aria-label="Joystick movimento"><span></span></div><div class="chapter-dialog-host"></div></main>`;
 const main=root.querySelector('main'),canvas=root.querySelector('canvas'),host=root.querySelector('.chapter-dialog-host');
 const guide=root.querySelector('.chapter-guide');
 const objective=root.querySelector('.chapter-objective'),clock=root.querySelector('.street-time'),markers=root.querySelector('.chapter-markers');
 const action=root.querySelector('[data-st="interact"]'),body=createLapoBody(main),stick=root.querySelector('.chapter-joystick');
 let renderer=null;try{renderer=apartmentRenderer(canvas,'/assets/','street');}catch(e){console.warn(e);}
 if(!renderer)modal='unsupported';
 const labels=new Map();
 function hud(){
  clock.textContent='CAPITOLO II · '+journeyTime(s);
  objective.innerHTML='<small>OBIETTIVO</small>'+(s.collecting?'Raccogli le arance. Guarda a terra e avvicinati.':!s.teresa||!s.nico?'Incontra Teresa e Nico lungo il fiume.': 'Raggiungi casa di Sara. Puoi osservare l’orologio lungo il percorso.');
 }
 function sync(){s.position={...p};save(s);hud();dirty=true;}
 function show(m){modal=m;keys.clear();joy={x:0,y:0};drag=null;if(document.pointerLockElement)document.exitPointerLock();dialog();}
 const button=(a,t)=>`<button data-st="${a}">${t}</button>`;
 function dialog(){
  if(!modal){host.innerHTML='';return;}
  let title='',text='',buttons='',photo='';
  if(modal==='intro'){title='A due passi';text='Sul Lungarno la neve si scioglie sulle pietre. Una donna perde la spesa. Più avanti, qualcuno aspetta davanti a un portone. Sara ti aspetta ancora.';buttons=button('close','Esplora il Lungarno');}
  else if(modal==='menu'){title='Pausa';text='Il percorso è salvato su questo dispositivo.';buttons=button('close','Riprendi')+button('home','Menu principale');}
  else if(modal==='help'){title='Esplora il Lungarno';text='WASD per camminare, frecce o trascinamento per guardarti intorno. Spazio o E per parlare. Su telefono usa il joystick e trascina la scena.';buttons=button('close','Continua');}
  else if(modal==='teresa'){
   title='Teresa';text='Una borsa si apre e tre arance rotolano verso di te. «Devo portare la cena a mio marito. Mi dai una mano?»';
   buttons=button('t_help','Raccogli le arance')+button('t_listen','Chiedi di suo marito')+button('t_film','Filma con il telefono')+button('t_pass','Prosegui');
  }else if(modal==='film'){
   title='Lo schermo';text='Nel video Teresa abbassa lo sguardo. «Preferirei che non mi riprendessi.» Puoi ancora riporre il telefono e aiutarla.';
   buttons=button('t_repair','Riponi e aiuta')+button('t_pass','Riponi e prosegui');
  }else if(modal==='nico'){
   title='Nico al portone';text='Nico stringe un sacchetto di dolci. «Il citofono non va e il mio telefono è scarico. Mia sorella mi aspetta di sopra.»';
   buttons=button('n_lend','Presta il telefono')+button('n_wait','Aspetta con lui')+button('n_pass','Continua da solo');
  }else if(modal==='vision'){
   title='Le lancette si fermano';text='Per un istante il Lungarno scompare. In una piazza futura un bambino porge a sua madre il disegno di un ponte. Lei guarda lo schermo.';
   photo='<img class="chapter-memory" src="/assets/scenes/futuro.jpg" alt="Un futuro possibile">';
   buttons=button('v_drawing','Guarda il disegno')+button('v_screens','Osserva gli schermi')+button('v_leave','Torna alla strada');
  }else if(modal==='sara'){
   title='La porta di Sara';text='Dall’interno arriva il rumore dei piatti. Il telefono vibra. Hai ancora tempo per chiamare Sara, bussare o restare nel feed.';
   buttons=button('e_call','Chiama Sara')+button('e_arrive','Bussa alla porta')+button('e_feed','Riapri il feed');
  }else if(modal==='ending'){
   const e=endingFor(s);title=e.title;text=e.text;photo=s.ending!=='feed'?'<img class="chapter-memory" src="/assets/feed/tavola.jpg" alt="La tavola di Natale">':'';
   buttons=button('home','Menu')+button('restart','Rigioca dall’inizio');
  }else{title='WebGL non disponibile';text='Per esplorare la strada serve WebGL.';buttons=button('home','Menu');}
  host.innerHTML=`<div class="chapter-shade"><section class="chapter-dialog" role="dialog" aria-modal="true" aria-label="${title}"><small>UNA VIGILIA A FIRENZE</small><h2>${title}</h2>${photo}<p>${text}</p><div class="chapter-buttons">${buttons}</div><div class="chapter-selecthint">Frecce per selezionare · Spazio per confermare</div></section></div>`;
  host.querySelector('button')?.focus({preventScroll:true});
 }
 function choose(kind,value){
  if(!applyChoice(s,kind,value))return;
  if(kind==='ending'){modal='ending';sync();dialog();return;}
  modal='';host.innerHTML='';sync();
  const messages={help:'Teresa raccoglie l’ultima arancia. «Grazie, buon Natale.»',listen:'Teresa racconta di suo marito e ritrova il sorriso.',repair:'Abbassi il telefono. Teresa accetta la tua mano.',lend:'Nico chiama sua sorella. Il portone si apre.',wait:'Resti con Nico finché sua sorella apre il portone.',pass:'Riprendi il cammino.'};
  if(kind==='teresa'||kind==='nico'){toast.textContent=messages[value]||'';toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.hidden=true,3200);}
 }
 const toast=document.createElement('div');toast.className='street-toast';toast.hidden=true;main.append(toast);let toastTimer=0;
 function interact(id){
  const t=streetTargets(s).find(t=>t.id===id);
  if(!t||Math.hypot(t.p[0]-p.x,t.p[2]-p.z)>t.range+.08)return;
  body.reach(.6,.5);
  if(id.startsWith('fruit')){s.fruit|=1<<Number(id.slice(5));if(s.fruit===7){s.collecting=false;choose('teresa','help');}else sync();return;}
  show(id);
 }
 function click(e){
  const b=e.target.closest('button');if(!b)return;const a=b.dataset.st;audio.unlock();audio.cue();
  if(b.dataset.target){interact(b.dataset.target);return;}
  if(a==='interact'){interact(selected);return;}
  if(a==='menu'||a==='help'){show(a);return;}
  if(a==='close'){show('');return;}
  if(a==='home'){sync();onHome();return;}
  if(a==='restart'){clearStreetSave();onRestart();return;}
  if(a==='sound'){audio.toggle().then(()=>b.textContent=audio.enabled?'Suono attivo':'Suono');return;}
  if(a==='lock'){try{canvas.requestPointerLock()?.catch(()=>show('help'));}catch{show('help');}return;}
  if(a==='t_help'){s.collecting=true;s.fruit=0;show('');sync();return;}
  if(a==='t_film'){show('film');return;}
  const choices={t_help:['teresa','help'],t_listen:['teresa','listen'],t_repair:['teresa','repair'],t_pass:['teresa','pass'],n_lend:['nico','lend'],n_wait:['nico','wait'],n_pass:['nico','pass'],v_drawing:['vision','drawing'],v_screens:['vision','screens'],v_leave:['vision','leave'],e_call:['ending','call'],e_arrive:['ending','arrive'],e_feed:['ending','feed']};
  if(choices[a])choose(...choices[a]);
 }
 function project(t,w,h){
  const [x,y,z]=t.p,rx=x-p.x,rz=z-p.z,side=rx*Math.cos(p.yaw)-rz*Math.sin(p.yaw),depth=rx*Math.sin(p.yaw)+rz*Math.cos(p.yaw);
  const up=(y-1.55)*Math.cos(p.pitch)-depth*Math.sin(p.pitch),d=depth*Math.cos(p.pitch)+(y-1.55)*Math.sin(p.pitch);
  if(d<.12)return null;
  return {x:w*(.5+side/(1.36*(w/h)*d)),y:h*(.5-up/(1.36*d)),dist:Math.hypot(rx,rz)};
 }
 function actors(){return [
  ...(!s.teresa?[{id:'teresa',x:-.75,z:6,heading:Math.PI,height:1.6}]:[]),
  ...(!s.nico?[{id:'nico',x:-.85,z:14,heading:Math.PI,height:1.78}]:[]),
  ...(completedStreet(s)?[{id:'sara',x:-2.75,z:27,heading:Math.PI,height:1.68}]:[])
 ];}
 function paint(t){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  renderer?.render(p,0,matchMedia('(prefers-reduced-motion: reduce)').matches?0:t/1000,actors(),s.collecting?(7&~s.fruit):0);
  let best='',score=Infinity;const list=streetTargets(s);
  for(const [id,el] of labels)if(!list.some(t=>t.id===id)){el.remove();labels.delete(id);}
  for(const target of list){
   let el=labels.get(target.id);if(!el){el=document.createElement('button');el.className='chapter-marker';el.textContent=target.label;el.dataset.target=target.id;markers.append(el);labels.set(target.id,el);}
   const q=project(target,w,h),visible=q&&q.dist<target.range+2&&q.x>30&&q.x<w-30&&q.y>80&&q.y<h-85;
   el.hidden=!visible;if(!visible)continue;
   el.style.left=q.x+'px';el.style.top=q.y+'px';el.disabled=q.dist>target.range;
   const a=Math.hypot((q.x-w/2)/h,(q.y-h/2)/h);
   if(q.dist<=target.range&&a<.25&&a<score){best=target.id;score=a;}
  }
  const next=streetNext(s,list,p);
  if(next){const g=directionHint(p,next);guide.textContent=g.near?'Vicino · '+next.label:g.direction+' '+next.label+' · '+Math.ceil(g.distance)+' m';}
  else guide.textContent='';
  selected=best;for(const [id,el] of labels)el.classList.toggle('active',id===best);
  action.disabled=!best;action.textContent=best?'Interagisci · '+list.find(t=>t.id===best).label:'Esplora il Lungarno';
 }
 function key(e){
  if(e.key==='Escape'){if(modal&&!['ending','unsupported'].includes(modal))show('');else if(!modal)show('menu');return;}
  const k=e.key.toLowerCase();
  if(modal){
   const controls=[...host.querySelectorAll('button')];
   if(k.startsWith('arrow')){e.preventDefault();const i=controls.indexOf(document.activeElement);controls[selectionIndex(controls.map(b=>b.getBoundingClientRect()),i,k)]?.focus();}return;
  }
  if(isActionKey(k)&&k===' '&&e.target.closest?.('button'))return;
  if(isActionKey(k)){e.preventDefault();if(!e.repeat)interact(selected);return;}
  if(isGameKey(k)){e.preventDefault();keys.add(k);if(!e.repeat){const m=keyboardMotion(new Set([k]));stepStreet(p,m.forward,m.side,.15);turnPlayer(p,m.yaw*.1,m.pitch*.08);dirty=true;}}
 }
 const up=e=>keys.delete(e.key.toLowerCase());
 function down(e){if(modal||e.target.closest('button,.chapter-joystick'))return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);}
 function move(e){if(lock){turnPlayer(p,e.movementX*.0025,-e.movementY*.0025);dirty=true;}else if(drag?.id===e.pointerId){turnPlayer(p,(e.clientX-drag.x)*.004,-(e.clientY-drag.y)*.004);drag.x=e.clientX;drag.y=e.clientY;dirty=true;}}
 const end=()=>{drag=null;},lockChange=()=>lock=document.pointerLockElement===canvas;
 function stickMove(e){if(e.pointerId!==stickId)return;const r=stick.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.36),y=(e.clientY-r.top-r.height/2)/(r.height*.36),m=Math.max(1,Math.hypot(x,y));joy={x:x/m,y:-y/m};stick.style.setProperty('--jx',joy.x*22+'px');stick.style.setProperty('--jy',-joy.y*22+'px');}
 function stickDown(e){stickId=e.pointerId;stick.setPointerCapture(e.pointerId);stickMove(e);}
 function stickEnd(){stickId=null;joy={x:0,y:0};stick.style.setProperty('--jx','0px');stick.style.setProperty('--jy','0px');}
 function blur(){keys.clear();end();stickEnd();sync();}
 function loop(t){
  if(!alive)return;const dt=Math.min(.05,(t-last)/1000||0);last=t;
  if(!modal){const m=keyboardMotion(keys),f=m.forward+joy.y,side=m.side+joy.x;
   if(f||side){const n=Math.max(1,Math.hypot(f,side));stepStreet(p,f/n,side/n,dt*1.7);dirty=true;}
   if(m.yaw||m.pitch){turnPlayer(p,m.yaw*dt*1.5,m.pitch*dt*1.2);dirty=true;}
   if(dirty&&t-saveAt>700){s.position={...p};save(s);saveAt=t;}
  }
  const moving=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(dirty||canvas.clientWidth!==canvas._lastW||canvas.clientHeight!==canvas._lastH||(!modal&&moving&&t%100<30)){
   canvas._lastW=canvas.clientWidth;canvas._lastH=canvas.clientHeight;paint(t);dirty=false;
  }
  body.update(p.pitch,!modal&&(keys.has('w')||keys.has('a')||keys.has('s')||keys.has('d')||Math.hypot(joy.x,joy.y)>.1),t/1000,!!modal);
  raf=requestAnimationFrame(loop);
 }
 main.addEventListener('click',click);main.addEventListener('pointerdown',down);
 window.addEventListener('pointermove',move);window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);
 window.addEventListener('keydown',key);window.addEventListener('keyup',up);window.addEventListener('blur',blur);
 document.addEventListener('pointerlockchange',lockChange);
 stick.addEventListener('pointerdown',stickDown);stick.addEventListener('pointermove',stickMove);stick.addEventListener('pointerup',stickEnd);stick.addEventListener('pointercancel',stickEnd);
 if(renderer)renderer.onReady=()=>dirty=true;
 hud();dialog();save(s);raf=requestAnimationFrame(loop);
 return ()=>{alive=false;clearTimeout(toastTimer);cancelAnimationFrame(raf);sync();body.destroy();audio.dispose();renderer?.destroy();
  if(document.pointerLockElement===canvas)document.exitPointerLock();
  main.removeEventListener('click',click);main.removeEventListener('pointerdown',down);window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',end);
  window.removeEventListener('keydown',key);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);document.removeEventListener('pointerlockchange',lockChange);
  stick.removeEventListener('pointerdown',stickDown);stick.removeEventListener('pointermove',stickMove);stick.removeEventListener('pointerup',stickEnd);stick.removeEventListener('pointercancel',stickEnd);
 };
}
