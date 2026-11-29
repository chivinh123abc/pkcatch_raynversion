import fs from'node:fs';import postcss from'postcss';import{createHash}from'node:crypto';const r=JSON.parse(fs.readFileSync('docs/dex-candy-2026-11-17-evidence/reference.json','utf8'));const file=r.source.files.find(f=>f.key==='css'),buf=fs.readFileSync('scratch/live-update-2026-11-17/'+file.file);if(file.sha256!=='32d3974492f51b0d8cd791978053e9fe1a718ddc35c56024a3be10ec5bf46a6c'||createHash('sha256').update(buf).digest('hex')!==file.sha256)throw Error('Unverified Dex styles');
const out=postcss.root();postcss.parse(buf).walkRules(rule=>{if(rule.parent.type==='atrule'&&rule.parent.name.includes('keyframes'))return;const selectors=rule.selectors.filter(s=>!s.includes('data-theme=light')&&/\.(?:statbars|dc-x-ic|dc-shiny|dc-mine|dc-intro|dex-where|shiny-ico|intro-btn|legend-intro|legend-glow|xp-glow)\b/.test(s));if(!selectors.length)return;let clone=rule.clone({selector:selectors.map(s=>s.includes('.legend-intro')?s.replaceAll('iframe','.native-intro-player'):'.game-shell :is(.replica-detail,.replica-inspect) '+s.replace(/^html\.px\s+|^\.px\s+/, '')).join(',')});clone.walkDecls(d=>d.value=d.value.replaceAll('url(assets/','url(/assets/').replaceAll('../assets/','/assets/'));for(let p=rule.parent;p.type!=='root';p=p.parent)if(p.type==='atrule'&&['media','supports','container'].includes(p.name))clone=postcss.atRule({name:p.name,params:p.params,nodes:[clone]});out.append(clone);});
// Native "outline" is a button variant, not Tailwind's solid outline utility.
// Revert only this control to browser outline behavior, retaining keyboard focus.
// The shared adapter omitted the pixel outline polygon and overwrites outline
// palette variables. Copy their native definitions onto this control only.
const nativeCss=postcss.parse(buf),shinySelector='.game-shell .replica-detail .dc-shiny:not(#_)';
nativeCss.walkDecls('--r3o',decl=>{out.append(postcss.rule({selector:shinySelector,nodes:[decl.clone()]}));});
nativeCss.walkRules(rule=>{
  if(!['.px :is(.btn.ghost,.btn.outline,.mp-go.ghost):not(#_)','.px .btn.outline:not(#_)'].includes(rule.selector))return;
  let clone=rule.clone({selector:shinySelector});
  for(let parent=rule.parent;parent.type!=='root';parent=parent.parent)if(parent.type==='atrule'&&['supports','media'].includes(parent.name))clone=postcss.atRule({name:parent.name,params:parent.params,nodes:[clone]});
  out.append(clone);
});
out.append(postcss.parse('.game-shell .replica-inspect .xpbar.big>div{transition:none}.game-shell .replica-detail .dc-shiny{z-index:2;outline:revert}.game-shell .replica-detail .dc-shiny:not(#_){color:var(--text)}.native-intro-player{display:block;flex:none}.legend-intro.replay{z-index:3000}'));
fs.writeFileSync('src/styles/dex-candy-reference.css','/* Generated from native build '+r.source.build+' by scripts/extract-dex-candy.mjs. */\n'+out.toString());fs.writeFileSync('src/data/dexPresentationReference.json',JSON.stringify({source:r.source,locations:r.locations,zones:r.zoneRequirements.map(({id,cond,ids})=>({id,cond,ids})),introIds:r.intro.has.filter(x=>x.has).map(x=>x.id)},null,2)+'\n');console.log({locations:Object.keys(r.locations).length,rules:out.nodes.length});
