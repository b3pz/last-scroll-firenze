import {bounds} from './atlas-bounds.js?v=31';
// Eight view directions from five painted views. Frames share a ground baseline.
const cache=new Map();
export const cast={padre:'Papà',teresa:'Teresa',nico:'Nico',sara:'Sara'};
export function directionView(angle){
 const step=Math.round(angle/(Math.PI/4));
 const oct=((step%8)+8)%8;
 return {row:oct<=4?oct:8-oct,mirror:oct>4};
}
export function walkFrame(seconds,walking){return walking?Math.floor(Math.max(0,seconds)*8)%4:1;}
export function loadAtlas(id){
 if(!Object.hasOwn(cast,id))return Promise.reject(Error('Personaggio sconosciuto'));
 if(cache.has(id))return cache.get(id);
 const job=new Promise((resolve,reject)=>{
  const img=new Image();
  img.onerror=()=>reject(Error('Impossibile caricare le pose'));
  img.onload=()=>{
   const b=bounds[id];
   resolve({canvas:img,cells:b.cells});
  };
  img.src='/assets/characters/motion/'+id+'.png?v=31';
 });
 cache.set(id,job);job.catch(()=>cache.delete(id));return job;
}
export function mountCharacter(canvas,initial='padre'){
 const ctx=canvas.getContext('2d');let atlas=null,id='',angle=0,walking=false,alive=true,raf=0,start=0,seq=0;
 function setCharacter(next){
  const token=++seq;id=next;atlas=null;start=performance.now();
  loadAtlas(next).then(a=>{if(alive&&token===seq)atlas=a;}).catch(()=>{});
 }
 function rotate(n){angle+=n*Math.PI/4;}
 function setWalking(v){walking=!!v;start=performance.now();}
 function draw(t){
  if(!alive)return;
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
  if(w&&h){
   if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
   const ground=h*.91,scale=Math.min(h*.83,w*.83);
   const shade=ctx.createRadialGradient(w/2,ground,0,w/2,ground,scale*.32);
   shade.addColorStop(0,'rgba(14,9,6,.45)');shade.addColorStop(1,'rgba(14,9,6,0)');
   ctx.save();ctx.translate(w/2,ground);ctx.scale(1,.20);ctx.translate(-w/2,-ground);ctx.fillStyle=shade;ctx.fillRect(0,ground-scale*.33,w,scale*.66);ctx.restore();
   if(atlas){
    const v=directionView(angle),f=walkFrame((t-start)/1000,walking&&!matchMedia('(prefers-reduced-motion: reduce)').matches);
    const cell=atlas.cells[v.row*4+f];
    if(cell){
     const height=Math.min(h*.84,w*1.35),width=height*cell.w/cell.h;
     ctx.save();ctx.translate(w/2,ground);if(v.mirror)ctx.scale(-1,1);
     ctx.drawImage(atlas.canvas,cell.x,cell.y,cell.w,cell.h,-width/2,-height,width,height);ctx.restore();
    }
   }else{ctx.fillStyle='#f1d4ae';ctx.textAlign='center';ctx.fillText('Caricamento delle pose…',w/2,h/2);}
  }
  raf=requestAnimationFrame(draw);
 }
 setCharacter(initial);raf=requestAnimationFrame(draw);
 return {rotate,setCharacter,setWalking,get walking(){return walking;},destroy(){alive=false;cancelAnimationFrame(raf);}};
}
