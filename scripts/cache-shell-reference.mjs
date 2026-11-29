import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
const manifest=JSON.parse(await fs.readFile('scratch/live-update-check/latest.json','utf8'));
if(manifest.build!=='663564f3c2')throw Error('Shell reference build changed; review before replacing the 18/11 evidence');
const boot=await fs.readFile('scratch/live-update-check/boot.js','utf8');
const english=boot.match(/https:\/\/pokecatch-online.pages.dev\/bundle\/lang-en\.[a-f0-9]+\.js/)?.[0];
const root='scratch/live-update-2026-11-18';
await fs.mkdir(root,{recursive:true});
const files=[];
for(const key of ['app','css','en']){
 const url=new URL(key==='en'?english:manifest[key]);
 if(url.origin!=='https://pokecatch-online.pages.dev'||!/^\/bundle\/(app|lang-en)\.[a-f0-9]+\.(js|css)$/.test(url.pathname))throw Error('Unexpected public reference URL');
 const file=path.join(root,path.basename(url.pathname));let bytes;
 try{bytes=await fs.readFile(file);}catch{
  const response=await fetch(url,{signal:AbortSignal.timeout(30000)});if(!response.ok)throw Error(`${key}: HTTP ${response.status}`);
  bytes=Buffer.from(await response.arrayBuffer());
  await fs.writeFile(file,bytes);
 }
 const sha256=createHash('sha256').update(bytes).digest('hex');
 if(!path.basename(file).includes(sha256.slice(0,10)))throw Error('Bundle hash mismatch');
 files.push({key,url:url.href,file:path.basename(file),sha256});
}
await fs.copyFile('scratch/live-update-check/boot.js',root+'/boot.js');
await fs.copyFile('scratch/live-update-2026-11-16/index.html',root+'/index.html');
const source={checkedAt:manifest.checkedAt,build:manifest.build,bootSha256:manifest.bootSha256,files,note:'Only changed app, CSS and English text downloaded; cached index reused. No moves/chapter synchronization.'};
await fs.mkdir('docs/shell-2026-11-18-evidence',{recursive:true});
await fs.writeFile('docs/shell-2026-11-18-evidence/source.json',JSON.stringify(source,null,2)+'\n');
console.log(source);
