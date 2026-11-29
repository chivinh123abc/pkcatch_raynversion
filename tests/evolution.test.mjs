const storage=new Map();globalThis.localStorage={getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value),removeItem:key=>storage.delete(key)};
import{test}from'node:test';import assert from'node:assert/strict';import{build}from'esbuild';import fs from'node:fs';
const result=await build({stdin:{contents:"export * from './src/game/domain/evolution';export {familyRoot} from './src/game/domain/chapterOne';export {createGameStore} from './src/store/useGameStore';export {createPokemonInstance} from './src/game/domain/pokemon';",resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'esm'});
const{canEvolve,familyRoot,createGameStore,createPokemonInstance,evolutionBlocked,levelEvolutions,receivedTradeEvolution}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
const reference=JSON.parse(fs.readFileSync('docs/evolution-2026-11-18-evidence/reference.json','utf8'));
const make=(store,id,level=20,shiny=false)=>createPokemonInstance(id,level,shiny,store.runtime);
test('Kanto evolution gates match audited native level, stone, duplicate and shiny samples',()=>{
 const s=createGameStore();for(const row of reference.samples){const owned=row.ids.map(args=>make(s,...args)),mon=owned[0];assert.deepEqual(levelEvolutions(mon,owned),row.level.filter(e=>e.to<=151));for(const edge of row.blocked.filter(e=>e.to<=151))assert.equal(evolutionBlocked(mon,edge.to,owned),edge.blocked,JSON.stringify(row.ids));}
});
test('level evolution commits once at reveal, preserving UID, shiny, provenance, EXP and HP ratio',()=>{
 const s=createGameStore(),m={...make(s,4,16,true),where:'Route 1',wins:37,exp:12,ot:'Trainer#123'};m.currentHp=Math.round(m.maxHp*.4);s.setState({party:[m],pcBox:[],pokedexCaught:[4],buddy:{uid:m.uid,ko:2},partyPresets:[[m.uid],null,null]});
 assert.equal(s.getState().beginEvolution(m.uid,5),true);const key=s.getState().evolutionPresentation.key;assert.equal(s.getState().party[0].speciesId,4);assert.equal(s.getState().commitEvolution(key+1),false);assert.equal(s.getState().commitEvolution(key),true);assert.equal(s.getState().commitEvolution(key),false);
 const n=s.getState().party[0];assert.equal(n.uid,m.uid);assert.equal(n.speciesId,5);for(const k of ['isShiny','where','wins','exp','ot','caughtAt','level'])assert.equal(n[k],m[k]);assert.equal(n.currentHp,Math.round(n.maxHp*m.currentHp/m.maxHp));assert.deepEqual(s.getState().buddy,{uid:m.uid,ko:2});assert.equal(s.getState().partyPresets[0][0],m.uid);assert(s.getState().pokedexCaught.includes(5));s.getState().finishEvolution(key);assert.equal(s.getState().evolutionPresentation,null);
});
test('stones require the right item and commit once; trade species reject level and Link Cable shortcuts',()=>{
 const s=createGameStore(),p=make(s,25,5),k=make(s,64,100);s.setState({party:[p],pcBox:[k],items:{'thunder-stone':1,'fire-stone':2,'link-cable':9}});
 assert.equal(s.getState().beginEvolution(p.uid,26,'fire-stone'),false);assert.equal(s.getState().beginEvolution(k.uid,65),false);assert.equal(s.getState().beginEvolution(k.uid,65,'link-cable'),false);assert.equal(s.getState().items['link-cable'],9);
 assert.equal(s.getState().beginEvolution(p.uid,26,'thunder-stone'),true);const key=s.getState().evolutionPresentation.key;assert.equal(s.getState().party[0].speciesId,26);assert.equal(s.getState().items['thunder-stone'],0);assert.equal(s.getState().commitEvolution(key),false);s.getState().finishEvolution(key);assert.equal(s.getState().beginEvolution(p.uid,26,'thunder-stone'),false);
 const traded=receivedTradeEvolution(k,[p]);assert.equal(traded.speciesId,65);assert.equal(traded.uid,k.uid);assert.equal(s.getState().pcBox[0].speciesId,64);
});
test('unavailable targets, ordinary duplicates and cancelled/stale requests cannot evolve',()=>{
 const s=createGameStore(),m=make(s,4,16),target=make(s,5);s.setState({party:[m],pcBox:[target]});assert.equal(s.getState().beginEvolution(m.uid,5),false);assert.equal(s.getState().beginEvolution(m.uid,6),false);s.setState({pcBox:[]});s.getState().beginEvolution(m.uid,5);const key=s.getState().evolutionPresentation.key;s.getState().finishEvolution(key);assert.equal(s.getState().commitEvolution(key),false);assert.equal(s.getState().party[0].speciesId,4);
});

test('stone families use the native family root after evolution',()=>{
 for(const [id,root]of [[36,173],[38,37],[40,174],[59,58],[91,90],[103,102],[121,120],[134,133],[135,133],[136,133]])assert.equal(familyRoot(id),root);
});
test('an evolved Pokemon survives save/load without serializing a presentation or changing team references',()=>{
 storage.clear();const s=createGameStore();s.getState().chooseStarter(4);const mon={...s.getState().party[0],level:16};s.setState({party:[mon],pendingTeam:{partyUids:[mon.uid],pcUids:[]}});assert(s.getState().beginEvolution(mon.uid,5));const key=s.getState().evolutionPresentation.key;assert(s.getState().commitEvolution(key));s.getState().finishEvolution(key);s.getState().saveGame(true);
 const saved=JSON.parse(storage.get('pokecatch_save_v1'));assert.equal(saved.saveVersion,4);assert.equal(saved.evolutionPresentation,undefined);assert.equal(saved.evolutionQueue,undefined);const reloaded=createGameStore();reloaded.getState().loadGame();assert.equal(reloaded.getState().party[0].speciesId,5);assert.equal(reloaded.getState().party[0].uid,mon.uid);assert.equal(reloaded.getState().pendingTeam.partyUids[0],mon.uid);assert.equal(reloaded.getState().evolutionPresentation,null);
});

test('evolve all matches native snapshot, includes the team and walks level chains without items or trades',()=>{
 const native=JSON.parse(fs.readFileSync('docs/evolution-2026-11-18-evidence/followup-native.json','utf8')),s=createGameStore(),mons=native.before.map(m=>({...make(s,m.id,m.level),uid:m.uid})),items={'fire-stone':3,'thunder-stone':2,'water-stone':1,'link-cable':8};s.setState({party:[mons[0]],pcBox:mons.slice(1),items,pokedexCaught:mons.map(m=>m.speciesId),pokedexSeen:mons.map(m=>m.speciesId),evolutionQueue:[mons[0].uid,mons[1].uid]});
 const rows=s.getState().evolveAllByLevel(),after=[...s.getState().party,...s.getState().pcBox];assert.deepEqual(after.map(m=>({uid:m.uid,id:m.speciesId,level:m.level})),native.after);assert.equal(rows.length,3);assert(rows.every(r=>r.isNew));assert.deepEqual(s.getState().items,items);assert.equal(s.getState().evolutionPresentation,null);assert.deepEqual(s.getState().evolutionQueue,[]);assert.deepEqual(s.getState().evolveAllByLevel(),[]);assert(s.getState().pokedexCaught.includes(5));assert(s.getState().pokedexCaught.includes(6));
});
test('Can evolve uses native level or available stone gates, excluding trade and blocked targets',()=>{
 const s=createGameStore(),p=make(s,25,5),k=make(s,64,100),c=make(s,10,7),target=make(s,26),pool=[p,k,c];assert.equal(canEvolve(p,pool,{}),false);assert.equal(canEvolve(p,pool,{'thunder-stone':1}),true);assert.equal(canEvolve(p,[...pool,target],{'thunder-stone':1}),false);assert.equal(canEvolve(k,pool,{'link-cable':99}),false);assert.equal(canEvolve(c,pool,{}),true);
});
test('batch eligibility is a snapshot and a newly freed slot waits for the next batch',()=>{
 const s=createGameStore(),a=make(s,4,16),b=make(s,5,36);s.setState({party:[a],pcBox:[b]});let rows=s.getState().evolveAllByLevel();assert.deepEqual(rows.map(r=>[r.from,r.to]),[[5,6]]);assert.equal(s.getState().party[0].speciesId,4);rows=s.getState().evolveAllByLevel();assert.deepEqual(rows.map(r=>[r.from,r.to]),[[4,5]]);
});
test('passive family EXP queues the party but leaves the PC to manual evolution',()=>{
 for(const inParty of[false,true]){const s=createGameStore(),m=make(s,10,6),other=make(s,4,5),e=make(s,10,3);m.exp=m.expToNextLevel-1;s.setState({party:inParty?[m]:[other],pcBox:inParty?[]:[m],enemy:e,isCatchable:true,captureRoll:{enemyUid:e.uid,success:true,duplicate:true,shakes:0,probability:1,ball:'pokeball'}});s.getState().catchEnemy();s.getState().finishCapturePresentation(s.getState().capturePresentation.key);const updated=[...s.getState().party,...s.getState().pcBox].find(n=>n.uid===m.uid);assert(updated.level>=7);assert.equal(updated.speciesId,10);assert.deepEqual(s.getState().evolutionQueue,inParty?[m.uid]:[]);assert(levelEvolutions(updated,[...s.getState().party,...s.getState().pcBox]).length>0);s.runtime.beginEncounter('idle');}
});
