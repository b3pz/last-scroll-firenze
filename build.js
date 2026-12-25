import {rm,mkdir,cp,readdir,readFile,writeFile,access} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});
await mkdir('dist',{recursive:true});
await cp('index.html','dist/index.html');
await cp('src','dist/src',{recursive:true});
await cp('public/assets','dist/assets',{recursive:true});
const base=(process.env.BASE_PATH||'').replace(/\/$/,'');
if(base){
 for(const path of ['dist/index.html',...(await readdir('dist/src')).filter(n=>/\.(js|css)$/.test(n)).map(n=>'dist/src/'+n)]){
  const text=await readFile(path,'utf8');
  await writeFile(path,text.replaceAll('/assets/',base+'/assets/').replaceAll('/src/',base+'/src/'));
 }
}
for(const name of ['casa','firenze','lapo','signora']) await access('dist/assets/'+name+'.png');
console.log('Build pronta in dist/');
