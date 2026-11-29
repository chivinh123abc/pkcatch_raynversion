import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
const bundle=await build({stdin:{contents:"export {comparePc} from './src/game/domain/pcSort';",resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'esm'});
const{comparePc}=await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`);
const mon=(id,level,shiny=false,at=0)=>({speciesId:id,level,isShiny:shiny,caughtAt:at});
test('native species sort tie-breakers keep normal and shiny peers adjacent',()=>{
 const original=[mon(6,8,true),mon(4,5),mon(19,6,true),mon(6,7),mon(19,6),mon(4,9,true)];
 for(const mode of['rarity','name','number']){const rows=[...original].sort((a,b)=>comparePc(a,b,mode));for(const id of[4,6,19]){const at=rows.flatMap((m,i)=>m.speciesId===id?[i]:[]);assert.equal(at[1]-at[0],1,mode+': '+id);}}
 assert.deepEqual([...original].sort((a,b)=>comparePc(a,b,'number')).map(m=>m.speciesId),[4,4,6,6,19,19]);
});
test('native level and stats keep their actual primary values rather than forcing shiny grouping',()=>{
 const normal=mon(6,5),shiny=mon(4,5,true),strong=mon(19,10);
 assert.ok(comparePc(strong,normal,'level')<0);assert.ok(comparePc(normal,shiny,'stats')<0);
 assert.ok(comparePc(mon(4,5,false,200),mon(4,5,true,100),'recent')<0);
});

test('rank sort follows native missing-rank and clamped-rank rules',()=>{
 const missing=mon(4,100),zero={...mon(6,50),rank:0},ranked={...mon(25,10),rank:2};
 assert.ok(comparePc(ranked,missing,'rank')<0);
 assert.ok(comparePc(missing,zero,'rank')<0);
 assert.equal(comparePc({...mon(25,10),rank:99},{...mon(25,10),rank:5},'rank'),0);
 assert.equal(comparePc({...mon(25,10),rank:-1},mon(25,10),'rank'),0);
});
