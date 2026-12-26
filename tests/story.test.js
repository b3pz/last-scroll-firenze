import assert from 'node:assert/strict';
import {story,chapters,getEnding} from '../src/story.js';
const reachable=new Set(),pending=['start'];
while(pending.length){
 const id=pending.pop();if(reachable.has(id))continue;
 const node=story[id];assert.ok(node,'Scena mancante: '+id);reachable.add(id);
 assert.ok(node.chapter>=0&&node.chapter<chapters.length);
 for(const choice of node.choices){assert.ok(story[choice.to],id+' → '+choice.to);pending.push(choice.to);}
 if(id!=='end')assert.ok(node.choices.length,'Scena senza uscita: '+id);
}
assert.equal(reachable.size,Object.keys(story).length);
assert.equal(getEnding(['helped','lent'],'endingCall').title,'Qui, adesso');
assert.equal(getEnding([],'endingCall').title,'Arrivo');
assert.equal(getEnding([],'endingStreet').title,'Una mano');
assert.equal(getEnding([],'endingFeed').title,'Ancora un video');
console.log('OK: '+reachable.size+' scene raggiungibili e 4 finali verificati.');
import {access} from 'node:fs/promises';
import {assets,sceneArt} from '../src/assets.js';
for(const a of assets)await access(new URL('../public'+a.path,import.meta.url));
for(const file of Object.values(sceneArt))await access(new URL('../public/assets/'+file,import.meta.url));
console.log('OK: '+assets.length+' asset presenti.');
import {phoneMarkup,posts} from '../src/phone.js';
const phoneState={index:0,likes:[],flags:[]};
assert.ok(posts.length>1);
assert.match(phoneMarkup(phoneState,'feed'),/data-act="scroll"/);
assert.match(phoneMarkup(phoneState,'chat'),/data-act="reply"/);
assert.match(phoneMarkup({...phoneState,flags:['answered']},'chat'),/Arrivo, ti leggo/);
assert.match(phoneMarkup(phoneState,'feed'),/data-act="closePhone"/);
console.log('OK: feed, chat e chiusura del telefono verificati.');
import {animationFiles,frameAt,walkPose} from '../src/animation.js';
for(const path of Object.values(animationFiles))await access(new URL('../public/assets/'+path,import.meta.url));
for(let t=0;t<20;t+=.05){
 const p=walkPose(t);
 assert.ok(p.progress>=0&&p.progress<=1);
 assert.ok(Number.isInteger(p.frame)&&p.frame>=0&&p.frame<4);
 if(!p.moving)assert.equal(p.frame,0);
}
assert.equal(frameAt(0),0);
assert.equal(walkPose(3.2).progress,1);
assert.equal(walkPose(6).progress,0);
console.log('OK: 6 sprite sheet e cicli di camminata verificati.');
import {sceneRect,paintedScenes} from '../src/scenes.js';
for(const path of Object.values(paintedScenes))await access(new URL('../public/assets/'+path,import.meta.url));
for(const [w,h] of [[390,844],[1440,900],[1920,1080]]){
 for(const pan of [-1,0,1])for(const zoom of [-.25,0,1]){
  const r=sceneRect(w,h,1536,1024,zoom,pan,pan);
  assert.ok(r.x<=.001&&r.y<=.001&&r.x+r.w>=w-.001&&r.y+r.h>=h-.001);
 }
}
console.log('OK: fondali e inquadrature desktop/mobile verificati.');
