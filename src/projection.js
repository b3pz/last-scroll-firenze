// Orthographic 2.5D stage with perspective-like scale and bounded camera travel.
export const dimensions={casa:[1536,1024],cucina:[1536,1024],lungarno:[1536,1024],portone:[1536,1024],arance:[1536,1024],futuro:[1672,941],casaFutura:[1672,941],cena:[1672,941]};
export const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
export function project(scene,width,height,camera){
 const [w,h]=dimensions[scene]||dimensions.casa;
 const scale=Math.max(width/w,height/h)*(1.04+camera.d*.64);
 const sw=w*scale,sh=h*scale;
 const x=clamp(width/2-camera.x*sw,width-sw,0);
 const y=clamp(height/2-camera.y*sh,height-sh,0);
 return {x,y,scale,w,h,sw,sh,point:(px,py)=>[x+px*sw,y+py*sh]};
}
export const cameraHome=()=>({d:0,x:.5,y:.5});
