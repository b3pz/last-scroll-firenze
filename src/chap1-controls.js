// Keyboard input shared by tap and held-key movement.
export const isActionKey=k=>k===' '||k==='e';
export const isGameKey=k=>['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k);
export function keyboardMotion(keys){
 const has=k=>keys.has(k);
 return {
  forward:Number(has('w'))-Number(has('s')),
  side:Number(has('d'))-Number(has('a')),
  yaw:Number(has('arrowright'))-Number(has('arrowleft')),
  pitch:Number(has('arrowup'))-Number(has('arrowdown'))
 };
}
export function turnPlayer(p,yaw,pitch){
 p.yaw=((p.yaw+yaw+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
 p.pitch=Math.max(-1.1,Math.min(1.1,p.pitch+pitch));
}
