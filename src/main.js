import {createWorld} from './world.js?v=3';
import {story,chapters,getEnding} from './story.js?v=3';
import {createAudio} from './audio.js?v=3';
const sound=createAudio();
const posts=[
 ['@firenze.luci','Firenze sotto le luci','Una notte da ricordare.','firenze'],
 ['@insieme.ora','Una cena per tutti','Una raccolta per chi trascorre il Natale da solo.','casa'],
 ['@street.firenze','Una sera sul Lungarno','Guarda cosa succede in centro.','firenze'],
 ['@casa.di.sara','Tutti a tavola','Ti aspettiamo, Lapo. ❤️','casa'],
 ['@firenze.oggi','La tua strada','Un momento sul Lungarno.','firenze']
];
const key='ultimo-scroll-v2';
const fresh=()=>({node:'start',flags:[],trail:[],index:0,likes:[],visited:[],previous:''});
let game=fresh(),mode='intro',world=null,detail='',camera={turn:0,pitch:0,distance:0};
const root=document.querySelector('#app');
let saved=null;
try{const data=JSON.parse(localStorage.getItem(key));if(data&&story[data.node]&&Array.isArray(data.flags)&&Array.isArray(data.trail))saved=data;}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(game));saved=structuredClone(game);}catch{}}
function resetCamera(){camera={turn:0,pitch:0,distance:0};}
function destroy(){world?.destroy();world=null;}
function go(to,flags=[]){
 if(!story[to])return;
 game.trail.push({node:game.node,flags:[...game.flags],previous:game.previous,visited:[...game.visited]});
 sound.cue('chapter');game.previous=game.node;game.node=to;game.flags=[...new Set([...game.flags,...flags])];
 mode='story';detail='';resetCamera();save();render();
}
function render(){
 destroy();
 if(mode==='intro'){
  root.innerHTML=`<main class="cover"><div class="veil"></div><section class="title"><small>FIRENZE · VIGILIA DI NATALE</small><h1>L’ultimo<br><i>scroll</i></h1><p>Una notte negli occhi di Lapo.</p><div class="choices"><button data-act="start">Entra nella storia →</button>${saved&&saved.node!=='end'?'<button class="secondary" data-act="resume">Riprendi</button>':''}</div><em>Avventura narrativa · 5 capitoli</em></section></main>`;return;
 }
 const n=story[game.node];
 sound.setScene(n.place);
 if(mode==='world'){
  root.innerHTML=`<main class="world"><canvas aria-label="Scena illustrata esplorabile"></canvas><div class="markers"></div>
  <div class="topbar"><div><small>${chapters[n.chapter]}</small><strong>${n.location}</strong></div><button data-act="backStory">Torna alla storia</button></div>
  <div class="bottom"><p>Trascina per guardarti intorno · Tocca i punti</p><div class="controls"><button data-act="left" aria-label="Guarda a sinistra">←</button><button data-act="right" aria-label="Guarda a destra">→</button><button data-act="forward">Avanti ↑</button><button data-act="back">Indietro ↓</button></div></div></main>`;
  world=createWorld(root.querySelector('canvas'),root.querySelector('.markers'),n.world||'casa',id=>{detail=id;render();},camera,n.explore);
  if(detail){
   const el=document.createElement('div');el.className='overlay modal';el.setAttribute('role','dialog');
   el.innerHTML=`<section class="panel"><small>OSSERVA</small><h2>${n.explore.find(p=>p[0]===detail)?.[3]||''}</h2><p>${n.details[detail]||''}</p><button data-act="closeDetail">Continua a guardare</button></section>`;root.append(el);
  }
  return;
 }
 if(game.node==='end'){
  const ending=getEnding(game.flags,game.previous);
  root.innerHTML=`<main class="cover" style="--scene:url('/assets/casa.png')"><div class="veil"></div><section class="panel centered"><small>FINALE</small><h2>${ending.title}</h2><p>${ending.text}</p><div class="choices"><button data-act="restart">Ricomincia</button><button class="secondary" data-act="rewind">Torna alla scelta</button></div></section></main>`;return;
 }
 const feed=n.feed?posts[game.index]:null;
 root.innerHTML=`<main class="story" style="--scene:url('/assets/${n.place}.png')">
 <div class="storyshade"></div>
 <header class="chapter"><span>CAPITOLO ${n.chapter+1} / 5</span><strong>${chapters[n.chapter]}</strong></header>
 <section class="narration ${feed?'with-feed':''}">
 ${feed?`<div class="feedcard"><div class="feedimage" style="background-image:url('/assets/${feed[3]}.png')"></div><div><small>${feed[0]}</small><h3>${feed[1]}</h3><p>${feed[2]}</p><div class="choices"><button data-act="like" aria-label="Mi piace">${game.likes.includes(game.index)?'♥':'♡'}</button><button data-act="scroll">Scorri ↑</button></div></div></div>`:''}
 <small>${n.speaker}</small><h1>${n.title}</h1><p>${n.text}</p>
 <div class="choices">${n.explore?'<button class="secondary" data-act="explore">Esplora la scena</button>':''}
 ${n.choices.map((c,i)=>`<button data-choice="${i}">${c.label}</button>`).join('')}</div>
 </section>
 <nav class="storynav"><button data-act="rewind" ${game.trail.length?'':'disabled'}>← Scelta precedente</button><div class="choices"><button data-act="sound">♫ Suono ${sound.enabled?'· attivo':'· off'}</button><button data-act="home">Menu</button></div></nav>
 </main>`;
}
function soundPanel(){
 const el=document.createElement('div');el.className='overlay modal';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Impostazioni audio');
 el.innerHTML=`<section class="panel"><small>ATMOSFERA</small><h2>Suono</h2><p>Ambiente e piccoli effetti della scena.</p>
 <div class="choices"><button data-act="toggleSound">${sound.enabled?'Disattiva audio':'Attiva audio'}</button></div>
 <label class="volume">Volume <input type="range" min="0" max="100" value="${Math.round(sound.volume*100)}" aria-label="Volume"/></label>
 <button class="secondary" data-act="closeSound">Chiudi</button></section>`;
 root.append(el);
 el.querySelector('input').addEventListener('input',e=>sound.setVolume(Number(e.target.value)/100));
}
function action(a){
 if(a==='sound'){soundPanel();return;}
 if(a==='closeSound'){root.querySelector('.modal')?.remove();render();return;}
 if(a==='toggleSound'){sound.toggle().then(()=>{root.querySelector('.modal')?.remove();soundPanel();});return;}
 sound.cue(a==='scroll'?'scroll':'tap');
 if(['forward','back','left','right'].includes(a)){world?.control(a);return;}
 if(a==='start'||a==='restart'){game=fresh();mode='story';resetCamera();save();}
 else if(a==='resume'&&saved){game=structuredClone(saved);mode='story';}
 else if(a==='home'){mode='intro';}
 else if(a==='explore'){mode='world';resetCamera();}
 else if(a==='backStory'){mode='story';detail='';}
 else if(a==='closeDetail'){detail='';}
 else if(a==='scroll'){game.index=(game.index+1)%posts.length;save();}
 else if(a==='like'){game.likes.includes(game.index)?game.likes=game.likes.filter(x=>x!==game.index):game.likes.push(game.index);save();}
 else if(a==='rewind'){
  const prev=game.trail.pop();if(prev){Object.assign(game,prev);mode='story';resetCamera();save();}
 }
 render();
}
root.addEventListener('click',e=>{
 sound.unlock();
 const choice=e.target.closest('[data-choice]');
 if(choice){const c=story[game.node].choices[Number(choice.dataset.choice)];if(c)go(c.to,c.flags);return;}
 const b=e.target.closest('[data-act]');if(b)action(b.dataset.act);
});
let touchY=null;
root.addEventListener('touchstart',e=>{if(e.target.closest('.feedcard'))touchY=e.touches[0].clientY;},{passive:true});
root.addEventListener('touchend',e=>{if(touchY!==null&&touchY-e.changedTouches[0].clientY>45)action('scroll');touchY=null;},{passive:true});
window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(root.querySelector('.modal')&&!detail){root.querySelector('.modal')?.remove();render();}else if(detail){detail='';render();}else if(mode==='world')action('backStory');}});
render();
