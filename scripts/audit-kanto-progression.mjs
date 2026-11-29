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


 const data=await page.evaluate(()=>{const r=window.__reference,g=r.Game;const functions=Object.fromEntries(['levelCap','capFor','baseXp','levelXp','xpForNext','gainXp','levelUp','maxHp','statsOf','levelEvolution'].map(key=>[key,g[key]?.toString()]));const keys={game:Object.keys(g).filter(k=>/start|heal|reward|badge|xp|level/i.test(k)),story:Object.keys(r.STORY).filter(k=>/cap|xp|reward|money|heal/i.test(k)),adventure:Object.keys(r.Adventure).filter(k=>/trainer|heal|reward|step|chapter/i.test(k))};const chapters=[];r.DAYTIME.force('day');r.WEATHER.force('clear');for(let i=0;i<2;i++){r.Adventure.buildChapter(i,true);const c=r.STORY.CHAPTERS[i];chapters.push({index:i,ace:r.STORY.aceOf(i),gym:c.steps.filter(s=>s.kind==='gym').map(s=>({name:r.STORY.trainerLabel(s.leader),team:r.STORY.gymTeam(i,s)})),nodes:g.S.adv.nodes.map(n=>({type:n.type,kind:n.kind,name:r.STORY.placeName(n),lv:n.lv,scene:r.SCENES.resolve(n),gymTrainer:n.gymTrainer,team:n.team}))});}const caps=[];for(const unlocked of[0,1,2]){g.S.adv.unlocked=unlocked;caps.push({unlocked,cap:g.levelCap()});}const gainCases=[];for(const unlocked of[0,1])for(const id of[1,4,7])for(const level of[5,19,20,23,24]){g.S.adv.unlocked=unlocked;const mon=g.makeMon(id,level,{shiny:false});mon.xp=Math.floor(g.xpForNext(level,mon)/4);mon.hp=Math.floor(g.maxHp(mon)/2);g.S.mons=[mon];g.S.team=[mon.uid];const before={id:mon.id,level:mon.level,xp:mon.xp,hp:mon.hp,maxHp:g.maxHp(mon),needed:g.xpForNext(level,mon)},amount=100000,result=g.gainXp(mon,amount);gainCases.push({unlocked,cap:g.levelCap(),before,amount,after:{id:mon.id,level:mon.level,xp:mon.xp,hp:mon.hp,maxHp:g.maxHp(mon)},result});}return{keys,functions,chapters,caps,gainCases,xp:Array.from({length:31},(_,i)=>({level:i+1,next:g.xpForNext(i+1,{id:1,level:i+1}),levelXp:g.levelXp(i+1)}))};});await fs.mkdir('docs/kanto-progression-2026-11-19-evidence',{recursive:true});await fs.writeFile('docs/kanto-progression-2026-11-19-evidence/native.json',JSON.stringify({source,...data},null,2));console.log({chapters:data.chapters.map(c=>({index:c.index,steps:c.nodes.length,gym:c.gym})),caps:data.caps,keys:data.keys});
}finally{await browser.close();}
