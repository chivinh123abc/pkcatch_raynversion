import fs from'node:fs';import postcss from'postcss';import{createHash}from'node:crypto';
const r=JSON.parse(fs.readFileSync('docs/evolution-2026-11-18-evidence/reference.json','utf8')),file=r.source.files.find(f=>f.key==='css'),bytes=fs.readFileSync('scratch/live-update-2026-11-18/'+file.file);
if(createHash('sha256').update(bytes).digest('hex')!==file.sha256)throw Error('Evolution CSS hash mismatch');
const out=postcss.root(),source=postcss.parse(bytes),scope='.game-shell .replica-inspect';
source.walkRules(rule=>{
 const selectors=rule.selectors.filter(s=>!s.includes('data-theme=light')&&!s.startsWith(':root')&&/\.(?:btn\b|item-actions|more-actions|evo-btn|evo-ic|evo-ready)/.test(s));if(!selectors.length)return;
 let clone=rule.clone({selector:selectors.map(s=>{s=s.replace(/^(?:\.px|:where\(\.px\))\s+/,'');return scope+(s.includes('.more-actions')?' ': ' .more-actions ')+s;}).join(',')});
 clone.walkDecls(d=>d.value=d.value.replaceAll('url(assets/','url(/assets/'));
 for(let p=rule.parent;p.type!=='root';p=p.parent)if(p.type==='atrule'&&['media','supports'].includes(p.name))clone=postcss.atRule({name:p.name,params:p.params,nodes:[clone]});out.append(clone);
});
const vars=postcss.rule({selector:scope+' .more-actions'});source.walkDecls(d=>{if(['--r3o','--r5o'].includes(d.prop))vars.append(d.clone());});out.append(vars);
// Native outline class is semantic; keep keyboard focus but undo the Tailwind utility.
out.append(postcss.parse(scope+' .more-actions .btn.outline{outline:revert}'));
fs.writeFileSync('src/styles/evolution-reference.css','/* Generated native evolution controls; '+file.sha256+' */\n'+out.toString());console.log({rules:out.nodes.length});
