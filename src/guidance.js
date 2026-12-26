export function directionHint(p,target){
 const dx=target.p[0]-p.x,dz=target.p[2]-p.z,distance=Math.hypot(dx,dz);
 const angle=Math.atan2(Math.sin(Math.atan2(dx,dz)-p.yaw),Math.cos(Math.atan2(dx,dz)-p.yaw));
 const direction=Math.abs(angle)<.28?'↑':Math.abs(angle)>2.65?'↶':angle>0?'→':'←';
 return {direction,distance,near:distance<=target.range};
}
export function streetNext(s,targets,p){
 if(s.collecting)return targets.filter(t=>t.id.startsWith('fruit')).sort((a,b)=>Math.hypot(a.p[0]-p.x,a.p[2]-p.z)-Math.hypot(b.p[0]-p.x,b.p[2]-p.z))[0];
 if(!s.teresa&&!s.nico)return targets.filter(t=>t.id==='teresa'||t.id==='nico').sort((a,b)=>Math.hypot(a.p[0]-p.x,a.p[2]-p.z)-Math.hypot(b.p[0]-p.x,b.p[2]-p.z))[0];
 if(!s.teresa)return targets.find(t=>t.id==='teresa');
 if(!s.nico)return targets.find(t=>t.id==='nico');
 return targets.find(t=>t.id==='sara');
}
