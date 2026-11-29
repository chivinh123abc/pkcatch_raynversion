import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
const root='docs/kanto-learnsets-2026-11-19-evidence';
const native=JSON.parse(fs.readFileSync(root+'/native.json'));
const data=JSON.parse(fs.readFileSync('src/data/kantoLearnsetsReference.json'));
const drawer=JSON.parse(fs.readFileSync('src/data/inspectMovesReference.json'));
const bundle=await build({stdin:{contents:"export * from './src/game/domain/chapterOne';export {gainExperience,rollDamage} from './src/game/domain/battle';export {evolvedPokemon} from './src/game/domain/evolution';export {calculateStats,getPokemonSpecies} from './src/data/pokemonData';export {collectionMove} from './src/components/collectionUtils';",resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'esm'});
const api=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'));
const mon=(speciesId,level)=>{const stats=api.calculateStats(api.getPokemonSpecies(speciesId).baseStats,level);return{uid:'learn-'+speciesId,speciesId,level,stats,currentHp:stats.hp,maxHp:stats.hp,isShiny:false,exp:0,expToNextLevel:api.levelExperience(level),caughtAt:12345};};
const capital=s=>s[0].toUpperCase()+s.slice(1);

test('all 151 learnsets retain native levels, stable ordering and inherited source species',()=>{
 assert.equal(data.source.build,native.build);
 assert.equal(data.source.nativeSha256,createHash('sha256').update(fs.readFileSync(root+'/native.json')).digest('hex'));
 for(let id=1;id<=151;id++)assert.deepEqual(api.learnsetOf(id),native.species[id].learn,'learn '+id);
 assert.deepEqual(drawer.species,JSON.parse(fs.readFileSync(root+'/drawer.json')).species);
 assert.deepEqual(drawer.source,data.source);
 assert.equal(data.powerOverrides['hyper-beam'],90);assert.equal(api.movePower('giga-impact'),90);
});
test('mainMove and collection labels match all 15100 native species/level samples',()=>{
 for(let id=1;id<=151;id++)for(let level=1;level<=100;level++){
  const expected=native.species[id].main[level-1],m=mon(id,level);
  assert.equal(api.mainMove(m).key,expected,id+' Lv'+level);
  assert.equal(api.collectionMove(m),native.moves[expected].name,id+' label Lv'+level);
 }
 assert.equal(api.mainMove(mon(45,20)).key,'acid');
});
test('battle selector matches 116776 native boundary cases including dual types and immunity fallback',()=>{
 let count=0;
 for(let id=1;id<=151;id++)for(const row of native.species[id].battle)native.targets.forEach((types,index)=>{
  assert.equal(api.bestMoveAgainstTypes(mon(id,row.level),types.map(capital)).key,row.keys[index],`${id} Lv${row.level} vs ${types}`);count++;
 });
 assert.equal(count,116776);
 // Native selection does not change just because defensive stats or HP change.
 for(const id of [4,25,45,94,130])for(const target of [19,74,92]){
  const a=mon(id,50),b=mon(target,50),key=api.chooseBattleMove(a,b).key;
  b.stats.defense=1;b.stats.spDefense=99999;b.currentHp=1;
  assert.equal(api.chooseBattleMove(a,b).key,key);
 }
});
test('level gain and evolution select from the resulting species and level without cached moves',()=>{
 const before=mon(45,20),leveled=api.gainExperience(before,before.expToNextLevel);
 assert.equal(api.mainMove(before).key,'acid');assert.equal(api.mainMove(leveled).key,native.species[45].main[20]);
 assert.equal(leveled.uid,before.uid);assert.equal(leveled.caughtAt,before.caughtAt);
 const metapod=mon(11,10),butterfree=api.evolvedPokemon(metapod,12);
 assert.equal(api.mainMove(metapod).key,'bug-bite');assert.equal(api.mainMove(butterfree).key,'confusion');
 assert.equal(butterfree.uid,metapod.uid);assert.equal(butterfree.level,10);
});
test('status fallback never becomes an invented 50-power attack',()=>{
 const magikarp=mon(129,1),target=mon(19,1),move=api.chooseBattleMove(magikarp,target);
 assert.equal(move.key,'splash');assert.equal(api.rollDamage(magikarp,target,move,()=>.5).damage,0);
});
