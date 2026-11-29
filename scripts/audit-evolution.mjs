import ts from 'typescript';
import fs from 'node:fs/promises';import path from 'node:path';import{createHash}from'node:crypto';import{chromium}from'@playwright/test';
const root='scratch/live-update-2026-11-18',previous='scratch/live-update-2026-11-17',old='scratch/visual-parity/reference-2026-11-14',out='docs/evolution-2026-11-18-evidence';
const source=JSON.parse(await fs.readFile('docs/shell-2026-11-18-evidence/source.json','utf8')),app=source.files.find(f=>f.key==='app'),css=source.files.find(f=>f.key==='css');
let injectedApp=await fs.readFile(root+'/'+app.file,'utf8');if(createHash('sha256').update(injectedApp).digest('hex')!==app.sha256)throw Error('Unverified evolution source');
const fxAst=ts.createSourceFile('fx',await fs.readFile('src/utils/giftLinkFxEngine.ts','utf8'),99,true),keys=new Set();function texts(n){if(ts.isCallExpression(n)&&n.expression.getText(fxAst)==='e'&&ts.isStringLiteral(n.arguments[0]))keys.add(n.arguments[0].text);ts.forEachChild(n,texts);}texts(fxAst);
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


 await fs.mkdir(out,{recursive:true});
 const result=await page.evaluate(keys=>{const r=window.__reference,g=r.Game;document.querySelectorAll('.title-fx').forEach(e=>e.remove());document.body.classList.remove('titled');g.S.reducedAnim=true;if(g.S.adv)g.S.adv.paused=true;
 const owned=(ids)=>{g.S.mons=ids.map(([id,level=20,shiny=false])=>g.makeMon(id,level,{shiny}));g.S.team=[g.S.mons[0].uid];return g.S.mons[0];};
 const samples=[];for(const ids of [[[4,15]],[[4,16]],[[4,16],[5,20]],[[4,16,true],[5,20]],[[4,16,true],[5,20,true]],[[133,20]],[[64,100]],[[25,5]]]){const m=owned(ids);samples.push({ids,level:g.levelEvolutions(m),items:g.itemEvolutions(m),blocked:(r.EVOLUTIONS[m.id]||[]).map(e=>({to:e.to,blocked:g.evoBlocked(m,e.to)}))});}
 const m=owned([[4,16]]);m.hp=Math.round(g.maxHp(m)*.4);const before=JSON.parse(JSON.stringify(m)),evolved=g.evolveMon(m.uid,5),after=JSON.parse(JSON.stringify(m));
 return{source:null,methods:{evolveMon:g.evolveMon.toString(),useItem:g.useItem.toString(),receiveTrade:g.receiveTrade?.toString(),levelEvolutions:g.levelEvolutions.toString(),itemEvolutions:g.itemEvolutions.toString()},evolutions:Object.fromEntries(Object.entries(r.EVOLUTIONS).filter(([id])=>+id<=151).map(([id,edges])=>[id,edges.filter(e=>e.to<=151)])),samples,mutation:{before,after,evolved},translations:Object.fromEntries(keys.map(k=>[k,r.I18n.t(k)]))};},[...keys]);
 const auditAst=ts.createSourceFile('native-evolution',injectedApp,99,true),scopes={};function findScopes(n){if(ts.isBinaryExpression(n)&&['a.Game','a.UI'].includes(n.left.getText(auditAst))){let p=n;while(p&&!ts.isFunctionLike(p))p=p.parent;scopes[n.left.getText(auditAst)]=p;}ts.forEachChild(n,findScopes);}findScopes(auditAst);
 result.ui={};result.runtimeEvidence={game:{}};for(const [name,scope]of Object.entries(scopes)){const selected=name==='a.UI'?['rs','gt','Ge','Se','Te']:['cs','he','O','_e','Ge','M','Ct','jt','be','go'];function collect(n){if(ts.isFunctionDeclaration(n)){if(selected.includes(n.name.text))(name==='a.UI'?result.ui:result.runtimeEvidence.game)[n.name.text]=n.getText(auditAst);return;}if(ts.isVariableDeclaration(n)&&selected.includes(n.name.getText(auditAst)))result.runtimeEvidence.game[n.name.getText(auditAst)]=n.getText(auditAst);ts.forEachChild(n,collect);}collect(scope);}
 const tradeAt=injectedApp.indexOf('Na.id=Ps.to');function tradeFunction(n){if(n.pos<=tradeAt&&n.end>=tradeAt){if(ts.isFunctionDeclaration(n))result.methods.incomingTrade=n.getText(auditAst);ts.forEachChild(n,tradeFunction);}}tradeFunction(auditAst);
 result.source=source;await fs.writeFile(out+'/reference.json',JSON.stringify(result,null,2));console.log({samples:result.samples,mutation:result.mutation,methods:Object.fromEntries(Object.entries(result.methods).map(([k,v])=>[k,v?.length]))});
}finally{await browser.close();}
