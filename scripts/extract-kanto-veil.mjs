import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import postcss from 'postcss';
const source=JSON.parse(await fs.readFile('docs/shell-2026-11-18-evidence/source.json','utf8'));
const css=source.files.find(f=>f.key==='css');
const body=await fs.readFile('scratch/live-update-2026-11-18/'+css.file,'utf8');
if(createHash('sha256').update(body).digest('hex')!==css.sha256)throw Error('Veil CSS source changed');
const root=postcss.parse(body),rules=[];
root.walkRules(rule=>{
 if(rule.selector!=='.enemy.veiled .wrap>img')return;
 const copy=rule.clone({selector:'.battle-mon.enemy.veiled .battle-sprite'});
 rules.push(rule.parent.type==='atrule'?rule.parent.clone({nodes:[copy]}):copy);
});
root.walkAtRules('keyframes',rule=>{if(rule.params==='veil-waver')rules.push(rule.clone());});
if(rules.length!==3)throw Error('Unexpected veil rules');
await fs.writeFile('src/styles/kanto-veil-reference.css','/* Native veil adapter; SHA256 '+css.sha256+' */\n'+rules.map(r=>r.toString()).join('\n')+'\n');
console.log({veilRules:rules.length,source:css.sha256});
