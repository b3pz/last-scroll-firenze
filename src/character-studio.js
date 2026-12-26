import {cast,mountCharacter} from './character-motion.js?v=34';
export function mountStudio(root,onHome){
 root.innerHTML=`<main class="character-studio"><header><div><small>UNA VIGILIA A FIRENZE</small><h1>Personaggi in movimento</h1></div><button data-studio="home">Torna al menu</button></header>
 <section class="studio-stage"><canvas aria-label="Anteprima animata del personaggio"></canvas></section>
 <div class="studio-controls"><label>Personaggio <select aria-label="Personaggio">${Object.entries(cast).map(([id,name])=>`<option value="${id}">${name}</option>`).join('')}</select></label>
 <button data-studio="left">← Ruota</button><button data-studio="right">Ruota →</button><button data-studio="walk" aria-pressed="false">Cammina</button></div>
 <p>Ruota la vista per osservare otto direzioni. Attiva Cammina per vedere il ciclo di passi. Puoi usare anche le frecce.</p></main>`;
 const stage=mountCharacter(root.querySelector('canvas'));
 const select=root.querySelector('select');
 const change=()=>stage.setCharacter(select.value);
 function click(e){
  const a=e.target.closest('[data-studio]')?.dataset.studio;
  if(a==='home'){destroy();onHome();}else if(a==='left')stage.rotate(-1);else if(a==='right')stage.rotate(1);
  else if(a==='walk'){stage.setWalking(!stage.walking);const b=root.querySelector('[data-studio="walk"]');b.setAttribute('aria-pressed',String(stage.walking));b.textContent=stage.walking?'Ferma':'Cammina';}
 }
 function key(e){if(e.target===select)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();stage.rotate(e.key==='ArrowLeft'?-1:1);}}
 function destroy(){stage.destroy();root.removeEventListener('click',click);select.removeEventListener('change',change);window.removeEventListener('keydown',key);}
 root.addEventListener('click',click);select.addEventListener('change',change);window.addEventListener('keydown',key);
 return destroy;
}
