// A small walkable, perspective-projected set for the painted scenes.
// Coordinates are metres, with Y up and Z pointing into the scene.
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const eye=1.55, pitch0=-.10, tan0=.72, back=10;
export function referencePoint(u,v,aspect){
 const up=(1-2*v)*tan0, c=Math.cos(pitch0),s=Math.sin(pitch0);
 const ray=[(2*u-1)*tan0*aspect,up*c+s,c-up*s];
 const floor=ray[1]<0 ? -eye/ray[1] : Infinity;
 const wall=back/ray[2], t=Math.min(floor,wall);
 return [ray[0]*t,eye+ray[1]*t,ray[2]*t];
}
export function cameraStart(){return {x:0,z:0,yaw:0,pitch:pitch0};}
export function walk(camera,forward,strafe,dt){
 const dx=(Math.sin(camera.yaw)*forward+Math.cos(camera.yaw)*strafe)*dt;
 const dz=(Math.cos(camera.yaw)*forward-Math.sin(camera.yaw)*strafe)*dt;
 camera.x=clamp(camera.x+dx,-1.7,1.7);
 camera.z=clamp(camera.z+dz,-.35,3.8);
}
export function look(camera,dx,dy){
 camera.yaw=clamp(camera.yaw+dx,-.58,.58);
 camera.pitch=clamp(camera.pitch+dy,-.38,.22);
}
export function viewTan(aspect,refAspect){return tan0*Math.min(1,refAspect/aspect);}
export function projectPoint(point,camera,aspect,refAspect){
 const [x,y,z]=point,rx=x-camera.x,rz=z-camera.z;
 const side=rx*Math.cos(camera.yaw)-rz*Math.sin(camera.yaw);
 const depth=rx*Math.sin(camera.yaw)+rz*Math.cos(camera.yaw);
 const up=(y-eye)*Math.cos(camera.pitch)-depth*Math.sin(camera.pitch);
 const d=depth*Math.cos(camera.pitch)+(y-eye)*Math.sin(camera.pitch);
 if(d<=.12)return null;
 const t=viewTan(aspect,refAspect);
 return {x:(1+side/(t*aspect*d))/2,y:(1-up/(t*d))/2,depth:d};
}
export function createSpatial(canvas,imageUrl){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true});
 if(!gl)return null;
 const vertex=`
 attribute vec3 pos;
 uniform vec3 cam; uniform vec2 angles; uniform float aspect, lens;
 varying vec3 world;
 void main(){
  world=pos;
  vec3 r=pos-cam;
  float side=r.x*cos(angles.x)-r.z*sin(angles.x);
  float depth=r.x*sin(angles.x)+r.z*cos(angles.x);
  float up=r.y*cos(angles.y)-depth*sin(angles.y);
  float z=depth*cos(angles.y)+r.y*sin(angles.y);
  gl_Position=vec4(side/(lens*aspect),up/lens,1.0008*z-.080016,z);
 }`;
 const fragment=`
 precision highp float;
 uniform sampler2D image; uniform float refAspect;
 varying vec3 world;
 void main(){
  vec3 r=world-vec3(0.,1.55,0.);
  float p=-.10;
  float up=r.y*cos(p)-r.z*sin(p);
  float z=r.z*cos(p)+r.y*sin(p);
  vec2 uv=vec2(.5+r.x/(1.44*refAspect*z),.5-up/(1.44*z));
  // Mirror the small areas outside the original painting to avoid stretched edges.
  vec2 folded=1.-abs(mod(uv,2.)-1.);
  gl_FragColor=texture2D(image,clamp(folded,vec2(.001),vec2(.999)));
 }`;
 function shader(type,source){
  const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  return s;
 }
 const program=gl.createProgram();
 gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const loc=Object.fromEntries(['cam','angles','aspect','lens','refAspect','image'].map(n=>[n,gl.getUniformLocation(program,n)]));
 const pos=gl.getAttribLocation(program,'pos'), verts=[];
 const quad=(a,b,c,d)=>verts.push(...a,...b,...c,...a,...c,...d);
 // Extend surfaces beyond the initial frame to allow lateral movement.
 const side=24, front=-5, top=13;
 quad([-side,0,front],[side,0,front],[side,0,back],[-side,0,back]);
 quad([-side,top,front],[side,top,front],[side,top,back],[-side,top,back]);
 quad([-side,0,back],[side,0,back],[side,top,back],[-side,top,back]);
 for(const x of [-side,side])quad([x,0,front],[x,0,back],[x,top,back],[x,top,front]);
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
 const texture=gl.createTexture();let ready=false,dead=false,aspectRef=1.5;
 gl.bindTexture(gl.TEXTURE_2D,texture);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([24,32,45,255]));
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 let current='';
 function setImage(url){
  if(current===url)return;
  current=url;ready=false;
  const next=new Image();
  next.onload=()=>{if(dead||current!==url)return;aspectRef=next.naturalWidth/next.naturalHeight;gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,next);ready=true;};
  next.src=url;
 }
 setImage(imageUrl);
 return {
  setImage,
  get refAspect(){return aspectRef;},get ready(){return ready;},
  render(cam){
   const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
   const dpr=Math.min(devicePixelRatio||1,2);
   if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
   gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(.09,.12,.17,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.useProgram(program);
   gl.uniform3f(loc.cam,cam.x,eye,cam.z);gl.uniform2f(loc.angles,cam.yaw,cam.pitch);
   gl.uniform1f(loc.aspect,w/h);gl.uniform1f(loc.lens,viewTan(w/h,aspectRef));gl.uniform1f(loc.refAspect,aspectRef);gl.uniform1i(loc.image,0);
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,0,0);
   gl.bindTexture(gl.TEXTURE_2D,texture);gl.drawArrays(gl.TRIANGLES,0,verts.length/3);
  },
  destroy(){dead=true;gl.deleteBuffer(buffer);gl.deleteTexture(texture);gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext();}
 };
}
