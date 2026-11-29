import fs from'node:fs';import postcss from'postcss';import{createHash}from'node:crypto';
const r=JSON.parse(fs.readFileSync('docs/evolution-2026-11-18-evidence/followup-native.json','utf8')),file=r.source.files.find(f=>f.key==='css'),bytes=fs.readFileSync('scratch/live-update-2026-11-18/'+file.file);
if(createHash('sha256').update(bytes).digest('hex')!==file.sha256)throw Error('Unverified evolve-all CSS');
const source=postcss.parse(bytes),out=postcss.root(),animations=new Set(),prefix='.game-shell .evolution-batch';
const strip=s=>s.replace(/^(?:\.px|:where\(\.px\))\s+/,'');
function add(rule,selectors){if(!selectors.length)return;let node=rule.clone({selector:selectors.join(',')});node.walkDecls(d=>{d.value=d.value.replaceAll('url(assets/','url(/assets/');if(d.prop.startsWith('animation'))d.value.split(/[ ,]+/).forEach(v=>animations.add(v));});for(let p=rule.parent;p.type!=='root';p=p.parent)if(p.type==='atrule'&&['media','supports'].includes(p.name))node=postcss.atRule({name:p.name,params:p.params,nodes:[node]});out.append(node);}
source.walkRules(rule=>{
 if(rule.parent.type==='atrule'&&rule.parent.name.includes('keyframes'))return;
 const selectors=rule.selectors.filter(s=>!s.includes('data-theme=light')&&!s.startsWith(':root'));
 add(rule,selectors.filter(s=>/\.(?:modal\b|modal-body|modal-actions|dexcard-modal|dc-head|dc-sum|dc-x\b|dc-x-ic|oc-|evo-recap|btn\b)/.test(s)).map(s=>prefix+' '+strip(s)));
 add(rule,selectors.filter(s=>s.startsWith('#pc-evo-all')).map(s=>'.game-shell '+s));
 add(rule,selectors.filter(s=>s.includes('.pc-cell')&&s.includes('.pc-evo')).map(s=>'.game-shell .collection-page '+strip(s)));
 add(rule,selectors.map(strip).filter(s=>s.startsWith('.btn')||/^:(?:is|where)\(\.btn/.test(s)).map(s=>'.game-shell #pc-evo-all'+(s.startsWith('.btn')?s.slice(4):s)));
});
const vars=postcss.rule({selector:prefix+',.game-shell #pc-evo-all'});source.walkDecls(d=>{if(d.prop.startsWith('--')&&['.px','.px,.px .px-grid'].includes(d.parent.selector))vars.append(d.clone());});out.append(vars);
source.walkAtRules(/keyframes$/,rule=>{if(animations.has(rule.params))out.append(rule.clone());});
const names=new Map();out.walkAtRules(/keyframes$/,rule=>{names.set(rule.params,'evolution-batch-'+rule.params);rule.params='evolution-batch-'+rule.params;});out.walkDecls(/^animation/,d=>{d.value=d.value.replace(/[a-zA-Z][\w-]*/g,n=>names.get(n)||n);});
fs.writeFileSync('src/styles/evolution-batch-reference.css','/* Generated native evolve-all modal/controls; '+file.sha256+' */\n'+out.toString());console.log({rules:out.nodes.length});
