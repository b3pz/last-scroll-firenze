import assert from 'node:assert/strict';
import {access} from 'node:fs/promises';
import {rooms,initial,transition,allowed,endingText} from '../src/adventure.js';
import {project,cameraHome,dimensions} from '../src/projection.js';
let s=initial();
const event=(type,extra={})=>{s=transition(s,{type,...extra});};
const go=to=>event('go',{to});
go('presence');assert.equal(s.node,'home','video gate');
event('watch');event('video');go('presence');
event('talk',{id:'tempo'});event('inspect',{id:'photo'});event('inspect',{id:'cartone'});
assert.ok(allowed(s,'presenceReady'));go('memory');
go('street');assert.equal(s.node,'memory','bridge gate');
event('bridge',{id:'archi'});assert.equal(s.bridge.length,0);
for(const id of ['base','archi','corrimano'])event('bridge',{id});
event('sign',{value:'Ci siamo tutti'});go('street');
go('teresa');go('fruit');
for(const id of ['1','2','3'])event('fruit',{id});
go('street');go('nico');go('nicoCall');
go('street');assert.equal(s.node,'nicoCall','call gate');
event('call',{id:'nico'});go('street');go('future');
for(const id of ['mother','child','clock'])event('observe',{id});
go('futureAnswer');go('empty');go('return');event('call',{id:'sara',value:'Ti tengo il posto.'});go('endingHome');
assert.equal(endingText(s).title,'Qui, adesso');
event('back');assert.equal(s.node,'return');go('endingFeed');assert.equal(endingText(s).title,'Ancora un video');
for(const [name,r] of Object.entries(rooms)){
 for(const c of r.choices)assert.ok(rooms[c.to],name+' -> '+c.to);
 for(const p of r.spots)if(p.kind==='go')assert.ok(rooms[p.to]);
 for(const [id,pose] of r.actors||[])await access(new URL('../public/assets/sprites/v2/'+id+'/'+pose+'.png',import.meta.url));
}
for(const scene of Object.keys(dimensions))for(const [w,h] of [[1440,900],[390,420],[844,390]])for(const d of [0,.5,1])for(const x of [0,.5,1]){
 const p=project(scene,w,h,{...cameraHome(),d,x});
 assert.ok(p.x<=.001&&p.y<=.001&&p.x+p.sw>=w-.001&&p.y+p.sh>=h-.001,'camera bounds '+scene);
}
console.log('OK: percorso 2.5D, condizioni, finali, sprite e limiti camera.');
