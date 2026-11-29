import fs from 'node:fs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {build} from 'esbuild';
const native=JSON.parse(fs.readFileSync('docs/kanto-progression-2026-11-19-evidence/native.json'));
const bundle=await build({stdin:{contents:"export {gainExperience} from './src/game/domain/battle';export {currentLevelCap} from './src/game/domain/levelCap';export {levelExperience,referenceLevel} from './src/game/domain/chapterOne';export {calculateStats,getPokemonSpecies} from './src/data/pokemonData';export {currentChapter} from './src/game/data/chapterSelectors';export {generateChapterSteps} from './src/game/data/chapterGenerator';",resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'esm'});
const api=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'));
test('early Kanto caps, EXP tables and Brock/Misty teams match the current native snapshot',()=>{
 for(const row of native.caps)assert.equal(api.currentLevelCap({completedChapters:Array.from({length:row.unlocked},(_,i)=>`kanto-${i+1}`)}),row.cap);
 for(const row of native.xp){assert.equal(api.levelExperience(row.level),row.next);assert.equal(api.referenceLevel(row.level).levelXp,row.levelXp);}
 for(const chapter of native.chapters){const gym=api.generateChapterSteps(`kanto-${chapter.index+1}`).find(n=>n.type==='badge');assert.deepEqual(gym.trainer.team.map(m=>[m.speciesId,m.level]),chapter.gym[0].team);}
});
test('crossing a chapter level cap clears EXP exactly as native gainXp; capped historical saves remain unchanged',()=>{
 for(const row of native.gainCases){
  const b=row.before,stats=api.calculateStats(api.getPokemonSpecies(b.id).baseStats,b.level),mon={uid:'cap-fixture',speciesId:b.id,level:b.level,exp:b.xp,expToNextLevel:b.needed,stats,currentHp:b.hp,maxHp:b.maxHp,isShiny:false};
  const result=api.gainExperience(mon,row.amount,row.cap);
  assert.deepEqual({level:result.level,xp:result.exp,hp:result.currentHp,maxHp:result.maxHp},{level:row.after.level,xp:row.after.xp,hp:row.after.hp,maxHp:row.after.maxHp},`${b.id} Lv${b.level} cap${row.cap}`);
  if(b.level>=row.cap)assert.equal(result,mon);
 }
});
