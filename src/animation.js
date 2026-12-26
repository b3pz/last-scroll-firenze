// Four-frame sprite sheets. Walking pauses briefly at the ends of each path.
export const animationFiles={
 teresa:'animations/teresa.png',nico:'animations/nico.png',sara:'animations/sara.png',
 lapo:'animations/lapo.png',presenza:'animations/presenza.png',padre:'animations/padre.png'
};
export const frameAt=(seconds,fps=7)=>Math.floor(Math.max(0,seconds)*fps)%4;
export function walkPose(seconds,offset=0){
 const t=((seconds+offset)%6+6)%6;
 let progress=0,moving=false,reverse=false;
 if(t<.6)progress=0;
 else if(t<3){progress=(t-.6)/2.4;moving=true;}
 else if(t<3.6){progress=1;reverse=true;}
 else{progress=1-(t-3.6)/2.4;moving=true;reverse=true;}
 return {progress,moving,reverse,frame:moving?frameAt(seconds+offset):0};
}
export function animatedArt(file,classes=''){
 return `<div class="sprite-sheet ${classes}" style="--sprite:url('/assets/${file}')" aria-hidden="true"></div>`;
}
