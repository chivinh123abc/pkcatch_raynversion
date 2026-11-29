import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
const url='https://pokecatch-online.pages.dev/intros/legend-intros.html';
const expected='5abc47fba564da1c2d1fbe7302cb1eb5d577f79c9c934ecd6ff31f3d143bffdc';
const file='scratch/dex-candy/legend-intros.html',dir='docs/dex-candy-2026-11-17-evidence';
const hash=b=>createHash('sha256').update(b).digest('hex');
let body;
if(!process.argv.includes('--refresh')){
 try{body=await fs.readFile(file);}catch{try{body=gunzipSync(await fs.readFile(dir+'/legend-intros-5abc47fba564.html.gz'));}catch{}}
}
if(body){if(hash(body)!==expected)throw Error('Cached intro changed; review before replacing the pin.');}
else{const r=await fetch(url);if(!r.ok)throw Error('HTTP '+r.status);body=Buffer.from(await r.arrayBuffer());if(hash(body)!==expected)throw Error('Live intro changed; keep the pinned source and review the new version separately.');}
await fs.mkdir('scratch/dex-candy',{recursive:true});await fs.writeFile(file,body);
console.log({bytes:body.length,sha256:hash(body),source:process.argv.includes('--refresh')?'verified network':'cache/archive when available'});
