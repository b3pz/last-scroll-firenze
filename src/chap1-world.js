// Geometry and lighting for the walkable apartment. Units are metres.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const colors={
 plaster:[.58,.44,.29],wood:[.29,.15,.075],trim:[.39,.22,.11],floor:[.47,.25,.15],
 cream:[.72,.59,.41],fabric:[.39,.29,.21],red:[.46,.085,.055],green:[.09,.24,.13],
 gold:[.85,.57,.23],dark:[.09,.065,.045],paper:[.82,.73,.53],light:[1,.70,.30],
 fairy:[1,.64,.20],glass:[.18,.27,.32],blue:[.10,.19,.28]
};
const mats={plaster:1,wood:2,trim:2,floor:2,fabric:3,red:3,green:3,cream:1,gold:4,light:5,fairy:9};
const norm=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n);};
const rotate=(v,a)=>[v[0]*Math.cos(a)+v[2]*Math.sin(a),v[1],-v[0]*Math.sin(a)+v[2]*Math.cos(a)];
export const limits={minX:-3.8,maxX:3.8,minZ:-3.8,maxZ:3.8};
export const obstacles=[
 [-3.10,-.1,.69,1.65],[-1.45,-.05,.78,.62],[3.1,-.8,.65,1.2],
 [2.85,2.1,.7,.7],[.1,3.55,1.0,.38],[-3.4,2.65,.43,.65]
];
export function canStand(x,z,r=.22){
 return x>limits.minX+r&&x<limits.maxX-r&&z>limits.minZ+r&&z<limits.maxZ-r&&
 !obstacles.some(([a,b,w,d])=>Math.abs(x-a)<w+r&&Math.abs(z-b)<d+r);
}
export function stepPlayer(p,forward,side,dt){
 const dx=(Math.sin(p.yaw)*forward+Math.cos(p.yaw)*side)*dt;
 const dz=(Math.cos(p.yaw)*forward-Math.sin(p.yaw)*side)*dt;
 if(canStand(p.x+dx,p.z))p.x+=dx;
 if(canStand(p.x,p.z+dz))p.z+=dz;
}
export function makeApartment({doorOnly=false}={}){
 const data=[];let seed=71;
 const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 function vertex(p,n,col,mat=0,uv=[0,0]){data.push(...p,...n,...col,mat,...uv);}
 function shape(center,verts,faces,col,mat=0,angle=0){
  const rgb=colors[col]||col;
  for(const tri of faces)for(const i of tri){
   const [p,n,uv]=verts[i],q=rotate(p,angle);
   vertex(q.map((v,k)=>v+center[k]),rotate(n,angle),rgb,mat,uv);
  }
 }
 function box(col,x,y,z,w,h,d,r=0,a=0){
  const half=[w/2,h/2,d/2],rad=Math.min(r,...half);
  const vs=[],fs=[],N=rad?4:1;
  for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
   const u=(axis+1)%3,v=(axis+2)%3,start=vs.length;
   for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
    let p=[0,0,0];p[axis]=sign*half[axis];p[u]=(2*i/N-1)*half[u];p[v]=(2*j/N-1)*half[v];
    let n=[0,0,0];n[axis]=sign;
    if(rad){
     const inner=p.map((q,k)=>clamp(q,-half[k]+rad,half[k]-rad));
     n=norm(p.map((q,k)=>q-inner[k]));p=inner.map((q,k)=>q+n[k]*rad);
    }
    vs.push([p,n,[i/N,j/N]]);
   }
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const k=start+j*(N+1)+i;fs.push([k,k+1,k+N+2],[k,k+N+2,k+N+1]);
   }
  }
  shape([x,y,z],vs,fs,col,mats[col]||0,a);
 }
 function lathe(col,x,y,z,profile,segments=16){
  const vs=[],fs=[];
  for(let j=0;j<profile.length;j++){
   const [r,h]=profile[j],prev=profile[Math.max(0,j-1)],next=profile[Math.min(profile.length-1,j+1)];
   const dr=next[0]-prev[0],dh=next[1]-prev[1];
   for(let i=0;i<=segments;i++){
    const t=i/segments*Math.PI*2,c=Math.cos(t),s=Math.sin(t);
    vs.push([[r*c,h,r*s],norm([dh*c,-dr,dh*s]),[i/segments,j/(profile.length-1)]]);
   }
  }
  for(let j=0;j<profile.length-1;j++)for(let i=0;i<segments;i++){
   const k=j*(segments+1)+i;fs.push([k,k+1,k+segments+2],[k,k+segments+2,k+segments+1]);
  }
  shape([x,y,z],vs,fs,col,mats[col]||0);
 }
 function sphere(col,x,y,z,r,sy=1){
  const p=[];for(let i=0;i<=8;i++){const t=-Math.PI/2+i*Math.PI/8;p.push([Math.max(.001,r*Math.cos(t)),r*sy*Math.sin(t)]);}
  lathe(col,x,y,z,p,12);
 }
 function shadow(x,z,rx,rz){
  const vs=[],fs=[];vs.push([[0,0,0],[0,1,0],[.5,.5]]);
  for(let i=0;i<=32;i++){const t=i/32*Math.PI*2;vs.push([[rx*Math.cos(t),0,rz*Math.sin(t)],[0,1,0],[.5+.5*Math.cos(t),.5+.5*Math.sin(t)]]);if(i)fs.push([0,i,i+1]);}
  shape([x,.039,z],vs,fs,[.10,.065,.04],6);
 }
 // Terracotta floor, individual staggered tiles and skirting.
 box('dark',0,-.07,0,8.2,.12,8.2);
 for(let j=0;j<16;j++)for(let i=0;i<9;i++){
  const x=-4+i+((j%2)?-.5:0),z=-3.75+j*.5;
  const left=Math.max(-4,x),right=Math.min(4,x+1);
  if(right>left)box([.42+rand()*.07,.23+rand()*.035,.14+rand()*.025],(left+right)/2,-.015,z,right-left-.012,.045,.487,.008);
 }
 box('plaster',0,1.65,4.08,8.3,3.3,.16);
 box('plaster',0,1.65,-4.08,8.3,3.3,.16);
 box('plaster',-4.08,1.65,0,.16,3.3,8.2);
 box('plaster',4.08,1.65,0,.16,3.3,8.2);
 box('cream',0,3.31,0,8.2,.15,8.2);
 for(const x of [-3,-1.5,0,1.5,3])box('wood',x,3.20,0,.16,.18,8);
 for(const z of [-3.94,3.94]){
  box('wood',0,.12,z,8,.23,.09);box('trim',0,.28,z,8,.045,.1);
  box('trim',0,3.08,z,8,.12,.13);
 }
 for(const x of [-3.94,3.94]){
  box('wood',x,.12,0,.09,.23,8);box('trim',x,.28,0,.1,.045,8);
  box('trim',x,3.08,0,.13,.12,8);
 }
 // Woven carpet, rendered with a procedural Persian-style pattern.
 {
  const x0=-2.56,x1=1.35,z0=-1.85,z1=2.05,y=.027;
  const n=[0,1,0],v=[[[x0,y,z0],n,[0,0]],[[x1,y,z0],n,[1,0]],
   [[x1,y,z1],n,[1,1]],[[x0,y,z1],n,[0,1]]];
  shape([0,0,0],v,[[0,1,2],[0,2,3]],[1,1,1],8);
 }
 // Framed prints, carved mouldings and a small wall shelf above the sofa.
 for(const z of [-1.12,.52]){
  box('dark',-3.925,2.08,z,.09,1.10,1.25,.025);
  box('gold',-3.86,2.08,z,.055,1.04,1.19,.018);
  box('cream',-3.82,2.08,z,.035,.94,1.09,.012);
 }
 box('wood',-3.79,1.48,-.3,.28,.075,3.55,.02);
 for(const z of [-1.85,1.25])box('trim',-3.81,1.39,z,.20,.17,.08,.015);
 // Door and brass fittings on the north wall.
 box('dark',-2.65,1.18,3.96,1.40,2.4,.09);
 for(const x of [-3.33,-1.97])box('trim',x,1.2,3.85,.12,2.5,.17,.025);
 box('trim',-2.65,2.46,3.85,1.5,.15,.17,.025);
 const doorStart=data.length;
 box('wood',-2.65,1.15,3.88,1.18,2.28,.10,.025);
 for(const y of [.65,1.65]){
  box('trim',-2.65,y,3.812,.91,.77,.045,.025);
  box('wood',-2.65,y,3.78,.78,.64,.035,.025);
 }
 sphere('gold',-2.18,1.08,3.73,.062);
 const movingDoor=data.splice(doorStart);
 if(doorOnly)return new Float32Array(movingDoor);
 // Window frame. The city is a separate textured pane.
 box('dark',1.65,1.91,3.96,2.75,2.06,.12);
 for(const x of [.25,3.05])box('trim',x,1.93,3.82,.13,2.18,.20,.02);
 for(const y of [.85,3.00])box('trim',1.65,y,3.81,2.94,.13,.20,.02);
 box('wood',1.65,.79,3.70,3.02,.12,.38,.025);
 for(const x of [1.65])box('wood',x,1.93,3.73,.065,2.07,.10,.012);
 box('wood',1.65,2.10,3.73,2.72,.055,.10,.01);
 // Sofa, individual upholstery and cushions.
 shadow(-3.05,-.1,1.0,1.95);
 box('wood',-3.1,.19,-.1,1.30,.22,3.3,.09);
 box('fabric',-3.12,.43,-.1,1.34,.40,3.28,.12);
 box('fabric',-3.67,.88,-.1,.27,.91,3.27,.12);
 for(const z of [-1.63,1.43])box('fabric',-3.10,.73,z,1.36,.53,.27,.11);
 for(let i=0;i<3;i++){
  const z=-1.05+i*.95;
  box('fabric',-2.99,.64,z,1.08,.22,.91,.10);
  box('fabric',-3.51,.94,z,.29,.59,.88,.12);
 }
 box('red',-3.21,.93,-1.04,.27,.48,.48,.11,.08);
 box('green',-3.20,.95,.85,.27,.47,.47,.10,-.08);
 // Coffee table and objects.
 shadow(-1.45,-.05,.94,.80);
 box('wood',-1.45,.59,-.05,1.55,.12,1.15,.06);
 for(const x of [-2.08,-.82])for(const z of [-.50,.40])box('trim',x,.29,z,.095,.57,.095,.02);
 box('trim',-1.45,.20,-.05,1.32,.065,.92,.025);
 box('red',-1.91,.69,.14,.31,.06,.40,.015);
 box('paper',-1.91,.73,.14,.29,.025,.37,.01);
 box('dark',-1.22,.69,-.32,.24,.045,.43,.035);
 box('blue',-1.22,.716,-.32,.205,.008,.37,.008);
 lathe('gold',-1.75,.65,-.37,[[.09,0],[.09,.025],[.04,.05],[.04,.13],[.12,.15]],18);
 sphere('light',-1.75,.84,-.37,.035,1.7);
 // Sideboard with family photograph and keys.
 shadow(.1,3.52,1.15,.52);
 box('wood',.0,.54,3.55,2.00,.92,.65,.035);
 box('trim',0,1.03,3.53,2.12,.10,.75,.03);
 for(const x of [-.51,.51]){
  box('trim',x,.63,3.20,.92,.62,.045,.025);
  sphere('gold',x,.71,3.15,.038);
 }
 box('gold',-.45,1.34,3.36,.51,.60,.075,.025);
 box('dark',-.45,1.34,3.314,.43,.52,.025,.01);
 box('gold',.53,1.10,3.27,.20,.025,.06,.008);
 sphere('gold',.61,1.11,3.27,.04,.22);
 // Coat on wall hooks by the door.
 box('wood',-1.42,1.92,3.94,.74,.12,.10,.02);
 for(const x of [-1.65,-1.42,-1.19])sphere('gold',x,1.90,3.84,.045);
 box('fabric',-1.42,1.22,3.78,.48,1.23,.20,.10);
 box('fabric',-1.73,1.39,3.77,.16,.68,.19,.07,-.12);
 box('fabric',-1.11,1.39,3.77,.16,.68,.19,.07,.12);
 // Christmas tree with layered branches, ornaments and warm lights.
 shadow(2.85,2.1,.88,.88);
 lathe('wood',2.85,.03,2.1,[[.28,0],[.34,.10],[.40,.48],[.42,.51],[.39,.54]],20);
 box('wood',2.85,.72,2.1,.12,.52,.12,.04);
 for(let tier=0;tier<6;tier++){
  const y=.58+tier*.35,r=.78-tier*.11;
  lathe('green',2.85,y,2.1,[[r*.45,0],[r*.58,.07],[r*.37,.30],[.025,.62]],14);
  // Individual tapering sprays break up the silhouette of the fir.
  for(let branch=0;branch<12;branch++){
   const a=branch/12*Math.PI*2+tier*.69,c=Math.cos(a),sn=Math.sin(a);
   const length=r*(.84+rand()*.28),baseY=y+.13+rand()*.06;
   for(let leaf=1;leaf<=5;leaf++){
    const f=leaf/5,px=2.85+c*length*f,pz=2.1+sn*length*f,py=baseY+.16*(1-f);
    const spread=(1-f*.65)*r*.23;
    const points=[[[0,0,0],[0,1,0],[0,0]],
      [[c*spread*.5-sn*spread,.035,sn*spread*.5+c*spread],[0,1,0],[0,0]],
      [[c*spread*1.6,.02,sn*spread*1.6],[0,1,0],[0,0]],
      [[c*spread*.5+sn*spread,.035,sn*spread*.5-c*spread],[0,1,0],[0,0]]];
    shape([px,py,pz],points,[[0,1,2],[0,2,3]],leaf%2?[.12,.31,.16]:[.16,.36,.19],3);
   }
  }
  for(let j=0;j<7;j++){
   const a=j/7*Math.PI*2+tier*.8,xx=2.85+Math.cos(a)*r*.82,zz=2.1+Math.sin(a)*r*.82;
   sphere(j%3===0?'red':j%3===1?'gold':'fairy',xx,y+.10+rand()*.12,zz,.043+rand()*.025);
  }
 }
 sphere('light',2.85,3.03,2.1,.085,1.4);
 // Reading chair and floor lamp.
 shadow(3.12,-.8,.78,1.28);
 box('wood',3.13,.24,-.8,1.13,.32,2.08,.08);
 box('red',3.14,.47,-.8,1.15,.39,2.08,.13);
 box('red',3.60,.91,-.8,.29,.87,2.10,.12);
 for(const z of [-1.75,.15])box('red',3.12,.72,z,1.17,.48,.22,.10);
 for(const z of [-1.28,-.35])box('red',3.10,.68,z,.96,.20,.91,.10);
 lathe('gold',-2.65,.03,2.1,[[.23,0],[.24,.04],[.06,.10],[.035,1.55]],20);
 lathe('light',-2.65,1.56,2.1,[[.35,0],[.34,.04],[.20,.43],[.19,.44]],24);
 // Bookcase on south wall, visible when turning around.
 box('wood',1.8,1.36,-3.78,2.7,2.72,.30,.03);
 box('dark',1.8,1.42,-3.59,2.46,2.40,.035);
 for(let j=0;j<5;j++){
  const y=.27+j*.51;box('trim',1.8,y,-3.53,2.6,.065,.39,.015);
  let x=.60;while(x<3.0){
   const w=.08+rand()*.12,h=.26+rand()*.19;
   box(['red','green','wood','cream','blue'][Math.floor(rand()*5)],x+w/2,y+.04+h/2,-3.49,w-.012,h,.24,.008);
   x+=w;
  }
 }
 return new Float32Array(data);
}
// A textured rectangle facing south (toward the player).
export function wallPane(x,y,z,w,h){
 return new Float32Array([
 x,y-h/2,z-w/2,1,0,0,1,1,1,7,0,1, x,y-h/2,z+w/2,1,0,0,1,1,1,7,1,1,
 x,y+h/2,z+w/2,1,0,0,1,1,1,7,1,0,
 x,y-h/2,z-w/2,1,0,0,1,1,1,7,0,1, x,y+h/2,z+w/2,1,0,0,1,1,1,7,1,0,
 x,y+h/2,z-w/2,1,0,0,1,1,1,7,0,0]);
}
export function pane(x,y,z,w,h){
 return new Float32Array([
 x-w/2,y-h/2,z,0,0,1,1,1,1,7,0,1, x+w/2,y-h/2,z,0,0,1,1,1,1,7,1,1,
 x+w/2,y+h/2,z,0,0,1,1,1,1,7,1,0,
 x-w/2,y-h/2,z,0,0,1,1,1,1,7,0,1, x+w/2,y+h/2,z,0,0,1,1,1,1,7,1,0,
 x-w/2,y+h/2,z,0,0,1,1,1,1,7,0,0]);
}
