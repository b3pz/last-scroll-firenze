import {gameStore} from './game-store.js?v=33';
import {mountStreet,streetSave,clearStreetSave} from './street-game.js?v=33';
import {mountStudio} from './character-studio.js?v=33';
import {mountChapter,chapterSave} from './chap1.js?v=33';
import {assets} from './assets.js?v=20';
const root=document.querySelector('#app');
let dispose=null,group='all',selected=-1,mode='home';
function home(){
 dispose?.();dispose=null;mode='home';
 root.innerHTML=`<main class="cover"><div class="veil"></div><section class="title">
 <small>FIRENZE · VIGILIA DI NATALE</small><h1>Una vigilia<br><i>a Firenze</i></h1>
 <p>Lapo ha promesso a Sara di esserci a mezzanotte. È il primo Natale senza papà. Gli resta un’ora per decidere come raggiungerla.</p>
 <div class="choices"><button data-menu="start">Inizia la storia →</button>
 ${(streetSave()||chapterSave())?'<button class="secondary" data-menu="resume">Riprendi</button>':''}
 <button class="secondary" data-menu="gallery">Galleria</button><button class="secondary" data-menu="studio">Personaggi in movimento</button></div>
 <em>Avventura narrativa in prima persona</em></section></main>`;
}
function playStreet(resume){dispose?.();dispose=null;mode='street';dispose=mountStreet(root,{resume,onHome:home,onRestart:()=>play(false)});}
function play(resume){
 dispose?.();dispose=null;
 if(resume&&streetSave()){playStreet(true);return;}
 if(!resume){clearStreetSave();try{gameStore.remove('vigilia-capitolo1-v1');}catch{}}
 mode='play';dispose=mountChapter(root,{resume,onHome:home,onContinue:()=>playStreet(false)});
}
function gallery(){
 mode='gallery';
 const groups=[['all','Tutto'],['sprites','Pose'],['characters','Personaggi'],['objects','Oggetti'],['scenes','Scenari'],['photos','Foto']];
 root.innerHTML=`<main class="gallery"><header><h1>Galleria</h1><button data-menu="home">Torna</button></header>
 <nav class="gallery-filters" aria-label="Categorie">${groups.map(([id,label])=>`<button data-group="${id}" aria-pressed="${group===id}">${label}</button>`).join('')}</nav>
 <div class="assetgrid">${assets.filter(a=>a.category!=='animations'&&(group==='all'||a.category===group)).map(a=>`<button class="assetcard" data-asset="${assets.indexOf(a)}"><img loading="lazy" src="${a.path}" alt=""><span>${a.name}</span></button>`).join('')}</div></main>`;
 if(selected>=0){const a=assets[selected];root.insertAdjacentHTML('beforeend',`<div class="overlay modal"><section class="panel assetzoom"><h2>${a.name}</h2><img src="${a.path}" alt=""><button data-menu="close">Chiudi</button></section></div>`);}
}
root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.menu==='start'){if(!(streetSave()||chapterSave())||window.confirm('Iniziare una nuova partita? Il salvataggio attuale verrà sostituito.'))play(false);}
 else if(b.dataset.menu==='resume')play(true);
 else if(b.dataset.menu==='home')home();
 else if(b.dataset.menu==='studio'){mode='studio';dispose=mountStudio(root,home);}
 else if(b.dataset.menu==='gallery'){group='all';selected=-1;gallery();}
 else if(b.dataset.menu==='close'){selected=-1;gallery();}
 else if(mode==='gallery'&&b.dataset.group){group=b.dataset.group;selected=-1;gallery();}
 else if(mode==='gallery'&&b.dataset.asset!==undefined){selected=Number(b.dataset.asset);gallery();}
});
home();
