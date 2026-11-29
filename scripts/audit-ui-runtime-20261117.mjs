import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {chromium} from '@playwright/test';
const root='scratch/live-update-2026-11-17',old='scratch/visual-parity/reference-2026-11-14',previous='scratch/live-update-2026-11-16';
const source=JSON.parse(await fs.readFile('docs/ui-runtime-2026-11-17-evidence/source.json','utf8'));
const app=source.files.find(f=>f.key==='app'),css=source.files.find(f=>f.key==='css');
const appBytes=await fs.readFile(root+'/'+app.file),hash=b=>createHash('sha256').update(b).digest('hex');
if(hash(appBytes)!==app.sha256||hash(await fs.readFile(root+'/'+css.file))!==css.sha256)throw Error('Reference changed');
const out='docs/ui-runtime-2026-11-17-evidence';
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const context=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'block'});
 await context.addInitScript(()=>localStorage.setItem('pokecatch.lang','en'));
 await context.route('**/*',async route=>{
  const pathname=decodeURIComponent(new URL(route.request().url()).pathname),name=path.basename(pathname);
  for(const file of pathname==='/'?[root+'/index.html']:[root+'/'+name,previous+'/'+name,old+'/'+name,'public'+pathname])try{
   let body=await fs.readFile(file);if(name===app.file)body=Buffer.from(body.toString().replace('a.App={','globalThis.__reference=a,a.App={'));
   return route.fulfill({body,contentType:{'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml'}[path.extname(file)]||'application/octet-stream'});
  }catch{}await route.abort();
 });
 const page=await context.newPage();page.setDefaultTimeout(10000);await page.goto('https://pokecatch-online.pages.dev/');await page.waitForFunction(()=>window.__reference?.Title?.show);
 const data={source};
 const measure=async selectors=>page.evaluate(selectors=>Object.fromEntries(selectors.map(sel=>{const el=document.querySelector(sel);if(!el)return[sel,null];const style=p=>{const s=getComputedStyle(el,p);return Object.fromEntries([...s].filter(k=>/^(?:animation|background|border|box-shadow|clip-path|color$|display$|filter$|flex|font|gap$|column-gap$|row-gap$|height$|image-rendering$|justify|align|letter|line-height|mask|margin|opacity|padding|position|scale$|text|transform|translate$|vertical-align$|width$)/.test(k)).map(k=>[k,s.getPropertyValue(k)]));};return[sel,{rect:el.getBoundingClientRect().toJSON(),style:style(),before:style('::before'),after:style('::after'),html:el.outerHTML.slice(0,1500)}];})),selectors);
 data.titlePool=await page.evaluate(()=>{const r=window.__reference,region=r.STORY.REGIONS.filter(x=>x.key&&x.dex&&!x.wip).at(-1);return {region:region.key,dex:region.dex,pool:r.POKEDEX.filter(m=>m.id>=region.dex[0]&&m.id<=region.dex[1]&&!m.legendary&&!m.mythical).map(m=>m.id)};});
 await page.evaluate(()=>{const r=window.__reference;r.Game.S.reducedAnim=false;r.Game.S.mons=[];if(!document.querySelector('.title-fx'))r.Title.show();});
 await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(1100);
 const titleSelectors=['.title-fx','.ti-main','.ti-logo','.ti-menu','.ti-row','.ti-go','.ti-how-btn','.ti-cl-btn','.ti-account','.ti-discord','.ti-google','.ti-legal','.ti-field .pen-walker','.ti-field .pen-walker img'];
 data.title=await measure(titleSelectors);await page.screenshot({path:out+'/native-title-1440.png'});
 data.titleConfig=await page.evaluate(()=>{const el=document.querySelector('.title-fx');return {accent:el.style.getPropertyValue('--ti-accent'),legal:el.querySelector('.ti-legal').innerHTML,discord:el.querySelector('.ti-discord svg')?.outerHTML,google:el.querySelector('.ti-google svg')?.outerHTML};});
 data.titleHtml=await page.locator('.ti-main').evaluate(el=>el.outerHTML.slice(0,16000));
 await page.setViewportSize({width:390,height:844});data.titleMobile=await measure(titleSelectors);await page.screenshot({path:out+'/native-title-390.png'});
 await page.setViewportSize({width:1440,height:900});
 data.teamMethods=await page.evaluate(()=>{const r=window.__reference;return {init:r.Screens.team.init.toString(),render:r.Screens.team.render.toString(),enter:r.Screens.team.enter?.toString(),showCard:r.UI.showDexCard?.toString(),feedFamily:r.Game.feedFamily.toString(),candyXp:r.Game.candyXp.toString(),familyBelow:r.Game.familyBelow?.toString(),familyPool:r.Game.famPool?.toString(),teamKeys:Object.keys(r.Game).filter(k=>/team|move|swap|road|active|lead/i.test(k))};});
 data.runtimeMethods=await page.evaluate(()=>{const r=window.__reference,g=r.Game;return Object.fromEntries(['activeTeam','plannedTeam','roadPending','roadLast','teamMons','healTeam','takeLoadCapsules','feedFamily','famFree','famPool','familyBelow','gainXp','newMon','receive'].filter(k=>typeof g[k]==='function').map(k=>[k,g[k].toString()]));});
 data.touchHold=await page.evaluate(()=>Object.fromEntries(Object.entries(window.__reference.UI.touchHold).map(([k,v])=>[k,typeof v==='function'?v.toString():v])));
 data.setChapter=await page.evaluate(()=>window.__reference.Adventure.setChapter.toString());
 await page.evaluate(()=>{const r=window.__reference,g=r.Game;document.querySelectorAll('.title-fx').forEach(e=>e.remove());document.body.classList.remove('titled');g.S.reducedAnim=false;g.S.mons=[4,7,25,16,19,130,94,149].map(id=>g.makeMon(id,5));g.S.team=g.S.mons.slice(0,6).map(m=>m.uid);g.S.pcVisit=0;g.S.dexVisit=0;g.S.dex=Object.fromEntries(g.S.mons.map(m=>[m.id,{seen:1,caught:1,firstAt:Date.now()}]));g.S.mons[6].shiny=true;r.Screens.team.init();r.App.show('team');});
 const guide=page.getByRole('button',{name:/^got it!?$/i});if(await guide.isVisible())await guide.click();
 await page.evaluate(()=>{const r=window.__reference;r.App.show('adventure');r.App.refreshHeader();});
 data.notifications=await measure(['#tabs [data-screen=team] .new','#tabs [data-screen=pokedex] .new']);
 if(!data.notifications['#tabs [data-screen=team] .new']){
  await page.locator('#tabs [data-screen=team]').evaluate(el=>{const badge=document.createElement('span');badge.className='new';badge.textContent='1';el.appendChild(badge);});
  data.notificationStyleNote='Team badge manually seeded solely to measure native CSS after team visit clears the fixture notification.';
  data.notifications=await measure(['#tabs [data-screen=team] .new','#tabs [data-screen=pokedex] .new']);
 }
 await page.evaluate(()=>window.__reference.App.show('team'));
 data.team=await measure(['#team-slots .slot.filled .sprbox img','#team-slots .slot:nth-child(2) .sprbox img','#team-mini .slot.filled .sprbox img','#pc-grid .pc-cell']);
 await page.locator('#pc-grid .pc-cell').first().evaluate(el=>el.click());
 data.inspectHtml=await page.locator('.mon-card').last().evaluate(el=>el.outerHTML.slice(0,16000));
 data.inspectActions=await page.locator('.mon-card').last().locator('button').evaluateAll(elements=>elements.map(el=>({text:el.textContent,cls:el.className,title:el.title,label:el.getAttribute('aria-label')})));
 await fs.writeFile(out+'/reference.json',JSON.stringify(data,null,2));console.log({source:source.build,titlePool:data.titlePool.pool.length,titleButtons:data.titleHtml.match(/<button/g)?.length,inspectActions:data.inspectActions});
}finally{await browser.close();}
