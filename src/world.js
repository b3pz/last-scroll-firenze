// A camera over painted scenery and independent character billboards.
export function createWorld(canvas, markers, scene, onAction, camera, customPoints) {
 const ctx=canvas.getContext('2d');
 const images={};
 for(const [key,file] of Object.entries({casa:'casa',street:'firenze',woman:'signora',nico:'characters/nico'})){
  const image=new Image(); image.src='/assets/'+file+'.png'; images[key]=image;
 }
 let frame,alive=true,drag=null,last=0;
 const keys=new Set();
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const points=customPoints?.map(([id,x,y,label])=>({id,x,y,label})) || (scene==='casa'
  ? [{id:'memory',x:.33,y:.48,label:'Foto di famiglia'},{id:'exit',x:.12,y:.65,label:'Esci in strada'}]
  : [{id:'woman',x:.40,y:.83,label:'Avvicinati alla donna'},{id:'river',x:.77,y:.55,label:'Guarda il fiume'}]);
 markers.innerHTML='';
 const buttons=points.map(p=>{
  const b=document.createElement('button');b.className='marker';b.textContent=p.label;
  b.addEventListener('click',()=>onAction(p.id));markers.append(b);return b;
 });
 function move(dx,dy){
  camera.turn=clamp(camera.turn+dx,-1,1);
  camera.pitch=clamp(camera.pitch+dy,-1,1);
 }
 function step(amount){camera.distance=clamp(camera.distance+amount,0,1);}
 function down(e){drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);}
 function pointer(e){if(!drag)return;move((drag.x-e.clientX)/Math.max(250,canvas.clientWidth)*2,(drag.y-e.clientY)/Math.max(300,canvas.clientHeight));drag={x:e.clientX,y:e.clientY};}
 function up(){drag=null;}
 function keydown(e){if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d'].includes(e.key)){e.preventDefault();keys.add(e.key);}}
 function keyup(e){keys.delete(e.key);}
 function blur(){keys.clear();drag=null;}
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',pointer);
 canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
 window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',blur);
 function draw(t){
  if(!alive)return;
  const dt=Math.min(.05,(t-last)/1000||0);last=t;
  if(keys.has('w')||keys.has('ArrowUp'))step(dt*.5);
  if(keys.has('s')||keys.has('ArrowDown'))step(-dt*.5);
  if(keys.has('a')||keys.has('ArrowLeft'))move(-dt,0);
  if(keys.has('d')||keys.has('ArrowRight'))move(dt,0);
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.fillStyle='#132031';ctx.fillRect(0,0,w,h);
  const bg=images[scene];
  if(bg.complete&&bg.naturalWidth&&w&&h){
   const scale=Math.max(w/bg.naturalWidth,h/bg.naturalHeight)*(1+camera.distance*.65);
   const bw=bg.naturalWidth*scale,bh=bg.naturalHeight*scale;
   const x=-(bw-w)*(camera.turn+1)/2,y=-(bh-h)*(camera.pitch+1)/2;
   ctx.drawImage(bg,x,y,bw,bh);
   if(scene==='street'&&images.woman.complete&&images.woman.naturalWidth){
    const sh=bh*.56,sw=sh*images.woman.naturalWidth/images.woman.naturalHeight;
    const px=x+bw*.40,py=y+bh*.90;
    ctx.fillStyle='#10141d55';ctx.beginPath();ctx.ellipse(px,py,sw*.31,sh*.025,0,0,Math.PI*2);ctx.fill();
    const sway=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.sin(t*.0016)*sw*.006;
    ctx.drawImage(images.woman,px-sw/2+sway,py-sh,sw,sh);
    if(images.nico.complete&&images.nico.naturalWidth){
     const nh=bh*.43,nw=nh*images.nico.naturalWidth/images.nico.naturalHeight;
     ctx.drawImage(images.nico,x+bw*.70-nw/2,y+bh*.86-nh,nw,nh);
    }
   }
   points.forEach((p,i)=>{
    const px=x+bw*p.x,py=y+bh*p.y;
    const b=buttons[i];b.style.left=px+'px';b.style.top=py+'px';
    b.hidden=px<32||px>w-32||py<110||py>h-100;
   });
   if(scene==='street'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    ctx.fillStyle='#fff9';
    for(let i=0;i<42;i++){
     const px=((i*137.51+t*.009*(1+i%3))%(w+20))-10;
     const py=((i*83.7+t*.018*(1+i%4))%(h+20))-10;
     ctx.beginPath();ctx.arc(px,py,.7+i%3*.45,0,Math.PI*2);ctx.fill();
    }
   }
  }
  frame=requestAnimationFrame(draw);
 }
 frame=requestAnimationFrame(draw);
 return {
  control(key){if(key==='forward')step(.18);if(key==='back')step(-.18);if(key==='left')move(-.3,0);if(key==='right')move(.3,0);},
  destroy(){alive=false;cancelAnimationFrame(frame);window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',blur);}
 };
}
