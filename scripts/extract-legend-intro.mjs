import fs from'node:fs/promises';import{createHash}from'node:crypto';import ts from'typescript';import{chromium}from'@playwright/test';
const file='scratch/dex-candy/legend-intros.html',html=await fs.readFile(file,'utf8'),meta=JSON.parse(await fs.readFile('docs/dex-candy-2026-11-17-evidence/intro-source.json','utf8'));
if(meta.sha256!=='5abc47fba564da1c2d1fbe7302cb1eb5d577f79c9c934ecd6ff31f3d143bffdc'||createHash('sha256').update(html).digest('hex')!==meta.sha256)throw Error('Intro hash mismatch');
let source=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].at(-1)[1];const ast=ts.createSourceFile('intro',source,99,true),edits=[];
for(const n of ast.statements)if(ts.isVariableStatement(n))for(const d of n.declarationList.declarations){const name=d.name.getText(ast);if(name==='anim')edits.push([d.initializer.getStart(ast),d.initializer.end,'(...args)=>{if(__legendStopped)return {finished:new Promise(()=>{}),cancel(){},pause(){},play(){}};const a=('+d.initializer.getText(ast)+')(...args);return new Proxy(a,{get(t,k){if(k==="finished")return t.finished.catch(error=>__legendStopped?new Promise(()=>{}):Promise.reject(error));const v=Reflect.get(t,k,t);return typeof v==="function"?v.bind(t):v},set(t,k,v){return Reflect.set(t,k,v,t)}})}']);if(name==='toGame')edits.push([d.initializer.getStart(ast),d.initializer.end,"msg=>{if(msg==='done'||msg==='error')__legendConfig.onDone(msg)}"]);if(name==='still'||name==='gif')edits.push([d.initializer.getStart(ast),d.initializer.end,'m=>__legendConfig.sprite(m.id)']);}
for(const[a,b,s]of edits.sort((a,b)=>b[0]-a[0]))source=source.slice(0,a)+s+source.slice(b);
source=source.replace('catch (e) { console.error(e); }','catch (e) { if(!__legendStopped)console.error(e); }').replaceAll('../assets/','/assets/').replace('finally(async () => { layout();','finally(async () => { if(__legendStopped)return;layout();');
const browser=await chromium.launch({channel:'chrome',headless:true});let markup;
try{const page=await browser.newPage();await page.route('**/*',r=>r.abort());await page.setContent(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,''));markup=await page.evaluate(()=>{document.querySelectorAll('script,meta,link,title').forEach(e=>e.remove());let css=[...document.querySelectorAll('style')].map(e=>e.textContent).join('\n').replaceAll('html.player',':host(.player)').replaceAll('body',':host').replaceAll('100vw','100%').replaceAll('100vh','100%');document.querySelectorAll('style').forEach(e=>e.remove());return '<style>'+css+'\n:host{display:block;width:100%;height:100%}main{height:100%}</style>'+document.body.innerHTML;});}finally{await browser.close();}
const wrapper=`// @ts-nocheck — generated native isolated cinematic renderer. SHA256 ${meta.sha256}.
// Standalone canvas/DOM visuals only. No App, save, account or iframe.
export function runLegendIntro(__legendHost,__legendConfig){
 let __legendStopped=false;const __legendFrames=new Set(),__legendAbort=new AbortController();
 const __legendRoot=__legendHost.attachShadow({mode:'open'});__legendHost.classList.add('player');__legendRoot.innerHTML=${JSON.stringify(markup)};
 const document={querySelector:s=>__legendRoot.querySelector(s),querySelectorAll:s=>__legendRoot.querySelectorAll(s),createElement:t=>globalThis.document.createElement(t),documentElement:__legendHost,head:__legendRoot,fonts:globalThis.document.fonts,getAnimations:()=>__legendRoot.getAnimations()};
 const window={ImageDecoder:globalThis.ImageDecoder};const parent=null,location={search:'',hash:'#'+__legendConfig.params};let innerWidth=__legendHost.clientWidth;
 const requestAnimationFrame=fn=>{if(__legendStopped)return 0;let id=globalThis.requestAnimationFrame(t=>{__legendFrames.delete(id);if(!__legendStopped)fn(t)});__legendFrames.add(id);return id};
 const addEventListener=(type,fn,opts={})=>{if(type==='error')return;globalThis.addEventListener(type,event=>{innerWidth=__legendHost.clientWidth;if(!__legendStopped)fn(event)},{...opts,signal:__legendAbort.signal})};
 const __legendAsset=url=>{const m=String(url).match(/\\/assets\\/pokemon\\/art\\/(?:still\\/)?(\\d+)\\.(?:gif|png)$/);return m?__legendConfig.sprite(Number(m[1])):String(url).replace(/^\\.\\.\\/assets\\//,'/assets/')};
 const Image=class extends globalThis.Image{set src(value){super.src=__legendAsset(value)}get src(){return super.src}};
 const fetch=(url,opts={})=>globalThis.fetch(__legendAsset(url),{...opts,signal:__legendAbort.signal}).catch(error=>__legendStopped?new Promise(()=>{}):Promise.reject(error));
 ${source}
 return()=>{__legendStopped=true;__legendAbort.abort();__legendFrames.forEach(globalThis.cancelAnimationFrame);__legendFrames.clear();__legendRoot.getAnimations().forEach(a=>a.cancel());__legendRoot.replaceChildren()};
}
`;
await fs.writeFile('src/game/presentation/legendIntroReference.ts',wrapper);await fs.writeFile('docs/dex-candy-2026-11-17-evidence/intro-adapter.json',JSON.stringify({source:meta,generatedBytes:wrapper.length,playerOnly:true,iframe:false,lazyModule:true,spriteAdapter:'getPokemonArtUrl (local Gen5ani)'},null,2));console.log({generatedBytes:wrapper.length,markupBytes:markup.length});
