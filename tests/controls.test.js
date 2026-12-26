import assert from 'node:assert/strict';
import {isActionKey,isGameKey,keyboardMotion,turnPlayer,selectionIndex} from '../src/chap1-controls.js';
assert.ok(isActionKey(' ')&&isActionKey('e')&&!isActionKey('w'));
assert.ok(isGameKey('arrowup')&&isGameKey('w')&&!isGameKey(' '));
assert.deepEqual(keyboardMotion(new Set(['w','d','arrowleft','arrowup'])),{forward:1,side:1,yaw:-1,pitch:1});
assert.deepEqual(keyboardMotion(new Set(['w','s','arrowleft','arrowright'])),{forward:0,side:0,yaw:0,pitch:0});
const p={yaw:0,pitch:0};turnPlayer(p,100,100);
assert.ok(p.yaw>=-Math.PI&&p.yaw<Math.PI);assert.equal(p.pitch,1.1);
turnPlayer(p,0,-100);assert.equal(p.pitch,-1.1);
console.log('OK: comandi da tastiera e rotazione della visuale.');

const rects=[{left:0,top:0,width:80,height:30},{left:100,top:0,width:80,height:30},{left:0,top:50,width:80,height:30}];
assert.equal(selectionIndex(rects,0,'arrowright'),1);
assert.equal(selectionIndex(rects,0,'arrowdown'),2);
assert.equal(selectionIndex(rects,2,'arrowdown'),0);
assert.equal(selectionIndex([],0,'arrowup'),-1);
