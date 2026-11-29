import fs from 'node:fs/promises';import path from 'node:path';import{createHash}from'node:crypto';import{chromium}from'@playwright/test';
const root='scratch/live-update-2026-11-18',previous='scratch/live-update-2026-11-17',old='scratch/visual-parity/reference-2026-11-14';
const source=JSON.parse(await fs.readFile('docs/shell-2026-11-18-evidence/source.json','utf8')),app=source.files.find(f=>f.key==='app'),css=source.files.find(f=>f.key==='css');
let injectedApp=await fs.readFile(root+'/'+app.file,'utf8');if(createHash('sha256').update(injectedApp).digest('hex')!==app.sha256)throw Error('Unverified Kanto chapter source');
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

 const data=await page.evaluate(()=>{
  const r=window.__reference,g=r.Game,chapters=[];
  r.DAYTIME.force('day');r.WEATHER.force('clear');
  const initialGiftShape={kind:typeof g.S.gifts,array:Array.isArray(g.S.gifts),keys:Object.keys(g.S.gifts||{}).slice(0,12)};
  for(let index=4;index<14;index++){
   g.S.adv.unlocked=index;r.Adventure.buildChapter(index,true);
   const definition=r.STORY.CHAPTERS[index],routes=definition.steps.filter(step=>step.kind==='route');
   const nodes=JSON.parse(JSON.stringify(g.S.adv.nodes));
   const templates=definition.steps.map((step,templateIndex)=>{
    const node={...step,ch:index,type:step.kind==='route'?'wild':step.kind,bg:step.kind==='heal'?'pokecenter':step.bg,lv:step.lv||(step.kind==='route'?r.STORY.routeBand(index,routes.indexOf(step),routes.length):undefined)},pools={};
    if(step.kind==='route')for(const phase of ['morning','day','night'])for(const weather of ['clear','rain','storm']){
     r.DAYTIME.force(phase);r.WEATHER.force(weather);
     pools[phase+':'+weather]=r.Adventure.zonePool(node,index,true).map(({id,w,min,max,when,on,pct})=>({id,w,min,max,when,on,pct}));
    }
    return{templateIndex,raw:step,name:r.STORY.placeName(node),lv:node.lv,scene:r.SCENES.resolve(node),team:step.kind==='gym'?r.STORY.gymTeam(index,step):null,pools};
   });
   chapters.push({id:`kanto-${index+1}`,index,definition,ace:r.STORY.aceOf(index),band:r.STORY.bandOf(index),templates,nodes,gymTrainers:nodes.filter(n=>n.gymTrainer),leagueTrainers:nodes.filter(n=>n.league&&n.type==='trainer')});
  }
  const caps=[];for(let unlocked=4;unlocked<=14;unlocked++){g.S.adv.unlocked=unlocked;caps.push({unlocked,cap:g.levelCap()});}
  const functions=object=>Object.fromEntries(Object.entries(object).filter(([key,value])=>typeof value==='function'&&/veil|ghost|gift|scope|gymTeam|capOf|aceOf|setChapter|buildChapter/i.test(key)).map(([key,value])=>[key,value.toString()]));
  return{chapters,caps,initialGiftShape,functions:{game:functions(g),adventure:functions(r.Adventure),story:functions(r.STORY)},rules:Object.fromEntries(['GYM_TRAINERS','LEAGUE_TRAINERS','TRAINER_LEVEL_BONUS','TRAINER_EVOLVED_CHANCE','TRAINER_ITEM_EVO_LEVEL','MONEY_GAIN','LEADER_REPLAY_MONEY','BERRY_BADGES','STONE_SPENT_MONEY'].map(key=>[key,r.CONFIG[key]])),itemTable:r.STORY.ITEM_TABLE,xp:Array.from({length:100},(_,i)=>({level:i+1,next:g.xpForNext(i+1,{id:1,level:i+1}),levelXp:g.levelXp(i+1)}))};
 });
 await fs.mkdir('docs/kanto-final-data-2026-11-19-evidence',{recursive:true});
 await fs.writeFile('docs/kanto-final-data-2026-11-19-evidence/native.json',JSON.stringify({source,...data}));
 console.log({chapters:data.chapters.length,contexts:data.chapters.reduce((n,c)=>n+c.templates.reduce((n,t)=>n+Object.keys(t.pools).length,0),0),caps:data.caps,gifts:data.initialGiftShape,functions:Object.fromEntries(Object.entries(data.functions).map(([k,v])=>[k,Object.keys(v)]))});
}finally{await browser.close();}


