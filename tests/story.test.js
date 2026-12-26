import assert from 'node:assert/strict';
import {access} from 'node:fs/promises';
import {story,chapters,getEnding} from '../src/story.js';
import {assets} from '../src/assets.js';
const seen=new Set(),pending=['start'];
while(pending.length){
 const id=pending.pop();if(seen.has(id))continue;
 const n=story[id];assert.ok(n,id);seen.add(id);
 assert.ok(chapters[n.ch]);assert.ok(id==='end'||n.choices.length);
 for(const c of n.choices){assert.ok(story[c.to],id+' → '+c.to);pending.push(c.to);}
}
assert.equal(seen.size,Object.keys(story).length);
assert.equal(getEnding(['helped','lent','bridge'],'endingCall').title,'Qui, adesso');
assert.equal(getEnding([],'endingCall').title,'La porta aperta');
assert.equal(getEnding([],'endingStreet').title,'Una mano');
assert.equal(getEnding([],'endingFeed').title,'Ancora un video');
for(const a of assets)await access(new URL('../public'+a.path,import.meta.url));
for(const f of ['scenes/casa.jpg','scenes/cucina.jpg','scenes/lungarno.jpg','scenes/portone.jpg','scenes/arance.jpg','scenes/futuro.jpg','futuro.png'])await access(new URL('../public/assets/'+f,import.meta.url));
for(const [id,n] of Object.entries(story))if(n.action==='bridge'||n.action==='fruit')assert.ok(n.choices.length,id);
console.log('OK: '+seen.size+' scene, 5 capitoli, 4 finali e risorse verificati.');
