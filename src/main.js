import './style.css';
const posts = [
 ['@firenze.luci','La città sotto le luci ✨','Una notte da ricordare.'],
 ['@insieme.ora','Una cena per tutti','Una raccolta per chi trascorre il Natale da solo.'],
 ['@street.firenze','Una sera sul Lungarno','Guarda cosa succede in centro.'],
 ['@casa.di.sara','Tutti a tavola','Ti aspettiamo ❤️']
];
let state={screen:'intro',index:0,likes:new Set(),seen:false,helped:false,called:false};
const root=document.querySelector('#app');
function render(){
 const s=state;
 if(s.screen==='intro'){
 root.innerHTML=`<main class="scene intro"><div class="shade"></div><section class="title"><small>FIRENZE · VIGILIA DI NATALE</small><h1>L’ultimo<br><i>scroll</i></h1><p>Una storia da vivere, una notte da attraversare.</p><button data-act="phone">Inizia l’esperienza →</button><em>Prototipo · Capitolo 1</em></section></main>`;
 }else if(s.screen==='phone'){
 const p=posts[s.index];
 root.innerHTML=`<main class="scene"><div class="shade"></div><div class="phone"><header><b>VISTA</b><span>23:47</span></header><article><div class="postart" style="background-position:${25+s.index*17}% center"></div><div class="posttext"><small>${p[0]}</small><h2>${p[1]}</h2><p>${p[2]}</p></div></article><footer><button data-act="like" aria-label="Mi piace">${s.likes.has(s.index)?'♥':'♡'}</button><button data-act="next">Scorri ↑</button><button data-act="lower">Abbassa il telefono</button></footer></div><aside>Trascina verso l’alto per scorrere</aside></main>`;
 let start=null; const phone=root.querySelector('.phone');
 phone.addEventListener('touchstart',e=>start=e.touches[0].clientY,{passive:true});
 phone.addEventListener('touchend',e=>{if(start!==null&&start-e.changedTouches[0].clientY>45)action('next');start=null;});
 }else if(s.screen==='street'){
 root.innerHTML=`<main class="scene street"><div class="shade"></div><div class="person"></div><div class="hud"><small>LUNGARNO · 23:47</small><h2>Una voce vicino a te</h2><p>«Scusa… mi dai una mano con queste borse?»</p><div class="actions"><button data-act="help">Avvicinati e aiuta</button><button data-act="listen">Ascolta</button><button data-act="phone">Riprendi il telefono</button></div></div></main>`;
 }else if(s.screen==='dialog'){
 root.innerHTML=`<main class="scene"><div class="shade"></div><section class="dialog"><small>LA DONNA</small><h2>${s.helped?'«Grazie. Mio marito mi aspetta a casa.»':'«Sono quasi arrivata. Mi sono cadute tutte le arance.»'}</h2><p>Il telefono vibra. È Sara, tua sorella.</p><button data-act="call">Chiama Sara</button><button data-act="phone">Torna al telefono</button></section></main>`;
 }else{
 root.innerHTML=`<main class="scene"><div class="shade"></div><section class="dialog"><small>FINE DEL PROTOTIPO</small><h2>${s.called?'«Arrivo. Eccomi.»':'Un altro istante scivola via.'}</h2><p>${s.called?'Sara ti aspetta a tavola.':'La città continua a vivere fuori dallo schermo.'}</p><button data-act="reset">Ricomincia</button></section></main>`;
 }
}
function action(a){
 if(a==='reset')state={screen:'intro',index:0,likes:new Set(),seen:false,helped:false,called:false};
 else if(a==='phone')state.screen='phone';
 else if(a==='next')state.index=(state.index+1)%posts.length;
 else if(a==='like'){state.likes.has(state.index)?state.likes.delete(state.index):state.likes.add(state.index);}
 else if(a==='lower'){state.screen='street';state.seen=true;}
 else if(a==='help'||a==='listen'){state.helped=a==='help';state.screen='dialog';}
 else if(a==='call'){state.called=true;state.screen='end';}
 render();
}
root.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)action(b.dataset.act);});
render();
