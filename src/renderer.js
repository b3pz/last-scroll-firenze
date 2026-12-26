// WebGL renderer for the walkable rooms and streets.
export function createRenderer(canvas,map,kind,wallPixels,floorPixels){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true});
 if(!gl)return null;
 const vs=`
 attribute vec3 position; attribute vec2 uv; attribute float shade;
 uniform vec2 eye, direction; uniform float pitch, aspect;
 varying vec2 texcoord; varying float light, viewDepth;
 void main(){
  vec2 rel=position.xy-eye;
  float side=dot(rel,vec2(-direction.y,direction.x));
  float depth=dot(rel,direction);
  float vert=position.z-1.42;
  float up=vert*cos(pitch)-depth*sin(pitch);
  float z=depth*cos(pitch)+vert*sin(pitch);
  gl_Position=vec4(side/(0.72*aspect),up/0.72,1.0008*z-0.080016,z);
  texcoord=uv;light=shade;viewDepth=z;
 }`;
 const fs=`
 precision mediump float;
 uniform sampler2D image; uniform float outside;
 varying vec2 texcoord; varying float light, viewDepth;
 void main(){
  vec4 c=texture2D(image,texcoord);
  if(c.a<0.24)discard;
  float fog=clamp(viewDepth*0.032,0.0,0.72);
  vec3 mist=mix(vec3(0.13,0.12,0.12),vec3(0.13,0.19,0.29),outside);
  gl_FragColor=vec4(mix(c.rgb*light,mist,fog),1.0);
 }`;
 function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
 const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const loc={};for(const n of ['position','uv','shade'])loc[n]=gl.getAttribLocation(program,n);
 for(const n of ['eye','direction','pitch','aspect','outside','image'])loc[n]=gl.getUniformLocation(program,n);
 const buffers=[],textures=[];
 function buffer(data){const b=gl.createBuffer();buffers.push(b);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);return b;}
 function texture(pixels){
  const t=gl.createTexture();textures.push(t);gl.bindTexture(gl.TEXTURE_2D,t);
  if(pixels instanceof HTMLImageElement){
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
  }else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,64,64,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  const isImage=pixels instanceof HTMLImageElement;
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,isImage?gl.CLAMP_TO_EDGE:gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,isImage?gl.CLAMP_TO_EDGE:gl.REPEAT);
  return t;
 }
 const walls=[],floor=[],ceiling=[];
 function quad(out,a,b,c,d,shade=1,u=1,v=1){
  for(const [p,s,t] of [[a,0,0],[b,u,0],[c,u,v],[a,0,0],[c,u,v],[d,0,v]])out.push(...p,s,t,shade);
 }
 const height=2.8,open=(x,y)=>map[y]?.[x]==='0';
 for(let y=0;y<map.length;y++)for(let x=0;x<map[y].length;x++){
  if(!open(x,y))continue;
  quad(floor,[x,y,0],[x+1,y,0],[x+1,y+1,0],[x,y+1,0],.85);
  if(kind==='casa'||kind==='ricordo')quad(ceiling,[x,y,height],[x+1,y,height],[x+1,y+1,height],[x,y+1,height],.55);
  const face=(a,b,light)=>quad(walls,[...a,0],[...b,0],[...b,height],[...a,height],light);
  if(!open(x-1,y))face([x,y],[x,y+1],.76);
  if(!open(x+1,y))face([x+1,y+1],[x+1,y],.76);
  if(!open(x,y-1))face([x+1,y],[x,y],.98);
  if(!open(x,y+1))face([x,y+1],[x+1,y+1],.98);
 }
 const wallBuffer=buffer(walls),floorBuffer=buffer(floor),ceilingBuffer=buffer(ceiling);
 const wallTex=texture(wallPixels),floorTex=texture(floorPixels),spriteBuffer=gl.createBuffer();buffers.push(spriteBuffer);
 const loaded=new Map();
 function draw(b,count,t){
  if(!count)return;
  gl.bindBuffer(gl.ARRAY_BUFFER,b);
  for(const [n,size,offset] of [['position',3,0],['uv',2,12],['shade',1,20]]){
   gl.enableVertexAttribArray(loc[n]);gl.vertexAttribPointer(loc[n],size,gl.FLOAT,false,24,offset);
  }
  gl.bindTexture(gl.TEXTURE_2D,t);gl.drawArrays(gl.TRIANGLES,0,count);
 }
 const outside=kind==='street'||kind==='futuro';
 let state={x:0,y:0,angle:0,pitch:0};
 return {
  render(x,y,angle,pitch,sprites){
   const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
   const dpr=Math.min(devicePixelRatio||1,2);
   if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
   const p=pitch/180,dx=Math.cos(angle),dy=Math.sin(angle);state={x,y,dx,dy,p,aspect:w/h};
   gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(...(outside?[.13,.19,.29,1]:[.16,.13,.11,1]));
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
   gl.useProgram(program);gl.uniform2f(loc.eye,x,y);gl.uniform2f(loc.direction,dx,dy);
   gl.uniform1f(loc.pitch,p);gl.uniform1f(loc.aspect,w/h);gl.uniform1f(loc.outside,outside?1:0);gl.uniform1i(loc.image,0);
   draw(floorBuffer,floor.length/6,floorTex);draw(ceilingBuffer,ceiling.length/6,wallTex);draw(wallBuffer,walls.length/6,wallTex);
   for(const s of sprites){
    if(!s.img.complete||!s.img.naturalWidth)continue;
    if(!loaded.has(s.img))loaded.set(s.img,texture(s.img));
    const sw=s.height*s.img.naturalWidth/s.img.naturalHeight/2,rx=-dy*sw,ry=dx*sw;
    const a=[s.x-rx,s.y-ry,0],b=[s.x+rx,s.y+ry,0],c=[s.x+rx,s.y+ry,s.height],d=[s.x-rx,s.y-ry,s.height],v=[];
    // Image rows run from top to bottom.
    for(const [pt,u,vv] of [[a,0,1],[b,1,1],[c,1,0],[a,0,1],[c,1,0],[d,0,0]])v.push(...pt,u,vv,1);
    gl.bindBuffer(gl.ARRAY_BUFFER,spriteBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.DYNAMIC_DRAW);
    draw(spriteBuffer,6,loaded.get(s.img));
   }
  },
  project(px,py){
   const {x,y,dx,dy,p,aspect}=state;if(!aspect)return null;
   const side=(px-x)*(-dy)+(py-y)*dx,depth=(px-x)*dx+(py-y)*dy;
   const z=depth*Math.cos(p)-1.42*Math.sin(p),up=-1.42*Math.cos(p)-depth*Math.sin(p);
   if(z<=.1)return null;
   return {x:(1+side/(.72*aspect*z))/2,y:(1-up/(.72*z))/2,depth};
  },
  destroy(){for(const b of buffers)gl.deleteBuffer(b);for(const t of textures)gl.deleteTexture(t);gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext();}
 };
}
