import fs from 'node:fs/promises';
import {targets} from './gameplay-appearance-targets.mjs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {chromium} from '@playwright/test';
const root='scratch/live-update-2026-11-17',old='scratch/visual-parity/reference-2026-11-14',previous='scratch/live-update-2026-11-16';
const source=JSON.parse(await fs.readFile('docs/ui-runtime-2026-11-17-evidence/source.json','utf8'));
const app=source.files.find(f=>f.key==='app'),css=source.files.find(f=>f.key==='css');
const appBytes=await fs.readFile(root+'/'+app.file),hash=b=>createHash('sha256').update(b).digest('hex');
if(hash(appBytes)!==app.sha256||hash(await fs.readFile(root+'/'+css.file))!==css.sha256)throw Error('Reference changed');
const out='docs/gameplay-appearance-2026-11-17-evidence';
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const context=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'block'});
 await context.addInitScript(()=>localStorage.setItem('pokecatch.lang','en'));
 await context.route('**/*',async route=>{
  const pathname=decodeURIComponent(new URL(route.request().url()).pathname),name=path.basename(pathname);
  for(const file of pathname==='/'?[root+'/index.html']:[root+'/'+name,previous+'/'+name,old+'/'+name,'public'+pathname])try{
   let body=await fs.readFile(file);if(name===app.file)body=Buffer.from(body.toString().replace('a.App={','globalThis.__reference=a,a.App={').replace('a.Screens.adventure={','globalThis.__trainerRoute={q,es,xs,vn,Ea,ts,wo,na,setHud:()=>{$={name:"Youngster",count:2,ko:0};k()}},a.Screens.adventure={'));
   return route.fulfill({body,contentType:{'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml'}[path.extname(file)]||'application/octet-stream'});
  }catch{}await route.abort();
 });
 const page=await context.newPage();page.setDefaultTimeout(10000);await page.goto('https://pokecatch-online.pages.dev/');await page.waitForFunction(()=>window.__reference?.Title?.show);

 await fs.mkdir(out,{recursive:true});await page.evaluate(()=>{const r=window.__reference,g=r.Game;document.querySelectorAll('.title-fx').forEach(e=>e.remove());document.body.classList.remove('titled');g.S.reducedAnim=false;g.S.mons=[4,7,25,16,19,130].map(id=>g.makeMon(id,5));g.S.team=g.S.mons.map(m=>m.uid);r.Screens.adventure.init();r.App.show('adventure');if(r.Adventure.state)r.Adventure.state.paused=true;r.Screens.adventure.render();});

 const data={source};
 data.scenes=await page.evaluate(()=>{const r=window.__reference;r.DAYTIME.force('day');r.WEATHER.force('clear');return {resolve:r.SCENES.resolve.toString(),css:r.SCENES.css.toString(),chapters:r.STORY.CHAPTERS.slice(0,14).map((ch,i)=>{r.Adventure.buildChapter(i,true);return{index:i,heals:ch.steps.filter(s=>s.kind==='heal').map(s=>({name:s.name,rawKind:s.kind,bg:s.bg,scene:r.SCENES.resolve({type:'item',name:s.name,bg:s.bg,ch:i}),heal:r.SCENES.resolve({type:'heal',name:s.name,bg:'pokecenter',ch:i})})),nodes:r.Adventure.state.nodes.filter(n=>['heal','item'].includes(n.type)).map(n=>({type:n.type,name:n.name,bg:n.bg,ch:n.ch,scene:r.SCENES.resolve(n)}))}})}});
 await page.evaluate(()=>{const r=window.__reference;r.Adventure.buildChapter(0,true);r.Adventure.state.paused=true;r.Screens.adventure.render();r.App.refreshHeader();});await page.evaluate(()=>document.fonts.ready);
 await page.evaluate(()=>window.__trainerRoute.setHud());
 data.appearance={};for(const width of[1440,390]){await page.setViewportSize({width,height:900});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(500);data.appearance[width]=await page.evaluate(targets=>Object.fromEntries(targets.map(([key,sel])=>{const el=document.querySelector(sel);if(!el)return[key,null];const s=getComputedStyle(el);return[key,{selector:sel,text:el.textContent.slice(0,60),style:Object.fromEntries(['font-synthesis','font-family','font-size','font-weight','line-height','letter-spacing','color','text-shadow','text-transform'].map(k=>[k,s.getPropertyValue(k)]))}]})),targets);}
 data.text=await page.evaluate(()=>{const read=el=>{const s=getComputedStyle(el);return{tag:el.tagName,id:el.id,cls:typeof el.className==='string'?el.className:'',text:el.textContent.trim().slice(0,70),style:Object.fromEntries(['font-synthesis','font-family','font-size','font-weight','line-height','letter-spacing','color','text-shadow','text-transform','opacity','background-color'].map(k=>[k,s.getPropertyValue(k)]))}};return [...document.querySelectorAll('#app *')].filter(el=>el.getClientRects().length&&[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())).slice(0,110).map(read)});
 data.shellHtml=await page.evaluate(()=>Object.fromEntries(['.topbar','.side','.tl-rail','.battle-log','.zone-head','.scene-bar'].map(sel=>[sel,document.querySelector(sel)?.outerHTML.slice(0,5500)])));
 await fs.writeFile(out+'/reference.json',JSON.stringify(data,null,2));console.log({text:data.text.length,scenes:data.scenes.chapters.slice(0,2)});
}finally{await browser.close();}
