import {makeStreet,streetSkyline,makeOrange,fruitPositions} from './street-world.js?v=34';
import {spatialCharacter} from './spatial-character.js?v=34';
import {makeApartment,pane,wallPane} from './chap1-world.js?v=34';
export function apartmentRenderer(canvas,assetBase='/assets/',scene='home'){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true});
 if(!gl)return null;
 const vs=`
 attribute vec3 pos,normal,color; attribute float material; attribute vec2 uv;
 uniform vec3 eye; uniform vec2 angles; uniform float aspect; uniform float doorAngle;
 varying vec3 P,N,C; varying vec2 U; varying float M;
 void main(){
  vec3 q=pos,n=normal;
  if(doorAngle>0.){
   vec3 hinge=vec3(-3.24,0.,3.82),d=pos-hinge;
   float c=cos(doorAngle),s=sin(doorAngle);
   q=hinge+vec3(d.x*c+d.z*s,d.y,-d.x*s+d.z*c);
   n=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);
  }
  P=q;N=n;C=color;M=material;U=uv;
  vec3 r=q-eye;
  float side=r.x*cos(angles.x)-r.z*sin(angles.x);
  float depth=r.x*sin(angles.x)+r.z*cos(angles.x);
  float up=r.y*cos(angles.y)-depth*sin(angles.y);
  float z=depth*cos(angles.y)+r.y*sin(angles.y);
  gl_Position=vec4(side/(.68*aspect),up/.68,1.001*z-.06,z);
 }`;
 const fs=`
 precision highp float;
 varying vec3 P,N,C;varying vec2 U;varying float M;
 uniform vec3 eye;uniform sampler2D image,pavingTex,plasterTex;uniform vec2 texOffset;uniform float textured;uniform vec2 crop;uniform float clockTime,weather,outside;
 float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
 float noise(vec3 p){
  vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
 }
 vec3 lamp(vec3 at,vec3 tint,float power,vec3 n,vec3 v){
  vec3 d=at-P;float d2=dot(d,d);vec3 l=normalize(d);
  float diffuse=max(dot(n,l),0.);
  float spec=pow(max(dot(n,normalize(l+v)),0.),30.);
  return tint*power*(diffuse+.20*spec)/(1.+d2*1.6);
 }
 void main(){
  if(textured>.5){
   vec3 tex=texture2D(image,(U-.5)*crop+.5+texOffset).rgb;
   if(outside>.5){tex=mix(vec3(.035,.065,.12),tex,smoothstep(0.,.16,U.y));}
   if(weather>.5){
    for(int layer=0;layer<2;layer++){
     float l=float(layer),density=24.+l*17.;
     vec2 grid=U*vec2(density,density*.8)+vec2(clockTime*(.12+l*.08),-clockTime*(.45+l*.20));
     vec2 cell=floor(grid),f=fract(grid);
     float seed=hash(vec3(cell,l+8.));
     vec2 center=vec2(.2+.6*seed,.2+.6*fract(seed*17.));
     float flake=(1.-smoothstep(.025,.085,length(f-center)))*step(.32,seed);
     tex=mix(tex,vec3(.85,.91,1.),flake*.65);
    }
   }
   gl_FragColor=vec4(tex*(M>7.5?.92:1.),1.);return;
  }
  vec3 n=normalize(N),v=normalize(eye-P),base=C;
  if(outside>.5&&M>9.5&&M<10.5){
   float wave=sin(P.z*8.+sin(P.x*5.+clockTime*.7)*2.)*.5+.5;
   float gleam=pow(wave,8.)*(.25+.75*pow(sin(P.z*1.6)*.5+.5,5.));
   gl_FragColor=vec4(mix(vec3(.045,.095,.15),vec3(.67,.37,.12),gleam*.65),1.);return;
  }
  if(M>5.5&&M<6.5){
   float a=1.-smoothstep(.28,.50,length(U-.5));
   if(a<.03)discard;
   gl_FragColor=vec4(.055,.032,.018,a*.42);return;
  }
  if(M>7.5&&M<8.5){
   vec2 u=U,edge=min(u,1.-u);float border=min(edge.x,edge.y);
   vec3 indigo=vec3(.11,.19,.22),rust=vec3(.47,.19,.12),sand=vec3(.68,.46,.25);
   base=rust;
   if(border<.095){
    base=indigo;
    float braid=abs(fract((u.x+u.y)*46.)-.5)+abs(fract((u.x-u.y)*46.)-.5);
    base=mix(base,sand,1.-smoothstep(.24,.35,braid));
   }else{
    vec2 cell=fract(u*vec2(12.,12.)+vec2(floor(u.y*12.)*.5,0.))-.5;
    float diamond=abs(cell.x)+abs(cell.y);
    float flower=1.-smoothstep(.04,.08,abs(diamond-.25));
    base=mix(base,sand,flower*.70);
    base=mix(base,indigo,(1.-smoothstep(.04,.09,diamond))*.85);
    vec2 med=(u-.5)*vec2(1.,.80);
    float md=abs(med.x)+abs(med.y);
    base=mix(base,indigo,(1.-smoothstep(.19,.20,md))*.85);
    base=mix(base,sand,(1.-smoothstep(.012,.024,abs(md-.17)))*.85);
   }
   if(abs(border-.017)<.004||abs(border-.088)<.004)base=sand;
   base*=.88+.12*noise(P*120.);
  }
  if(outside>.5&&M>10.5&&M<12.5){
   vec3 tex;
   if(M>11.5)tex=texture2D(pavingTex,P.xz*.38).rgb;
   else{
    vec2 uv=abs(n.x)>.5?P.zy:P.xy;
    tex=texture2D(plasterTex,uv*.32).rgb;
   }
   float lum=dot(tex,vec3(.30,.59,.11));
   base*=clamp(lum*2.7,.58,1.45);
   if(M>11.5)base+=vec3(.035,.035,.04)*pow(max(dot(n,normalize(eye-P)),0.),8.);
  }
  if(M>1.5&&M<2.5){
   float grain=noise(vec3(P.x*2.,P.y*26.,P.z*24.));
   float rings=sin(P.y*75.+P.z*44.+grain*9.);
   base*=.86+grain*.19+rings*.045;
  }else if(M>2.5&&M<3.5){
   float weave=sin(P.x*210.+P.z*190.)*sin(P.y*220.+P.z*100.);
   base*=.92+noise(P*34.)*.10+weave*.035;
  }else if(M>.5&&M<1.5){
   base*=.88+.12*noise(P*4.)+.06*noise(P*39.);
  }
  vec3 light=vec3(.29,.25,.23)+vec3(.13,.17,.23)*max(dot(n,normalize(vec3(.3,1.,.5))),0.);
  light+=lamp(vec3(-2.65,1.85,2.1),vec3(1.,.65,.32),2.5,n,v);
  light+=lamp(vec3(-1.75,1.0,-.37),vec3(1.,.53,.22),1.25,n,v);
  light+=lamp(vec3(2.85,2.,2.1),vec3(1.,.65,.25),2.1,n,v);
  light+=lamp(vec3(1.65,2.2,4.0),vec3(.36,.57,1.),1.4,n,v);
  float wallEdge=min(4.-abs(P.x),4.-abs(P.z));
  float floorAO=1.-.26*exp(-max(wallEdge,0.)*4.)*(1.-smoothstep(.0,.3,P.y));
  float cornerAO=1.-.18*exp(-abs(3.12-P.y)*7.);
  if(outside>.5){
   float dz=mod(P.z+2.+2.75,5.5)-2.75;
   vec3 d=vec3(1.8,2.7,P.z-dz)-P;
   float glow=max(dot(n,normalize(d)),0.)*4./(1.+dot(d,d)*.65);
   light=vec3(.34,.39,.51)+vec3(1.,.62,.29)*glow;
   floorAO=1.;cornerAO=1.;
  }
  vec3 c=base*light*floorAO*cornerAO;
  if(M>4.5&&M<5.5)c=base*1.55;
  if(M>8.5&&M<9.5)c=base*(1.55+.45*sin(clockTime*1.8+P.x*17.+P.y*11.));
  c=c/(c+vec3(.70));
  c=pow(c,vec3(.82));
  float fog=clamp(length(eye-P)*.012,0.,.16);
  gl_FragColor=vec4(mix(c,vec3(.20,.15,.12),fog),1.);
 }`;
 function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
 const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const loc=Object.fromEntries(['pos','normal','color','material','uv'].map(n=>[n,gl.getAttribLocation(program,n)]));
 const un=Object.fromEntries(['eye','angles','aspect','image','textured','crop','doorAngle','clockTime','weather','outside','pavingTex','plasterTex','texOffset'].map(n=>[n,gl.getUniformLocation(program,n)]));
 const buffers=[],textures=[];
 function buffer(data){const b=gl.createBuffer();buffers.push(b);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return {b,count:data.length/12};}
 const outdoor=scene==='street';
 const fruits=outdoor?fruitPositions.map(([x,z])=>buffer(makeOrange(x,z))):[];
 const room=buffer(outdoor?makeStreet():makeApartment()),door=outdoor?null:buffer(makeApartment({doorOnly:true}));
 function texture(url,geometry,frame=.40/.48){
  const t=gl.createTexture();textures.push(t);gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([36,49,65,255]));
  for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  const item={...buffer(geometry),t,crop:[1,1],offset:[0,0]};
  const img=new Image();img.onload=()=>{
   if(dead)return;const ratio=img.naturalWidth/img.naturalHeight;
   item.crop=ratio>frame?[frame/ratio,1]:[1,ratio/frame];
   gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);api.onReady?.();
  };img.src=url;return item;
 }
 let dead=false;
 const windowPane=pane(1.65,1.93,3.87,2.68,2.02);
 const panes=outdoor?[
  texture(assetBase+'street/skyline.jpg?v=34',streetSkyline(true),3),
  texture(assetBase+'street/skyline.jpg?v=34',streetSkyline(false),3)
 ]:[
  texture(assetBase+'feed/ponte.jpg',windowPane,2.68/2.02),
  texture(assetBase+'scenes/cucina.jpg',pane(-.45,1.34,3.292,.40,.48)),
  texture(assetBase+'scenes/lungarno.jpg',wallPane(-3.795,2.08,-1.12,1.03,.88),1.03/.88),
  texture(assetBase+'scenes/futuro.jpg',wallPane(-3.795,2.08,.52,1.03,.88),1.03/.88)
 ];
 const tiles=[];
 function tile(url,unit){
  const t=gl.createTexture();textures.push(t);tiles.push(t);
  gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,128,255]));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  const img=new Image();img.onload=()=>{if(dead)return;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
   gl.activeTexture(gl.TEXTURE0);api.onReady?.();};img.src=url;
  gl.activeTexture(gl.TEXTURE0);
 }

 tile(assetBase+'street/paving.jpg?v=34',1);tile(assetBase+'street/plaster.jpg?v=34',2);
 function draw(item){
  gl.bindBuffer(gl.ARRAY_BUFFER,item.b);
  for(const [name,size,off] of [['pos',3,0],['normal',3,12],['color',3,24],['material',1,36],['uv',2,40]]){
   gl.enableVertexAttribArray(loc[name]);gl.vertexAttribPointer(loc[name],size,gl.FLOAT,false,48,off);
  }
  gl.drawArrays(gl.TRIANGLES,0,item.count);
 }
 const character=spatialCharacter(gl,()=>api.onReady?.());
 const api={
  onReady:null,
  render(p,doorProgress=0,clockTime=0,actor=null,fruitMask=0){
   const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
   const dpr=Math.min(devicePixelRatio||1,1.6);
   if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
   gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(...(outdoor?[.035,.065,.12,1]:[.09,.07,.05,1]));gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.useProgram(program);
   gl.uniform3f(un.eye,p.x,1.55,p.z);gl.uniform2f(un.angles,p.yaw,p.pitch);gl.uniform1f(un.aspect,w/h);
   gl.activeTexture(gl.TEXTURE0);gl.uniform1i(un.pavingTex,1);gl.uniform1i(un.plasterTex,2);gl.uniform2f(un.texOffset,0,0);gl.uniform1f(un.outside,outdoor?1:0);gl.uniform1i(un.image,0);gl.uniform1f(un.textured,0);gl.uniform1f(un.clockTime,clockTime);gl.uniform1f(un.weather,0);
   gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
   gl.uniform1f(un.doorAngle,0);draw(room);
   gl.uniform1f(un.doorAngle,doorProgress*1.35);if(door)draw(door);gl.uniform1f(un.doorAngle,0);
   gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
   gl.uniform1f(un.textured,1);
   for(const [i,item] of panes.entries()){gl.bindTexture(gl.TEXTURE_2D,item.t);gl.uniform1f(un.weather,!outdoor&&i===0?1:0);gl.uniform2f(un.crop,...item.crop);gl.uniform2f(un.texOffset,...item.offset);draw(item);}
   gl.disable(gl.BLEND);
   if(outdoor&&fruitMask){gl.useProgram(program);gl.uniform1f(un.textured,0);gl.uniform1f(un.weather,0);fruits.forEach((f,i)=>{if(fruitMask&(1<<i))draw(f);});}
   if(Array.isArray(actor)){for(const a of actor)character.draw(p,a,w/h,clockTime);}else character.draw(p,actor,w/h,clockTime);
  },
  destroy(){dead=true;character.destroy();for(const b of buffers)gl.deleteBuffer(b);for(const t of textures)gl.deleteTexture(t);gl.deleteProgram(program);}
 };
 return api;
}
