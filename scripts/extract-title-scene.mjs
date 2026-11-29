import fs from 'node:fs';
import ts from 'typescript';
import {createHash} from 'node:crypto';
const reference=JSON.parse(fs.readFileSync('docs/ui-runtime-2026-11-17-evidence/reference.json','utf8'));
const app=reference.source.files.find(f=>f.key==='app'),file='scratch/live-update-2026-11-17/'+app.file,bytes=fs.readFileSync(file);
if(createHash('sha256').update(bytes).digest('hex')!==app.sha256||app.sha256!=='17255d8d2e14859c34f27540f0f09c3841cefb27662fdb08950c9ba9faceadc7')throw Error('Unverified title source');
const ast=ts.createSourceFile(file,bytes.toString(),ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);let module;
const visit=n=>{if(ts.isBinaryExpression(n)&&ts.isPropertyAccessExpression(n.left)&&n.left.name.text==='Title')module=n.right;ts.forEachChild(n,visit);};visit(ast);
const wanted=['u','Je','xe','Ne','oa','P'],functions={};
const collect=n=>{if(ts.isFunctionDeclaration(n)&&wanted.includes(n.name?.text))functions[n.name.text]=n.getText(ast);ts.forEachChild(n,collect);};collect(module);
if(wanted.some(k=>!functions[k]))throw Error('Title visual helpers changed');
let visual=wanted.map(k=>functions[k]).join('\n');
// Compatibility aliases only; production layout and motion use the original pen-walker/body structure.
visual=visual.replace('class="pen-walker"','class="pen-walker title-walker"').replace('class="body"','class="body title-sprite"').replace('class="ti-ball"','class="ti-ball title-ball"').replace('_e.dataset.id=ue,','_e.dataset.id=ue,_e.dataset.species=ue,_e.dataset.shiny=String(J),');
const wrapper=`// @ts-nocheck — generated pinned native decorative helpers; lifecycle is owned by the adapter below.
// App SHA256 ${app.sha256}. No account, gameplay, save or application module is embedded.
export function runTitleVisual(host, {pool,bounds,src,count,reduced}) {
 let stopped=false;const timers=new Set(),animations=new Set();
 const forever=()=>new Promise(()=>{});
 const Ft=(fn,ms)=>{if(stopped)return 0;const id=setTimeout(()=>{timers.delete(id);if(!stopped)fn();},ms);timers.add(id);return id;};
 const V=ms=>stopped?forever():new Promise(resolve=>Ft(resolve,ms));
 const y=html=>{const template=document.createElement('template');template.innerHTML=html.trim();const element=template.content.firstElementChild;
  for(const el of [element,...element.querySelectorAll('*')]){const animate=el.animate.bind(el);el.animate=(frames,options)=>{if(stopped)return {finished:forever(),cancel(){}};const animation=animate(frames,options);animations.add(animation);
   const finished=animation.finished.then(value=>{animations.delete(animation);return stopped?forever():value;},()=>{animations.delete(animation);return forever();});
   return new Proxy(animation,{get(target,key){if(key==='finished')return finished;const value=Reflect.get(target,key,target);return typeof value==='function'?value.bind(target):value;}});};}return element;};
 const a={POKEDEX:pool.map(id=>({id})),SPRITE_BOUNDS:bounds},aa=()=>({dex:[Math.min(...pool),Math.max(...pool)]}),ne=()=>reduced,ka=count,Ye=2,ee=src;
 let r=null;
 const te=(name,x,y0)=>{const el=y('<i class="'+name+'"></i>');el.style.left=x+'px';el.style.top=y0+'px';el.style.zIndex=99;r.appendChild(el);return el;};
 ${visual}
 P(host);
 return ()=>{stopped=true;timers.forEach(clearTimeout);timers.clear();animations.forEach(a=>a.cancel());animations.clear();host.replaceChildren();};
}
`;
fs.writeFileSync('src/game/presentation/titleReference.ts',wrapper);
fs.writeFileSync('src/data/titleUiReference.json',JSON.stringify({source:reference.source,accent:reference.titleConfig.accent,legal:reference.titleConfig.legal},null,2)+'\n');
for(const key of ['discord','google'])if(reference.titleConfig[key])fs.writeFileSync(`public/assets/ui/title-${key}.svg`,reference.titleConfig[key].replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace('class="dc"','class="dc" style="color:white"'));
console.log({helpers:wanted,visualBytes:visual.length});
