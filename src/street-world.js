// A walkable stretch of Lungarno. All distances are in metres.
export const streetLimits={minX:-3.3,maxX:2.1,minZ:-4,maxZ:30};
export function streetCanStand(x,z,r=.22){
 return x>streetLimits.minX+r&&x<streetLimits.maxX-r&&z>streetLimits.minZ+r&&z<streetLimits.maxZ-r;
}
export function stepStreet(p,forward,side,dt){
 const dx=(Math.sin(p.yaw)*forward+Math.cos(p.yaw)*side)*dt;
 const dz=(Math.cos(p.yaw)*forward-Math.sin(p.yaw)*side)*dt;
 if(streetCanStand(p.x+dx,p.z))p.x+=dx;
 if(streetCanStand(p.x,p.z+dz))p.z+=dz;
}
export function makeStreet(){
 const data=[];let seed=19;
 const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 function face(points,n,col,mat=0){
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  for(const i of [0,1,2,0,2,3])data.push(...points[i],...n,...col,mat,...uv[i]);
 }
 function box(x,y,z,w,h,d,c,m=0){
  const a=x-w/2,b=x+w/2,e=y-h/2,f=y+h/2,g=z-d/2,k=z+d/2;
  face([[a,e,g],[a,e,k],[a,f,k],[a,f,g]],[-1,0,0],c,m);
  face([[b,e,k],[b,e,g],[b,f,g],[b,f,k]],[1,0,0],c,m);
  face([[a,f,g],[a,f,k],[b,f,k],[b,f,g]],[0,1,0],c,m);
  face([[a,e,k],[a,e,g],[b,e,g],[b,e,k]],[0,-1,0],c,m);
  face([[b,e,g],[a,e,g],[a,f,g],[b,f,g]],[0,0,-1],c,m);
  face([[a,e,k],[b,e,k],[b,f,k],[a,f,k]],[0,0,1],c,m);
 }
 function cylinder(x,y,z,r,h,c){
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6,b=(i+1)*Math.PI/6;
   const ax=x+Math.cos(a)*r,az=z+Math.sin(a)*r,bx=x+Math.cos(b)*r,bz=z+Math.sin(b)*r;
   face([[ax,y-h/2,az],[bx,y-h/2,bz],[bx,y+h/2,bz],[ax,y+h/2,az]],[Math.cos((a+b)/2),0,Math.sin((a+b)/2)],c,1);
  }
 }
 function orb(x,y,z,r,c,m=1){
  for(let i=0;i<5;i++)for(let j=0;j<8;j++){
   function pt(a,b){const n=[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)];return [[x+n[0]*r,y+n[1]*r,z+n[2]*r],n];}
   const a=i*Math.PI/5,b=j*Math.PI/4,da=Math.PI/5,db=Math.PI/4;
   const v=[pt(a,b),pt(a+da,b),pt(a+da,b+db),pt(a,b+db)];
   for(const k of [0,1,2,0,2,3])data.push(...v[k][0],...v[k][1],...c,m,0,0);
  }
 }
 const stone=[.38,.29,.21],trim=[.57,.43,.28],dark=[.13,.09,.07],wood=[.30,.16,.08],iron=[.12,.14,.13],gold=[1,.64,.22];
 box(-.6,-.19,13,6.2,.3,36,stone,1);
 for(let z=-5;z<32;z+=.75)for(let j=0;j<7;j++){
  const x=-3.65+j*.88+(Math.round(z/.75)%2===0?.12:0),v=.80+rand()*.28;
  box(x,-.025,z,.88,.05,.75,[.34*v,.27*v,.21*v],12);
 }
 // River and its low stone parapet.
 face([[2.5,-1.02,-8],[2.5,-1.02,36],[28,-1.02,36],[28,-1.02,-8]],[0,1,0],[.10,.19,.24],10);
 for(let z=-5;z<33;z+=1.2){
  box(2.42,.23,z,.38,1.05,1.18,stone,1);
  box(2.42,.78,z,.49,.14,1.20,trim,1);
  if(rand()>.35)box(2.42,.86,z,.43,.035,.9,[.65,.66,.62],1);
 }
 // Street-facing Florentine facades, recessed windows and shopfronts.
 const plaster=[[.55,.37,.22],[.48,.29,.18],[.59,.43,.27],[.43,.30,.22]];
 for(let i=0;i<7;i++){
  const z=-4+i*5.7,h=8+(i%3)*1.3;
  box(-5.3,h/2-.15,z,3.8,h,5.65,plaster[i%4],11);
  box(-3.37,2.95,z,.24,.18,5.7,trim,1);
  box(-3.35,h-.20,z,.36,.25,5.75,trim,1);
  box(-3.34,1.2,z,.06,2.35,1.65,dark,1);
  box(-3.29,1.12,z,.045,2.13,1.38,wood,2);
  box(-3.25,1.63,z,.035,.84,1.14,[.7,.39,.13],5);
  box(-3.21,1.63,z,.035,.86,.036,wood,2);box(-3.21,1.63,z,.035,.035,1.14,wood,2);
  // Evergreen wreath over each shop entrance.
  for(let j=0;j<16;j++){
   const a=j*Math.PI/8;
   orb(-3.14,2.60+Math.cos(a)*.24,z+Math.sin(a)*.24,.085,[.12,.28,.13]);
   if(j%4===0)orb(-3.04,2.60+Math.cos(a)*.24,z+Math.sin(a)*.24,.045,gold,9);
  }
  for(const zz of [z-.82,z+.82])box(-3.28,1.22,zz,.20,2.45,.12,trim,1);
  box(-3.25,2.42,z,.22,.16,1.85,trim,1);
  box(-3.21,1.00,z+.46,.12,.08,.08,gold,5);
  for(let floor=0;floor<2;floor++)for(const dz of [-1.75,0,1.75]){
   const y=4.05+floor*2.15;
   box(-3.34,y,z+dz,.10,1.45,.86,trim,1);
   box(-3.27,y,z+dz,.045,1.24,.67,rand()>.35?[.65,.40,.16]:dark,rand()>.35?5:1);
   box(-3.23,y,z+dz,.05,.055,.71,wood,2);
   box(-3.23,y,z+dz,.05,1.25,.04,wood,2);
   for(const s of [-1,1])box(-3.24,y,z+dz+s*.60,.11,1.34,.27,[.16,.22,.17],2);
  }
 }
 for(let z=-2;z<31;z+=5.5){
  const x=1.98;
  box(x,.09,z,.35,.18,.35,iron,1);cylinder(x,1.36,z,.052,2.63,iron);cylinder(x,.27,z,.115,.38,iron);
  box(x,2.72,z,.29,.43,.29,gold,5);
  for(const a of [-1,1])for(const b of [-1,1])box(x+a*.17,2.72,z+b*.17,.025,.5,.025,iron,1);
  box(x,2.99,z,.49,.11,.49,iron,1);
  box(x,3.09,z,.22,.13,.22,iron,1);
 }
 // Sara's entrance closes the street at its far end.
 box(-.8,4.2,33.5,8,8.5,2,[.50,.34,.21],11);
 box(-.8,3.05,32.45,8.1,.20,.25,trim,1);
 // The entrance to Sara's building.
 box(-3.30,1.30,27,.16,2.65,1.7,trim,1);
 box(-3.19,1.21,27,.06,2.40,1.40,wood,2);
 box(-3.14,1.65,27,.04,.86,1.10,[.62,.35,.13],5);
 box(-3.10,1.65,27,.05,.87,.045,wood,2);
 orb(-3.05,1.04,27.47,.07,gold,5);
 // A real clock on the riverside post marks the memory.
 cylinder(2.12,1.30,20,.055,2.6,iron);
 const cx=2.055,cy=2.05,cz=20,rad=.34;
 for(let i=0;i<32;i++){
  const a=i*Math.PI/16,b=(i+1)*Math.PI/16;
  const p=[cx,cy+Math.cos(a)*rad,cz+Math.sin(a)*rad],q=[cx,cy+Math.cos(b)*rad,cz+Math.sin(b)*rad];
  face([[cx,cy,cz],p,q,q],[-1,0,0],[.85,.64,.32],5);
 }
 box(cx-.02,cy+.11,cz,.035,.23,.025,iron,1);
 box(cx-.025,cy,cz+.10,.035,.025,.21,iron,1);
 // Festoon lights between the buildings and the river.
 for(let z=-2;z<30;z+=7){
  for(let i=0;i<=28;i++){
   const t=i/28,x=-3.35+t*5.3,y=3.45-.55*Math.sin(t*Math.PI);
   box(x,y,z,.045,.045,.045,gold,9);
  }
 }
 return new Float32Array(data);
}
// A distant painted skyline is placed on two planes beyond the playable area.
export function streetSkyline(side=false){
 const pts=side?[[24,-3,-26],[24,-3,39],[24,19,39],[24,19,-26]]:
 [[3,-3,39],[24,-3,39],[24,19,39],[3,19,39]];
 const uv=side?[[1,1],[.25,1],[.25,0],[1,0]]:[[0,1],[.25,1],[.25,0],[0,0]],out=[];
 for(const i of [0,1,2,0,2,3])out.push(...pts[i],0,0,-1,1,1,1,7,...uv[i]);
 return new Float32Array(out);
}
export const fruitPositions=[[-.15,5.15],[.65,5.85],[-.20,6.75]];
export function makeOrange(x,z){
 const out=[],c=[.88,.30,.035],leaf=[.16,.33,.09],r=.105;
 function v(p,n,col,m=1){out.push(...p,...n,...col,m,0,0);}
 function point(a,b){
  const n=[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)];
  return [[x+n[0]*r,.105+n[1]*r*.94,z+n[2]*r],n];
 }
 for(let i=0;i<10;i++)for(let j=0;j<16;j++){
  const a=i*Math.PI/10,b=j*Math.PI/8,da=Math.PI/10,db=Math.PI/8;
  const points=[point(a,b),point(a+da,b),point(a+da,b+db),point(a,b+db)];
  for(const k of [0,1,2,0,2,3])v(...points[k],c);
 }
 const n=[0,1,0];
 for(const p of [[x,.207,z],[x+.09,.225,z+.025],[x+.04,.22,z-.025],[x,.207,z],[x+.04,.22,z-.025],[x-.015,.22,z-.02]])v(p,n,leaf);
 return new Float32Array(out);
}
