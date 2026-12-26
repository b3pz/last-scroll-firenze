export const paintedScenes={
 casa:'scenes/casa.jpg',ricordo:'scenes/cucina.jpg',firenze:'scenes/lungarno.jpg',
 street:'scenes/lungarno.jpg',futuro:'futuro.png'
};
// Coordinates are normalized to the painted image, anchored at the objects' bases.
export const paintedPoints={
 casa:{foto:[.86,.60],finestra:[.85,.29]},
 ricordo:{},street:{arance:[.32,.81],nico:[.49,.70],fiume:[.73,.63]},futuro:{}
};
export const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function sceneRect(w,h,iw,ih,zoom=0,pan=0,tilt=0){
 const scale=Math.max(w/iw,h/ih)*(1.13+clamp(zoom,-.25,1)*.34);
 const sw=iw*scale,sh=ih*scale;
 const cx=clamp(.5+pan*.25,w/(2*sw),1-w/(2*sw));
 const cy=clamp(.5+tilt*.20,h/(2*sh),1-h/(2*sh));
 return {x:w/2-cx*sw,y:h/2-cy*sh,w:sw,h:sh};
}
