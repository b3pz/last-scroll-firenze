import {animationFiles,walkPose,frameAt} from './animation.js?v=10';
import {createRenderer} from './renderer.js?v=10';
// Grid-based first-person renderer with perspective, depth and solid walls.
const maps={
 casa:[
 '111111111111','100000000001','100000000001','100000010001',
 '100000000001','100000000001','100000000001','100000000001','111111111111'],
 ricordo:[
 '111111111111','100000000001','100000000001','100000010001',
 '100000000001','100000000001','100000000001','100000000001','111111111111'],
 street:[
 '1111111111111111','1000000000000001','1011100111100001',
 '1000000000000001','1000000000000001','1000000000000001',
 '1000000000000001','1000000000000001','1111111111111111'],
 futuro:[
 '1111111111111111','1000000000000001','1000000000000001',
 '1000011110000001','1000000000000001','1000000000000001',
 '1000000000000001','1000000000000001','1111111111111111']
};
const locations={
 casa:{foto:[4.5,4.7],finestra:[8.5,1.8]},
 ricordo:{},street:{arance:[5.5,3.8],nico:[10.5,3.5],fiume:[8.5,5.8]},
 futuro:{}
};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function texture(kind){
 const c=document.createElement('canvas');c.width=c.height=64;
 const g=c.getContext('2d');let seed=47;
 const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const colors=kind==='street'||kind==='futuro'?['#aa8061','#8d694f','#c89e77']:['#a78160','#8b684e','#c29c72'];
 g.fillStyle=colors[0];g.fillRect(0,0,64,64);
 for(let y=0;y<64;y+=8)for(let x=-8;x<64;x+=16){
  const xx=x+(y%16?8:0);g.fillStyle=colors[1];g.fillRect(xx,y,15,7);
  g.fillStyle=colors[0];g.fillRect(xx+1,y+1,14,5);
 }
 if(kind==='street'||kind==='futuro'){
  g.fillStyle='#59483a';g.fillRect(0,39,64,3);g.fillRect(0,57,64,5);
  for(const x of [8,36]){
   g.fillStyle='#554132';g.fillRect(x-2,8,19,26);
   g.fillStyle='#edbd70';g.fillRect(x,10,15,21);
   g.fillStyle='#78553c';g.fillRect(x+7,10,2,21);g.fillRect(x,20,15,2);
  }
  g.fillStyle='#503e32';g.beginPath();g.arc(32,55,8,Math.PI,0);g.fillRect(24,55,16,9);g.fill();
 }else{
  g.fillStyle='#c9a981';g.fillRect(0,0,64,64);
  g.fillStyle='#b79873';
  for(let y=5;y<49;y+=10)for(let x=(y%20?4:9);x<64;x+=10){
   g.beginPath();g.ellipse(x,y,1,2.4,0,0,Math.PI*2);g.fill();
  }
  g.fillStyle='#77553b';g.fillRect(0,50,64,14);
  g.fillStyle='#9a714c';g.fillRect(0,50,64,3);g.fillRect(0,60,64,2);
 }
 const data=g.getImageData(0,0,64,64).data;
 for(let i=0;i<data.length;i+=4){const n=(rand()-.5)*12;for(let j=0;j<3;j++)data[i+j]=clamp(data[i+j]+n,0,255);}
 return data;
}
function floorTexture(){
 const a=new Uint8ClampedArray(64*64*4);
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){
  const i=(y*64+x)*4,edge=x%16===0||y%16===0;
  const n=((x*17+y*31)%13)-6,base=edge?67:112+((Math.floor(x/16)+Math.floor(y/16))%2)*9;
  a[i]=base+n;a[i+1]=base-12+n;a[i+2]=base-18+n;a[i+3]=255;
 }return a;
}
export function createWorld(canvas,markers,scene,onAction,camera,customPoints=[]){
 const buffer=document.createElement('canvas'),g=buffer.getContext('2d');
 const kind=scene==='firenze'||scene==='street'?'street':maps[scene]?scene:'casa';
 const map=maps[kind],wall=texture(kind),floor=floorTexture();
 const outdoor=kind==='street'||kind==='futuro';
 let x=camera.x??2.5,y=camera.y??(kind==='street'?4:6.4),angle=camera.angle??0,pitch=camera.lookPitch??0,frame,alive=true,last=0,drag=null;
 const keys=new Set(),held=new Set(), sprites=[];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const load=(path,px,py,height,walk=false,offset=0)=>{
  const img=new Image();img.src='/assets/'+path;
  sprites.push({img,x:px,y:py,baseX:px,baseY:py,height,walk,offset,frames:walk?4:1,frame:0});
 };
 if(kind==='street'){load(animationFiles.teresa,5.5,3.8,1.75,true,0);load(animationFiles.nico,10.5,3.5,1.75,true,2.1);}
 if(kind==='ricordo'){load(animationFiles.padre,7.5,3.5,1.6,true,0);sprites.at(-1).gesture=true;}
 if(kind==='futuro'){load(animationFiles.presenza,9.5,3.5,1.6,true,0);sprites.at(-1).gesture=true;}
 const points=(customPoints||[]).map(([id,,,label])=>({id,label,pos:locations[kind]?.[id]})).filter(p=>p.pos);
 markers.innerHTML='';
 const buttons=points.map(p=>{const b=document.createElement('button');b.className='marker';b.textContent=p.label;b.onclick=()=>onAction(p.id);markers.append(b);return b;});
 const renderer=createRenderer(canvas,map,kind,wall,floor);
 const ctx=renderer?null:canvas.getContext('2d');
 const obstacles=kind==='casa'||kind==='ricordo'
  ?[[4.5,4.7,.95,.55],[9.5,2.2,.65,.65],[9.4,5.5,.4,.8]]
  :[[4.5,2.2,.22,.22],[8.5,6.6,.22,.22],[13.5,3.1,.22,.22],[13.4,6.5,.65,.65]];
 const solid=(a,b)=>((kind==='street')&&b>=6)||map[Math.floor(b)]?.[Math.floor(a)]!=='0'||
  obstacles.some(([x,y,w,d])=>Math.abs(a-x)<w&&Math.abs(b-y)<d);
 function advance(d){
  const nx=x+Math.cos(angle)*d,ny=y+Math.sin(angle)*d,r=.18;
  if(!solid(nx+r,y)&&!solid(nx-r,y)&&!solid(nx,y+r)&&!solid(nx,y-r))x=nx;
  if(!solid(x+r,ny)&&!solid(x-r,ny)&&!solid(x,ny+r)&&!solid(x,ny-r))y=ny;
 }
 function control(k,amount=.38){
  if(k==='forward')advance(amount);
  if(k==='back')advance(-amount);
  if(k==='left')angle-=amount;
  if(k==='right')angle+=amount;
 }
 function down(e){drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);}
 function move(e){if(!drag)return;angle+=(e.clientX-drag.x)*.006;pitch=clamp(pitch+(e.clientY-drag.y)*.45,-45,45);drag={x:e.clientX,y:e.clientY};}
 function up(){drag=null;}
 const valid=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','q','e'];
 function kd(e){if(document.querySelector('[aria-modal="true"]'))return;if(valid.includes(e.key)){e.preventDefault();keys.add(e.key);}}
 function ku(e){keys.delete(e.key);}
 function blur(){keys.clear();held.clear();drag=null;}
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
 window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);window.addEventListener('blur',blur);
 function draw(t){
  if(!alive)return;
  const dt=Math.min(.05,(t-last)/1000||0);last=t;
  if(!document.querySelector('[aria-modal="true"]')){
   if(keys.has('w')||keys.has('ArrowUp')||held.has('forward'))advance(dt*2.1);
   if(keys.has('s')||keys.has('ArrowDown')||held.has('back'))advance(-dt*2.1);
   if(keys.has('a')||keys.has('ArrowLeft')||keys.has('q')||held.has('left'))angle-=dt*1.7;
   if(keys.has('d')||keys.has('ArrowRight')||keys.has('e')||held.has('right'))angle+=dt*1.7;
  }
  camera.distance=clamp((x-2.5)/12,0,1);
  Object.assign(camera,{x,y,angle,lookPitch:pitch});
  for(const s of sprites){
   if(!s.walk)continue;
   if(s.gesture){s.frame=reduced?0:frameAt(t/1000);continue;}
   const pose=walkPose(t/1000,s.offset);
   s.x=s.baseX+(reduced?0:(pose.progress-.5)*.8);
   s.frame=reduced?0:pose.frame;s.reverse=!reduced&&pose.reverse;
  }
  for(const p of points){
   const actor=p.id==='arance'?sprites[0]:p.id==='nico'?sprites[1]:null;
   if(actor)p.pos=[actor.x,actor.y];
  }
  if(renderer){
   renderer.render(x,y,angle,pitch,sprites);
   const cw=canvas.clientWidth,ch=canvas.clientHeight;
   points.forEach((p,i)=>{
    const q=renderer.project(...p.pos),b=buttons[i];
    b.hidden=!q||q.x<.04||q.x>.96||q.y<.08||q.y>.85;
    if(!b.hidden){b.style.left=q.x*cw+'px';b.style.top=clamp(q.y*ch,100,ch-120)+'px';}
   });
   frame=requestAnimationFrame(draw);return;
  }
  const W=400,H=240;
  if(buffer.width!==W||buffer.height!==H){buffer.width=W;buffer.height=H;}
  const img=g.createImageData(W,H),pix=img.data,z=new Float32Array(W);
  const horizon=H/2+pitch,dx=Math.cos(angle),dy=Math.sin(angle),planeX=-dy*.72,planeY=dx*.72;
  for(let row=0;row<H;row++){
   for(let col=0;col<W;col++){
    const i=(row*W+col)*4;
    if(row<horizon){
     const f=row/Math.max(1,horizon);
     pix[i]=outdoor?22+32*f:62;pix[i+1]=outdoor?32+30*f:48;pix[i+2]=outdoor?53+24*f:39;pix[i+3]=255;
    }else{
     const d=(H*.52)/Math.max(1,row-horizon),cam=2*col/W-1;
     const fx=x+d*(dx+planeX*cam),fy=y+d*(dy+planeY*cam);
     const tx=((Math.floor(fx*64)%64)+64)%64,ty=((Math.floor(fy*64)%64)+64)%64,j=(ty*64+tx)*4;
     const light=clamp(1-d*.045,.32,1);
     pix[i]=floor[j]*light;pix[i+1]=floor[j+1]*light;pix[i+2]=floor[j+2]*light;pix[i+3]=255;
    }
   }
  }
  for(let col=0;col<W;col++){
   const cam=2*col/W-1,rx=dx+planeX*cam,ry=dy+planeY*cam;
   let mx=Math.floor(x),my=Math.floor(y),ddx=Math.abs(1/(rx||1e-9)),ddy=Math.abs(1/(ry||1e-9));
   const sx=rx<0?-1:1,sy=ry<0?-1:1;
   let tx=(rx<0?x-mx:mx+1-x)*ddx,ty=(ry<0?y-my:my+1-y)*ddy,side=0;
   for(let n=0;n<64;n++){
    if(tx<ty){tx+=ddx;mx+=sx;side=0;}else{ty+=ddy;my+=sy;side=1;}
    if(map[my]?.[mx]!=='0')break;
   }
   const dist=Math.max(.08,side===0?tx-ddx:ty-ddy);z[col]=dist;
   const hit=side===0?y+dist*ry:x+dist*rx;
   const u=Math.floor((hit-Math.floor(hit))*64);
   const height=H*1.05/dist,top=horizon-height/2,bottom=horizon+height/2;
   const light=clamp((side?.78:1)/(1+dist*.055),.3,1);
   for(let row=Math.max(0,Math.floor(top));row<Math.min(H,bottom);row++){
    const v=clamp(Math.floor((row-top)/height*64),0,63),j=(v*64+u)*4,i=(row*W+col)*4;
    pix[i]=wall[j]*light;pix[i+1]=wall[j+1]*light;pix[i+2]=wall[j+2]*light;
   }
  }
  g.putImageData(img,0,0);
  const project=(px,py)=>{
   const ax=px-x,ay=py-y,depth=ax*dx+ay*dy;
   return {depth,screen:W/2+(ax*(-dy)+ay*dx)/(depth*.72)*W/2};
  };
  const sorted=sprites.map(s=>({...s,...project(s.x,s.y)})).sort((a,b)=>b.depth-a.depth);
  for(const s of sorted){
   if(s.depth<=.2||!s.img.complete||!s.img.naturalWidth)continue;
   const sh=H*s.height/s.depth,fw=s.img.naturalWidth/(s.frames||1),sw=sh*fw/s.img.naturalHeight;
   const left=s.screen-sw/2,bot=horizon+H*.52/s.depth;
   for(let col=Math.max(0,Math.floor(left));col<Math.min(W,left+sw);col++){
    if(z[col]<=s.depth)continue;
    const fraction=clamp((col-left)/sw,0,.999);
    const u=((s.reverse?1-fraction:fraction)+(s.frame||0))*fw;
    g.drawImage(s.img,u,0,Math.max(1,fw/sw),s.img.naturalHeight,col,bot-sh,1,sh);
   }
  }
  const cw=canvas.clientWidth,ch=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
  if(canvas.width!==Math.round(cw*dpr)||canvas.height!==Math.round(ch*dpr)){canvas.width=Math.round(cw*dpr);canvas.height=Math.round(ch*dpr);}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=true;ctx.drawImage(buffer,0,0,cw,ch);
  points.forEach((p,i)=>{
   const q=project(...p.pos),b=buttons[i],col=Math.floor(q.screen);
   const visible=q.depth>.35&&col>=0&&col<W&&z[col]>q.depth-.3;
   b.hidden=!visible;if(visible){b.style.left=q.screen/W*cw+'px';b.style.top=clamp((horizon-H*.13/q.depth)/H*ch,100,ch-120)+'px';}
  });
  frame=requestAnimationFrame(draw);
 }
 frame=requestAnimationFrame(draw);
 return {
  control,hold(k,on){on?held.add(k):held.delete(k);},
  destroy(){alive=false;renderer?.destroy();cancelAnimationFrame(frame);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);window.removeEventListener('blur',blur);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',up);}
 };
}
