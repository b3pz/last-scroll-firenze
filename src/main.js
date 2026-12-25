import {createWorld} from './world.js';
const posts=[
 ['@firenze.luci','Firenze sotto le luci','Una notte da ricordare.','street'],
 ['@insieme.ora','Una cena per tutti','Una raccolta per chi trascorre il Natale da solo.','casa'],
 ['@street.firenze','Una sera sul Lungarno','Guarda cosa succede in centro.','street'],
 ['@casa.di.sara','Tutti a tavola','Ti aspettiamo, Lapo. ❤️','casa']
];
const initial=()=>({screen:'intro',location:'casa',phone:false,index:0,likes:new Set(),helped:false,listened:false,called:false,seenMemory:false,seenRiver:false});
let state=initial(),world=null;
let camera={turn:0,pitch:0,distance:0};
const root=document.querySelector('#app');
function resetCamera(){camera={turn:0,pitch:0,distance:0};}
function render(){
 world?.destroy();world=null;
 const s=state;
 if(s.screen==='intro'){
  root.innerHTML=`<main class="cover"><div class="veil"></div><section class="title"><small>FIRENZE · VIGILIA DI NATALE</small><h1>L’ultimo<br><i>scroll</i></h1><p>Una notte negli occhi di Lapo.</p><button data-act="start">Entra nella storia →</button><em>Prototipo giocabile · Capitolo 1</em></section></main>`;
  return;
 }
 if(s.screen==='end'){
  root.innerHTML=`<main class="cover"><div class="veil"></div><section class="panel centered"><small>FINE DEL CAPITOLO</small><h2>${s.called?'«Arrivo. Eccomi.»':s.helped?'Una mano, vicino a casa.':'Un altro istante scivola via.'}</h2><p>${s.called?'Dall’altra parte Sara sorride. La cena può aspettare qualche minuto.':s.helped?'La donna riprende la strada di casa con le sue borse.':'La città continua a vivere fuori dallo schermo.'}</p><button data-act="reset">Ricomincia</button></section></main>`;return;
 }
 root.innerHTML=`<main class="world"><canvas aria-label="Scena illustrata esplorabile"></canvas><div class="markers"></div>
 <div class="topbar"><div><small>L’ULTIMO SCROLL</small><strong>${s.location==='casa'?'Casa di Lapo':'Lungarno · Firenze'}</strong></div><button data-act="open">▣ Telefono</button></div>
 <div class="bottom"><p>Trascina per guardarti intorno · Tocca i punti per interagire</p><div class="controls"><button data-act="left" aria-label="Guarda a sinistra">←</button><button data-act="right" aria-label="Guarda a destra">→</button><button data-act="forward">Avanti ↑</button><button data-act="back">Indietro ↓</button></div></div>
 </main>`;
 world=createWorld(root.querySelector('canvas'),root.querySelector('.markers'),s.location,action,camera);
 if(s.phone)showPhone();
 if(s.modal)showModal();
}
function showPhone(){
 const s=state,p=posts[s.index];
 const overlay=document.createElement('div');overlay.className='overlay';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-label','Telefono');
 overlay.innerHTML=`<div class="phone"><header><b>VISTA</b><span>23:47</span></header>
 <article><div class="postart" style="background-image:url('/assets/${p[3]==='casa'?'casa':'firenze'}.png')"></div><div class="posttext"><small>${p[0]}</small><h2>${p[1]}</h2><p>${p[2]}</p></div></article>
 <footer><button data-act="like" aria-label="Mi piace">${s.likes.has(s.index)?'♥':'♡'}</button><button data-act="next">Scorri ↑</button><button data-act="message">Messaggi</button></footer>
 <button class="closephone" data-act="close">Abbassa il telefono</button></div>`;
 root.append(overlay);
 let y=null;
 overlay.addEventListener('touchstart',e=>y=e.touches[0].clientY,{passive:true});
 overlay.addEventListener('touchend',e=>{if(y!==null&&y-e.changedTouches[0].clientY>45)action('next');y=null;});
 overlay.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>20&&Date.now()-lastWheel>500){lastWheel=Date.now();action('next');}},{passive:true});
}
let lastWheel=0;
function showModal(){
 const type=state.modal;
 const content={
 memory:['La foto','Sara e Lapo ridono davanti a un albero storto. La voce di suo padre torna per un istante.',[['backworld','Torna alla stanza'],['exit','Esci in strada']]],
 woman:['La donna','«Mi sono cadute le arance. Mio marito mi aspetta per cena.»', [['help','Raccogli le arance'],['listen','Chiedi come sta'],['backworld','Prosegui']]],
 helped:['Un piccolo gesto','«Grazie, figliolo. Buon Natale anche a te.» La donna riprende le borse.',[['backworld','Continua'],['call','Chiama Sara']]],
 listened:['Una voce','«È una serata lunga. Ma a casa mi aspettano.» La donna ti sorride.',[['help','Aiuta con le borse'],['backworld','Continua']]],
 river:['L’Arno','Le luci di Ponte Vecchio tremano sull’acqua. Per un momento senti il vento.',[['backworld','Resta nella scena'],['call','Chiama Sara']]],
 message:['Sara · tua sorella','«Se vuoi, siamo ancora tutti qui. Ti aspettiamo.»',[['call','Chiama Sara'],['heart','Invia un cuore'],['close','Abbassa il telefono']]],
 heart:['Messaggio inviato','Sara risponde «Ti voglio bene».', [['close','Abbassa il telefono'],['call','Chiamala']]],
 call:['Sara risponde','«Lapo? Sei vicino?»', [['finish','«Arrivo. Eccomi.»'],['backworld','Resta ancora fuori']]]
 }[type];
 if(!content)return;
 const overlay=document.createElement('div');overlay.className='overlay modal';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
 overlay.innerHTML=`<section class="panel"><small>VIGILIA DI NATALE</small><h2>${content[0]}</h2><p>${content[1]}</p><div class="choices">${content[2].map(([id,label])=>`<button data-act="${id}">${label}</button>`).join('')}</div></section>`;
 root.append(overlay);
}
function action(a){
 const s=state;
 if(['forward','back','left','right'].includes(a)){world?.control(a);return;}
 if(a==='reset'){state=initial();resetCamera();}
 else if(a==='start'){s.screen='world';s.phone=true;}
 else if(a==='open')s.phone=true;
 else if(a==='close'){s.phone=false;s.modal=null;}
 else if(a==='next'){s.index=(s.index+1)%posts.length;}
 else if(a==='like'){s.likes.has(s.index)?s.likes.delete(s.index):s.likes.add(s.index);}
 else if(a==='exit'){s.location='street';s.phone=false;s.modal=null;resetCamera();}
 else if(a==='backworld'){s.modal=null;s.phone=false;}
 else if(a==='memory'){s.seenMemory=true;s.modal='memory';}
 else if(a==='river'){s.seenRiver=true;s.modal='river';}
 else if(a==='woman')s.modal='woman';
 else if(a==='help'){s.helped=true;s.modal='helped';}
 else if(a==='listen'){s.listened=true;s.modal='listened';}
 else if(a==='message'||a==='heart'||a==='call'){s.phone=false;s.modal=a;}
 else if(a==='finish'){s.called=true;s.modal=null;s.screen='end';}
 render();
}
root.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)action(b.dataset.act);});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&(state.phone||state.modal)){state.phone=false;state.modal=null;render();}});
render();
