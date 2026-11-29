import fs from 'node:fs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {build} from 'esbuild';

const native=JSON.parse(fs.readFileSync('docs/kanto-final-data-2026-11-19-evidence/native.json'));
const catalog=JSON.parse(fs.readFileSync('src/data/kantoChapterReference.json'));
const reference=JSON.parse(fs.readFileSync('src/data/kantoRuntimeReference.json'));
const bundle=await build({stdin:{contents:"export {generateChapterSteps,defaultChapterRun} from './src/game/data/chapterGenerator';export {nodePool,chapterUnlocked} from './src/game/data/chapterSelectors';export {currentLevelCap} from './src/game/domain/levelCap';export {levelExperience,referenceLevel} from './src/game/domain/chapterOne';export {kantoTrainerPayout,kantoLeagueXp} from './src/game/domain/kantoRewards';",resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'esm'});
const api=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'));
const nodesFor=(c,extra={})=>api.generateChapterSteps(c.id,{...api.defaultChapterRun(c.id),...extra});
const compact=pool=>pool.map(p=>[p.id,p.w,p.min,p.max,p.on]);

test('Koga through Champion: all ten raw definitions, names, teams and 207 pools match native',()=>{
 let contexts=0;
 assert.equal(native.chapters.length,10);
 for(const c of native.chapters){
  assert.deepEqual(catalog.chapters[c.index].definition,c.definition,c.id);
  assert.equal(reference.chapters[c.index].ace,c.ace);
  for(const t of c.templates){
   const stored=reference.chapters[c.index].steps[t.templateIndex];
   assert.equal(stored.name,t.name);
   assert.equal(stored.scene?.src?.replace(/^\//,''),t.scene?.src);
   assert.equal(stored.scene?.indoor,t.scene?.indoor);
   if(t.team)assert.deepEqual(stored.team,t.team);
   for(const [context,pool] of Object.entries(t.pools)){
    const [phase,weather]=context.split(':');
    assert.deepEqual(compact(api.nodePool({source:{chapterId:c.id,templateIndex:t.templateIndex}},c.id,phase,weather)),compact(pool),c.id+':'+t.templateIndex+':'+context);
    contexts++;
   }
  }
 }
 assert.equal(contexts,207);
});

test('all generated boss teams and League lineups use native scaled levels and rewards',()=>{
 for(const c of native.chapters){
  const nodes=nodesFor(c),boss=nodes.find(n=>n.type==='badge'),raw=c.templates.find(t=>t.raw.kind==='gym');
  assert.deepEqual(boss.trainer.team.map(m=>[m.speciesId,m.level]),raw.team,c.id);
  assert.equal(boss.trainer.power,raw.raw.power);
  assert.equal(boss.trainer.rewardMoney,raw.raw.reward);
  const routeTrainers=nodes.filter(n=>n.type==='red'&&n.trainer.league);
  assert.deepEqual(routeTrainers.map(n=>n.trainer.team.map(m=>[m.speciesId,m.level])),c.leagueTrainers.map(n=>n.team));
  if(c.definition.league)assert.equal(routeTrainers.length,4);
  assert.equal(nodes.filter(n=>n.trainer?.gymTrainer).length,c.gymTrainers.length);
 }
});

test('caps, EXP 1–100 and sequential chapter unlocks match native',()=>{
 for(const row of native.caps)assert.equal(api.currentLevelCap({completedChapters:Array.from({length:row.unlocked},(_,i)=>`kanto-${i+1}`)}),row.cap);
 for(const row of native.xp){assert.equal(api.levelExperience(row.level),row.next);assert.equal(api.referenceLevel(row.level).levelXp,row.levelXp);}
 for(const c of native.chapters){
  assert.equal(api.chapterUnlocked(c.id,{badges:[],completedChapters:[]}),false);
  assert.equal(api.chapterUnlocked(c.id,{badges:[],completedChapters:[`kanto-${c.index}`]}),true);
  assert.equal(api.chapterUnlocked(c.id,{badges:[],completedChapters:[c.id]}),true);
 }
});

test('first/replay Gym and League payout multipliers match the captured native rules',()=>{
 for(const [key,field]of Object.entries({GYM_TRAINERS:'gym',LEAGUE_TRAINERS:'league',TRAINER_LEVEL_BONUS:'trainerBonus',TRAINER_EVOLVED_CHANCE:'trainerEvolveChance',TRAINER_ITEM_EVO_LEVEL:'trainerItemLevel',MONEY_GAIN:'moneyGain',LEADER_REPLAY_MONEY:'leaderReplayMoney',STONE_SPENT_MONEY:'stoneSpentMoney'}))assert.deepEqual(reference.rules[field],native.rules[key]);
 assert.deepEqual(reference.rules.itemTable,native.itemTable);
 for(const [,entry]of native.itemTable)if(entry.item)assert.equal(reference.rules.berryBadges[entry.item]||0,native.rules.BERRY_BADGES[entry.item]||0);
 assert.equal(api.kantoLeagueXp,native.rules.LEAGUE_TRAINERS.xp.kanto);
 for(const c of native.chapters)for(const replay of [false,true])for(const done of [false,true]){
  const base=c.templates.find(t=>t.raw.kind==='gym').raw.reward,league=!!c.definition.league;
  const multiplier=(league?native.rules.LEAGUE_TRAINERS.reward:1)*(replay?(league&&!done?native.rules.LEAGUE_TRAINERS.replayMoney:native.rules.LEADER_REPLAY_MONEY):1);
  assert.equal(api.kantoTrainerPayout(base,c.index+1,true,replay,done),Math.round(base*native.rules.MONEY_GAIN*multiplier));
  assert.equal(api.kantoTrainerPayout(3000,c.index+1,false,replay,done),Math.round(3000*native.rules.MONEY_GAIN*(league?(done?native.rules.LEAGUE_TRAINERS.moneyWon:native.rules.LEAGUE_TRAINERS.money):1)));
 }
});

test('story gifts, fixed items, Scope unlock, Spirit and fossil offer gates follow raw templates',()=>{
 for(const c of native.chapters){
  const plain=nodesFor(c),gifts=c.templates.flatMap(t=>[t.raw.once,t.raw.candy,t.raw.gift?.key].filter(Boolean));
  const claimed=nodesFor(c,{gifts:['starter',...gifts,'silph-scope','marowak-ghost']});
  for(const t of c.templates){
   const raw=t.raw,at=nodes=>nodes.filter(n=>n.source.templateIndex===t.templateIndex);
   if(raw.kind==='gift'){
    assert.deepEqual(at(plain)[0].gift.choices,raw.gift.choices);
    assert.equal(at(plain)[0].gift.level,raw.gift.level);
    assert.equal(at(claimed).length,0);
   }
   if(['find','unlock'].includes(raw.kind)){
    assert.equal(at(plain).length,1);assert.equal(at(claimed).length,0);
   }
   if(raw.kind==='static'){
    assert.equal(at(plain).length,raw.after?0:1);
    if(raw.after){
     const unlocked=at(nodesFor(c,{gifts:['starter',raw.after]}))[0];
     assert.equal(unlocked.static.speciesId,raw.id);assert.equal(unlocked.static.level,raw.level);
     assert.equal(unlocked.static.spirit,raw.spirit);assert.equal(unlocked.static.reward.key,raw.reward.key);
    }
    if(raw.once)assert.equal(at(claimed).length,0);
   }
   if(raw.kind==='trade'){
    assert.equal(at(plain).length,0);
    for(const [item,id]of raw.offers){
     const offer=at(nodesFor(c,{items:{[item]:1}}))[0].gift;
     assert.deepEqual(offer.choices,[id]);assert.deepEqual(offer.trade,{[id]:item});assert.equal(offer.level,raw.level);
    }
   }
  }
 }
});

test('1,000 generated chapter runs keep route counts, contiguous indices and legal trainer levels',()=>{
 for(const c of native.chapters)for(let seed=0;seed<100;seed++){
  const nodes=nodesFor(c,{seed});assert.deepEqual(nodes.map(n=>n.step),nodes.map((_,i)=>i+1));
  for(const t of c.templates.filter(t=>t.raw.kind==='route'&&!c.definition.league)){
   const route=nodes.filter(n=>n.source.templateIndex===t.templateIndex);
   assert.equal(route.filter(n=>n.type==='grass').length,t.raw.wild);
   assert.equal(route.filter(n=>n.type==='red').length,t.raw.trainers);
   assert.equal(route.filter(n=>t.raw.candy&&n.reward?.once===t.raw.candy).length,t.raw.candy?1:0);
  }
  for(const node of nodes.filter(n=>n.trainer))for(const mon of node.trainer.team){
   assert.ok(mon.speciesId>=1&&mon.speciesId<=151);assert.ok(mon.level>0&&mon.level<=c.ace);
  }
 }
});
