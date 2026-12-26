import {loadAtlas,directionView,walkFrame} from './character-motion.js?v=33';
// Depth-tested camera-facing character with a ground-anchored position.
export function spatialCharacter(gl,ready){
 const vert=`
 attribute vec2 corner;
 uniform vec3 eye;uniform vec2 angles;uniform float aspect;
 uniform vec2 at;uniform float height,ratio;uniform vec4 uvRect;uniform float mirror;
 varying vec2 U;
 void main(){
  float x=(corner.x-.5)*height*ratio;
  vec3 q=vec3(at.x,0.,at.y)+vec3(cos(angles.x)*x,corner.y*height,-sin(angles.x)*x);
  vec3 r=q-eye;
  float side=r.x*cos(angles.x)-r.z*sin(angles.x);
  float depth=r.x*sin(angles.x)+r.z*cos(angles.x);
  float up=r.y*cos(angles.y)-depth*sin(angles.y);
  float z=depth*cos(angles.y)+r.y*sin(angles.y);
  gl_Position=vec4(side/(.68*aspect),up/.68,1.001*z-.06,z);
  U=uvRect.xy+vec2(mix(corner.x,1.-corner.x,mirror),1.-corner.y)*uvRect.zw;
 }`;
 const frag=`precision mediump float;uniform sampler2D atlas;varying vec2 U;
 void main(){vec4 c=texture2D(atlas,U);if(c.a<.32)discard;gl_FragColor=vec4(c.rgb*vec3(.81,.75,.68),1.);}`;
 function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
 const vs=shader(gl.VERTEX_SHADER,vert),fs=shader(gl.FRAGMENT_SHADER,frag),program=gl.createProgram();
 gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.deleteShader(vs);gl.deleteShader(fs);
 const uniforms=Object.fromEntries(['eye','angles','aspect','at','height','ratio','uvRect','mirror','atlas'].map(n=>[n,gl.getUniformLocation(program,n)]));
 const corner=gl.getAttribLocation(program,'corner'),buffer=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
 const atlases=new Map();let dead=false;
 function load(id){
  if(atlases.has(id))return atlases.get(id);
  const item={atlas:null,texture:gl.createTexture()};atlases.set(id,item);
  loadAtlas(id).then(a=>{
   if(dead)return;
   gl.bindTexture(gl.TEXTURE_2D,item.texture);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,a.canvas);
   for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   item.atlas=a;ready();
  }).catch(()=>{});
  return item;
 }
 function draw(p,actor,aspect,time){
  if(!actor)return;const item=load(actor.id),atlas=item.atlas;if(!atlas)return;
  const angle=Math.atan2(p.x-actor.x,p.z-actor.z)-actor.heading;
  const view=directionView(angle),cell=atlas.cells[view.row*4+walkFrame(time,actor.walking)];
  if(!cell)return;
  gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(corner);gl.vertexAttribPointer(corner,2,gl.FLOAT,false,0,0);
  gl.uniform3f(uniforms.eye,p.x,1.55,p.z);gl.uniform2f(uniforms.angles,p.yaw,p.pitch);gl.uniform1f(uniforms.aspect,aspect);
  gl.uniform2f(uniforms.at,actor.x,actor.z);gl.uniform1f(uniforms.height,actor.height||1.72);gl.uniform1f(uniforms.ratio,cell.w/cell.h);
  gl.uniform4f(uniforms.uvRect,cell.x/atlas.canvas.width,cell.y/atlas.canvas.height,cell.w/atlas.canvas.width,cell.h/atlas.canvas.height);
  gl.uniform1f(uniforms.mirror,view.mirror?1:0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,item.texture);gl.uniform1i(uniforms.atlas,0);
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disableVertexAttribArray(corner);
 }
 return {draw,destroy(){dead=true;gl.deleteBuffer(buffer);for(const item of atlases.values())gl.deleteTexture(item.texture);gl.deleteProgram(program);}};
}
