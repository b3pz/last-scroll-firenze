// Convert RGB PNG sprite sheets to transparent atlases and record frame bounds.
import fs from 'node:fs';
import z from 'node:zlib';
const sig=Buffer.from([137,80,78,71,13,10,26,10]);
function paeth(a,b,c){const p=a+b-c,x=Math.abs(p-a),y=Math.abs(p-b),z=Math.abs(p-c);return x<=y&&x<=z?a:y<=z?b:c;}
function read(path){
 const b=fs.readFileSync(path);let w,h,n,parts=[];
 for(let o=8;o<b.length;){const len=b.readUInt32BE(o),type=b.toString('ascii',o+4,o+8),d=b.subarray(o+8,o+8+len);
  if(type==='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);n=d[9]===2?3:d[9]===6?4:0;if(d[8]!==8||!n||d[12])throw Error('PNG non supportato');}
  if(type==='IDAT')parts.push(d);o+=len+12;
 }
 const raw=z.inflateSync(Buffer.concat(parts)),stride=w*n,out=Buffer.alloc(stride*h);let pos=0;
 for(let y=0;y<h;y++){const f=raw[pos++];for(let x=0;x<stride;x++){
  const i=y*stride+x,a=x>=n?out[i-n]:0,bb=y?out[i-stride]:0,c=y&&x>=n?out[i-stride-n]:0;
  out[i]=(raw[pos++]+(f===0?0:f===1?a:f===2?bb:f===3?Math.floor((a+bb)/2):paeth(a,bb,c)))&255;
 }}
 return {w,h,n,out};
}
const table=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
function chunk(type,data){const t=Buffer.from(type),body=Buffer.concat([t,data]);let crc=0xffffffff;for(const b of body)crc=table[(crc^b)&255]^(crc>>>8);
 const l=Buffer.alloc(4),c=Buffer.alloc(4);l.writeUInt32BE(data.length);c.writeUInt32BE((crc^0xffffffff)>>>0);return Buffer.concat([l,body,c]);}
function convert(src,dst){
 const {w,h,n,out}=read(src),rgba=Buffer.alloc(w*h*4);
 for(let i=0;i<w*h;i++){const r=out[i*n],g=out[i*n+1],b=out[i*n+2],key=Math.min(r,b)-g,a=1-Math.max(0,Math.min(1,(key-25)/90));
  rgba[i*4]=a<1?Math.min(r,g+35):r;rgba[i*4+1]=g;rgba[i*4+2]=a<1?Math.min(b,g+35):b;rgba[i*4+3]=Math.round(255*a);
 }
 const cells=[];
 for(let row=0;row<5;row++)for(let col=0;col<4;col++){
  const x0=Math.round(col*w/4),x1=Math.round((col+1)*w/4),y0=Math.round(row*h/5),y1=Math.round((row+1)*h/5);
  let l=x1,r=x0,t=y1,b=y0;
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(rgba[(y*w+x)*4+3]>35){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
  cells.push(r>=l?{x:l,y:t,w:r-l+1,h:b-t+1}:null);
 }
 const raw=Buffer.alloc((w*4+1)*h);
 for(let y=0;y<h;y++){const dest=y*(w*4+1);raw[dest]=1;for(let x=0;x<w*4;x++){const i=y*w*4+x;raw[dest+1+x]=(rgba[i]-(x>=4?rgba[i-4]:0))&255;}}
 const ih=Buffer.alloc(13);ih.writeUInt32BE(w);ih.writeUInt32BE(h,4);ih[8]=8;ih[9]=6;
 fs.writeFileSync(dst,Buffer.concat([sig,chunk('IHDR',ih),chunk('IDAT',z.deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]));
 return {w,h,cells};
}
const [dest,...sources]=process.argv.slice(2);
if(!dest||sources.length!==4)throw Error('Usage: node scripts/key-atlases.js destination padre teresa nico sara');
fs.mkdirSync(dest,{recursive:true});let meta={};
for(const [i,id] of ['padre','teresa','nico','sara'].entries())meta[id]=convert(sources[i],dest+'/'+id+'.png');
fs.writeFileSync('src/atlas-bounds.js','export const bounds='+JSON.stringify(meta)+';\n');
