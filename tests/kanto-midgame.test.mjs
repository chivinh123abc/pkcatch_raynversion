import fs from 'node:fs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {build} from 'esbuild';
const native=JSON.parse(fs.readFileSync('docs/kanto-midgame-2026-11-19-evidence/native.json'));
const runtime=JSON.parse(fs.readFileSync('src/data/kantoRuntimeReference.json'));
const bundle=await build({stdin:{contents:"export {createGameStore} from './src/store/useGameStore';export {currentChapter} from './src/game/data/chapterSelectors';export {gainExperience} from './src/game/domain/battle';export {currentLevelCap} from './src/game/domain/levelCap';export {levelExperience,referenceLevel} from './src/game/domain/chapterOne';export {calculateStats,getPokemonSpecies} from './src/data/pokemonData';export {generateChapterSteps,defaultChapterRun} from './src/game/data/chapterGenerator';export {chapterUnlocked,nodePool} from './src/game/data/chapterSelectors';export {kantoTrainerPayout} from './src/game/domain/kantoRewards';",resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'esm'});
const api=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'));
test('Surge and Erika caps, EXP and Gym teams match the current native snapshot',()=>{
 for(const row of native.caps)assert.equal(api.currentLevelCap({completedChapters:Array.from({length:row.unlocked},(_,i)=>`kanto-${i+1}`)}),row.cap);
 for(const row of native.xp){assert.equal(api.levelExperience(row.level),row.next);assert.equal(api.referenceLevel(row.level).levelXp,row.levelXp);}
 for(const c of native.chapters){const gym=api.generateChapterSteps(`kanto-${c.index+1}`).find(n=>n.type==='badge');assert.deepEqual(gym.trainer.team.map(m=>[m.speciesId,m.level]),c.gym[0].team);const raw=c.templates.find(t=>t.kind==='gym').raw;assert.equal(gym.trainer.power,raw.power);assert.equal(gym.trainer.rewardMoney,raw.reward);}
});
test('all 90 route phase/weather pools and trainer generation rules match native',()=>{
 let count=0;const compact=pool=>pool.map(p=>[p.id,p.w,p.min,p.max,p.on]);
 for(const c of native.chapters)for(const template of c.templates){assert.equal(template.name,runtime.chapters[c.index].steps[template.index].name);for(const [ctx,pool]of Object.entries(template.pools)){
  const [phase,weather]=ctx.split(':'),node={source:{chapterId:`kanto-${c.index+1}`,templateIndex:template.index}};
  assert.deepEqual(compact(api.nodePool(node,`kanto-${c.index+1}`,phase,weather)),compact(pool));count++;
 }}
 assert.equal(count,90);assert.deepEqual(native.classes,runtime.classes);assert.deepEqual(native.classTypes,runtime.classTypes);
 for(const [key,field]of Object.entries({ITEM_EVENT_CHANCE:'itemChance',STAGE_ODDS:'stageOdds',GYM_TRAINERS:'gym',TRAINER_LEVEL_BONUS:'trainerBonus',TRAINER_EVOLVED_CHANCE:'trainerEvolveChance',TRAINER_ITEM_EVO_LEVEL:'trainerItemLevel',MONEY_GAIN:'moneyGain',LEADER_REPLAY_MONEY:'leaderReplayMoney'}))assert.deepEqual(native.rules[key],runtime.rules[field]);
});
test('caps 30 and 38 clear overflowing EXP and preserve native damaged HP',()=>{
 for(const row of native.gainCases){const b=row.before,stats=api.calculateStats(api.getPokemonSpecies(b.id).baseStats,b.level),mon={uid:'mid-cap',speciesId:b.id,level:b.level,exp:b.xp,expToNextLevel:b.needed,stats,currentHp:b.hp,maxHp:b.maxHp,isShiny:false},next=api.gainExperience(mon,row.amount,row.cap);assert.deepEqual([next.level,next.exp,next.currentHp,next.maxHp],[row.after.level,row.after.xp,row.after.hp,row.after.maxHp]);}
});
test('midgame unlock gates and first/replay Gym payouts follow native rules',()=>{
 assert.equal(api.chapterUnlocked('kanto-4',{completedChapters:['kanto-1','kanto-2'],badges:[]}),false);
 assert.equal(api.chapterUnlocked('kanto-4',{completedChapters:['kanto-3'],badges:[]}),true);
 assert.equal(api.chapterUnlocked('kanto-5',{completedChapters:['kanto-3'],badges:[]}),false);
 assert.equal(api.chapterUnlocked('kanto-5',{completedChapters:['kanto-4'],badges:[]}),true);
 for(const c of native.chapters){const raw=c.templates.find(t=>t.kind==='gym').raw;assert.equal(api.kantoTrainerPayout(raw.reward,c.index+1,true,false,false),Math.round(raw.reward*native.rules.MONEY_GAIN));assert.equal(api.kantoTrainerPayout(raw.reward,c.index+1,true,true,false),Math.round(raw.reward*native.rules.MONEY_GAIN*native.rules.LEADER_REPLAY_MONEY));}
});

test('Celadon Eevee gift resumes before choosing and is granted once across reload',()=>{
 const points=JSON.parse(fs.readFileSync('docs/kanto-midgame-2026-11-19-evidence/starter-1-x3-saves.json')),point=points.find(p=>p.label==='after-surge');
 const memory=new Map([['pokecatch_save_v1',JSON.stringify(point.save)]]);
 globalThis.localStorage={getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)};
 const clock={now:()=>point.at,setTimeout:()=>1,clearTimeout(){}},make=()=>api.createGameStore({clock,random:()=>.5});
 const store=make();store.getState().loadGame();const node=api.currentChapter(store.getState()).steps.find(n=>n.gift?.key==='eevee'),gold=native.chapters[1].templates.find(n=>n.kind==='gift').raw.gift;
 assert.equal(node.gift.level,gold.level);assert.deepEqual(node.gift.choices,gold.choices);
 store.getState().loadStepNode(node.step);store.getState().saveGame(true);
 const resumed=make();resumed.getState().loadGame();assert.equal(resumed.getState().pendingAdventureGift.key,'eevee');
 const money=resumed.getState().money;resumed.getState().chooseAdventureGift(133);resumed.getState().chooseAdventureGift(133);
 const received=[...resumed.getState().party,...resumed.getState().pcBox].filter(m=>m.speciesId===133);assert.equal(received.length,1);assert.equal(received[0].level,28);assert.equal(resumed.getState().money,money);
 const again=make();again.getState().loadGame();assert.equal([...again.getState().party,...again.getState().pcBox].filter(m=>m.speciesId===133).length,1);assert.equal(again.getState().gifts.filter(k=>k==='eevee').length,1);assert.equal(again.getState().money,money);
});
