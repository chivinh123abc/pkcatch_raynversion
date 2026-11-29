import ts from'typescript';
import fs from 'node:fs/promises';import path from 'node:path';import{createHash}from'node:crypto';import{chromium}from'@playwright/test';
const root='scratch/live-update-2026-11-18',previous='scratch/live-update-2026-11-17',old='scratch/visual-parity/reference-2026-11-14',out='docs/kanto-learnsets-2026-11-19-evidence';
const source=JSON.parse(await fs.readFile('docs/shell-2026-11-18-evidence/source.json','utf8')),app=source.files.find(f=>f.key==='app'),css=source.files.find(f=>f.key==='css');
let injectedApp=await fs.readFile(root+'/'+app.file,'utf8');if(createHash('sha256').update(injectedApp).digest('hex')!==app.sha256)throw Error('Unverified Kanto learnset source');
const ast=ts.createSourceFile('native',injectedApp,99,true);let attack;function visit(n){if(ts.isFunctionDeclaration(n)&&n.name?.text==='Dt'&&n.getText(ast).includes('BattleFX.play'))attack=n.getText(ast);ts.forEachChild(n,visit);}visit(ast);if(!attack||!attack.includes('speed:Ze()}'))throw Error('Native attack anchor changed');injectedApp=injectedApp.replace(attack,'globalThis.__nativeAttack=Dt;'+attack.replaceAll('speed:Ze()}','speed:Ze(),onImpact:()=>globalThis.__nativeContact=performance.now()}'));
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


 await page.evaluate(()=>{const r=window.__reference,g=r.Game;g.S.reducedAnim=false;g.S.noFlash=false;g.S.noShake=false;r.DAYTIME.force('day');r.WEATHER.force('clear');r.Adventure.buildChapter(0,true);const ally=g.makeMon(19,1),enemy=g.makeMon(19,1);ally.uid='cadence-ally';enemy.uid='cadence-enemy';enemy.foe=true;enemy.hp=g.maxHp(enemy);g.S.mons=[ally];g.S.team=[ally.uid];g.S.road=[ally.uid];Object.assign(g.S.adv,{chapter:0,node:1,paused:true,battle:{kind:'wild',enemies:[enemy],turn:0,calm:0,slots:1,allies:[ally.uid],foes:[enemy.uid],queue:[]},pending:null});r.Screens.adventure.init();r.App.show('adventure');r.Screens.adventure.refreshTeam?.();r.Screens.adventure.render?.();document.querySelectorAll('.title-fx,.lab-fx').forEach(e=>e.remove());document.body.classList.remove('titled');});
 const guide=page.getByRole('button',{name:/^got it!?$/i});if(await guide.isVisible())await guide.click();await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(300);
 const result=await page.evaluate(async()=>{const r=window.__reference,g=r.Game,rows=[];for(const raw of[1,2,4])for(const eff of[1,.5]){g.S.adv.speed=raw;const pace=r.Adventure.speed(),enemy=g.S.adv.battle.enemies[0],start=performance.now();window.__nativeContact=null;await window.__nativeAttack({side:'ally',uid:'cadence-ally',target:enemy.uid,kind:'wild',move:{...r.MOVES.tackle,key:'tackle'},damage:1,hp:enemy.hp-1,eff,crit:false});const end=performance.now();await new Promise(resolve=>setTimeout(resolve,325/pace));rows.push({raw,pace,eff,contactMs:window.__nativeContact==null?null:window.__nativeContact-start,recoveryMs:window.__nativeContact==null?null:end-window.__nativeContact,nextAttackMs:performance.now()-start});}return{rows,step:r.CONFIG.STEP_MS,adventureStep:r.Adventure.step.toString()};});await fs.writeFile('docs/kanto-progression-2026-11-19-evidence/native-cadence.json',JSON.stringify({source,...result},null,2));console.log(result.rows);
}finally{await browser.close();}
