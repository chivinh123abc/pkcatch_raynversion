import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {chromium} from '@playwright/test';
const reference=JSON.parse(await fs.readFile('docs/ui-runtime-2026-11-17-evidence/reference.json','utf8'));
if(reference.source.build!=='1a16948eef')throw Error('Unverified title pool');
const pool=reference.titlePool.pool,files=[];
await fs.mkdir('public/assets/pokemon/shiny',{recursive:true});
const requests=pool.flatMap(id=>[false,true].map(shiny=>({id,shiny,path:`assets/pokemon/${shiny?'shiny/':''}${id}.png`})));
for(let offset=0;offset<requests.length;offset+=8){
 const results=await Promise.allSettled(requests.slice(offset,offset+8).map(async item=>{
  let bytes;try{bytes=await fs.readFile('public/'+item.path);}catch{
   const res=await fetch('https://pokecatch-online.pages.dev/'+item.path,{signal:AbortSignal.timeout(20000)});
   if(!res.ok)throw Error(`${item.path}: HTTP ${res.status}`);bytes=Buffer.from(await res.arrayBuffer());
  }
  if(bytes.readUInt32BE(16)!==68||bytes.readUInt32BE(20)!==56)throw Error('Unexpected box sprite dimensions');
  return {...item,bytes};
 }));
 for(const result of results){if(result.status==='rejected')throw result.reason;const item=result.value;await fs.writeFile('public/'+item.path,item.bytes);files.push(item);}
}
const browser=await chromium.launch({channel:'chrome',headless:true});
let measured;
try{
 const page=await browser.newPage();
 measured=await page.evaluate(async files=>{
  const canvas=document.createElement('canvas');canvas.width=68;canvas.height=56;const ctx=canvas.getContext('2d');const result={};
  for(const file of files){
   const image=await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src='data:image/png;base64,'+file.base64;});
   ctx.clearRect(0,0,68,56);ctx.drawImage(image,0,0);const pixels=ctx.getImageData(0,0,68,56).data;let x0=68,y0=56,x1=0,y1=0;
   for(let y=0;y<56;y++)for(let x=0;x<68;x++)if(pixels[(y*68+x)*4+3]){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);}
   result[file.path]=[x0,y0,x1,y1];
  }return result;
 },files.map(item=>({path:item.path,base64:item.bytes.toString('base64')})));
}finally{await browser.close();}
const bounds=JSON.parse(await fs.readFile('src/data/spriteBounds.json','utf8'));
await fs.writeFile('src/data/spriteBounds.json',JSON.stringify({...bounds,...measured}));
const region={key:reference.titlePool.region,dex:reference.titlePool.dex};
await fs.writeFile('src/data/titlePresentation.json',JSON.stringify({source:reference.source,nativeRegion:region,localRegion:region,pool},null,2)+'\n');
await fs.writeFile('docs/ui-runtime-2026-11-17-evidence/title-assets.json',JSON.stringify({source:reference.source,pool,files:files.map(({bytes,...item})=>({...item,size:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}))},null,2)+'\n');
console.log({decorativeRegion:region.key,pool:pool.length,icons:files.length,note:'Box sprites for title only; no region gameplay or GIF changes.'});
