import fs from 'node:fs';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
const bundle=await build({stdin:{contents:"export {createGameStore} from './src/store/useGameStore';export {seededRandom} from './src/game/runtime/GameplayRuntime';export {currentChapter,currentNode,chapterUnlocked} from './src/game/data/chapterSelectors';export {currentLevelCap} from './src/game/domain/levelCap';export {levelEvolutions} from './src/game/domain/evolution';export {selectedRoster} from './src/game/domain/teamSelection';export {familyRoot} from './src/game/domain/chapterOne';export {getPokemonSpecies} from './src/data/pokemonData';",resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'esm'});
const api=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'));
const gold=JSON.parse(fs.readFileSync('docs/kanto-learnsets-2026-11-19-evidence/native.json'));
const centersOnly=process.argv.includes('--centers-only');const output='docs/kanto-midgame-2026-11-19-evidence';fs.mkdirSync(output,{recursive:true});
class Clock{
 time=1800000000000;sequence=0;tasks=new Map();now=()=>this.time;
 setTimeout=(fn,ms)=>{const key=++this.sequence;this.tasks.set(key,{fn,at:this.time+ms});return key;};clearTimeout=key=>this.tasks.delete(key);
 advance(ms){const end=this.time+ms;for(let i=0;i<10000;i++){const next=[...this.tasks].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next){this.time=end;return;}this.tasks.delete(next[0]);this.time=next[1].at;next[1].fn();}throw Error('Timer loop');}
}
function run(starter,speed,seed=42){
 const memory=new Map();globalThis.localStorage={getItem:key=>memory.get(key)||null,setItem:(key,value)=>memory.set(key,value),removeItem:key=>memory.delete(key)};
 const clock=new Clock();let random=api.seededRandom(seed),randomDraws=0;const store=api.createGameStore({clock,random:()=>{randomDraws++;return random();}}),milestones=[],nodes=new Set(),moves=new Map(),captures=new Set(),evolutions=[],savePoints=[],rosterChanges=[];
 let moveKey=0,healKey=0,heals=0,whiteouts=0,lastChapter='',lastStep=0,ticks=0;
 const roster=s=>[...s.party,...s.pcBox];
 store.subscribe(s=>{
  const c=s.combatEffect;if(c&&c.key!==moveKey){moveKey=c.key;const actor=c.target==='enemy'?s.party[s.activePartyIndex]:s.enemy,target=c.target==='enemy'?s.enemy:s.party[s.activePartyIndex];assert.ok(actor.currentHp>0,'KO actor starts an attack');
   const types=api.getPokemonSpecies(target.speciesId).types.map(t=>t.toLowerCase()),index=gold.targets.findIndex(row=>row.join('/')===types.join('/')),windows=gold.species[actor.speciesId].battle,row=windows.filter(w=>w.level<=actor.level).at(-1);assert.equal(c.moveKey,row.keys[index],`native choice ${actor.speciesId} Lv${actor.level} vs ${types}`);moves.set(c.moveKey,(moves.get(c.moveKey)||0)+1);
  }
 });
 const parents=JSON.parse(fs.readFileSync('docs/kanto-progression-2026-11-19-evidence/starter-'+starter+'-x'+speed+'-saves.json')),parent=parents.filter(p=>p.label==='before-misty').at(-1);assert.ok(parent);const times=[...parent.save.party,...parent.save.pcBox,parent.save.encounterCheckpoint.enemy].map(m=>Number(m.uid.split('-')[1])||0);clock.time=Math.max(...times)+1000;memory.set('pokecatch_save_v1',JSON.stringify(parent.save));store.getState().loadGame();random=api.seededRandom(seed);randomDraws=0;for(let i=0;i<parent.draws;i++){random();randomDraws++;}store.setState({gameSpeed:speed,isBattling:true});
 assert.equal(api.chapterUnlocked('kanto-4',store.getState()),false);
 for(;ticks<240000&&store.getState().currentChapterId!=='kanto-5';ticks++){
  const s=store.getState();nodes.add(s.currentChapterId+':'+s.nodeType);
  if(s.currentChapterId!==lastChapter){lastChapter=s.currentChapterId;milestones.push({chapter:lastChapter,at:clock.time,cap:api.currentLevelCap(s),badges:[...s.badges],team:s.party.map(m=>({id:m.speciesId,level:m.level}))});if(['kanto-3','kanto-4'].includes(lastChapter)){s.saveGame(true);savePoints.push({label:'after-'+(lastChapter==='kanto-3'?'misty':'surge'),draws:randomDraws,at:clock.time,save:JSON.parse(memory.get('pokecatch_save_v1'))});}}
  if(s.currentStep!==lastStep){lastStep=s.currentStep;if(s.nodeType==='grass'&&['kanto-3','kanto-4'].includes(s.currentChapterId)&&!savePoints.some(p=>p.label==='wild-'+s.currentChapterId)){s.saveGame(true);savePoints.push({label:'wild-'+s.currentChapterId,draws:randomDraws,at:clock.time,save:JSON.parse(memory.get('pokecatch_save_v1'))});}if(s.nodeType==='badge'){s.saveGame(true);savePoints.push({label:s.currentChapterId==='kanto-2'?'before-misty':s.currentChapterId==='kanto-3'?'before-surge':'before-erika',draws:randomDraws,save:JSON.parse(memory.get('pokecatch_save_v1'))});}}
  for(const mon of roster(s)){assert.ok(mon.currentHp>=0&&mon.currentHp<=mon.maxHp);assert.ok(mon.level<=api.currentLevelCap(s),'level cap');}
  if(s.newCatchCard){captures.add(s.newCatchCard.speciesId);s.dismissNewCatchCard();}
  else if(s.pendingAdventureGift)s.chooseAdventureGift(s.pendingAdventureGift.choices?.[0]??s.pendingAdventureGift.items[0]);
  else if(s.evolutionPresentation){s.commitEvolution(s.evolutionPresentation.key);s.finishEvolution(s.evolutionPresentation.key);}
  else if(s.evolutionQueue.length){const mon=roster(s).find(m=>m.uid===s.evolutionQueue[0]),edge=mon&&api.levelEvolutions(mon,roster(s))[0];if(edge){evolutions.push({from:mon.speciesId,to:edge.to,level:mon.level});s.beginEvolution(mon.uid,edge.to);}else store.setState({evolutionQueue:s.evolutionQueue.slice(1)});}
  else if(s.trainerPresentation){if(s.trainerPresentation.stage==='intro')s.finishTrainerIntro(s.trainerPresentation.key);else s.finishTrainerPresentation(s.trainerPresentation.key);}
  else if(s.healPresentation){if(s.healPresentation.key!==healKey){healKey=s.healPresentation.key;heals++;if(store.runtime.context.returnToStartAfterHeal)whiteouts++;
   s.evolveAllByLevel();const fresh=store.getState(),all=roster(fresh),preferred=fresh.currentChapterId==='kanto-2'?[25,2,70,44,20,22,12,69,43,8,7,5,4]:fresh.currentChapterId==='kanto-3'?[51,50,75,74,70,2,20,22,12,5,8]:[6,5,59,58,38,37,18,22,12,65,64,2,20];const candidates=[...all].sort((a,b)=>{const ia=preferred.indexOf(a.speciesId),ib=preferred.indexOf(b.speciesId);return (ia<0?999:ia)-(ib<0?999:ib)||b.level-a.level;}).filter((m,i,arr)=>arr.findIndex(x=>api.familyRoot(x.speciesId)===api.familyRoot(m.speciesId))===i).slice(0,6);const before=api.selectedRoster(fresh).party.map(m=>m.uid).join();for(let i=0;i<candidates.length;i++){const selected=api.selectedRoster(store.getState()),m=candidates[i],at=selected.party.findIndex(x=>x.uid===m.uid);if(at<0)store.getState().withdrawPokemon(m.uid,selected.party[i]?.uid);else for(let j=at;j>i;j--)store.getState().movePartyMember(m.uid,-1);}const after=api.selectedRoster(store.getState()).party;if(before!==after.map(m=>m.uid).join())rosterChanges.push({chapter:fresh.currentChapterId,step:fresh.currentStep,party:after.map(m=>({id:m.speciesId,level:m.level}))});}if(!store.runtime.context.returnToStartAfterHeal&&!savePoints.some(p=>p.label==='before-center'&&p.save.currentChapterId===s.currentChapterId)){store.getState().saveGame(true);savePoints.push({label:'before-center',draws:randomDraws,save:JSON.parse(memory.get('pokecatch_save_v1'))});}s.finishHealPresentation(healKey);for(const m of store.getState().party){assert.equal(m.currentHp,m.maxHp,'Center HP');assert.equal(m.status,undefined,'Center status');}}
  else if(s.activeDrop)s.finishItemDrop(s.activeDrop.id);
  else if(s.combatEffect)s.finishCombatEffect(s.combatEffect.key);
  else if(s.capturePresentation)s.finishCapturePresentation(s.capturePresentation.key);
  else if(s.fieldPresentation)s.finishFieldPresentation(s.fieldPresentation.key);
  else s.tickCombat();
  clock.advance(100);
 }
 const s=store.getState();s.saveGame(true);if(s.currentChapterId==='kanto-5')savePoints.push({label:'after-erika',draws:randomDraws,at:clock.time,save:JSON.parse(memory.get('pokecatch_save_v1'))});if(s.currentChapterId==='kanto-5'){assert.deepEqual(s.badges,['boulder-badge','cascade-badge','thunder-badge','rainbow-badge']);assert.ok(['kanto-1','kanto-2','kanto-3','kanto-4'].every(id=>s.completedChapters.includes(id)));}const result={starter,speed,seed,complete:s.currentChapterId==='kanto-5',ticks,virtualMs:clock.time-1800000000000,heals,whiteouts,milestones,captures:[...captures],evolutions,rosterChanges,nodes:[...nodes],moves:Object.fromEntries(moves),state:{chapter:s.currentChapterId,step:s.currentStep,node:s.nodeType,phase:store.runtime.phase,log:s.battleLog,cap:api.currentLevelCap(s),badges:s.badges,completed:s.completedChapters,team:s.party.map(m=>({id:m.speciesId,level:m.level,hp:m.currentHp})),pcCount:s.pcBox.length},watchdogs:store.runtime.events().filter(e=>e.event==='watchdog')};
 fs.writeFileSync(`${output}/${centersOnly?'center-':''}starter-${starter}-x${speed}.json`,JSON.stringify(result,null,2));fs.writeFileSync(`${output}/${centersOnly?'center-':''}starter-${starter}-x${speed}-saves.json`,JSON.stringify(savePoints));store.runtime.beginEncounter();console.log(result.state,{starter,speed,complete:result.complete,ticks,whiteouts});return result;
}
const results=[];
for(const starter of process.argv.includes('--char')?[4]:process.argv.includes('--probe')||centersOnly?[1]:[1,4,7])for(const speed of process.argv.includes('--probe')?[3]:[1,2,3])results.push(run(starter,speed));
if(!centersOnly){const normalized=r=>({state:r.state,captures:r.captures,evolutions:r.evolutions,moves:r.moves,whiteouts:r.whiteouts});for(const id of[1,4,7]){const rows=results.filter(r=>r.starter===id);for(const row of rows.slice(1))assert.deepEqual(normalized(row),normalized(rows[0]),'Speed changed progression');}}
if(!centersOnly)fs.writeFileSync(output+'/summary.json',JSON.stringify({paceInvariant:results.length===9,parent:'earned pre-Misty checkpoints from docs/kanto-progression-2026-11-19-evidence',kind:'Logical progression with renderer acknowledgements simulated; no level/HP/XP grants, not FX timing or real play duration',results:results.map(({state,...r})=>({...r,state}))},null,2));
if(results.some(r=>!r.complete))process.exitCode=1;
