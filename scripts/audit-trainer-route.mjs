import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {chromium} from '@playwright/test';
const root='scratch/live-update-2026-11-17',old='scratch/visual-parity/reference-2026-11-14',previous='scratch/live-update-2026-11-16';
const source=JSON.parse(await fs.readFile('docs/ui-runtime-2026-11-17-evidence/source.json','utf8'));
const app=source.files.find(f=>f.key==='app'),css=source.files.find(f=>f.key==='css');
const appBytes=await fs.readFile(root+'/'+app.file),hash=b=>createHash('sha256').update(b).digest('hex');
if(hash(appBytes)!==app.sha256||hash(await fs.readFile(root+'/'+css.file))!==css.sha256)throw Error('Reference changed');
const out='docs/trainer-route-2026-11-17-evidence';
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const context=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'block'});
 await context.addInitScript(()=>localStorage.setItem('pokecatch.lang','en'));
 await context.route('**/*',async route=>{
  const pathname=decodeURIComponent(new URL(route.request().url()).pathname),name=path.basename(pathname);
  for(const file of pathname==='/'?[root+'/index.html']:[root+'/'+name,previous+'/'+name,old+'/'+name,'public'+pathname])try{
   let body=await fs.readFile(file);if(name===app.file)body=Buffer.from(body.toString().replace('a.App={','globalThis.__reference=a,a.App={').replace('a.Screens.adventure={','globalThis.__trainerRoute={q,es,xs,vn,Ea,ts,wo},a.Screens.adventure={'));
   return route.fulfill({body,contentType:{'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml'}[path.extname(file)]||'application/octet-stream'});
  }catch{}await route.abort();
 });
 const page=await context.newPage();page.setDefaultTimeout(10000);await page.goto('https://pokecatch-online.pages.dev/');await page.waitForFunction(()=>window.__reference?.Title?.show);

 await fs.mkdir(out,{recursive:true});await page.evaluate(()=>{const r=window.__reference,g=r.Game;document.querySelectorAll('.title-fx').forEach(e=>e.remove());document.body.classList.remove('titled');g.S.reducedAnim=false;g.S.mons=[4,7,25,16,19,130].map(id=>g.makeMon(id,5));g.S.team=g.S.mons.map(m=>m.uid);r.Screens.adventure.init();r.App.show('adventure');if(r.Adventure.state)r.Adventure.state.paused=true;r.Screens.adventure.render();});
 const data={source,methods:await page.evaluate(()=>Object.fromEntries(Object.entries(window.__trainerRoute).map(([k,v])=>[k,String(v)])))};
 const measure=()=>page.evaluate(()=>Object.fromEntries(['.tl-rail','.tl-zone','.tl-count','#timeline','.tl-node.wild','.tl-node.fight','.tl-node.heal','.tl-node.gym','.tl-node.misc','.tl-link','.tl-cursor','#arena'].map(sel=>{const e=document.querySelector(sel);if(!e)return[sel,null];const st=getComputedStyle(e);return[sel,{rect:e.getBoundingClientRect().toJSON(),style:Object.fromEntries(['display','gap','padding','font-size','font-family','line-height','font-weight','height','width','border','border-radius','background','color','flex','mask-image'].map(k=>[k,st.getPropertyValue(k)])),html:e.outerHTML.slice(0,300)}]})));
 for(const width of[1440,390]){await page.setViewportSize({width,height:900});await page.evaluate(()=>window.__trainerRoute.q());await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(500);data[width]=await measure();await page.screenshot({path:out+'/native-route-'+width+'.png'});}
 data.timing=[];await page.setViewportSize({width:1440,height:900});for(const value of[1,2,4]){data.timing.push(await page.evaluate(async value=>{const r=window.__reference,x=window.__trainerRoute;r.Adventure.state.speed=value;const times=[],run=async(k,fn)=>{const at=performance.now();await fn();times.push({stage:k,ms:performance.now()-at})};await run('enter',()=>x.es('youngster'));await run('banner',()=>x.Ea('You defeated Youngster!<small>+100 \u20bd</small>',900,'trainer'));await run('exit',()=>x.xs());return{value,pace:r.Adventure.speed(),times}},value));}
 await fs.writeFile(out+'/reference.json',JSON.stringify(data,null,2));console.log({widths:[1440,390],timing:data.timing});
}finally{await browser.close();}
