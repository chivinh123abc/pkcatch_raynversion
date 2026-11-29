import fs from 'node:fs/promises';import path from 'node:path';import{createHash}from'node:crypto';import{chromium}from'@playwright/test';
const root='scratch/live-update-2026-11-18',previous='scratch/live-update-2026-11-17',old='scratch/visual-parity/reference-2026-11-14',out='docs/kanto-learnsets-2026-11-19-evidence';
const source=JSON.parse(await fs.readFile('docs/shell-2026-11-18-evidence/source.json','utf8')),app=source.files.find(f=>f.key==='app'),css=source.files.find(f=>f.key==='css');
let injectedApp=await fs.readFile(root+'/'+app.file,'utf8');if(createHash('sha256').update(injectedApp).digest('hex')!==app.sha256)throw Error('Unverified Kanto learnset source');
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const context=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'block'});
 await context.addInitScript(()=>localStorage.setItem('pokecatch.lang','en'));
 await context.route('**/*',async route=>{
  const pathname=decodeURIComponent(new URL(route.request().url()).pathname),name=path.basename(pathname);
  for(const file of pathname==='/'?[root+'/index.html']:[root+'/'+name,previous+'/'+name,old+'/'+name,'public'+pathname])try{
   let body=await fs.readFile(file);if(name===app.file)body=Buffer.from(injectedApp.replace('a.App={','globalThis.__reference=a,a.App={'));
   return route.fulfill({body,contentType:{'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml'}[path.extname(file)]||'application/octet-stream'});
  }catch{}await route.abort();
 });
 const page=await context.newPage();page.setDefaultTimeout(10000);await page.goto('https://pokecatch-online.pages.dev/');await page.waitForFunction(()=>window.__reference?.Title?.show);


 const result=await page.evaluate(()=>{const r=window.__reference,g=r.Game,types=Object.keys(r.TYPES),targets=[...new Map([...types.map(t=>[t]),...Array.from({length:151},(_,i)=>g.DEX[i+1].types)].map(t=>[t.join('/'),t])).values()];
 const species={};for(let id=1;id<=151;id++){const mon={id,level:1},learn=g.learnOf(mon),levels=[...new Set([1,...learn.map(e=>Math.max(1,e[0])).filter(l=>l<=100)])].sort((a,b)=>a-b);species[id]={raw:g.DEX[id].learn,learn,types:g.DEX[id].types,stats:g.DEX[id].stats,main:Array.from({length:100},(_,i)=>g.mainMove({id,level:i+1}).key),battle:levels.map(level=>({level,keys:targets.map(types=>g.bestMoveAgainst({id,level},types).key)}))};}
 return{build:window.BUILD,functions:Object.fromEntries(['learnOf','mainMove','bestMoveAgainst','moveAcc','movePower','nextMoveUnlock'].map(k=>[k,g[k].toString()])),drawer:r.UI.movesDrawer?.toString(),targets,species,moves:r.MOVES,moveConfig:Object.fromEntries(['MOVE_BLACKLIST','MOVE_POWER_OVERRIDES','MULTI_HIT','MULTI_HIT_ODDS','ACC_CURVE'].map(k=>[k,r.CONFIG[k]]))};});
 await page.evaluate(()=>{const r=window.__reference,g=r.Game;g.S.reducedAnim=true;g.S.mons=Array.from({length:151},(_,i)=>g.makeMon(i+1,100));g.S.team=g.S.mons.slice(0,6).map(m=>m.uid);document.querySelectorAll('.title-fx').forEach(e=>e.remove());document.body.classList.remove('titled');r.Screens.team.init();r.App.show('team');document.querySelector('.guide-modal .dc-x')?.click();});const guide=page.getByRole('button',{name:/^got it!?$/i});if(await guide.isVisible())await guide.click();
 const drawerRows=await page.evaluate(async()=>{const r=window.__reference,g=r.Game;const result={};for(const mon of g.S.mons){await r.UI.monDetail(mon.uid);await new Promise(resolve=>setTimeout(resolve,0));const card=[...document.querySelectorAll('.mon-card')].at(-1);if(!card)throw Error('Missing native inspect '+mon.id);card.querySelector('.dc-move').click();const drawer=document.querySelector('.mvd-root:not(.out)');result[mon.id]=[...drawer.querySelectorAll('.mvd-row')].map(row=>({level:Number(row.querySelector('.mvd-lv').textContent)||0,label:row.querySelector('.mvd-lv').textContent,type:row.querySelector('.type').textContent,name:[...row.querySelector('.n').childNodes].filter(n=>n.nodeType===Node.TEXT_NODE).map(n=>n.textContent).join('').trim(),from:row.querySelector('.mvd-from')?.textContent||'',detail:row.querySelector('small').textContent,power:row.querySelector('.pw').textContent,status:row.classList.contains('fx')}));r.UI.closeMovesDrawer();drawer.remove();card.querySelector('.dc-x').click();card.remove();}return result;});
 await fs.writeFile('docs/kanto-learnsets-2026-11-19-evidence/drawer.json',JSON.stringify({source,species:drawerRows}));
 await fs.mkdir('docs/kanto-learnsets-2026-11-19-evidence',{recursive:true});await fs.writeFile('docs/kanto-learnsets-2026-11-19-evidence/native.json',JSON.stringify({source,...result}));console.log({build:result.build,species:Object.keys(result.species).length,moves:Object.keys(result.moves).length,targetTypes:result.targets.length,battleCases:Object.values(result.species).reduce((n,s)=>n+s.battle.length*result.targets.length,0),vileplume20:result.species[45].main[19]});
}finally{await browser.close();}
