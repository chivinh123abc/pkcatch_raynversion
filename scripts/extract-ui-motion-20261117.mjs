import fs from 'node:fs';
import {createHash} from 'node:crypto';
import postcss from 'postcss';
const ref=JSON.parse(fs.readFileSync('docs/ui-runtime-2026-11-17-evidence/reference.json','utf8'));
const css=ref.source.files.find(f=>f.key==='css'),bytes=fs.readFileSync('scratch/live-update-2026-11-17/'+css.file);
if(createHash('sha256').update(bytes).digest('hex')!==css.sha256)throw Error('Unverified motion CSS');
const source=postcss.parse(bytes),out=postcss.root();
const wrap=(rule,clone)=>{for(let p=rule.parent;p.type!=='root';p=p.parent)if(p.type==='atrule'&&['media','supports','container'].includes(p.name))clone=postcss.atRule({name:p.name,params:p.params,nodes:[clone]});out.append(clone);};
const buttonGroup=s=>{
 if(!/^:(?:is|where)\(/.test(s))return null;let depth=0,end=-1;
 for(let i=s.indexOf('(');i<s.length;i++){if(s[i]==='(')depth++;if(s[i]===')'&&!--depth){end=i;break;}}
 const start=s.indexOf('('),parts=postcss.list.comma(s.slice(start+1,end)).filter(part=>/^\.btn(?:[.:#[]|$)/.test(part));
 return end>=0&&parts.length?s.slice(0,start+1)+parts.map(p=>p.replaceAll('.btn','.ob-btn')).join(',')+')'+s.slice(end+1):null;
};
source.walkRules(rule=>{
 if(rule.parent.type==='atrule'&&rule.parent.name.includes('keyframes'))return;
 if(rule.selectors.some(s=>[':root','.px'].includes(s))){
  const nodes=rule.nodes.filter(n=>n.type==='decl'&&n.prop.startsWith('--')).map(n=>n.clone());
  if(nodes.length)wrap(rule,postcss.rule({selector:'.onboarding-root .title-fx',nodes}));
 }
 if(rule.selectors.includes('body')){
  const pattern=rule.nodes.find(n=>n.type==='decl'&&n.prop==='--ball-pattern');if(pattern)out.append(postcss.rule({selector:'.onboarding-root .title-fx',nodes:[pattern.clone()]}));
 }
 const selectors=[];
 for(let original of rule.selectors){
  if(original.includes('data-theme=light'))continue;
  const s=original.replace(/^html\.px\s+|^\.px\s+|^:where\(\.px\)\s+/,'');
  const group=buttonGroup(s);
  if(group){selectors.push('.onboarding-root .title-fx '+group);continue;}
  if(/^\.side-nav (?:\[data-screen=pokedex\] )?\.new$/.test(s))selectors.push(s.includes('pokedex')?'.game-shell .game-sidebar .side-nav-btn[data-notification=pokedex]>.sidebar-collection-unread':'.game-shell .game-sidebar .side-nav-btn>.sidebar-collection-unread');
  else if(/(?:#team-slots|#team-mini|#team-rail).*\.sprbox img/.test(s))selectors.push('.game-shell '+s.replace(/#team-rail \.tr-row:nth-child\((\d)\)/g,'#team-rail .rail-entry:nth-child($1) .tr-row').replaceAll('.sprbox img',':is(.replica-sprite,.sprbox) img'));
  else if(s==='.ally:not(.fainted) .wrap>img')selectors.push('.game-shell .battle-mon.ally .battle-sprite:not(.mon-ko)');
  else if(s==='.enemy:not(.fainted):not(.ko) .wrap>img')selectors.push('.game-shell .battle-mon.enemy .battle-sprite:not(.mon-ko)');
  else if(/\.slot\.swap-out|\.pc-grid\.drop-over|\.pc-cell\.dragging|\.slot(?:\.filled)?\.dragging|\.lifted|mon-sorting/.test(s))selectors.push(s.startsWith('body.')?s.replace(/^body\.mon-sorting/,'body.mon-sorting .game-shell'):'.game-shell '+s);
  else if(/\.ti-|^\.title-fx$/.test(s)&&!s.includes('lab-'))selectors.push('.onboarding-root '+s.replaceAll('.btn','.ob-btn'));
  else if(/^(?:button)?\.btn[^\s]*$/.test(s))selectors.push('.onboarding-root .title-fx '+s.replaceAll('.btn','.ob-btn'));
  else if(s==='.pn-ic')selectors.push('.onboarding-root .title-fx .pn-ic');
  else if(/\.pen-walker|^\.pen-dust|^\.pen-dust[ >:.]/.test(s)&&!s.includes('#')&&!s.includes('.pen-tabs'))selectors.push('.onboarding-root .title-fx '+s);
 }
 if(!selectors.length)return;
 const clone=rule.clone({selector:selectors.join(',')});
 clone.walkDecls(d=>{d.value=d.value.replaceAll('../assets/','/assets/');});wrap(rule,clone);
});
const names=new Set(['pen-idle','dexNewIn','dexNewHop']);
out.walkDecls(d=>{if(d.prop.startsWith('animation'))for(const word of d.value.split(/[\s,]+/))names.add(word);});
source.walkAtRules('keyframes',rule=>{if(names.has(rule.params))out.append(rule.clone());});
out.append(postcss.parse(`
.onboarding-root .title-fx{font:500 20px var(--font);--ti-accent:${ref.titleConfig.accent};--fs-caption:16px}
.onboarding-root .title-fx .ti-logo{font-family:var(--font-title);animation:none}
.onboarding-root .title-fx .ti-main{padding:0}
.onboarding-root .title-fx .ob-btn{font-family:var(--font);line-height:normal;clip-path:none;overflow:visible}
.onboarding-root .title-fx .ob-btn.outline:not(:focus-visible){outline:0}
.onboarding-root .title-fx .ti-menu{animation:none}
.onboarding-root .title-fx .ti-account{margin-top:0}
.onboarding-root .title-fx .ti-provider-icon{width:20px;height:20px;flex:none}
.game-shell .collection-page .slot.filled .replica-team-art .replica-sprite{animation:none}
@media(prefers-reduced-motion:reduce){.game-shell .battle-mon .battle-sprite{animation:none}}
@media(prefers-reduced-motion:reduce){.game-shell #team-slots .slot.filled :is(.replica-sprite,.sprbox) img,.game-shell #team-mini .slot.filled :is(.replica-sprite,.sprbox) img,.game-shell #team-rail .tr-row :is(.replica-sprite,.sprbox) img{animation:none}}
`));
const badge=ref.notifications['#tabs [data-screen=team] .new'].style;
out.append(postcss.rule({selector:'.game-shell .game-sidebar .side-nav-btn>.sidebar-collection-unread',nodes:['font-family','line-height'].map(prop=>postcss.decl({prop,value:badge[prop]}))}));
fs.writeFileSync('src/styles/ui-motion-20261117-reference.css',`/* Generated by scripts/extract-ui-motion-20261117.mjs; CSS SHA256 ${css.sha256}. */\n`+out.toString());
console.log({rules:out.nodes.length,keyframes:[...names].filter(n=>/idle|New|ti-|pen/.test(n))});
