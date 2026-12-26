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
// Pick the nearest control in the requested direction, wrapping at an edge.
export function selectionIndex(rects,current,key){
 if(!rects.length)return -1;
 if(current<0||current>=rects.length)return 0;
 const horizontal=key==='arrowleft'||key==='arrowright';
 const sign=key==='arrowleft'||key==='arrowup'?-1:1;
 const centers=rects.map(r=>[r.left+r.width/2,r.top+r.height/2]);
 const origin=centers[current],axis=horizontal?0:1,other=1-axis;
 const candidates=centers.map((c,i)=>({i,forward:(c[axis]-origin[axis])*sign,side:Math.abs(c[other]-origin[other])})).filter(c=>c.i!==current);
 const ahead=candidates.filter(c=>c.forward>2).sort((a,b)=>(a.forward+a.side*2)-(b.forward+b.side*2));
 if(ahead.length)return ahead[0].i;
 const wrap=candidates.sort((a,b)=>(a.forward+a.side*.5)-(b.forward+b.side*.5));
 return wrap[0]?.i??current;
}
