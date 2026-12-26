import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve, extname, sep} from 'node:path';
const base=resolve(process.argv.includes('--dist')?'dist':'.');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg'};
http.createServer(async(req,res)=>{
 try{
  const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const relative=path==='/'?'index.html':path.startsWith('/assets/')&&!process.argv.includes('--dist')?'public'+path:path.slice(1);
  const file=resolve(base,relative);
  if(!file.startsWith(base+sep)){res.writeHead(403).end();return;}
  const data=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});res.end(data);
 }catch{res.writeHead(404).end('Not found');}
}).listen(Number(process.env.PORT||5173),'127.0.0.1',()=>console.log('http://127.0.0.1:'+(process.env.PORT||5173)));
