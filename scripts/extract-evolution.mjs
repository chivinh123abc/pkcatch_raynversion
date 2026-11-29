import fs from 'node:fs';
import {createHash} from 'node:crypto';
import ts from 'typescript';
const reference=JSON.parse(fs.readFileSync('docs/evolution-2026-11-18-evidence/reference.json','utf8'));
const app=reference.source.files.find(file=>file.key==='app');
if(app.sha256!=='c2b61ea28c0335d02aa8b394c7d25d289e64f70ea4d272907221f12a81ba207b'||createHash('sha256').update(fs.readFileSync('scratch/live-update-2026-11-18/'+app.file)).digest('hex')!==app.sha256)throw Error('Unverified evolution reference');
fs.writeFileSync('src/data/evolutionReference.json',JSON.stringify({source:reference.source,evolutions:reference.evolutions,translations:reference.translations},null,2)+'\n');
// CaptureFX's isolated adapter needs the native star painter, without installing
// ShinyGlint's document-wide observer/RAF loop from the original application.
const code=fs.readFileSync('scratch/live-update-2026-11-18/'+app.file,'utf8'),ast=ts.createSourceFile('native',code,99,true);let glint;
function find(n){if(ts.isBinaryExpression(n)&&n.left.getText(ast)==='a.ShinyGlint')glint=n.right;ts.forEachChild(n,find);}find(ast);
const fn=glint.expression;const first=fn.body.statements[0],star=fn.body.statements[1];
if(!first.getText(ast).includes('ne=')||!star.getText(ast).startsWith('function ya('))throw Error('Native star painter changed');
fs.writeFileSync('src/utils/shinyGlintStar.ts','// @ts-nocheck\n// Native standalone star painter; '+app.sha256+'\nexport const shinyGlintStar=(()=>{'+first.getText(ast)+star.getText(ast)+'return ya;})();\n');
console.log({species:Object.keys(reference.evolutions).length,translations:Object.keys(reference.translations).length});
