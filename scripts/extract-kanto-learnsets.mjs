import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';

const directory='docs/kanto-learnsets-2026-11-19-evidence';
const native=JSON.parse(fs.readFileSync(directory+'/native.json','utf8'));
const drawer=JSON.parse(fs.readFileSync(directory+'/drawer.json','utf8'));
const app=native.source.files.find(file=>file.key==='app');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
if(native.build!=='663564f3c2'||drawer.source.build!==native.build||hash(fs.readFileSync('scratch/live-update-2026-11-18/'+app.file))!==app.sha256)throw Error('Unverified Kanto learnset source');
const moves=JSON.parse(fs.readFileSync('src/data/moves.json','utf8'));
const species={};
for(let id=1;id<=151;id++){
  const row=native.species[id];
  if(!row?.learn.length||!Array.isArray(drawer.species[id]))throw Error('Missing Kanto data '+id);
  for(const [level,key,origin]of row.learn){
    if(!Number.isInteger(level)||!Number.isInteger(origin)||!moves[key])throw Error('Invalid learned move '+id+': '+key);
    // The renderer/catalog stays pinned. Fail rather than silently combine changed move mechanics.
    for(const field of ['type','cat','power','acc'])if(!isDeepStrictEqual(moves[key][field],native.moves[key][field]))throw Error('Move mechanics changed: '+key+'.'+field);
  }
  species[id]={raw:row.raw,learn:row.learn};
}
const source={build:native.build,bundle:app.url,sha256:app.sha256,nativeSha256:hash(fs.readFileSync(directory+'/native.json')),drawerSha256:hash(fs.readFileSync(directory+'/drawer.json'))};
const output={source,species,names:Object.fromEntries(Object.entries(native.moves).map(([key,value])=>[key,value.name])),powerOverrides:native.moveConfig.MOVE_POWER_OVERRIDES,blacklist:native.moveConfig.MOVE_BLACKLIST,accuracy:native.moveConfig.ACC_CURVE};
fs.writeFileSync('src/data/kantoLearnsetsReference.json',JSON.stringify(output)+'\n');
fs.writeFileSync('src/data/inspectMovesReference.json',JSON.stringify({source,species:drawer.species})+'\n');
console.log({build:source.build,species:151,drawerRows:Object.values(drawer.species).reduce((n,rows)=>n+rows.length,0)});
