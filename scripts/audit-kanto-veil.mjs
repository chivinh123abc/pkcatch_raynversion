import fs from 'node:fs/promises';import path from 'node:path';import{createHash}from'node:crypto';import{chromium}from'@playwright/test';
const root='scratch/live-update-2026-11-18',previous='scratch/live-update-2026-11-17',old='scratch/visual-parity/reference-2026-11-14';
const source=JSON.parse(await fs.readFile('docs/shell-2026-11-18-evidence/source.json','utf8')),app=source.files.find(f=>f.key==='app'),css=source.files.find(f=>f.key==='css');
let injectedApp=await fs.readFile(root+'/'+app.file,'utf8');if(createHash('sha256').update(injectedApp).digest('hex')!==app.sha256)throw Error('Unverified Kanto veil source');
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

 const result=await page.evaluate(()=>{const r=window.__reference,g=r.Game;r.DAYTIME.force('day');r.WEATHER.force('clear');Math.random=()=>.1;const cases=[];for(const scope of [false,true]){const ally=g.makeMon(3,40,{shiny:false});g.S.mons=[ally];g.S.team=[ally.uid];g.S.road=[ally.uid];g.S.adv.gifts=scope?{'silph-scope':true}:{};g.S.adv.unlocked=4;r.Adventure.buildChapter(4,true);Object.assign(g.S.adv,{chapter:4,node:g.S.adv.nodes.findIndex(n=>n.type==='wild'),paused:false,pending:null,battle:null});g.S.seen={};const events=r.Adventure.step();const battle=g.S.adv.battle;const before=JSON.parse(JSON.stringify({events,battle,seen:g.S.seen,money:g.S.money,ally}));if(battle)for(const enemy of battle.enemies)enemy.hp=0;const end=r.Adventure.step();cases.push({scope,before,end,after:JSON.parse(JSON.stringify({adv:g.S.adv,seen:g.S.seen,money:g.S.money,ally}))});}return{cases,step:r.Adventure.step.toString()}});await fs.writeFile('docs/kanto-final-data-2026-11-19-evidence/veil-native.json',JSON.stringify({source,...result}));console.log(result.cases.map(c=>({scope:c.scope,veiled:c.before.battle?.enemies[0]?.veiled||false,seen:c.before.seen,events:c.end.map(e=>e.type)})));}finally{await browser.close();}
const cssBody=await fs.readFile(root+'/'+css.file,'utf8');
if(createHash('sha256').update(cssBody).digest('hex')!==css.sha256)throw Error('Unverified veil CSS');
const snippet=(body,key,length)=>{const at=body.indexOf(key);if(at<0)throw Error('Missing source marker '+key);return body.slice(at,at+length)};
const evidence={source,fixture:'Controlled native oracle: first Tower wild node, Math.random=.1, Venusaur40, force enemy HP0; isolated profile, no personal save.',snippets:{spawn:snippet(injectedApp,'function as(k,v,ue,Ke=',450),resolution:snippet(injectedApp,'function Qt(k,v,ue=',4693),display:snippet(injectedApp,'if(l.veiled||l.spirit)',700),style:snippet(cssBody,'.enemy.veiled .wrap>img',400)},english:{name:'Ghost',entry:"A Ghost appeared! Can't make out what it is?",exit:"The Ghost fades away? You'd need something to see it."}};
await fs.writeFile('docs/kanto-final-data-2026-11-19-evidence/veil-source.json',JSON.stringify(evidence,null,2));
