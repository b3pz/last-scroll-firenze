import assert from 'node:assert/strict';
import {freshJourney,completedStreet,journeyTime,applyChoice,endingFor,streetTargets} from '../src/journey-state.js';
import {streetCanStand,stepStreet,makeStreet,makeOrange,fruitPositions,streetSkyline} from '../src/street-world.js';
const s=freshJourney();
assert.equal(journeyTime(s),'23:15');
assert.deepEqual(streetTargets(s).map(t=>t.id),['teresa','nico']);
assert.equal(applyChoice(s,'ending','feed'),false);
assert.equal(applyChoice(s,'teresa','help'),true);
assert.equal(completedStreet(s),false);
assert.equal(applyChoice(s,'nico','lend'),true);
assert.equal(completedStreet(s),true);
assert.ok(streetTargets(s).some(t=>t.id==='sara'));
assert.equal(applyChoice(s,'vision','drawing'),true);
assert.equal(journeyTime(s),'23:48');
assert.equal(applyChoice(s,'ending','arrive'),true);
assert.equal(endingFor(s).title,'Qui, adesso');
assert.equal(applyChoice(s,'ending','feed'),true);
assert.equal(endingFor(s).title,'Ancora un video');
assert.equal(applyChoice(s,'nico','invalid'),false);
const p={x:0,z:-3,yaw:0};stepStreet(p,1,0,20);
assert.equal(p.z,17);assert.ok(streetCanStand(p.x,p.z));
stepStreet(p,1,0,100);assert.ok(streetCanStand(p.x,p.z));
assert.equal(streetCanStand(10,0),false);
for(const [x,z] of fruitPositions){const m=makeOrange(x,z);assert.equal(m.length%12,0);assert.ok(m.every(Number.isFinite));}
for(const m of [makeStreet(),streetSkyline(),streetSkyline(true)]){assert.equal(m.length%12,0);assert.ok(m.every(Number.isFinite));}
const f=freshJourney();f.collecting=true;f.fruit=1;
assert.deepEqual(streetTargets(f).filter(t=>t.id.startsWith('fruit')).map(t=>t.id),['fruit1','fruit2']);
console.log('OK: percorso sul Lungarno, scelte, finali, frutti e collisioni.');
