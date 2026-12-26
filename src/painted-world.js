import {paintedScenes,paintedPoints,sceneRect,clamp} from './scenes.js?v=12';
// Painted scenery is explored through a bounded camera. Characters are anchored
// independently to the scene and remain still until the player approaches.
export function createWorld(canvas,markers,scene,onAction,camera,customPoints=[]){
 const ctx=canvas.getContext('2d');
 const kind=scene==='firenze'||scene==='street'?'street':paintedScenes[scene]?scene:'casa';
 const load=path=>{const img=new Image();img.src='/assets/'+path;return img;};
 const bg=load(paintedScenes[kind]||paintedScenes.casa);
 const actors=kind==='street'?
  [{id:'arance',img:load('signora.png'),x:.32,y:.81,h:.27},
   {id:'nico',img:load('characters/nico.png'),x:.49,y:.70,h:.17}]:[];
 const points=(customPoints||[]).map(([id,,,label])=>({id,label,pos:paintedPoints[kind]?.[id]})).filter(p=>p.pos);
 markers.innerHTML='';
 const buttons=points.map(p=>{
  const b=document.createElement('button');b.className='marker';b.textContent=p.label;
  b.onclick=()=>onAction(p.id);markers.append(b);return b;
 });
 let zoom=camera.paintZoom??0,pan=camera.paintPan??0,tilt=camera.paintTilt??0;
 let frame,alive=true,last=0,drag=null;
 const keys=new Set(),held=new Set(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function control(k,amount=.13){
  if(k==='forward')zoom=clamp(zoom+amount,-.25,1);
  if(k==='back')zoom=clamp(zoom-amount,-.25,1);
  if(k==='left')pan=clamp(pan-amount*2,-1,1);
  if(k==='right')pan=clamp(pan+amount*2,-1,1);
 }
 function down(e){drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);}
 function move(e){
  if(!drag)return;
  pan=clamp(pan+(e.clientX-drag.x)/Math.max(180,canvas.clientWidth)*2,-1,1);
  tilt=clamp(tilt+(e.clientY-drag.y)/Math.max(180,canvas.clientHeight)*2,-1,1);
  drag={x:e.clientX,y:e.clientY};
 }
 function up(){drag=null;}
 const valid=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','q','e'];
 function kd(e){
  if(document.querySelector('[aria-modal="true"]'))return;
  if(valid.includes(e.key)){e.preventDefault();keys.add(e.key);}
 }
 function ku(e){keys.delete(e.key);}
 function blur(){keys.clear();held.clear();drag=null;}
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);
 canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
 window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);window.addEventListener('blur',blur);
 function draw(t){
  if(!alive)return;
  const dt=Math.min(.05,(t-last)/1000||0);last=t;
  if(!document.querySelector('[aria-modal="true"]')){
   if(keys.has('w')||keys.has('ArrowUp')||held.has('forward'))control('forward',dt*.45);
   if(keys.has('s')||keys.has('ArrowDown')||held.has('back'))control('back',dt*.45);
   if(keys.has('a')||keys.has('q')||keys.has('ArrowLeft')||held.has('left'))control('left',dt*.5);
   if(keys.has('d')||keys.has('e')||keys.has('ArrowRight')||held.has('right'))control('right',dt*.5);
  }
  Object.assign(camera,{paintZoom:zoom,paintPan:pan,paintTilt:tilt,distance:clamp(zoom,0,1)});
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,1.5);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#192334';ctx.fillRect(0,0,w,h);
  if(w&&h&&bg.complete&&bg.naturalWidth){
   const r=sceneRect(w,h,bg.naturalWidth,bg.naturalHeight,zoom,pan,tilt);
   ctx.drawImage(bg,r.x,r.y,r.w,r.h);
   for(const a of actors){
    if(!a.img.complete||!a.img.naturalWidth)continue;
    const ah=r.h*a.h,aw=ah*a.img.naturalWidth/a.img.naturalHeight;
    const ax=r.x+a.x*r.w,ay=r.y+a.y*r.h;
    ctx.fillStyle='#17192355';ctx.beginPath();ctx.ellipse(ax,ay-1,aw*.26,ah*.018,0,0,Math.PI*2);ctx.fill();
    ctx.drawImage(a.img,ax-aw/2,ay-ah,aw,ah);
   }
   if(kind==='street'&&!reduced){
    ctx.fillStyle='#fff9';
    for(let i=0;i<32;i++){
     const x=((i*137.51+t*.006*(1+i%3))%(w+12))-6;
     const y=((i*83.7+t*.014*(1+i%3))%(h+12))-6;
     ctx.beginPath();ctx.arc(x,y,.6+i%3*.4,0,Math.PI*2);ctx.fill();
    }
   }
   points.forEach((p,i)=>{
    const x=r.x+p.pos[0]*r.w,y=r.y+p.pos[1]*r.h,b=buttons[i];
    b.hidden=x<35||x>w-35||y<95||y>h-100;
    if(!b.hidden){b.style.left=x+'px';b.style.top=y+'px';}
   });
  }else for(const b of buttons)b.hidden=true;
  const meter=document.querySelector('.distance progress');if(meter)meter.value=camera.distance;
  frame=requestAnimationFrame(draw);
 }
 frame=requestAnimationFrame(draw);
 return {
  control,hold(k,on){on?held.add(k):held.delete(k);},
  destroy(){alive=false;cancelAnimationFrame(frame);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);window.removeEventListener('blur',blur);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',up);}
 };
}
