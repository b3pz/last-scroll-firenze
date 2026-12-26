import assert from 'node:assert/strict';
import {cameraStart,referencePoint,projectPoint,walk,look} from '../src/spatial.js';
for(const aspect of [1.5,1.777,1]){
 for(const [u,v] of [[.1,.2],[.5,.5],[.85,.8],[.3,.95]]){
  const q=projectPoint(referencePoint(u,v,aspect),cameraStart(),aspect,aspect);
  assert.ok(Math.abs(q.x-u)<1e-8&&Math.abs(q.y-v)<1e-8,'reference projection');
 }
}
const c=cameraStart(),p=referencePoint(.65,.8,1.5);
const before=projectPoint(p,c,1.5,1.5);
walk(c,1,0,1);
const after=projectPoint(p,c,1.5,1.5);
assert.ok(c.z===1&&after.y>before.y,'forward translation changes perspective');
walk(c,0,1,100);look(c,100,100);
assert.equal(c.x,1.7);assert.equal(c.yaw,.58);assert.equal(c.pitch,.22);
walk(c,-1,0,100);assert.equal(c.z,-.35);
console.log('OK: proiezione prospettica e movimento spaziale.');
