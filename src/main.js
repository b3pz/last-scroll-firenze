import {story,chapters,getEnding} from './story.js?v=15';
import {assets} from './assets.js?v=15';
import {phoneMarkup,posts} from './phone.js?v=15';
import {createAudio} from './audio.js?v=15';
import {animatedArt} from './animation.js?v=15';
const root=document.querySelector('#app'),sound=createAudio(),key='ultimo-scroll-cinema-v1';
const fresh=()=>({node:'start',flags:[],trail:[],index:0,likes:[],progress:[],previous:''});
let carrying='',game=fresh(),mode='intro',modal='',phoneView='feed',selected=-1,notice='',galleryGroup='all';
let saved=null;
try{const d=JSON.parse(localStorage.getItem(key));if(d&&story[d.node]&&Array.isArray(d.trail))saved=d;}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(game));saved=structuredClone(game);}catch{}}
function flag(f){if(!game.flags.includes(f))game.flags.push(f);}
function go(to,flags=[]){
 if(!story[to])return;
 game.trail.push({node:game.node,flags:[...game.flags],progress:[...game.progress],previous:game.previous});
 game.previous=game.node;game.node=to;flags.forEach(flag);game.progress=[];carrying='';modal='';notice='';mode='play';save();sound.cue('chapter');render();
}
function back(){
 const p=game.trail.pop();if(!p)return;
 Object.assign(game,p);carrying='';modal='';notice='';mode='play';save();render();
}
const scenes={casa:'scenes/casa.jpg',cucina:'scenes/cucina.jpg',lungarno:'scenes/lungarno.jpg',portone:'scenes/portone.jpg',arance:'scenes/arance.jpg',futuro:'scenes/futuro.jpg'};
const focus={wide:'50% 50%',table:'84% 61%',window:'85% 30%',teresa:'32% 75%',nico:'49% 66%'};
const actors={nico:'characters/nico.png',dialNico:'characters/nico.png',call:'characters/nico.png',wait:'characters/nico.png'};
const callActions=['dialNico','dialSara'];
const tasks={
 bridge:[['base','Base'],['archi','Archi'],['corrimano','Corrimano']],
 fruit:[['arancia1','Arancia 1'],['arancia2','Arancia 2'],['arancia3','Arancia 3']],
 observe:[['mother','La madre'],['child','Il disegno'],['clock','L’orologio']]
};
function taskDone(n){return !tasks[n.action]||game.progress.length===tasks[n.action].length;}
function taskMarkup(n){
 if(n.action==='observe')return '';
 if(n.action==='fruit'){
  const positions=[[42,57],[61,50],[55,69]];
  return `<section class="task"><small>RACCOLTA · ${game.progress.length}/3</small>
  <div class="fruit-picture">${tasks.fruit.map(([id,label],i)=>game.progress.includes(id)?'':
   `<button class="fruit-hit ${carrying===id?'selected':''}" data-carry="${id}" draggable="true" style="left:${positions[i][0]}%;top:${positions[i][1]}%" aria-label="${label}">${i+1}</button>`).join('')}
   <button class="bag-hit" data-act="bag" aria-label="Metti nella borsa">Borsa</button></div>
  <p class="feedback" aria-live="polite">${taskDone(n)?'Tutte le arance sono nella borsa.':carrying?'Ora tocca la borsa.':'Trascina un’arancia nella borsa oppure selezionala e tocca Borsa.'}</p></section>`;
 }
 const items=tasks[n.action];if(!items)return '';
 const bridge=n.action==='bridge';
 const ordered=bridge?[items[1],items[2],items[0]]:items;
 return `<section class="task"><small>${bridge?'MONTAGGIO':'RACCOLTA'}</small>
 <div class="task-slots" aria-label="Pezzi raccolti">${items.map(([id,label],i)=>`<span>${game.progress.includes(id)?label:'○'}</span>`).join('')}</div>
 <div class="choices">${ordered.map(([id,label])=>`<button class="secondary" data-piece="${id}" draggable="true" ${game.progress.includes(id)?'disabled':''}>${label}</button>`).join('')}</div>
 <p class="feedback" aria-live="polite">${notice|| (taskDone(n)?'Fatto. Puoi proseguire.':'Tocca un pezzo per raccoglierlo.')}</p></section>`;
}
function piece(id){
 const n=story[game.node],items=tasks[n.action];if(!items||game.progress.includes(id)||!items.some(x=>x[0]===id))return;
 if(n.action==='observe'){game.progress.push(id);const descriptions={mother:'La madre guarda lo schermo. Il bambino le è accanto.',child:'Il bambino tiene in alto un ponte disegnato su un foglio.',clock:'Le lancette si avvicinano alla mezzanotte.'};notice=descriptions[id];if(taskDone(n))flag('observed');save();render();return;}
 if(n.action==='bridge'&&items[game.progress.length]?.[0]!==id){notice='Serve prima il pezzo precedente. Segui l’ordine indicato da papà.';}
 else{game.progress.push(id);notice=taskDone(n)?'Fatto. Puoi proseguire.':'Pezzo raccolto.';if(taskDone(n))flag(n.action==='bridge'?'bridge':n.action==='observe'?'observed':'helped');save();sound.cue('tap');}
 render();
}
function phone(view='feed'){modal='phone';phoneView=view;notice='';render();}
function closeModal(){modal='';notice='';render();}
function phonePanel(){
 if(phoneView==='feed'||phoneView==='chat')return phoneMarkup(game,phoneView);
 const video=phoneView==='video',reply=phoneView==='reply';
 if(callActions.includes(phoneView)){
  const nico=phoneView==='dialNico',connected=game.flags.includes(phoneView);
  return `<div class="overlay phone-overlay"><section class="phone" role="dialog" aria-modal="true" aria-label="Chiamata">
  <header><strong>VISTA</strong><span>Chiamata</span><button class="closephone" data-act="closePhone" aria-label="Chiudi telefono">✕</button></header>
  <article class="phone-chat"><small>${nico?'SORELLA DI NICO':'SARA'}</small><p>${connected?(nico?'«Nico? Sei giù? Aspetta, ti apro subito.»':'«Lapo! Ti tengo ancora il posto. Vieni, la cena è pronta.»'):'Pronto per chiamare.'}</p></article>
  <footer><button data-act="${connected?'closePhone':'connectCall'}">${connected?'Termina chiamata':'Chiama'}</button></footer></section></div>`;
 }
 return `<div class="overlay phone-overlay"><section class="phone" role="dialog" aria-modal="true" aria-label="Telefono di Lapo">
 <header><strong>VISTA</strong><span>${chapters[story[game.node].ch].time}</span><button class="closephone" data-act="closePhone" aria-label="Chiudi telefono">✕</button></header>
 ${video?`<article class="phone-post cinematic-video" style="background-image:url('/assets/scenes/casa.jpg')"><div class="posttext"><small>ACCOUNT SCONOSCIUTO</small><h2>Un video di te</h2><p>La ripresa mostra la stanza da un punto impossibile.</p></div></article>
 <footer><button data-act="notification">Apri notifica →</button></footer>`:
 reply?`<article class="phone-chat"><small>SARA · CHAT</small><p>Ti tengo il posto. A che ora arrivi?</p><p>Scegli cosa inviare.</p></article><footer class="reply-actions"><button data-act="answer">Arrivo, scusa l’attesa</button><button data-act="heart">Invia ❤️</button></footer>`:
 `<article class="phone-chat"><small>NOTIFICA · ACCOUNT SCONOSCIUTO</small><p>Ti restano tredici minuti prima di mezzanotte. Guarda quello che rischi di perdere.</p></article><footer><button data-act="readNotification">Torna alla stanza →</button></footer>`}
 </section></div>`;
}
function observationPanel(){
 const points=[['mother',81,38,'La madre','La madre guarda lo schermo. Il bambino le è accanto.'],['child',65,60,'Il disegno','Il bambino tiene in alto un ponte disegnato su un foglio.'],['clock',45,21,'L’orologio','Le lancette si avvicinano alla mezzanotte.']];
 return `<div class="overlay phone-overlay"><section class="panel observation" role="dialog" aria-modal="true" aria-label="Osserva la piazza">
 <header><h2>Osserva la piazza</h2><button data-act="closePhone" aria-label="Chiudi osservazione">✕</button></header>
 <div class="observation-picture">${points.map(([id,x,y,label])=>`<button data-piece="${id}" style="left:${x}%;top:${y}%" aria-label="${label}" ${game.progress.includes(id)?'disabled':''}>${game.progress.includes(id)?'✓':'+'}</button>`).join('')}</div>
 <p aria-live="polite">${notice||'Tocca i tre punti per osservarli.'}</p>
 <footer><button data-act="closePhone">Torna alla scena · ${game.progress.length}/3</button></footer></section></div>`;
}
function render(){
 if(mode==='intro'){
 root.innerHTML=`<main class="cover"><div class="veil"></div><section class="title"><small>FIRENZE · VIGILIA DI NATALE</small><h1>L’ultimo<br><i>scroll</i></h1><p>Una notte per scegliere dove mettere la propria attenzione.</p><div class="choices"><button data-act="start">Inizia la storia →</button>${saved&&saved.node!=='end'?'<button class="secondary" data-act="resume">Riprendi</button>':''}<button class="secondary" data-act="gallery">Galleria</button></div><em>5 capitoli · avventura cinematografica</em></section></main>`;return;
 }
 if(mode==='gallery'){
 const groups=[['all','Tutto'],['sprites','Pose'],['characters','Personaggi'],['objects','Oggetti'],['scenes','Scenari'],['photos','Foto']];
 root.innerHTML=`<main class="gallery"><header><h1>Galleria</h1><button data-act="home">Torna</button></header>
 <nav class="gallery-filters" aria-label="Categorie">${groups.map(([id,label])=>`<button data-group="${id}" aria-pressed="${galleryGroup===id}">${label}</button>`).join('')}</nav>
 <div class="assetgrid">${assets.filter(a=>a.category!=='animations'&&(galleryGroup==='all'||a.category===galleryGroup)).map(a=>`<button class="assetcard" data-asset="${assets.indexOf(a)}"><img loading="lazy" src="${a.path}" alt=""/><span>${a.name}</span></button>`).join('')}</div></main>`;
 if(selected>=0){const a=assets[selected];root.insertAdjacentHTML('beforeend',`<div class="overlay modal"><section class="panel assetzoom"><h2>${a.name}</h2><img src="${a.path}" alt=""/><button data-act="closeAsset">Chiudi</button></section></div>`);}return;
 }
 const n=story[game.node];sound.setScene(['lungarno','portone','futuro'].includes(n.scene)?'firenze':n.scene==='cucina'?'ricordo':'casa');
 if(game.node==='end'){
 const end=getEnding(game.flags,game.previous);
 root.innerHTML=`<main class="cover"><div class="veil"></div><section class="panel centered"><small>FINALE</small><h1>${end.title}</h1><p>${end.text}</p><div class="choices"><button data-act="restart">Ricomincia</button><button class="secondary" data-act="finalChoice">Rivedi la scelta finale</button></div></section></main>`;return;
 }
 const ch=chapters[n.ch],actor=actors[game.node],done=taskDone(n);
 root.innerHTML=`<main class="cinema" ${modal?'inert':''} style="--scene:url('/assets/${scenes[n.scene]}');--focus:${focus[n.focus]||focus.wide}">
 <div class="cinema-bg ${n.focus!=='wide'?'focused':''}"></div>
 ${['teresa','talk','film'].includes(game.node)?animatedArt('animations/teresa.png','cinema-actor '+(game.node==='teresa'?'arrival':'paused')):actor?`<img class="cinema-actor" src="/assets/${actor}" alt="" aria-hidden="true"/>`:''}
 <div class="cinema-shade"></div>
 <header class="cinema-head"><div><small>CAPITOLO ${n.ch+1} / 5 · ${ch.time}</small><strong>${ch.title}</strong></div><button class="phone-trigger" data-act="phone">▣ Telefono</button></header>
 <section class="cinema-panel"><div class="objective"><small>OBIETTIVO</small> ${ch.goal}</div>
 <h1>${n.title}</h1><p class="scene-text">${n.text}</p>
 ${taskMarkup(n)}
 ${n.hint&&!tasks[n.action]? `<p class="hint">${n.hint}</p>`:''}
 <div class="choices">
 ${n.action==='video'&&!game.flags.includes('notification')?'<button data-act="video">Apri la notifica</button>':''}
 ${n.action==='reply'?'<button data-act="reply">Apri la chat</button>':''}
 ${n.action==='streetphone'?'<button data-act="phone">Apri Vista</button>':''}
 ${n.action==='observe'?`<button data-act="observe">Osserva la piazza · ${game.progress.length}/3</button>`:''}
 ${callActions.includes(n.action)?`<button data-act="dial">${game.flags.includes(n.action)?'Riapri chiamata':'Apri chiamata'}</button>`:''}
 ${n.choices.map((c,i)=>`<button data-choice="${i}" ${(!done||(callActions.includes(n.action)&&!game.flags.includes(n.action))||(n.action==='video'&&!game.flags.includes('notification'))||(n.action==='reply'&&!game.flags.includes('answered')))?'disabled':''} class="${i?'secondary':''}">${c.label}</button>`).join('')}
 </div></section>
 <nav class="cinema-nav"><button data-act="back" ${game.trail.length?'':'disabled'}>← Scelta precedente</button><div class="choices"><button data-act="sound">♫ ${sound.enabled?'Suono attivo':'Suono'}</button><button data-act="home">Menu</button></div></nav></main>`;
 if(modal==='phone')root.insertAdjacentHTML('beforeend',phonePanel());
 if(modal==='observe')root.insertAdjacentHTML('beforeend',observationPanel());
 if(modal==='sound')root.insertAdjacentHTML('beforeend',`<div class="overlay modal"><section class="panel"><h2>Suono</h2><button data-act="toggleSound">${sound.enabled?'Disattiva':'Attiva'} audio</button> <button data-act="closePhone">Chiudi</button></section></div>`);
}
function act(a){
 if(a==='start'||a==='restart'){carrying='';game=fresh();mode='play';modal='';save();render();return;}
 if(a==='resume'&&saved){game=structuredClone(saved);mode='play';render();return;}
 if(a==='home'){mode='intro';modal='';render();return;}
 if(a==='gallery'){mode='gallery';selected=-1;galleryGroup='all';render();return;}
 if(a==='closeAsset'){selected=-1;render();return;}
 if(a==='back'){back();return;}
 if(a==='finalChoice'){while(game.node!=='return'&&game.trail.length){const p=game.trail.pop();Object.assign(game,p);}modal='';save();render();return;}
 if(a==='bag'){if(carrying){const id=carrying;carrying='';piece(id);}return;}
 if(a==='dial'){phone(story[game.node].action);return;}
 if(a==='connectCall'){flag(phoneView);save();render();return;}
 if(a==='observe'){modal='observe';notice='';render();return;}
 if(a==='phone'){phone('feed');return;}
 if(a==='video'){phone('video');return;}
 if(a==='reply'){phone('reply');return;}
 if(a==='notification'){phone('notification');return;}
 if(a==='readNotification'){flag('notification');save();closeModal();return;}
 if(a==='answer'||a==='heart'){flag('answered');flag(a==='answer'?'replied':'heart');save();closeModal();return;}
 if(a==='closePhone'){closeModal();return;}
 if(a==='feedTab'||a==='chatTab'){phone(a==='feedTab'?'feed':'chat');return;}
 if(a==='scroll'){game.index=(game.index+1)%posts.length;save();render();return;}
 if(a==='like'){game.likes.includes(game.index)?game.likes=game.likes.filter(x=>x!==game.index):game.likes.push(game.index);save();render();return;}
 if(a==='sound'){modal='sound';render();return;}
 if(a==='toggleSound'){sound.toggle().then(render);return;}
}
root.addEventListener('click',e=>{
 sound.unlock();
 const group=e.target.closest('[data-group]');if(group){galleryGroup=group.dataset.group;selected=-1;render();return;}
 const fruit=e.target.closest('[data-carry]');if(fruit){carrying=fruit.dataset.carry;render();return;}
 const p=e.target.closest('[data-piece]');if(p){piece(p.dataset.piece);return;}
 const a=e.target.closest('[data-asset]');if(a){selected=Number(a.dataset.asset);render();return;}
 const c=e.target.closest('[data-choice]');if(c){const n=story[game.node],v=n.choices[Number(c.dataset.choice)];if(!v||!taskDone(n))return;
 if(n.action==='video'&&!game.flags.includes('notification')||n.action==='reply'&&!game.flags.includes('answered')||callActions.includes(n.action)&&!game.flags.includes(n.action))return;
 if(game.node==='start'){go(v.to,v.flags);phone('video');}else go(v.to,v.flags);return;}
 const b=e.target.closest('[data-act]');if(b)act(b.dataset.act);
});
root.addEventListener('dragstart',e=>{const p=e.target.closest('[data-piece],[data-carry]');if(p)e.dataTransfer.setData('text/plain',p.dataset.piece||p.dataset.carry);});
root.addEventListener('dragover',e=>{if(e.target.closest('.task-slots,.bag-hit'))e.preventDefault();});
root.addEventListener('drop',e=>{if(e.target.closest('.task-slots,.bag-hit')){e.preventDefault();carrying='';piece(e.dataTransfer.getData('text/plain'));}});
let touchY=null;
root.addEventListener('touchstart',e=>{if(e.target.closest('.phone-post'))touchY=e.touches[0].clientY;},{passive:true});
root.addEventListener('touchend',e=>{if(touchY!==null&&touchY-e.changedTouches[0].clientY>45)act('scroll');touchY=null;},{passive:true});
window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(modal)closeModal();else if(mode==='gallery')act('home');}});
render();
